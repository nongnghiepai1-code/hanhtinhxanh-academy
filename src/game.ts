import { STAGE_AT } from './data';
export const need = (L: number) => 100 + 50 * (L - 1) + 10 * (L - 1) ** 2;
export function levelOf(xp: number) { let L = 1, rest = xp; while (rest >= need(L)) { rest -= need(L); L++; } return { level: L, into: rest, next: need(L) }; }
export const stageOf = (gp: number) => { let s = 0; STAGE_AT.forEach((t, i) => { if (gp >= t) s = i; }); return s; };
export const today = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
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
