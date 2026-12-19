import { useMemo, useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useStore, allQuestions } from '../store';
import { QUESTIONS, Question, TOPICS } from '../data';
import { shuffle } from '../game';
import { Shell, Progress, Mascot } from '../ui';

function pick(all: Question[], mastery: Record<string, number>, wrong: string[], topic?: string) {
  let pool = topic ? all.filter((q) => q.topic === topic) : all;
  if (topic && pool.length < 5) pool = all;
  const n = topic ? 3 : 5;
  const score = (q: Question) => (mastery[q.topic] ?? 50) + (wrong.includes(q.id) ? -40 : 0) + Math.random() * 40;
  const sorted = [...pool].sort((a, b) => score(a) - score(b));
  return shuffle(sorted.slice(0, Math.min(n + 3, sorted.length))).slice(0, n);
}
export default function Quiz() {
  const s = useStore(); const [sp] = useSearchParams(); const path = Number(sp.get('day') || 0); const topic = sp.get('topic') || undefined;
  const base = useMemo(() => allQuestions(s, QUESTIONS), []);
  const qs = useMemo(() => pick(base, s.mastery, s.wrong, topic), []);
  const practice = s.daily.quiz && !path;
  const [k, setK] = useState(0); const [sel, setSel] = useState<number | null>(null); const [ok, setOk] = useState(0); const [t, setT] = useState(20); const [done, setDone] = useState<null | { counted: boolean }>(null); const [wrongList, setWrongList] = useState<Question[]>([]);
  const opts = useMemo(() => qs.map((q) => shuffle(q.options.map((o, i) => ({ o, i })))), [qs]);
  const q = qs[k];
  useEffect(() => { if (!s.settings.timer || sel !== null || done) return; if (t <= 0) { choose(-1); return; } const id = setTimeout(() => setT((x) => x - 1), 1000); return () => clearTimeout(id); }, [t, sel, done]);
  function choose(orig: number) {
    if (sel !== null) return; setSel(orig); const good = orig === q.a; s.answer(q, good);
    if (good) { setOk((x) => x + 1); s.award({ xp: 10 + 2 * (q.d - 1) + (20 - t >= 12 ? 2 : 0), water: 1 }); } else setWrongList((w) => [...w, q]);
  }
  function next() {
    if (k + 1 < qs.length) { setK(k + 1); setSel(null); setT(20); return; }
    if (path) { s.advancePath(path); s.markModule(); s.award({ xp: 25, coins: 10 }); setDone({ counted: false }); return; }
    const r = s.finishQuiz(ok, qs.length, practice); setDone(r);
  }
  if (done) return (
    <Shell title="Tổng kết" hideNav><div className="card text-center space-y-3 pop"><Mascot mood={ok >= 3 ? 'cheer' : 'happy'} size={110} />
      <h2 className="text-xl font-extrabold text-g-d">{path ? `Xong bài ngày ${path}!` : done.counted ? 'Hôm nay vườn đã được chăm đủ!' : 'Luyện tập xong!'}</h2>
      <p className="text-3xl font-extrabold">{ok}/{qs.length} câu đúng</p>
      {path ? <p className="font-semibold">+25 XP · +10 hạt</p> : done.counted ? <p className="font-semibold">🔥 Chuỗi {s.streak} ngày · +5 hạt · +1 nắng</p> : <p className="font-semibold text-gray-500">Lượt luyện tập không tính chuỗi ngày.</p>}
      {wrongList.length > 0 && <div className="text-left space-y-2"><b className="text-g-d">Câu cần ôn lại</b>{wrongList.map((w) => <div key={w.id} className="bg-cream rounded-xl p-3 text-sm"><b>{w.stem}</b><p className="text-g-d mt-1">✓ {w.options[w.a]}</p><p className="text-gray-600">{w.exp}</p></div>)}</div>}
      <Link to="/" className="btn-p w-full">Về vườn</Link><Link to={path ? '/path' : '/learn'} className="btn-s w-full">{path ? 'Về lộ trình' : 'Học tiếp'}</Link></div></Shell>
  );
  if (!q) return <Shell title="Quiz" back><p>Chưa có câu hỏi.</p></Shell>;
  return (
    <Shell title={path ? `Lộ trình · Ngày ${path}` : practice ? 'Luyện tập' : 'Quiz 5 phút'} back hideNav>
      <div className="flex items-center gap-3"><div className="flex-1"><Progress v={k + (sel !== null ? 1 : 0)} max={qs.length} /></div>{s.settings.timer && <div className={`w-11 h-11 rounded-full flex items-center justify-center font-extrabold border-4 ${t <= 5 ? 'border-coral text-coral' : 'border-amber text-amber'}`}>{t}</div>}</div>
      <p className="text-xs font-bold text-g">Câu {k + 1}/{qs.length} · {TOPICS[q.topic]}</p>
      <div className="card"><p className="text-lg font-bold leading-snug">{q.stem}</p></div>
      <div className="space-y-2">{opts[k].map(({ o, i }) => { const show = sel !== null; const right = i === q.a; const mine = i === sel;
        return <button key={i} disabled={show} onClick={() => choose(i)} className={`opt ${show && right ? '!border-g !bg-g/15' : ''} ${show && mine && !right ? '!border-coral !bg-coral/15 shake' : ''}`}>{o}</button>; })}</div>
      {sel !== null && <div className={`rise card border-l-8 ${sel === q.a ? 'border-g' : 'border-coral'}`}><b className={sel === q.a ? 'text-g' : 'text-coral'}>{sel === q.a ? 'Chuẩn rồi bà con!' : sel === -1 ? 'Hết giờ rồi nè.' : 'Chưa đúng rồi, xem lại một chút nhé.'}</b><p className="text-sm mt-1"><b>Vì sao?</b> {q.exp}</p><button className="btn-p w-full mt-3" onClick={next}>{k + 1 < qs.length ? 'Tiếp' : 'Xem kết quả'}</button></div>}
    </Shell>
  );
}
