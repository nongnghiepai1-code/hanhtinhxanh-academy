import { STAGE_AT } from './data';
export const need = (L: number) => 100 + 50 * (L - 1) + 10 * (L - 1) ** 2;
export function levelOf(xp: number) { let L = 1, rest = xp; while (rest >= need(L)) { rest -= need(L); L++; } return { level: L, into: rest, next: need(L) }; }
export const stageOf = (gp: number) => { let s = 0; STAGE_AT.forEach((t, i) => { if (gp >= t) s = i; }); return s; };
export const today = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
export const monthKey = () => today().slice(0, 7);
export const dayDiff = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
export const weekKey = () => { const d = new Date(Date.now() + 7 * 3600e3); const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); return d.toISOString().slice(0, 10); };
export const fmt = (n: number) => n.toLocaleString('vi-VN') + 'đ';
export const shuffle = <T,>(a: T[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

// Bộ lọc quy tắc cấm kỵ (DNA)
export const TABOO_TERMS: { re: RegExp; kind: 'cấm' | 'cảnh báo'; hint: string }[] = [
  { re: /trị dứt điểm|dứt điểm/i, kind: 'cấm', hint: 'Dùng "hỗ trợ", "cải thiện", "phòng ngừa".' },
  { re: /đặc trị/i, kind: 'cấm', hint: 'Phân bón không phải thuốc đặc trị.' },
  { re: /cam kết/i, kind: 'cấm', hint: 'Không cam kết kết quả tuyệt đối.' },
  { re: /100\s?%|một trăm phần trăm/i, kind: 'cấm', hint: 'Không dùng tuyên bố tuyệt đối 100%.' },
  { re: /(tăng|nâng)[^.]{0,25}\d+\s?%/i, kind: 'cấm', hint: 'Không cam kết con số % năng suất.' },
  { re: /bảo hành hiệu quả/i, kind: 'cấm', hint: 'Không bảo hành hiệu quả.' },
  { re: /\bdiệt\b/i, kind: 'cấm', hint: 'Dùng "hỗ trợ phòng ngừa".' },
  { re: /số 1|no\.?\s?1|đẳng cấp nhất|tốt nhất|rẻ nhất|hơn hẳn|hơn mọi/i, kind: 'cảnh báo', hint: 'Tránh so sánh tuyệt đối.' },
  { re: /đồ ngu|ngu dốt|đồ quê/i, kind: 'cấm', hint: 'Không dùng ngôn từ xúc phạm.' },
];
export const guard = (text: string) => TABOO_TERMS.filter((t) => t.re.test(text)).map((t) => ({ kind: t.kind, hint: t.hint, match: (text.match(t.re) || [''])[0] }));

// Cấp bậc (danh hiệu) theo cấp độ: mỗi bậc mở thêm quyền lợi và có lễ thăng hạng.
export const RANKS: { at: number; title: string; icon: string; color: string; perk: string }[] = [
  { at: 1, title: 'Hạt giống', icon: '🌰', color: '#8D6E63', perk: 'Bắt đầu hành trình' },
  { at: 2, title: 'Mầm non', icon: '🌱', color: '#66BB6A', perk: 'Mở ô đất thứ 3' },
  { at: 3, title: 'Nông dân tập sự', icon: '🧑‍🌾', color: '#43A047', perk: 'Mở ô đất thứ 4' },
  { at: 5, title: 'Nhà vườn chăm chỉ', icon: '🌿', color: '#2E7D32', perk: 'Mở ô đất thứ 5' },
  { at: 7, title: 'Kỹ thuật viên xanh', icon: '🔬', color: '#0288D1', perk: 'Mở ô đất thứ 6' },
  { at: 10, title: 'Chuyên gia đất khoẻ', icon: '🏅', color: '#F9A825', perk: 'Rương hằng ngày thêm quà' },
  { at: 14, title: 'Cố vấn nhà vườn', icon: '🎖️', color: '#EF6C00', perk: 'Danh hiệu vàng trên bảng xếp hạng' },
  { at: 18, title: 'Đại sứ Hành Tinh Xanh', icon: '👑', color: '#C62828', perk: 'Danh hiệu đại sứ' },
  { at: 25, title: 'Huyền thoại nhà nông', icon: '🌟', color: '#6A1B9A', perk: 'Bậc cao nhất' },
];
export function rankOf(level: number) {
  let i = 0; RANKS.forEach((r, k) => { if (level >= r.at) i = k; });
  return { ...RANKS[i], idx: i, next: RANKS[i + 1] || null };
}
export const streakMult = (streak: number) => (streak >= 14 ? 1.5 : streak >= 7 ? 1.25 : streak >= 3 ? 1.1 : 1);

// Ngẫu nhiên theo ngày: mỗi ngày một bộ khác nhau nhưng cả ngày thì ổn định.
export function dayRand(salt = '') { let h = 2166136261; const k = today() + salt; for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h += 0x6D2B79F5; let t = Math.imul(h ^ (h >>> 15), 1 | h); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const dayShuffle = <T,>(a: T[], salt = '') => { const r = [...a]; const rnd = dayRand(salt); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

// Chọn n câu, ưu tiên câu người chơi CHƯA từng gặp; hết câu mới thì lấy câu gặp lâu nhất (xoay vòng).
// `score`: điểm thấp = ưu tiên hơn. `seen`: id -> số thứ tự lần gặp (nhỏ = cũ).
export function pickFresh<T extends { id: string }>(pool: T[], n: number, seen: Record<string, number>, score: (q: T) => number = () => Math.random()): T[] {
  // Câu mới của hôm nay (cập nhật theo thời điểm hiện tại) được ưu tiên trước; rồi đến câu người chơi chưa từng gặp; hết thì xoay vòng câu gặp lâu nhất.
  const liveNow = (q: T) => (q.id.startsWith('L-' + today()) ? 0 : 1);
  const fresh = pool.filter((q) => !seen[q.id]).sort((a, b) => liveNow(a) - liveNow(b) || score(a) - score(b));
  const old = pool.filter((q) => seen[q.id]).sort((a, b) => seen[a.id] - seen[b.id]);
  const ordered = [...fresh, ...old];
  const top = shuffle(ordered.slice(0, Math.min(ordered.length, fresh.length >= n ? Math.min(fresh.length, n + 3) : n)));
  // Tránh một lượt có nhiều câu cùng khuôn ("Giá lẻ của ...", "Một thùng ... đóng theo quy cách nào?"): mỗi khuôn tối đa 1 câu nếu còn câu khác để chọn.
  const tpl = (q: T) => String((q as any).stem || '').toLowerCase().split(/\s+/).slice(0, 4).join(' ');
  const out: T[] = []; const used = new Set<string>();
  for (const q of [...[...top].sort((a, b) => liveNow(a) - liveNow(b)), ...ordered.slice(top.length)]) { if (out.length >= n) break; const k = tpl(q); if (k && used.has(k)) continue; used.add(k); out.push(q); }
  for (const q of ordered) { if (out.length >= n) break; if (!out.includes(q)) out.push(q); }
  return shuffle(out.slice(0, n));
}

// ===== Bảng XP cố định mỗi ngày (tổng 500). Làm lại chỉ để ôn luyện, không cộng thêm XP. =====
export const XP_CAPS: Record<string, number> = {
  in: 50, quiz: 75, news: 30, season: 30, match: 30, doctor: 30, taboo: 30, role: 30, quote: 30, memory: 30, tf: 30, garden: 30, chest: 25, quest: 50,
};
export const DAY_XP_MAX = Object.values(XP_CAPS).reduce((a, b) => a + b, 0); // 500
/** Số XP thực sự được cộng cho một nguồn, theo phần còn lại của hạn mức ngày. Nguồn lạ = 0. */
export const capXp = (src: string | undefined, by: Record<string, number> | undefined, want: number) => Math.max(0, Math.min(Math.floor(want), (XP_CAPS[src || ''] ?? 0) - ((by || {})[src || ''] || 0)));
/** Suy ra nguồn XP từ trang đang mở (HashRouter): /learn/roleplay -> role ... */
export const srcFromHash = (h: string) => { const p = h.replace(/^#/, '').split('?')[0]; if (p.startsWith('/quiz') || p.startsWith('/path')) return 'quiz'; if (p.startsWith('/garden')) return 'garden'; const m = p.match(/^\/learn\/(\w+)/); if (!m) return undefined; return m[1] === 'roleplay' ? 'role' : m[1]; };
