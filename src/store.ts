import { create } from 'zustand';
import type { Avatar, Mood } from './avatar';
import { DEFAULT_AVATAR, isAvatar } from './avatar';
import { persist } from 'zustand/middleware';
import { playUi, playFx, congrats, cheerAnswer, cheerResult } from './sfx';
import { floatText } from './fx';
import { Crop, Question, QUESTIONS, BADGES, ITEMS, REWARDS, TOPICS } from './data';
import { levelOf, stageOf, today, dayDiff, weekKey, monthKey, rankOf, streakMult, capXp, srcFromHash, DAY_XP_MAX } from './game';

export interface Plot { crop: Crop | null; gp: number; thirst: boolean; harvests: number; careDate: string; careToday: number }
export interface PricingRules { tiers: { min: number; pct: number }[]; freeShipMin: number; shipFee: number }
export interface Stats { quizzes: number; quotes: number; tabooPerfect: number; roleBest: number; harvests: number; matches: number; doctors: number; cares: number; practice: number }
export type DayRec = { in: boolean; quiz: boolean; learn: boolean; xp: number };
interface S {
  avatar: Avatar; ciClaimed: string[]; spin: () => number; claimMilestone: (n: number, coins: number) => void; claimMission: (week: string, coins: number) => void; evt: { k: 'ok' | 'bad' | 'done'; t: number } | null; react: (k: 'ok' | 'bad' | 'done') => void; vehicle: number; setVehicle: (v: number) => void; live: any; rankUp: string | null; openChest: () => void; setAvatar: (a: Avatar) => void; act: { kind: 'water' | 'fert' | 'sun' | 'dig' | 'harvest'; plot: number; t: number } | null; facePhoto: string; faceMeta: string; faceThumb: string; sharePhoto: boolean; setFace: (p: string, share: boolean, meta?: string, thumb?: string) => void; flash: { k: Mood; t: number } | null; flashMood: (k: Mood) => void;
  token: string; srv: any; setSrv: (v: any) => void; setSession: (token: string, emp: { code: string; name: string; team: string; director?: boolean }) => void; director: boolean; faceOwner: string; stReady: boolean; stateOwner: string; savedAt: number; applyProfile: (emp: any) => void; logout: () => void; setName: (n: string) => void; seenQ: Record<string, number>; seenN: number; markSeen: (ids: string[]) => void;
  email: string; dayLog: Record<string, DayRec>; checkIn: () => void;
  loggedIn: boolean; mods: Record<string, number>; onboarded: boolean; name: string; team: string; role: 'employee' | 'manager' | 'admin';
  xp: number; weekXp: number; week: string; xpMonth: string; xpHist: Record<string, number>; coins: number; streak: number; longest: number; freeze: number; lastQuiz: string; lastSeen: string;
  water: number; fert: number; sun: number; plots: Plot[]; items: string[]; badges: string[];
  mastery: Record<string, number>; wrong: string[]; stats: Stats;
  daily: { date: string; quiz: boolean; module: boolean; care: number; claimed: string[]; xpBy?: Record<string, number> };
  arcade: { date: string; coins: number; plays: number };
  path: number; custom: Question[]; hidden: string[]; rewardReq: { id: string; reward: string; cost: number; status: 'pending' | 'approved' | 'rejected'; date: string }[];
  pricing: PricingRules; settings: { timer: boolean; hideRank: boolean; reduceMotion: boolean };
  toasts: { id: number; msg: string }[];
  // actions
  login: (email: string) => void;
  onboard: (name: string, team: string, crop: Crop) => void;
  rollover: () => void;
  toast: (msg: string) => void;
  award: (a: { xp?: number; coins?: number; water?: number; fert?: number; sun?: number }, why?: string, src?: string) => void;
  answer: (q: Question, ok: boolean) => void;
  finishQuiz: (correct: number, total: number, practice: boolean) => { counted: boolean };
  markModule: (id?: string) => void;
  bump: (k: keyof Stats, n?: number) => void;
  care: (i: number, kind: 'water' | 'fert' | 'sun') => void;
  plant: (i: number, c: Crop) => void;
  harvest: (i: number) => void;
  rescue: (i: number) => void;
  buy: (id: string) => void;
  redeem: (id: string) => void;
  decide: (id: string, ok: boolean) => void;
  claim: (id: string, coins: number) => void;
  arcadeEnd: (score: number) => void;
  saveQuestion: (q: Question) => void;
  setStatus: (id: string, st: 'draft' | 'review' | 'published') => void;
  setRole: (r: S['role']) => void;
  setPricing: (p: PricingRules) => void;
  setSetting: (k: keyof S['settings'], v: boolean) => void;
  advancePath: (d: number) => void;
  reset: () => void;
  checkBadges: () => void;
}
export const MOD_NAME: Record<string, string> = { quiz: 'Quiz 5 phút', match: 'Ghép đôi', doctor: 'Bác sĩ cây trồng', role: 'Đại lý ảo', taboo: 'Tiểu phẩm Cấm kỵ', season: 'Lịch mùa vụ', quote: 'Thử thách báo giá', news: 'Tin nông sản', memory: 'Lật thẻ trí nhớ', tf: 'Đúng hay Sai?', checkin: 'Điểm danh' };
const emptyPlot = (): Plot => ({ crop: null, gp: 0, thirst: false, harvests: 0, careDate: '', careToday: 0 });
const initial = () => ({
  avatar: DEFAULT_AVATAR as Avatar, facePhoto: '', faceMeta: '', faceThumb: '', flash: null as any, ciClaimed: [] as string[], evt: null as any, vehicle: 0, live: null as any, rankUp: null as any, sharePhoto: false, act: null as any, token: '', director: false, faceOwner: '', stReady: false, stateOwner: '', savedAt: 0, seenQ: {} as Record<string, number>, seenN: 0, srv: null as any, email: '', dayLog: {} as Record<string, DayRec>, loggedIn: false, mods: {} as Record<string, number>, onboarded: false, name: 'Bạn', team: 'Kinh doanh', role: 'employee' as const,
  xp: 0, weekXp: 0, week: weekKey(), xpMonth: monthKey(), xpHist: {}, coins: 20, streak: 0, longest: 0, freeze: 0, lastQuiz: '', lastSeen: today(),
  water: 8, fert: 2, sun: 2, plots: Array.from({ length: 6 }, emptyPlot), items: [] as string[], badges: [] as string[],
  mastery: {} as Record<string, number>, wrong: [] as string[],
  stats: { quizzes: 0, quotes: 0, tabooPerfect: 0, roleBest: 0, harvests: 0, matches: 0, doctors: 0, cares: 0, practice: 0 },
  daily: { date: today(), quiz: false, module: false, care: 0, claimed: [] as string[], xpBy: {} as Record<string, number> },
  arcade: { date: today(), coins: 0, plays: 0 }, path: 0, custom: [] as Question[], hidden: [] as string[], rewardReq: [] as S['rewardReq'],
  pricing: { tiers: [{ min: 1000000, pct: 3 }, { min: 2000000, pct: 5 }], freeShipMin: 1500000, shipFee: 30000 },
  settings: { timer: true, hideRank: false, reduceMotion: false }, toasts: [] as { id: number; msg: string }[],
});
export const plotsUnlocked = (level: number) => (level >= 7 ? 6 : level >= 5 ? 5 : level >= 3 ? 4 : level >= 2 ? 3 : 2);
let tid = 1;
const patchDay = (log: Record<string, DayRec>, t: string, p: Partial<DayRec>, addXp = 0): Record<string, DayRec> => { const c = log[t] || { in: false, quiz: false, learn: false, xp: 0 }; return { ...log, [t]: { ...c, ...p, xp: c.xp + addXp } }; };
export const dayOk = (d?: DayRec) => !!d && d.in && d.quiz && d.learn;
export const useStore = create<S>()(persist((set, get) => ({
  ...initial(),
  toast: (msg) => { const id = tid++; set((s) => ({ toasts: [...s.toasts, { id, msg }] })); setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 2600); },
  setAvatar: (a) => set({ avatar: a }),
  spin: () => {
    if (get().daily.claimed.includes('spin')) return -1;
    const r = Math.random(); const idx = r < 0.25 ? 0 : r < 0.45 ? 1 : r < 0.62 ? 2 : r < 0.77 ? 3 : r < 0.9 ? 4 : r < 0.96 ? 5 : 6;
    set((s) => ({ daily: { ...s.daily, claimed: [...s.daily.claimed, 'spin'] } })); playFx('spin');
    setTimeout(() => {
      if (idx === 0) get().award({ coins: 10 }, '🎡 Trúng 10 hạt'); else if (idx === 1) get().award({ coins: 25 }, '🎡 Trúng 25 hạt'); else if (idx === 2) get().award({ water: 3, coins: 2 }, '🎡 Trúng 3 nước');
      else if (idx === 3) get().award({ fert: 2, coins: 2 }, '🎡 Trúng 2 phân bón'); else if (idx === 4) get().award({ coins: 20 }, '🎡 Trúng 20 hạt');
      else if (idx === 5) { set((s) => ({ freeze: Math.min(2, s.freeze + 1) })); get().toast('🎡 Trúng khiên giữ chuỗi!'); playUi('badge'); }
      else get().toast('🎡 Chúc bạn may mắn lần sau!');
    }, 3300);
    return idx;
  },
  claimMission: (week, coins) => { const k = 'm-' + week; if (get().ciClaimed.includes(k)) return; set((s) => ({ ciClaimed: [...s.ciClaimed, k] })); playUi('unlock'); get().award({ coins }, `Cả công ty hoàn thành nhiệm vụ tuần! +${coins} hạt`); },
  claimMilestone: (n, coins) => { const k = `${today().slice(0, 7)}-${n}`; if (get().ciClaimed.includes(k)) return; set((s) => ({ ciClaimed: [...s.ciClaimed, k] })); playUi('unlock'); get().award({ coins, xp: 0 }, `🎁 Mốc điểm danh ${n} ngày: +${coins} hạt`); },
  react: (k) => set({ evt: { k, t: Date.now() } }),
  setVehicle: (v) => set({ vehicle: v }),
  flashMood: (k) => set({ flash: { k, t: Date.now() } }),
  setFace: (p, share, meta, thumb) => set({ facePhoto: p, sharePhoto: share, faceMeta: p ? (meta ?? get().faceMeta) : '', faceThumb: p ? (thumb ?? get().faceThumb) : '' }),
  setSrv: (v) => { if (v && typeof v.month === 'string' && v.day) set({ srv: v }); }, // bỏ qua phản hồi lỗi để không làm sập giao diện
  setSession: (token, emp) => { const st = get(); const other = !!st.stateOwner && st.stateOwner !== emp.code; const fresh: any = other ? { ...gameInitial(), stateOwner: emp.code, savedAt: 0 } : { stateOwner: emp.code }; set({ ...fresh, director: !!emp.director, token, loggedIn: true, email: emp.code, name: emp.name, team: emp.team, role: 'employee' as const, srv: null }); if (!get().onboarded) get().onboard(emp.name, emp.team, 'coffee'); get().applyProfile(emp); },
  // Nhân vật và ảnh mặt được lưu trên máy chủ: đăng nhập lại hay đổi máy vẫn có. Không lẫn ảnh giữa hai tài khoản dùng chung một máy.
  applyProfile: (emp: any) => set((st) => {
    const hasSrvAvatar = isAvatar(emp.avatar); const mine = !st.faceOwner || st.faceOwner === emp.code; const out: any = { faceOwner: emp.code }; if (!st.stateOwner) out.stateOwner = emp.code;
    if (typeof emp.photo === 'string' && emp.photo && (!st.facePhoto || !mine)) { out.facePhoto = emp.photo; out.faceThumb = emp.photo; out.faceMeta = emp.meta || ''; out.sharePhoto = true; }
    else if (!mine && !emp.photo) { out.facePhoto = ''; out.faceThumb = ''; out.faceMeta = ''; }
    if (hasSrvAvatar && (!mine || JSON.stringify(st.avatar) === JSON.stringify(DEFAULT_AVATAR) || !st.facePhoto && !mine)) out.avatar = emp.avatar;
    else if (!mine) out.avatar = DEFAULT_AVATAR;
    return out;
  }),
  logout: () => { clearTimeout(timer); void sendState(true); ready = false; set({ stReady: false, token: '', director: false, loggedIn: false, srv: null, email: '' }); },
  setName: (n) => set({ name: n }),
  markSeen: (ids) => set((st) => { const q = { ...st.seenQ }; let n = st.seenN; for (const id of ids) q[id] = ++n; return { seenQ: q, seenN: n }; }),
  login: (email) => set((s) => ({ loggedIn: true, email: email.trim().toLowerCase(), name: s.onboarded ? s.name : (email.split('@')[0] || 'Bạn').slice(0, 20) })),
  onboard: (name, team, crop) => set((s) => { const plots = [...s.plots]; plots[0] = { ...emptyPlot(), crop }; return { onboarded: true, name: name || 'Bạn', team, plots }; }),
  rollover: () => set((s) => {
    const t = today(); let { streak, freeze, plots, daily, week, weekXp, arcade } = s; let { xp, xpMonth, xpHist } = s; const mk = monthKey();
    // Sang tháng mới: lưu lại XP tháng cũ rồi đưa kinh nghiệm về 0 để mọi người thi đấu lại từ đầu. Hạt, vật phẩm, huy hiệu, chuỗi ngày được giữ.
    if (!xpMonth) { /* dữ liệu cũ chưa ghi tháng: chỉ giữ phần XP đã kiếm trong tháng hiện tại (theo nhật ký từng ngày), phần còn lại là của tháng trước */ const cur = Object.entries(s.dayLog || {}).filter(([d]) => d.startsWith(mk)).reduce((a, [, v]) => a + ((v as any)?.xp || 0), 0); xpHist = { ...(xpHist || {}), ['truoc-' + mk]: Math.max(0, xp - cur) }; xp = Math.min(xp, cur); weekXp = Math.min(weekXp, xp); xpMonth = mk; } else if (xpMonth !== mk) { xpHist = { ...(xpHist || {}), [xpMonth]: xp }; xp = 0; weekXp = 0; xpMonth = mk; }
    if (daily.date !== t) daily = { date: t, quiz: false, module: false, care: 0, claimed: [], xpBy: {} };
    if (arcade.date !== t) arcade = { date: t, coins: 0, plays: 0 };
    if (week !== weekKey()) { week = weekKey(); weekXp = 0; }
    if (s.lastQuiz) {
      const gap = dayDiff(s.lastQuiz, t);
      if (gap >= 2 && s.lastSeen !== t) {
        const missed = gap - 1;
        if (freeze >= missed) freeze -= missed; else { freeze = 0; streak = 0; }
        plots = plots.map((p) => (p.crop && !p.thirst ? { ...p, thirst: true } : p));
      }
    }
    // Tháng mới có bộ câu hỏi mới: xoá lịch sử "đã gặp" để câu mới được ưu tiên, không mang nợ từ tháng trước.
    const newMonth = !!s.xpMonth && s.xpMonth !== mk;
    return { streak, freeze, plots, daily, week, weekXp, arcade, xp, xpMonth, xpHist, lastSeen: t, ...(newMonth ? { seenQ: {}, seenN: 0 } : {}) };
  }),
  award: (a, why, src) => {
    if (a.xp) { // XP chỉ được cộng theo hạn mức từng mục mỗi ngày (tổng 100), làm lại chỉ để ôn luyện
      const t = today(); const d = get().daily; const by = d.date === t ? d.xpBy || {} : {}; const lm = (globalThis as any).__lastMod as { k: string; at: number } | undefined; // mục vừa hoàn thành (kể cả khi người chơi đã rời trang trong lúc chờ chấm)
      const key = src ?? (lm && Date.now() - lm.at < 5000 ? lm.k : srcFromHash(typeof location !== 'undefined' ? location.hash : ''));
      const g = capXp(key, by, a.xp);
      if (g > 0 && key) set((st) => ({ daily: { ...st.daily, xpBy: { ...(st.daily.date === t ? st.daily.xpBy || {} : {}), [key]: (by[key] || 0) + g } } }));
      if (g < a.xp && Date.now() - ((globalThis as any).__xpFullToast || 0) > 20000) { (globalThis as any).__xpFullToast = Date.now(); get().toast(g === 0 ? '📚 Mục này đã đủ điểm hôm nay. Chơi tiếp để ôn luyện, không cộng thêm XP.' : '✅ Đủ điểm mục này hôm nay rồi!'); }
      a = { ...a, xp: g };
    }
    const m = streakMult(get().streak); if (m > 1 && a.coins) { const b = Math.max(1, Math.round(a.coins * (m - 1))); a = { ...a, coins: a.coins + b }; }
    const before = levelOf(get().xp).level; const dayBefore = get().dayLog[today()]?.xp || 0;
    set((s) => ({ dayLog: patchDay(s.dayLog, today(), {}, a.xp || 0), xp: s.xp + (a.xp || 0), weekXp: s.weekXp + (a.xp || 0), coins: s.coins + (a.coins || 0), water: Math.min(30, s.water + (a.water || 0)), fert: Math.min(15, s.fert + (a.fert || 0)), sun: Math.min(10, s.sun + (a.sun || 0)) }));
    const after = levelOf(get().xp).level;
    if (a.coins || a.xp) { get().react('ok'); playUi('coin'); floatText(`${a.xp ? '+' + a.xp + ' XP' : ''}${a.xp && a.coins ? '  ' : ''}${a.coins ? '+' + a.coins + ' 🪙' : ''}`); }
    const dayAfter = get().dayLog[today()]?.xp || 0; if (dayBefore < DAY_XP_MAX && dayAfter >= DAY_XP_MAX) { setTimeout(() => { playFx('fanfare'); playFx('cheer'); setTimeout(() => playFx('clap'), 900); congrats('full', get().name); }, 900); }
    if (after > before) { setTimeout(() => { playFx('horn'); playFx('cheer'); congrats('level', get().name, after); }, 600); get().toast(`🎉 Lên cấp ${after}! Vườn có thêm ô đất mới.`); get().flashMood('laugh'); setTimeout(() => playUi('level'), 350); if (rankOf(after).idx > rankOf(before).idx) set({ rankUp: rankOf(after).title } as any); }
    if (why) get().toast(why);
    get().checkBadges();
  },
  answer: (q, ok) => { playUi(ok ? 'ok' : 'bad'); cheerAnswer(ok); get().react(ok ? 'ok' : 'bad'); set((s) => {
    const m = s.mastery[q.topic] ?? 50; const nm = Math.round(m + 0.3 * ((ok ? 100 : 0) - m));
    const wrong = ok ? s.wrong.filter((w) => w !== q.id) : Array.from(new Set([...s.wrong, q.id]));
    return { mastery: { ...s.mastery, [q.topic]: nm }, wrong };
  }); },
  finishQuiz: (correct, total, practice) => {
    cheerResult(total ? correct / total : 0, get().name);
    const s = get(); const t = today(); const counted = !practice && s.lastQuiz !== t;
    if (counted) {
      const streak = s.streak + 1;
      let freeze = s.freeze; let bonus = 0;
      if ([7, 21, 50, 100].includes(streak) && freeze < 2) freeze++;
      if ([7, 14, 30].includes(streak)) bonus = streak === 7 ? 30 : streak === 14 ? 60 : 150;
      set((st) => ({ streak, longest: Math.max(st.longest, streak), freeze, lastQuiz: t, dayLog: patchDay(st.dayLog, t, { in: true, quiz: true }), daily: { ...st.daily, quiz: true }, plots: st.plots.map((p) => ({ ...p, thirst: false })) }));
      get().award({ xp: Math.round((75 * correct) / Math.max(1, total)), coins: 5 + bonus, sun: 1, water: 1 }, undefined, 'quiz');
      if ([7, 14, 30, 50, 100].includes(streak)) { playFx('streak'); setTimeout(() => congrats('streak', get().name, streak), 1200); } else if (correct === total) congrats('perfect', get().name);
    } else get().bump('practice');
    if (correct === total) get().award({ fert: 1 });
    get().bump('quizzes'); get().markModule('quiz'); get().checkBadges();
    return { counted };
  },
  checkIn: () => { const t = today(); const st = get(); if (st.token) { void pushCheckin(); return; } if (st.dayLog[t]?.in) return; playUi('checkin'); get().flashMood('happy'); set((x) => ({ dayLog: patchDay(x.dayLog, t, { in: true }) })); get().award({ xp: 5, coins: 2 }, '✅ Điểm danh thành công!'); },
  markModule: (id) => { if (id && id !== 'arcade' && id !== 'quiz') setTimeout(() => { playFx('clap'); setTimeout(() => playFx('whistle'), 450); }, 350); if (id && id !== 'arcade') (globalThis as any).__lastMod = { k: id === 'path' ? 'quiz' : id, at: Date.now() }; if (id && !((get().daily as any).played || []).includes(id) && get().daily.date === today()) get().toast('✅ Đã ghi nhận: ' + (MOD_NAME[id] || 'mục học') + ' hôm nay'); set((s) => ({ dayLog: id && id !== 'quiz' ? patchDay(s.dayLog, today(), { in: true, learn: true }) : s.dayLog, daily: { ...s.daily, module: s.daily.module || (!!id && id !== 'quiz'), played: id ? Array.from(new Set([...((s.daily as any).played || []), id])) : (s.daily as any).played }, mods: id ? { ...s.mods, [id]: (s.mods[id] || 0) + 1 } : s.mods })) },
  bump: (k, n = 1) => set((s) => ({ stats: { ...s.stats, [k]: s.stats[k] + n } })),
  care: (i, kind) => {
    const s = get(); const p = s.plots[i]; if (!p?.crop) return;
    if (p.thirst) return get().toast('Cây đang khát. Làm bài ôn để cứu cây trước nhé.');
    const t = today(); const used = p.careDate === t ? p.careToday : 0;
    if (used >= 100) return get().toast('Ô này đã nhận đủ chăm sóc hôm nay.');
    const cost = { water: 'water', fert: 'fert', sun: 'sun' }[kind] as 'water' | 'fert' | 'sun'; const add = { water: 10, fert: 25, sun: 15 }[kind];
    if (s[cost] < 1) return get().toast('Hết tài nguyên. Học thêm để nhận nhé.');
    set((st) => { const plots = [...st.plots]; plots[i] = { ...p, gp: p.gp + add, careDate: t, careToday: used + add }; return { plots, [cost]: st[cost] - 1, daily: { ...st.daily, care: st.daily.care + 1 } } as Partial<S>; });
    set({ act: { kind, plot: i, t: Date.now() } }); playFx(kind);
    const ns = stageOf(p.gp + add), os = stageOf(p.gp); if (ns > os) get().toast('🌿 Cây đã lên giai đoạn mới!');
    get().bump('cares'); get().checkBadges();
  },
  plant: (i, c) => { playFx('plant'); set({ act: { kind: 'dig', plot: i, t: Date.now() } }); set((s) => { const plots = [...s.plots]; plots[i] = { ...emptyPlot(), crop: c }; return { plots }; }); },
  harvest: (i) => {
    const p = get().plots[i]; if (!p || stageOf(p.gp) < 5) return;
    set({ act: { kind: 'harvest', plot: i, t: Date.now() } });
    const c = 50 + Math.min(100, 10 * (p.harvests + 1));
    set((s) => { const plots = [...s.plots]; plots[i] = { ...p, gp: 500, harvests: p.harvests + 1 }; return { plots }; });
    playFx('harvest'); congrats('harvest', get().name); get().award({ coins: c, xp: 30 }, `🧺 Thu hoạch! +${c} hạt`, 'garden'); get().bump('harvests');
  },
  rescue: (i) => set((s) => { const plots = [...s.plots]; plots[i] = { ...plots[i], thirst: false }; return { plots }; }),
  buy: (id) => {
    playFx('jingle');
    const it = ITEMS.find((x) => x.id === id)!; const s = get();
    if (levelOf(s.xp).level < it.lv) return get().toast(`Cần đạt cấp ${it.lv}.`);
    if (s.coins < it.price) return get().toast('Chưa đủ hạt.');
    if (id === 'freeze') { if (s.freeze >= 2) return get().toast('Đã giữ tối đa 2 khiên.'); set({ coins: s.coins - it.price, freeze: s.freeze + 1 }); return get().toast('🛡️ Đã mua Khiên nước'); }
    if (s.items.includes(id)) return get().toast('Bạn đã có vật phẩm này.');
    set({ coins: s.coins - it.price, items: [...s.items, id] }); get().toast(`Đã mua ${it.name}`);
  },
  redeem: (id) => {
    playFx('sparkle'); setTimeout(() => playFx('harp'), 200);
    const r = REWARDS.find((x) => x.id === id)!; const s = get();
    if (s.coins < r.cost) return get().toast('Chưa đủ hạt để đổi quà.');
    set({ coins: s.coins - r.cost, rewardReq: [{ id: 'rq' + Date.now(), reward: r.name, cost: r.cost, status: 'pending', date: today() }, ...s.rewardReq] });
    get().toast('Đã gửi yêu cầu, chờ admin duyệt.');
  },
  decide: (id, ok) => set((s) => { const r = s.rewardReq.find((x) => x.id === id); return { rewardReq: s.rewardReq.map((x) => (x.id === id ? { ...x, status: ok ? 'approved' : 'rejected' } : x)), coins: !ok && r ? s.coins + r.cost : s.coins }; }),
  openChest: () => {
    if (get().daily.claimed.includes('chest')) return;
    set((s) => ({ daily: { ...s.daily, claimed: [...s.daily.claimed, 'chest'] } }));
    const lv = levelOf(get().xp).level; const r = Math.random(); const big = lv >= 10 ? 15 : 0;
    playFx('chest');
    if (r < 0.1) { set((s) => ({ freeze: Math.min(2, s.freeze + 1) })); get().award({ coins: 25 + big, xp: 25 }, '🎁 Rương hiếm! Nhận 1 khiên giữ chuỗi + hạt', 'chest'); }
    else if (r < 0.45) get().award({ coins: 20 + big, water: 3, xp: 25 }, '🎁 Rương hôm nay: hạt + 3 nước', 'chest');
    else if (r < 0.75) get().award({ coins: 25 + big, fert: 2, xp: 25 }, '🎁 Rương hôm nay: hạt + 2 phân bón', 'chest');
    else get().award({ coins: 30 + big, xp: 25 }, '🎁 Rương hôm nay: hạt + 25 XP', 'chest');
    get().flashMood('wow');
  },
  claim: (id, coins) => { if (get().daily.claimed.includes(id)) return; playFx('jingle'); set((s) => ({ daily: { ...s.daily, claimed: [...s.daily.claimed, id] } })); get().award({ coins, xp: 20 }, `+${coins} hạt nhiệm vụ`, 'quest'); },
  arcadeEnd: (score) => {
    const s = get(); const room = Math.max(0, 20 - s.arcade.coins); const counted = s.arcade.plays < 3;
    const c = counted ? Math.min(room, Math.floor(score / 10)) : 0;
    set({ arcade: { date: today(), coins: s.arcade.coins + c, plays: s.arcade.plays + 1 } });
    if (c) get().award({ coins: c }, `+${c} hạt từ mini-game`); else get().toast(counted ? 'Đã đạt giới hạn hạt hôm nay.' : 'Chơi vui thôi, đã hết lượt tính thưởng.');
  },
  saveQuestion: (q) => set((s) => ({ custom: s.custom.some((c) => c.id === q.id) ? s.custom.map((c) => (c.id === q.id ? q : c)) : [q, ...s.custom] })),
  setStatus: (id, st) => set((s) => { const base = QUESTIONS.find((q) => q.id === id); const cur = s.custom.find((q) => q.id === id) || base; if (!cur) return {}; const next = { ...cur, status: st } as Question; return { custom: s.custom.some((c) => c.id === id) ? s.custom.map((c) => (c.id === id ? next : c)) : [next, ...s.custom] }; }),
  setRole: (role) => set({ role }), setPricing: (pricing) => set({ pricing }),
  setSetting: (k, v) => set((s) => ({ settings: { ...s.settings, [k]: v } })),
  advancePath: (d) => set((s) => ({ path: Math.max(s.path, d) })),
  reset: () => set({ ...initial() }),
  checkBadges: () => {
    const s = get(); const have = new Set(s.badges); const add: string[] = [];
    const chk = (id: string, c: boolean) => { if (c && !have.has(id)) add.push(id); };
    chk('b1', s.stats.quizzes >= 1); chk('b2', s.longest >= 7); chk('b3', (s.mastery.product ?? 0) >= 80); chk('b4', s.stats.quotes >= 5);
    chk('b5', s.stats.tabooPerfect >= 3); chk('b6', s.stats.roleBest >= 80); chk('b7', s.stats.harvests >= 3); chk('b8', s.stats.matches >= 3); chk('b9', s.stats.doctors >= 3); chk('b10', s.stats.cares >= 30);
    if (add.length) { set({ badges: [...s.badges, ...add] }); get().flashMood('shock'); playUi('badge'); add.forEach((id) => get().toast(`🏅 Huy hiệu mới: ${BADGES.find((b) => b.id === id)!.name}`)); }
  },
}), { name: 'htx-academy-v1', version: 3, migrate: (st: any, v: number) => { if (v < 3 && !st?.faceMeta) { st.facePhoto = ''; st.faceMeta = ''; } if (v < 2 && Array.isArray(st?.avatar) && st.avatar[3] === 1) { st.avatar = [...st.avatar]; st.avatar[3] = 0; } return st; }, partialize: (s) => { const { toasts, flash, stReady, srv, ...rest } = s as any; return rest; } }));
export const mergeQuestions = (custom: Question[]) => [...QUESTIONS.filter((b) => !custom.some((c) => c.id === b.id)), ...custom];
export const questionCode = (q: Question, idx: number) => 'Q-' + String(q.id.startsWith('q') ? Number(q.id.slice(1)) : 100 + idx).padStart(4, '0');
export const allQuestions = (s: { custom: Question[]; hidden: string[] }, _base?: Question[]) => mergeQuestions(s.custom).filter((q) => (q.status ?? 'published') === 'published').filter((q) => !s.hidden.includes(q.id));
export { TOPICS };
if ((import.meta as any).env?.DEV) (window as any).__s = useStore;

