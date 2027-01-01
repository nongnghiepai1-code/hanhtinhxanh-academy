import { dedupe, type Q } from './dedupe';
import { judge, vnMinutes, hhmmOf, caFromMinutes, WINDOWS, CA_NAME, type Ca } from './attendance';
// Worker: tài khoản nhân viên, đăng nhập, ngày học theo ca, bảng xếp hạng. Dữ liệu trong KV.
interface Env { LB: KVNamespace; ASSETS: Fetcher; ADMIN_KEY: string }
// in = điểm danh HỢP LỆ (đúng khung giờ ca) mới tính công. out = có bấm điểm danh nhưng ngoài giờ (không tính công, báo đỏ). inAt = giờ bấm do máy chủ ghi.
type Day = { in: boolean; quiz: boolean; learn: boolean; xp: number; inAt?: string; inCa?: Ca; out?: boolean };
type Emp = { code: string; name: string; team: string; shift: number; ca?: Ca; off: number[]; leave: string[]; from: string; salt: string; hash: string; lastTotal: number | null; avatar?: number[]; photo?: string; meta?: string };
type Rec = { days: Record<string, Day> };
const DAY_XP_CAP = 500; // tổng XP tối đa mỗi người mỗi ngày (khớp DAY_XP_MAX ở src/game.ts)
const CONTEST_START = '2026-12-20'; // ngày bắt đầu giải
const BANK_KEY = 'bank:daily'; const BANK_MAX = 6000;
// Câu hỏi hằng ngày gắn với một ngày cụ thể (giá nông sản, thời tiết, tin trong ngày) chỉ có giá trị vài ngày: quá hạn thì bỏ.
const FRESH_DAYS = 3; const TIMELY = /giá|đồng\/kg|đồng\/|bảng giá|hôm nay|hôm qua|tuần này|tuần qua|thời tiết|dự báo|mưa|nắng nóng/i;
const isStale = (q: Q, todayStr: string) => {
  const age = (d: string) => Math.floor((Date.parse(todayStr) - Date.parse(d)) / 864e5); const text = `${q.stem} ${(q.options || []).join(' ')}`;
  for (const m of text.matchAll(/\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/g)) { const d = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; if (age(d) > FRESH_DAYS) return true; }
  const idd = /^L-(\d{4}-\d{2}-\d{2})-/.exec(q.id); return !!idd && age(idd[1]) > FRESH_DAYS && TIMELY.test(text);
};
// Mỗi tháng là một bộ câu hỏi hoàn toàn mới: kho chỉ giữ câu hằng ngày của THÁNG HIỆN TẠI (câu tháng trước tự ngừng dùng).
const inMonth = (q: Q, todayStr: string) => { const m = /^L-(\d{4}-\d{2})-/.exec(q.id); return !m || m[1] === todayStr.slice(0, 7); };
const loadBank = async (env: Env) => (((await env.LB.get(BANK_KEY, 'json')) as Q[] | null) || []).filter((q) => inMonth(q, shiftDate(0)) && !isStale(q, shiftDate(0)));
const json = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const clean = (s: unknown, n: number) => String(s ?? '').replace(/[<>]/g, '').trim().slice(0, n);
const normCode = (s: unknown) => clean(s, 30).toLowerCase().replace(/\s+/g, '');
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
async function hashPw(pw: string, salt: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100000 }, key, 256));
}
const rand = (n: number) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return a; };
const newPw = () => Array.from(rand(8), (x) => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
// "ngày học" của nhân viên: 24 giờ tính từ giờ vào ca (giờ Việt Nam)
const shiftDate = (shift: number, now = Date.now()) => new Date(now + 7 * 3600e3 - shift * 3600e3).toISOString().slice(0, 10);
const weekday = (date: string) => new Date(date + 'T00:00:00Z').getUTCDay();
const APPROVERS = ['gd']; // chỉ Giám đốc duyệt đơn nghỉ phép
const DIRECTORS = ['gd', 'ketoan', 'kt']; // mã tài khoản Giám đốc và Kế toán: được xem và tải bảng chấm công (mọi người khác chỉ thấy nút, không tải được)
const PRIZES = [500000, 300000, 200000];
const withProfile = (e: Emp) => ({ ...pub(e), avatar: e.avatar, photo: e.photo, meta: e.meta });
const pub = (e: Emp) => ({ code: e.code, name: e.name, team: e.team, shift: e.shift, off: e.off, leave: e.leave, from: e.from, ca: e.ca || '', director: DIRECTORS.includes(e.code) });

// Token ký số (không cần ghi KV khi đăng nhập): s.<mã>.<hạn>.<chữ ký>. Chữ ký gồm cả dấu vết mật khẩu nên đổi mật khẩu là token cũ hết hiệu lực.
const hmac = async (secret: string, msg: string) => { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg))); };
const mkToken = async (env: Env, e: Emp) => { const exp = Math.floor(Date.now() / 1000) + 30 * 86400; return `s.${e.code}.${exp}.${await hmac(env.ADMIN_KEY, `${e.code}.${exp}.${e.hash.slice(0, 16)}`)}`; };
async function auth(req: Request, env: Env): Promise<Emp | null> {
  const t = (req.headers.get('authorization') || '').replace(/^Bearer /, ''); if (!t) return null;
  if (t.startsWith('s.')) {
    const [, code, exp, sig] = t.split('.'); if (!code || !exp || !sig || Number(exp) < Date.now() / 1000) return null;
    const e = (await env.LB.get(`emp:${code}`, 'json')) as Emp | null; if (!e) return null;
    return (await hmac(env.ADMIN_KEY, `${code}.${exp}.${e.hash.slice(0, 16)}`)) === sig ? e : null;
  }
  const code = await env.LB.get(`tok:${t}`); return code ? ((await env.LB.get(`emp:${code}`, 'json')) as Emp | null) : null;
}
const CHECKIN_PTS = 20; // mỗi ngày điểm danh được cộng thẳng vào điểm xếp hạng tháng
const isAdmin = (req: Request, env: Env) => !!env.ADMIN_KEY && req.headers.get('x-admin-key') === env.ADMIN_KEY;
const getRec = async (env: Env, month: string, code: string) => ((await env.LB.get(`u:${month}:${code}`, 'json')) as Rec | null) || { days: {} };
const emptyDay = (): Day => ({ in: false, quiz: false, learn: false, xp: 0 });
// Công ty làm việc online: KHÔNG có ngày lễ mặc định. Chỉ miễn chấm công ngày nghỉ tuần riêng của từng người và ngày phép đã duyệt; điểm danh ngày lễ vẫn tính công bình thường.
// Lịch trực theo ngày (lấy từ bảng ca trực của công ty): S = ca sáng, T = ca tối (chiều), N = nghỉ. Khoá KV `sched:YYYY-MM` = { mã nhân viên: { 'YYYY-MM-DD': 'S'|'T'|'N' } }.
// Nhân viên có lịch trong tháng thì ca và ngày nghỉ LẤY THEO LỊCH (thay ngày nghỉ tuần cố định); người chưa có lịch giữ quy tắc cũ.
type Sched = Record<string, Record<string, 'S' | 'T' | 'N'>>;
const loadSched = async (env: Env, month: string) => ((await env.LB.get(`sched:${month}`, 'json')) as Sched | null) || {};
const planOf = (sc: Sched, e: Emp, date: string): 'S' | 'T' | 'N' | undefined => sc[e.code]?.[date];
const hasPlan = (sc: Sched, e: Emp) => !!sc[e.code] && Object.keys(sc[e.code]).length > 0;
const exempt = (e: Emp, date: string, sc: Sched = {}) => date < CONTEST_START || date < e.from || (hasPlan(sc, e) ? planOf(sc, e, date) === 'N' : e.off.includes(weekday(date))) || e.leave.includes(date);

