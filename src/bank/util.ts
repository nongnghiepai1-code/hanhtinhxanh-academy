import type { Question } from '../data';
// [chủ đề, cây, độ khó, câu hỏi, ĐÁP ÁN ĐÚNG, sai1, sai2, sai3, giải thích]
export type Row = [string, Question['crop'], number, string, string, string, string, string, string];

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// Đáp án đúng được xếp ở vị trí cố định theo nội dung câu hỏi, nên mọi người thấy cùng một thứ tự và vị trí đáp án phân bố đều.
export function build(rows: Row[], prefix: string): Question[] {
  return rows.map((r, i) => {
    const [topic, crop, d, stem, right, w1, w2, w3, exp] = r;
    const pos = hash(stem) % 4; const wrong = [w1, w2, w3]; const options = [...wrong.slice(0, pos), right, ...wrong.slice(pos)];
    return { id: `${prefix}${String(i + 1).padStart(3, '0')}`, topic, crop, d, stem, options, a: pos, exp, status: 'published' } as Question;
  });
}
