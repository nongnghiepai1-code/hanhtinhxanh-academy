// Cloudflare Worker: bảng xếp hạng chung (KV). Ngày do SERVER quyết định, không tin ngày của máy khách.
interface Env { LB: KVNamespace; ASSETS: Fetcher }
const vnDate = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
const json = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
type Day = { in: boolean; quiz: boolean; learn: boolean; xp: number };
type Rec = { name: string; team: string; days: Record<string, Day> };
const DAY_XP_CAP = 400;
const CONTEST_START = '2026-12-19'; // ngày bắt đầu giải; các ngày trước đó không tính là bỏ lỡ
const clean = (s: unknown, n: number) => String(s ?? '').replace(/[<>]/g, '').trim().slice(0, n);

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    const today = vnDate(); const month = today.slice(0, 7);
    try {
      if (url.pathname === '/api/sync' && req.method === 'POST') {
        const b = (await req.json()) as { email?: string; name?: string; team?: string; today?: Day };
        const email = clean(b.email, 80).toLowerCase();
        if (!email || !b.today) return json({ error: 'bad request' }, 400);
        const key = `u:${month}:${email}`;
        const rec: Rec = (await env.LB.get(key, 'json')) || { name: '', team: '', days: {} };
        rec.name = clean(b.name, 30) || email.split('@')[0]; rec.team = clean(b.team, 30);
        const prev = rec.days[today] || { in: false, quiz: false, learn: false, xp: 0 };
        // chỉ ghi nhận cho ngày hôm nay (giờ server); chỉ cho phép tăng, không giảm
        rec.days[today] = { in: prev.in || !!b.today.in, quiz: prev.quiz || !!b.today.quiz, learn: prev.learn || !!b.today.learn, xp: Math.min(DAY_XP_CAP, Math.max(prev.xp, Math.floor(Number(b.today.xp) || 0))) };
        await env.LB.put(key, JSON.stringify(rec), { expirationTtl: 60 * 86400 });
        return json({ ok: true, today });
      }
      if (url.pathname === '/api/leaderboard') {
        const list = await env.LB.list({ prefix: `u:${month}:` });
        const rows = await Promise.all(list.keys.map(async (k) => ({ id: k.name.slice(`u:${month}:`.length), rec: (await env.LB.get(k.name, 'json')) as Rec })));
        const dom = Number(today.slice(8)); // số ngày đã qua trong tháng (gồm hôm nay)
        const out = rows.map(({ id, rec }) => {
          let score = 0, ok = 0, missed = 0;
          for (let d = 1; d <= dom; d++) {
            const key = `${month}-${String(d).padStart(2, '0')}`; if (key < CONTEST_START) continue;
            const day = rec.days[key];
            const good = !!day && day.in && day.quiz && day.learn;
            if (good) { ok++; score += day.xp; } else if (d < dom) missed++;
          }
          return { id: id.replace(/^(.).*(@.*)$/, '$1***$2'), name: rec.name, team: rec.team, score, okDays: ok, missed, eligible: missed === 0 };
        }).sort((a, b) => Number(b.eligible) - Number(a.eligible) || b.score - a.score || b.okDays - a.okDays);
        return json({ month, today, dom, rows: out });
      }
      return json({ error: 'not found' }, 404);
    } catch (e) { return json({ error: 'server' }, 500); }
  },
};