// Điểm danh: máy chủ ghi ngày giờ thật và kiểm tra khung giờ ca (sáng 06:00–08:00, chiều 14:00–16:00). Ngoài giờ thì không tính công.
export async function pushCheckin() {
  const st = useStore.getState(); if (!st.token) return;
  try {
    const r = await fetch('/api/checkin', { method: 'POST', headers: { authorization: 'Bearer ' + st.token } });
    if (r.status === 401) { st.logout(); return; }
    if (!r.ok) { st.toast('Chưa điểm danh được, thử lại nhé.'); return; }
    const d = await r.json(); const was = !!st.srv?.day?.in; st.setSrv(d);
    if (d.counted) { const t = today(); if (!st.dayLog[t]?.in) { playUi('checkin'); st.flashMood('happy'); useStore.setState((x) => ({ dayLog: patchDay(x.dayLog, t, { in: true }) })); st.award({ xp: 50, coins: 2 }, '✅ Điểm danh thành công! Đã tính công.', 'in'); congrats('checkin', st.name); } else if (!was) st.toast('✅ Đã tính công hôm nay.'); }
    else st.toast('⛔ ' + (d.reason || 'Điểm danh ngoài giờ, không tính công.'));
  } catch { st.toast('Chưa có mạng, hãy bấm điểm danh lại khi có mạng.'); }
}

