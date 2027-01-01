import { QUESTIONS } from '../src/data';
// So sánh câu hỏi theo nội dung để không lưu câu trùng hoặc gần giống.
export type Q = { id: string; stem: string; options: string[]; a: number; [k: string]: unknown };
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const toks = (s: string) => new Set(norm(s).split(' ').filter((w) => w.length > 1));
const jac = (a: Set<string>, b: Set<string>) => { let i = 0; a.forEach((x) => { if (b.has(x)) i++; }); const u = a.size + b.size - i; return u ? i / u : 0; };
type Sig = { stem: string; st: Set<string>; ans: Set<string> };
export const sig = (q: Q): Sig => ({ stem: norm(q.stem), st: toks(q.stem), ans: toks(String(q.options[q.a] ?? '')) });
export const isDup = (a: Sig, b: Sig) => { if (a.stem === b.stem) return true; const s = jac(a.st, b.st); return s >= 0.85 || (s >= 0.55 && jac(a.ans, b.ans) >= 0.5); };

let base: Sig[] | null = null;
export const baseSigs = () => (base ??= QUESTIONS.filter((q) => !q.id.startsWith('L-')).map((q) => sig(q as unknown as Q)));

// Lọc `fresh` khỏi những câu đã có trong kho cố định và kho lưu trữ; trả về câu mới và các câu bị loại.
export function dedupe(fresh: Q[], archive: Q[]) {
  const have: Sig[] = [...baseSigs(), ...archive.map(sig)]; const kept: Q[] = []; const dropped: string[] = [];
  for (const q of fresh) { const s = sig(q); if (have.some((h) => isDup(s, h))) { dropped.push(q.stem.slice(0, 80)); continue; } have.push(s); kept.push(q); }
  return { kept, dropped };
}