async function status(env: Env, e: Emp) {
  const today = shiftDate(0); const month = today.slice(0, 7); const rec = await getRec(env, month, e.code); const sc = await loadSched(env, month);
  const dom = Number(today.slice(8)); let score = 0, ok = 0, missed = 0, ci = 0; const cal: Record<number, string> = {};
  for (let d = 1; d <= dom; d++) {
    const k = `${month}-${String(d).padStart(2, '0')}`; const day = rec.days[k]; const good = !!day && day.in && day.quiz && day.learn;
    if (exempt(e, k, sc)) { cal[d] = 'off'; continue; }
    if (day?.in) { ci++; score += CHECKIN_PTS; }
    if (good) { ok++; score += day.xp; cal[d] = 'ok'; } else if (d < dom) { missed++; cal[d] = day?.out && !day.in ? 'out' : 'miss'; } else cal[d] = day?.in ? 'part' : day?.out ? 'out' : 'todo';
  }
  return { today, month, dom, day: rec.days[today] || emptyDay(), offToday: exempt(e, today, sc), planToday: planOf(sc, e, today) || '', score, ok, missed, cal, checkins: ci, ciPts: ci * CHECKIN_PTS };
}

// Bảng chấm công một tháng cho Giám đốc.
// st: ok = có công, đủ 3 việc · in = có công, chưa đủ 3 việc · out = điểm danh NGOÀI GIỜ (không tính công, báo đỏ) · miss = vắng · todo = hôm nay chưa điểm danh
//     leave = nghỉ phép · off = nghỉ tuần · pre = chưa vào làm · '' = chưa tới ngày.
async function monthReport(env: Env, month: string) {
  const [Y, M] = month.split('-').map(Number); const last = new Date(Date.UTC(Y, M, 0)).getUTCDate();
  const list = await env.LB.list({ prefix: 'emp:' });
  const emps = ((await Promise.all(list.keys.map((k) => env.LB.get(k.name, 'json')))) as Emp[]).filter((e) => e && !DIRECTORS.includes(e.code));
  const sc = await loadSched(env, month);
  const today = shiftDate(0); const dom = month < today.slice(0, 7) ? last + 1 : month === today.slice(0, 7) ? Number(today.slice(8)) : 0;
  const rows = await Promise.all(emps.map(async (e) => {
    const rec = await getRec(env, month, e.code);
    let congChuan = 0, congThuc = 0, congSang = 0, congChieu = 0, vang = 0, ngoaiGio = 0, chuaDu = 0, phep = 0, nghiTuan = 0, okDays = 0, score = 0; const days: { d: number; st: string; at?: string; ca?: string }[] = [];
    for (let d = 1; d <= last; d++) {
      const date = `${month}-${String(d).padStart(2, '0')}`; const day = rec.days[date]; const good = !!day && day.in && day.quiz && day.learn;
      if (d > dom) { days.push({ d, st: '' }); continue; }
      if (date < CONTEST_START || date < e.from) { days.push({ d, st: 'pre' }); continue; }
      if (e.leave.includes(date)) { phep++; days.push({ d, st: 'leave' }); continue; }
      if (hasPlan(sc, e) ? planOf(sc, e, date) === 'N' : e.off.includes(weekday(date))) { nghiTuan++; days.push({ d, st: 'off' }); continue; }
      if (day?.in) {
        const ca = day.inCa || (day.inAt ? caFromMinutes(vnMinutes(new Date(day.inAt))) : undefined);
        congChuan++; congThuc++; score += CHECKIN_PTS; if (ca === 'sang') congSang++; else if (ca === 'chieu') congChieu++;
        if (good) { okDays++; score += day.xp; days.push({ d, st: 'ok', at: day.inAt, ca }); } else { if (d < dom) chuaDu++; days.push({ d, st: 'in', at: day.inAt, ca }); }
      } else if (day?.out) { ngoaiGio++; if (d < dom) { congChuan++; vang++; chuaDu++; } days.push({ d, st: 'out', at: day.inAt }); }
      else if (d < dom) { congChuan++; vang++; chuaDu++; days.push({ d, st: 'miss' }); }
      else days.push({ d, st: 'todo' });
    }
    return { code: e.code, name: e.name, team: e.team, ca: e.ca || '', off: e.off, from: e.from, days, congChuan, congThuc, congSang, congChieu, vang, ngoaiGio, chuaDu3Viec: chuaDu, phep, nghiTuan, okDays, score, eligible: chuaDu === 0, rank: 0, prize: 0 };
  }));
  rows.sort((a, b) => Number(b.eligible) - Number(a.eligible) || b.score - a.score || b.okDays - a.okDays || a.name.localeCompare(b.name, 'vi'));
  let n = 0; rows.forEach((r, i) => { r.rank = i + 1; if (r.eligible && n < PRIZES.length) r.prize = PRIZES[n++]; });
  return { month, daysInMonth: last, provisional: month >= today.slice(0, 7), generatedAt: new Date().toISOString(), prizes: PRIZES, windows: { sang: [hhmmOf(WINDOWS.sang[0]), hhmmOf(WINDOWS.sang[1])], chieu: [hhmmOf(WINDOWS.chieu[0]), hhmmOf(WINDOWS.chieu[1])] }, rows, totalPrize: rows.reduce((t, r) => t + r.prize, 0) };
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url); const p = url.pathname;
    if (!p.startsWith('/api/')) return env.ASSETS.fetch(req);
    try {
      // ---- đăng nhập ----
      if (p === '/api/login' && req.method === 'POST') {
        const b = (await req.json()) as { code?: string; password?: string }; const code = normCode(b.code);
        const e = (await env.LB.get(`emp:${code}`, 'json')) as Emp | null;
        if (!e || (await hashPw(String(b.password || ''), e.salt)) !== e.hash) return json({ error: 'Sai mã nhân viên hoặc mật khẩu.' }, 401);
        const token = await mkToken(env, e);
        return json({ token, emp: withProfile(e) });
      }
      if (p === '/api/password' && req.method === 'POST') {
        const e = await auth(req, env); if (!e) return json({ error: 'auth' }, 401);
        const b = (await req.json()) as { old?: string; next?: string };
        if ((await hashPw(String(b.old || ''), e.salt)) !== e.hash) return json({ error: 'Mật khẩu cũ không đúng.' }, 400);
        if (String(b.next || '').length < 6) return json({ error: 'Mật khẩu mới tối thiểu 6 ký tự.' }, 400);
        e.salt = hex(rand(16).buffer as ArrayBuffer); e.hash = await hashPw(String(b.next), e.salt); await env.LB.put(`emp:${e.code}`, JSON.stringify(e)); return json({ ok: true });
      }
      // ---- bảng chấm công chung: mọi nhân viên đã đăng nhập xem được của tất cả (không có tiền thưởng) ----
      if (p === '/api/attendance' && req.method === 'GET') {
        const me = await auth(req, env); if (!me) return json({ error: 'auth' }, 401);
        const m = url.searchParams.get('month') || shiftDate(0).slice(0, 7); if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(m)) return json({ error: 'month không hợp lệ' }, 400);
        const r = await monthReport(env, m);
        return json({ ...r, me: me.code, prizes: [], totalPrize: 0, rows: r.rows.map(({ prize: _p, off: _o, from: _f, ...x }) => ({ ...x, prize: 0, off: [], from: '' })) });
      }
      // ---- bảng chấm công: chỉ tài khoản Giám đốc ----
      if (p === '/api/director/attendance' && req.method === 'GET') {
        const me = await auth(req, env); if (!me) return json({ error: 'auth' }, 401); if (!DIRECTORS.includes(me.code)) return json({ error: 'Chỉ Giám đốc và Kế toán được tải bảng chấm công.' }, 403);
        const m = url.searchParams.get('month') || shiftDate(0).slice(0, 7); if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(m)) return json({ error: 'month không hợp lệ' }, 400);
        return json(await monthReport(env, m));
      }
      // ---- đổi tên nhân vật ----
      if (p === '/api/name' && req.method === 'POST') {
        const e = await auth(req, env); if (!e) return json({ error: 'auth' }, 401);
        const b = (await req.json()) as { name?: string };
        const n = String(b.name || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
        if (n.length < 2) return json({ error: 'Tên cần từ 2 ký tự trở lên.' }, 400);
        e.name = n; await env.LB.put(`emp:${e.code}`, JSON.stringify(e)); return json({ ok: true, name: n });
      }
      // ---- điểm danh: máy chủ ghi ngày, giờ thật và kiểm tra khung giờ của ca ----
      if (p === '/api/checkin' && req.method === 'POST') {
        const e = await auth(req, env); if (!e) return json({ error: 'auth' }, 401);
        const now = new Date(); const today = shiftDate(0); const month = today.slice(0, 7); const sc = await loadSched(env, month);
        const plan = planOf(sc, e, today); const planCa: Ca | undefined = plan === 'S' ? 'sang' : plan === 'T' ? 'chieu' : e.ca;
        const mins = vnMinutes(now); let j = judge(planCa, mins);
        if (plan === 'N') j = { ok: false, reason: 'Hôm nay bạn nghỉ theo lịch trực nên không cần điểm danh. Nếu được gọi đi làm, hãy báo Giám đốc để xếp lại ca.' };
        else if (!j.ok && plan) { const other = judge(planCa === 'sang' ? 'chieu' : 'sang', mins); if (other.ok) j = { ok: false, reason: `SAI CA: lịch trực hôm nay của bạn là ${CA_NAME[planCa!]}, bạn đang điểm danh vào khung ${CA_NAME[other.ca!]}. Không tính công, Giám đốc sẽ thấy báo đỏ.` }; }
        const rec = await getRec(env, month, e.code); const prev = rec.days[today] || emptyDay();
        let changed = false;
        if (!prev.in) {
          if (j.ok) { rec.days[today] = { ...prev, in: true, out: false, inAt: now.toISOString(), inCa: j.ca }; changed = true; }
          else if (!prev.out) { rec.days[today] = { ...prev, out: true, inAt: now.toISOString() }; changed = true; }
        }
        if (changed) await env.LB.put(`u:${month}:${e.code}`, JSON.stringify(rec), { expirationTtl: 70 * 86400 });
        const day = rec.days[today] || emptyDay();
        return json({ ok: true, ...(await status(env, e)), counted: !!day.in, reason: day.in ? '' : j.ok ? 'Chưa ghi nhận.' : j.reason });
      }
      // ---- trạng thái chơi của nhân viên (XP, hạt, vườn, tiến độ từng mục…): đăng nhập ở đâu cũng có ----
      if (p === '/api/state') {
        const e = await auth(req, env); if (!e) return json({ error: 'auth' }, 401);
        const cur = (await env.LB.get(`st:${e.code}`, 'json')) as { state: unknown; savedAt: number } | null;
        if (req.method === 'GET') return json(cur || { state: null, savedAt: 0 });
        const raw = await req.text(); if (raw.length > 120000) return json({ error: 'Dữ liệu quá lớn.' }, 413);
        const b = JSON.parse(raw || '{}') as { state?: unknown; savedAt?: number }; const at = Number(b.savedAt) || 0;
        if (!b.state || typeof b.state !== 'object' || Array.isArray(b.state)) return json({ error: 'Dữ liệu không hợp lệ.' }, 400);
        if (cur && cur.savedAt > at) return json({ ...cur, stale: true }); // máy khác đã lưu bản mới hơn: không ghi đè
        await env.LB.put(`st:${e.code}`, JSON.stringify({ state: b.state, savedAt: at })); return json({ ok: true, savedAt: at });
      }
      // ---- đồng bộ điểm ----
      if (p === '/api/sync' && req.method === 'POST') {
        const e = await auth(req, env); if (!e) return json({ error: 'auth' }, 401);
        const b = (await req.json()) as { today?: Partial<Day>; total?: number; avatar?: number[]; photo?: string; meta?: string; v?: number };
        const before = JSON.stringify({ a: e.avatar, p: e.photo, m: e.meta, t: e.lastTotal }); // chỉ ghi KV khi có thay đổi thật (KV miễn phí giới hạn 1000 lần ghi/ngày)
        if (typeof b.meta === 'string') { if (/^#[0-9a-f]{6}\|#[0-9a-f]{6}\|[01]$/.test(b.meta)) e.meta = b.meta; else if (b.meta === '') delete e.meta; }
        if (typeof b.photo === 'string') { if (b.photo === '') delete e.photo; else if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(b.photo) && b.photo.length < 48000) e.photo = b.photo; }
        if (Array.isArray(b.avatar) && b.avatar.length >= 6 && b.avatar.length <= 12 && b.avatar.every((x) => Number.isInteger(x) && x >= 0 && x < 10)) e.avatar = b.avatar;
        const today = shiftDate(0); const month = today.slice(0, 7); const rec = await getRec(env, month, e.code);
        const prev = rec.days[today] || emptyDay(); const total = Math.max(0, Math.floor(Number(b.total) || 0));
        const delta = e.lastTotal == null ? 0 : Math.max(0, total - e.lastTotal);
        rec.days[today] = { in: prev.in, quiz: prev.quiz || !!b.today?.quiz, learn: prev.learn || !!b.today?.learn, xp: Math.min(DAY_XP_CAP, prev.xp + delta) };
        if (prev.inAt) rec.days[today].inAt = prev.inAt; if (prev.inCa) rec.days[today].inCa = prev.inCa; if (prev.out) rec.days[today].out = prev.out;
        e.lastTotal = total; if (JSON.stringify({ a: e.avatar, p: e.photo, m: e.meta, t: e.lastTotal }) !== before) await env.LB.put(`emp:${e.code}`, JSON.stringify(e));
        if (JSON.stringify(rec.days[today]) !== JSON.stringify(prev)) await env.LB.put(`u:${month}:${e.code}`, JSON.stringify(rec), { expirationTtl: 70 * 86400 });
        return json({ ok: true, ...(await status(env, e)) });
      }
      // ---- nhiệm vụ tuần chung của cả công ty: số lượt làm quiz hằng ngày trong tuần ----
      if (p === '/api/mission' && req.method === 'GET') {
        const me = await auth(req, env); if (!me) return json({ error: 'auth' }, 401);
        const td = shiftDate(0); const dow = (new Date(td + 'T00:00:00Z').getUTCDay() + 6) % 7; const dates: string[] = [];
        for (let i = 0; i <= dow; i++) dates.push(new Date(new Date(td + 'T00:00:00Z').getTime() - (dow - i) * 864e5).toISOString().slice(0, 10));
        const list = await env.LB.list({ prefix: 'emp:' });
        const emps = ((await Promise.all(list.keys.map((k) => env.LB.get(k.name, 'json')))) as Emp[]).filter((e) => e && !DIRECTORS.includes(e.code));
        const months = Array.from(new Set(dates.map((d) => d.slice(0, 7)))); let done = 0;
        await Promise.all(emps.map(async (e) => { for (const m of months) { const rec = await getRec(env, m, e.code); for (const d of dates) if (d.startsWith(m) && rec.days[d]?.quiz) done++; } }));
        const target = Math.max(10, emps.length * 4); const weekStart = dates[0];
        return json({ week: weekStart, done, target, reached: done >= target, daysLeft: 6 - dow, people: emps.length });
      }
      // ---- xin nghỉ phép: nhân viên gửi, Giám đốc duyệt, Kế toán xem ----
      if (p === '/api/leave' || p === '/api/leave/decide' || p === '/api/leave/cancel') {
        const me = await auth(req, env); if (!me) return json({ error: 'auth' }, 401);
        type LR = { id: string; code: string; name: string; team: string; from: string; to: string; days: string[]; reason: string; status: 'pending' | 'approved' | 'rejected' | 'cancelled'; at: number; decidedAt?: number; note?: string };
        const all = ((await env.LB.get('leaves', 'json')) as LR[] | null) || [];
        const isApprover = APPROVERS.includes(me.code), isView = DIRECTORS.includes(me.code);
        if (p === '/api/leave' && req.method === 'GET') {
          const mine = all.filter((r) => r.code === me.code).sort((a, b) => b.at - a.at);
          const month = url.searchParams.get('month') || '';
          const team = isView ? all.filter((r) => !month || r.days.some((d) => d.startsWith(month))).sort((a, b) => b.at - a.at) : [];
          return json({ mine, all: team, approver: isApprover, viewer: isView, pending: isView ? all.filter((r) => r.status === 'pending').length : 0 });
        }
        if (req.method !== 'POST') return json({ error: 'method' }, 405);
        const b = (await req.json().catch(() => ({}))) as any;
        if (p === '/api/leave') {
          if (isView) return json({ error: 'Tài khoản Giám đốc và Kế toán không xin nghỉ phép ở đây.' }, 400);
          const from = clean(b.from, 10), to = clean(b.to || b.from, 10), reason = clean(b.reason, 300);
          if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) return json({ error: 'Ngày không hợp lệ.' }, 400);
          if (to < from) return json({ error: 'Ngày kết thúc phải sau ngày bắt đầu.' }, 400);
          if (from < shiftDate(0)) return json({ error: 'Chỉ xin nghỉ từ hôm nay trở đi. Nghỉ đã qua hãy báo trực tiếp Giám đốc.' }, 400);
          if (reason.length < 3) return json({ error: 'Vui lòng ghi lý do nghỉ.' }, 400);
          const days: string[] = []; for (let d = new Date(from + 'T00:00:00Z'); d.toISOString().slice(0, 10) <= to && days.length < 31; d.setUTCDate(d.getUTCDate() + 1)) days.push(d.toISOString().slice(0, 10));
          if (days.length > 30) return json({ error: 'Một đơn tối đa 30 ngày.' }, 400);
          const mineOpen = all.filter((r) => r.code === me.code && r.status === 'pending');
          if (mineOpen.length >= 5) return json({ error: 'Bạn còn 5 đơn đang chờ duyệt. Chờ Giám đốc duyệt bớt rồi gửi tiếp.' }, 400);
          if (all.some((r) => r.code === me.code && ['pending', 'approved'].includes(r.status) && r.days.some((d) => days.includes(d)))) return json({ error: 'Đã có đơn nghỉ trùng ngày này.' }, 400);
          const r: LR = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), code: me.code, name: me.name, team: me.team, from, to, days, reason, status: 'pending', at: Date.now() };
          await env.LB.put('leaves', JSON.stringify([...all, r].slice(-600))); return json({ ok: true, request: r });
        }
        const r = all.find((x) => x.id === clean(b.id, 40)); if (!r) return json({ error: 'Không tìm thấy đơn.' }, 404);
        if (p === '/api/leave/cancel') {
          if (r.code !== me.code || r.status !== 'pending') return json({ error: 'Chỉ rút được đơn của mình đang chờ duyệt.' }, 400);
          r.status = 'cancelled'; await env.LB.put('leaves', JSON.stringify(all)); return json({ ok: true });
        }
        if (!isApprover) return json({ error: 'Chỉ Giám đốc được duyệt đơn nghỉ.' }, 403);
        if (r.status !== 'pending') return json({ error: 'Đơn này đã được xử lý.' }, 400);
        const dec = b.decision === 'approved' ? 'approved' : b.decision === 'rejected' ? 'rejected' : ''; if (!dec) return json({ error: 'Thiếu quyết định.' }, 400);
        r.status = dec; r.decidedAt = Date.now(); r.note = clean(b.note, 200);
        if (dec === 'approved') { const e = (await env.LB.get(`emp:${r.code}`, 'json')) as Emp | null; if (e) { e.leave = Array.from(new Set([...e.leave, ...r.days])).sort(); await env.LB.put(`emp:${r.code}`, JSON.stringify(e)); } }
        await env.LB.put('leaves', JSON.stringify(all)); return json({ ok: true, request: r });
      }
      if (p === '/api/me') { const e = await auth(req, env); if (!e) return json({ error: 'auth' }, 401); return json({ emp: withProfile(e), ...(await status(env, e)) }); }
      if (p === '/api/leaderboard') {
        const me = await auth(req, env); if (!me) return json({ error: 'auth' }, 401);
        const list = await env.LB.list({ prefix: 'emp:' });
        const rows = (await Promise.all(list.keys.map(async (k) => { const e = (await env.LB.get(k.name, 'json')) as Emp; if (!e || DIRECTORS.includes(e.code)) return null; /* Giám đốc và Kế toán không có mặt trong bảng xếp hạng */ const s = await status(env, e); return { name: e.name, team: e.team, score: s.score, okDays: s.ok, missed: s.missed, eligible: s.missed === 0, me: e.code === me.code, avatar: e.avatar, photo: e.photo, meta: e.meta }; }))).filter((r): r is NonNullable<typeof r> => !!r);
        rows.sort((a, b) => Number(b.eligible) - Number(a.eligible) || b.score - a.score || b.okDays - a.okDays);
        return json({ rows });
      }
      // ---- nội dung học cập nhật hằng ngày (công khai, chỉ đọc) ----
      if (p === '/api/bank' && req.method === 'GET') { return new Response(JSON.stringify({ questions: await loadBank(env) }), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=300' } }); }
      if (p === '/api/content' && req.method === 'GET') {
        const c = await env.LB.get('content:daily'); return new Response(c || '{}', { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=300' } });
      }
      // ---- quản trị (khoá admin) ----
      if (p.startsWith('/api/admin/')) {
        if (!isAdmin(req, env)) return json({ error: 'Khoá quản trị không đúng.' }, 403);
        // Nạp lịch trực của tháng: { month:'2027-01', plan:{ nv001:{ '2027-01-01':'S', ... } } }. Ghi đè lịch cũ của tháng đó.
        if (p === '/api/admin/schedule' && req.method === 'POST') {
          const b = (await req.json()) as { month?: string; plan?: Sched }; const m = String(b.month || '');
          if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(m) || !b.plan || typeof b.plan !== 'object') return json({ error: 'Cần month (YYYY-MM) và plan.' }, 400);
          const out: Sched = {}; let n = 0;
          for (const [code, days] of Object.entries(b.plan)) { if (!(await env.LB.get(`emp:${normCode(code)}`))) return json({ error: `Không có nhân viên ${code}.` }, 400); const c = normCode(code); out[c] = {}; for (const [d, v] of Object.entries(days || {})) if (d.startsWith(m + '-') && /^\d{4}-\d{2}-\d{2}$/.test(d) && (v === 'S' || v === 'T' || v === 'N')) { out[c][d] = v; n++; } }
          await env.LB.put(`sched:${m}`, JSON.stringify(out)); return json({ ok: true, month: m, employees: Object.keys(out).length, days: n });
        }
        if (p === '/api/admin/schedule' && req.method === 'GET') { const m = url.searchParams.get('month') || shiftDate(0).slice(0, 7); return json({ month: m, plan: await loadSched(env, m) }); }
        if (p === '/api/admin/content' && req.method === 'POST') {
          const c = (await req.json()) as any; const t = (x: unknown, n: number) => String(x ?? '').slice(0, n);
          if (!/^\d{4}-\d{2}-\d{2}$/.test(String(c.date))) return json({ error: 'date không hợp lệ' }, 400);
          const qs = (Array.isArray(c.questions) ? c.questions : []).slice(0, 120).filter((q: any) => q && Array.isArray(q.options) && q.options.length === 4 && Number.isInteger(q.a) && q.a >= 0 && q.a < 4 && q.stem).map((q: any, i: number) => ({ id: `L-${c.date}-${i + 1}`, topic: ['product', 'stage', 'sales', 'taboo', 'season', 'pricing', 'company'].includes(q.topic) ? q.topic : 'season', crop: ['coffee', 'durian', 'pepper', 'all'].includes(q.crop) ? q.crop : 'all', d: Math.min(3, Math.max(1, Number(q.d) || 1)), stem: t(q.stem, 300), options: q.options.map((o: unknown) => t(o, 200)), a: q.a, exp: t(q.exp, 400), status: 'published' }));
          const news = (Array.isArray(c.news) ? c.news : []).slice(0, 6).filter((n: any) => n && n.title && Array.isArray(n.body) && Array.isArray(n.qs)).map((n: any, i: number) => ({ id: `ln-${c.date}-${i + 1}`, title: t(n.title, 140), src: t(n.src, 160), body: n.body.slice(0, 6).map((b: unknown) => t(b, 400)), qs: n.qs.slice(0, 3).filter((x: any) => Array.isArray(x.o) && x.o.length >= 2 && Number.isInteger(x.a)).map((x: any) => ({ s: t(x.s, 240), o: x.o.slice(0, 4).map((o: unknown) => t(o, 160)), a: x.a, e: t(x.e, 300) })) }));
          const doctors = (Array.isArray(c.doctors) ? c.doctors : []).slice(0, 4).filter((d: any) => d && d.title && Array.isArray(d.rounds) && d.rounds.length >= 2).map((d: any, i: number) => ({ id: `ld-${c.date}-${i + 1}`, title: t(d.title, 100), crop: ['coffee', 'durian', 'pepper', 'all'].includes(d.crop) ? d.crop : 'coffee', emoji: t(d.emoji, 4) || '🌿', intro: t(d.intro, 300), rounds: d.rounds.slice(0, 4).filter((r: any) => r && Array.isArray(r.opts) && r.opts.length >= 2).map((r: any) => ({ q: t(r.q, 240), opts: r.opts.slice(0, 4).map((o: any) => ({ t: t(o.t, 260), pts: Math.max(-5, Math.min(10, Number(o.pts) || 0)), fb: t(o.fb, 260) })) })) })).filter((d: any) => d.rounds.length >= 2);
          const taboo = (Array.isArray(c.taboo) ? c.taboo : []).slice(0, 4).filter((x: any) => x && x.title && Array.isArray(x.lines) && x.lines.length >= 4).map((x: any, i: number) => ({ id: `lt-${c.date}-${i + 1}`, title: t(x.title, 100), lines: x.lines.slice(0, 9).map((l: any) => ({ t: t(l.t, 260), bad: !!l.bad, why: t(l.why, 260) })) })).filter((x: any) => x.lines.some((l: any) => l.bad) && x.lines.some((l: any) => !l.bad));
          const npcs = (Array.isArray(c.npcs) ? c.npcs : []).slice(0, 3).filter((n: any) => n && n.name && n.opening).map((n: any, i: number) => ({ id: `lnp-${c.date}-${i + 1}`, name: t(n.name, 40), emoji: t(n.emoji, 4) || '🧑‍🌾', desc: t(n.desc, 240), level: ['Dễ', 'Vừa', 'Khó'].includes(n.level) ? n.level : 'Vừa', opening: t(n.opening, 400) }));
          const prev = (await loadBank(env)).filter((q) => !q.id.startsWith(`L-${c.date}-`));
          const { kept, dropped } = dedupe(qs as Q[], prev);
          qs.length = 0; qs.push(...(kept as any[]));
          const merged = [...prev, ...kept].slice(-BANK_MAX); await env.LB.put(BANK_KEY, JSON.stringify(merged));
          if (!qs.length && !news.length) return json({ error: 'không có nội dung hợp lệ', duplicates: dropped.length, dropped }, 400);
          const season = c.season && typeof c.season === 'object' ? { stage: t(c.season.stage, 120), focus: t(c.season.focus, 400), combo: t(c.season.combo, 120), weather: t(c.season.weather, 300) } : null;
          const out = { date: c.date, updatedAt: new Date().toISOString(), headline: t(c.headline, 200), season, tips: (Array.isArray(c.tips) ? c.tips : []).slice(0, 5).map((x: unknown) => t(x, 240)), questions: qs, news, doctors, taboo, npcs };
          await env.LB.put('content:daily', JSON.stringify(out)); return json({ ok: true, questions: qs.length, news: news.length, duplicates: dropped.length, dropped, bankTotal: merged.length });
        }
        if (p === '/api/admin/archive' && req.method === 'POST') {
          const cur = (await env.LB.get('content:daily', 'json')) as any; const qs: Q[] = Array.isArray(cur?.questions) ? cur.questions : [];
          const prev = await loadBank(env); const have = new Set(prev.map((q) => q.id)); const add = qs.filter((q) => !have.has(q.id));
          const { kept } = dedupe(add, prev); const merged = [...prev, ...kept].slice(-BANK_MAX); await env.LB.put(BANK_KEY, JSON.stringify(merged));
          return json({ ok: true, added: kept.length, bankTotal: merged.length });
        }
        if (p === '/api/admin/employees' && req.method === 'GET') {
          const list = await env.LB.list({ prefix: 'emp:' });
          const emps = await Promise.all(list.keys.map(async (k) => { const e = (await env.LB.get(k.name, 'json')) as Emp; const s = await status(env, e); return { ...pub(e), todayDate: s.today, offToday: s.offToday, day: s.day, ok: s.ok, missed: s.missed, score: s.score, checkins: s.checkins }; }));
          return json({ employees: emps.sort((a, b) => a.name.localeCompare(b.name, 'vi')) });
        }
        const b = (await req.json().catch(() => ({}))) as Record<string, unknown>; const code = normCode(b.code); if (!code) return json({ error: 'Thiếu mã nhân viên.' }, 400);
        const old = (await env.LB.get(`emp:${code}`, 'json')) as Emp | null;
        if (p === '/api/admin/employee') {
          const shift = Math.min(23, Math.max(0, Math.floor(Number(b.shift) || 0))); const off = ((b.off as number[]) || []).map(Number).filter((x) => x >= 0 && x <= 6);
          const e: Emp = old || { code, name: '', team: '', shift, off, leave: [], from: shiftDate(0), salt: '', hash: '', lastTotal: null };
          e.name = clean(b.name, 40) || e.name || code; e.team = clean(b.team, 30) || e.team; e.shift = shift; e.off = off; if (b.ca === 'sang' || b.ca === 'chieu') e.ca = b.ca; else delete e.ca;
          let password: string | undefined;
          if (!old || b.resetPassword) { password = newPw(); e.salt = hex(rand(16).buffer as ArrayBuffer); e.hash = await hashPw(password, e.salt); }
          await env.LB.put(`emp:${code}`, JSON.stringify(e)); return json({ ok: true, employee: pub(e), password });
        }
        if (!old) return json({ error: 'Không có nhân viên này.' }, 404);
        if (p === '/api/admin/leave') { const date = clean(b.date, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ error: 'Ngày không hợp lệ.' }, 400); old.leave = b.remove ? old.leave.filter((d) => d !== date) : Array.from(new Set([...old.leave, date])).sort(); await env.LB.put(`emp:${code}`, JSON.stringify(old)); return json({ ok: true, leave: old.leave }); }
        if (p === '/api/admin/delete') { await env.LB.delete(`emp:${code}`); return json({ ok: true }); }
      }
      return json({ error: 'not found' }, 404);
    } catch (err) { console.error('api error', p, String((err as Error)?.message || err)); const m = String((err as Error)?.message || err); if (/10048|free usage limit|limit for this operation/i.test(m)) return json({ error: 'Hôm nay hệ thống đã hết lượt lưu miễn phí, sẽ tự mở lại lúc 7h sáng mai. Bạn thử lại sau nhé.', quota: true }, 503); return json({ error: 'Lỗi máy chủ.' }, 500); }
  },
};
