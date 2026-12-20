import { QUESTIONS, NEWS, Question } from './data';
import { useStore } from './store';

export interface Live { date: string; updatedAt?: string; headline?: string; season?: { stage: string; focus: string; combo: string; weather: string } | null; tips?: string[] }

// Tải nội dung do Claude cập nhật mỗi ngày (giá, thời tiết, mùa vụ, câu hỏi mới) rồi trộn vào kho câu hỏi và bản tin.
export async function loadLive() {
  try {
    const r = await fetch('/api/content'); if (!r.ok) return;
    const c: any = await r.json(); if (!c || !c.date) return;
    for (let i = QUESTIONS.length - 1; i >= 0; i--) if (QUESTIONS[i].id.startsWith('L-')) QUESTIONS.splice(i, 1);
    for (let i = NEWS.length - 1; i >= 0; i--) if (NEWS[i].id.startsWith('ln-')) NEWS.splice(i, 1);
    QUESTIONS.unshift(...((c.questions || []) as Question[]));
    if (c.news?.length) { for (let i = NEWS.length - 1; i >= 0; i--) if (String(NEWS[i].src).includes('minh hoạ')) NEWS.splice(i, 1); NEWS.unshift(...c.news); }
    useStore.setState({ live: { date: c.date, updatedAt: c.updatedAt, headline: c.headline, season: c.season, tips: c.tips } as Live } as any);
  } catch { /* offline: dùng kho câu hỏi có sẵn */ }
}
