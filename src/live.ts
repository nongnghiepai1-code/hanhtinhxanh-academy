import { QUESTIONS, NEWS, DOCTORS, TABOO_SETS, NPCS, Question } from './data';
import { dayRand } from './game';
import { useStore } from './store';

export interface Live { date: string; updatedAt?: string; headline?: string; season?: { stage: string; focus: string; combo: string; weather: string } | null; tips?: string[] }

// Tải nội dung do Claude cập nhật mỗi ngày (giá, thời tiết, mùa vụ, câu hỏi mới) rồi trộn vào kho câu hỏi và bản tin.
export async function loadLive() {
  try {
    const r = await fetch('/api/content'); if (!r.ok) return;
    const c: any = await r.json(); if (!c || !c.date) return;
    for (let i = QUESTIONS.length - 1; i >= 0; i--) if (QUESTIONS[i].id.startsWith('L-')) QUESTIONS.splice(i, 1);
    for (let i = NEWS.length - 1; i >= 0; i--) if (NEWS[i].id.startsWith('ln-')) NEWS.splice(i, 1);
    // kho lưu trữ: mọi câu hằng ngày từ trước đến nay (không bị xóa), cộng câu của hôm nay
    let archive: Question[] = []; try { const b = await fetch('/api/bank'); if (b.ok) archive = ((await b.json()).questions || []) as Question[]; } catch { /* dùng câu hôm nay */ }
    const seenIds = new Set<string>(); const daily = [...((c.questions || []) as Question[]), ...archive].filter((q) => (seenIds.has(q.id) ? false : (seenIds.add(q.id), true)));
    // Mỗi tháng một bộ câu hỏi mới: khi bộ mới của tháng đủ dày (từ 60 câu) thì ngừng dùng kho câu cũ cố định.
    const mk = String(c.date).slice(0, 7); const fresh = daily.filter((q) => String(q.id).startsWith('L-' + mk));
    if (fresh.length >= 60) for (let i = QUESTIONS.length - 1; i >= 0; i--) if (!QUESTIONS[i].id.startsWith('L-')) QUESTIONS.splice(i, 1);
    QUESTIONS.unshift(...fresh.map((q) => ({ ...q, status: 'published' }) as Question));
    if (c.news?.length) { for (let i = NEWS.length - 1; i >= 0; i--) if (String(NEWS[i].src).includes('minh hoạ')) NEWS.splice(i, 1); NEWS.unshift(...c.news); }
    const swap = (arr: any[], pre: string, add: any[]) => { for (let i = arr.length - 1; i >= 0; i--) if (String(arr[i].id).startsWith(pre)) arr.splice(i, 1); arr.unshift(...(add || [])); };
    swap(DOCTORS as any[], 'ld-', c.doctors); swap(TABOO_SETS as any[], 'lt-', c.taboo); swap(NPCS as any[], 'lnp-', c.npcs);
    // mỗi ngày xoay thứ tự các bài có sẵn để màn hình không lặp lại
    const rot = (arr: any[], pre: string) => { const base = arr.filter((x) => !String(x.id).startsWith(pre)); const live = arr.filter((x) => String(x.id).startsWith(pre)); const k = Math.floor(dayRand('rot' + pre)() * Math.max(1, base.length)); arr.splice(0, arr.length, ...live, ...base.slice(k), ...base.slice(0, k)); };
    rot(DOCTORS as any[], 'ld-'); rot(TABOO_SETS as any[], 'lt-');
    useStore.setState({ live: { date: c.date, updatedAt: c.updatedAt, headline: c.headline, season: c.season, tips: c.tips } as Live } as any);
  } catch { /* offline: dùng kho câu hỏi có sẵn */ }
}