// ---------- Lưu trạng thái chơi lên máy chủ ----------
const NOSYNC = new Set(['toasts', 'flash', 'evt', 'act', 'rankUp', 'live', 'token', 'srv', 'director', 'loggedIn', 'email', 'name', 'team', 'role', 'facePhoto', 'faceMeta', 'faceThumb', 'sharePhoto', 'faceOwner', 'stReady', 'stateOwner', 'savedAt', 'avatar', 'pricing', 'custom', 'hidden']);
export const gameInitial = () => { const i: any = initial(); const o: any = {}; for (const k of Object.keys(i)) if (!NOSYNC.has(k)) o[k] = i[k]; return o; };
const snap = (st: any) => { const o: any = {}; for (const k of Object.keys(gameInitial())) o[k] = st[k]; return o; };
let ready = false; let lastJson = ''; let timer: any = 0;
// Gói Cloudflare miễn phí chỉ cho ghi 1000 lần/ngày: chỉ gửi khi nội dung thật sự đổi và cách lần trước >= 2 phút (trừ khi đăng xuất).
let sentSig = ''; let sentAt = 0;
const sendState = (keep = false, force = false) => {
  const st = useStore.getState(); if (!st.token || !ready) return Promise.resolve();
  const { savedAt: _s, ...rest } = snap(st) as any; const sig = JSON.stringify(rest); if (!force && sig === sentSig) return Promise.resolve(); if (!force && Date.now() - sentAt < 120000) { clearTimeout(timer); timer = setTimeout(() => void sendState(), 120000 - (Date.now() - sentAt) + 500); return Promise.resolve(); } sentSig = sig; sentAt = Date.now();
  return fetch('/api/state', { method: 'PUT', keepalive: keep, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + st.token }, body: JSON.stringify({ state: snap(st), savedAt: st.savedAt || Date.now() }) }).catch(() => {});
};
// Gọi khi có token (đăng nhập hoặc mở lại trang): lấy bản lưu trên máy chủ, dùng bản mới hơn, rồi bắt đầu lưu tự động.
export async function restoreState(): Promise<void> {
  const st = useStore.getState(); if (!st.token) return; ready = false;
  try {
    const r = await fetch('/api/state', { headers: { authorization: 'Bearer ' + st.token } });
    if (r.status === 401) { st.logout(); return; }
    if (r.ok) { const d = await r.json(); const cur = useStore.getState();
      if (d.state && (d.savedAt || 0) > (cur.savedAt || 0)) { useStore.setState({ ...gameInitial(), ...d.state, savedAt: d.savedAt }); useStore.getState().rollover(); }
    }
  } catch { /* không có mạng: dùng bản trên máy */ }
  lastJson = JSON.stringify(snap(useStore.getState())); ready = true; useStore.setState({ stReady: true });
  if (!useStore.getState().savedAt) useStore.setState({ savedAt: Date.now() }); void sendState();
}
useStore.subscribe((st) => {
  if (!st.token || !ready) return; const j = JSON.stringify(snap(st)); if (j === lastJson) return; lastJson = j;
  useStore.setState({ savedAt: Date.now() }); clearTimeout(timer); timer = setTimeout(() => void sendState(), 120000);
});
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(timer); void sendState(true); } });
export const flushState = () => { clearTimeout(timer); return sendState(false, true); };
