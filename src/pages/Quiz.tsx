import { useMemo, useState, useEffect, useRef } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useStore, allQuestions } from '../store';
import { QUESTIONS, Question, TOPICS, CROPS } from '../data';
import { shuffle, pickFresh } from '../game';
import { Shell, Segs, Mascot, Plant, AiCard, I3 } from '../ui';
import { MyHero, Celebrate } from '../hero';
import { Ic } from '../icons';

function pick(all: Question[], mastery: Record<string, number>, wrong: string[], seen: Record<string, number>, topic?: string) {
  let pool = topic ? all.filter((q) => q.topic === topic) : all;
  if (topic && pool.length < 5) pool = all;
  const n = topic ? 3 : 5;
  const score = (q: Question) => (mastery[q.topic] ?? 50) + (q.id.startsWith('L-') ? -30 : 0) + Math.random() * 40;
  return pickFresh(pool, n, seen, score);
}
function QImage({ q }: { q: Question }) {
  if (q.crop === 'coffee' || /cà phê/i.test(q.stem)) return <img src="/img/ui/berry.jpg" alt="Cà phê" className="w-full h-[130px] rounded-[22px] object-cover" />;
  if (q.crop === 'durian' || q.crop === 'pepper') return <div className="w-full h-[130px] rounded-[22px] flex items-center justify-center" style={{ background: '#04201A' }}><Plant crop={q.crop} stage={5} size={120} /></div>;
  return <div className="w-full h-[130px] rounded-[22px] flex items-center justify-center overflow-hidden" style={{ background: '#04201A' }}><Mascot size={130} /></div>;
}
const label = (q: Question) => q.crop === 'all' ? TOPICS[q.topic] : `${TOPICS[q.topic]} ${CROPS[q.crop].name.toLowerCase()}`;

export default function Quiz() {
  const s = useStore(); const nav = useNavigate(); const [sp] = useSearchParams(); const path = Number(sp.get('day') || 0); const topic = sp.get('topic') || undefined;
  const qs = useMemo(() => pick(allQuestions(s), s.mastery, s.wrong, s.seenQ, topic), []);
  useEffect(() => { s.markSeen(qs.map((x) => x.id)); }, []);
  const practice = s.daily.quiz && !path;
  const snap = useRef({ xp: s.xp, coins: s.coins, water: s.water });
  const [k, setK] = useState(0); const [sel, setSel] = useState<number | null>(null); const [checked, setChecked] = useState(false); const [ok, setOk] = useState(0); const [t, setT] = useState(20); const [done, setDone] = useState<null | { counted: boolean }>(null); const [wrongList, setWrongList] = useState<Question[]>([]); const [showExp, setShowExp] = useState(false);
  const opts = useMemo(() => qs.map((q) => shuffle(q.options.map((o, i) => ({ o, i })))), [qs]);
  const q = qs[k];
  useEffect(() => { if (!s.settings.timer || checked || done) return; if (t <= 0) { check(-1); return; } const id = setTimeout(() => setT((x) => x - 1), 1000); return () => clearTimeout(id); }, [t, checked, done]);
  function check(pickIdx: number | null = sel) {
    if (checked) return; const choice = pickIdx ?? -1; setSel(choice); setChecked(true); const good = choice === q.a; s.answer(q, good);
    if (good) { setOk((x) => x + 1); s.award({ water: 1 }); } else setWrongList((w) => [...w, q]);
  }
  function next() {
    if (k + 1 < qs.length) { setK(k + 1); setSel(null); setChecked(false); setT(20); return; }
    if (path) { s.advancePath(path); s.markModule('path'); s.award({ xp: 25, coins: 10 }); setDone({ counted: false }); return; }
    setDone(s.finishQuiz(ok, qs.length, practice));
  }
  if (done) {
    const dx = s.xp - snap.current.xp, dc = s.coins - snap.current.coins, dw = Math.max(0, s.water - snap.current.water);
    const stars = Math.round((ok / qs.length) * 5);
    return (
      <Shell bare hideNav>
        <div className="flex items-center justify-between pt-5"><button className="iconbtn !w-14 !h-14" onClick={() => nav('/')} aria-label="Đóng"><Ic n="x" s={26} /></button><span className="pill !px-4 !py-2.5" style={{ background: '#143A31', color: '#47E0A0', borderColor: '#1F5A4A' }}><Ic n="check" s={20} />Hoàn thành</span></div>
        <div className="text-center space-y-3 pop -mt-8">
          <img src="/img/ui/trophy.jpg" alt="" className="mx-auto w-[250px] rounded-[30px]" />
          <div className="flex justify-center items-center gap-2 text-amber text-2xl">{Array.from({ length: 5 }, (_, i) => <span key={i} className={i < stars ? '' : 'opacity-30'}>★</span>)}</div>
          <h2 className="text-[38px] leading-tight font-black text-white">{path ? `Xong bài ngày ${path}!` : done.counted ? <>Hôm nay vườn đã<br /><span style={{ color: '#6BF0B8' }}>được chăm đủ!</span></> : 'Luyện tập xong!'}</h2>
          <p className="text-xl font-extrabold text-gray-500">{ok}/{qs.length} câu đúng</p>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          {[['nexus', `+${dx} XP`, 'Kinh nghiệm', '#143A31', '#47E0A0'], ['coin', `+${dc} hạt`, 'Xu thưởng', '#4A3B22', '#F7C873'], ['drop', `+${dw} nước`, 'Chăm cây', '#16404A', '#6FD6E8']].map(([ic, a, b, bg, col]) => (
            <div key={a} className="card !p-3 space-y-1"><span className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: bg, color: col }}><I3 n={ic} s={46} /></span><p className="font-black text-xl text-g-d">{a}</p><p className="text-sm text-gray-500 font-semibold">{b}</p></div>))}
        </div>
        <div className="rounded-3xl p-4 flex items-center gap-3 border border-[#6B5528]" style={{ background: '#4A3B22' }}>
          <span className="w-14 h-14 rounded-2xl flex items-center justify-center text-[#F7C873]" style={{ background: '#4A3B22' }}><I3 n="flame" s={46} /></span>
          <div className="flex-1"><p className="text-xl font-black text-[#F7C873]">Chuỗi {s.streak} ngày</p><p className="font-semibold text-[#F7C873]">Giữ nhịp học mỗi ngày nhé!</p></div>
          {done.counted && <span className="pill bg-[#4A3B22] text-[#F7C873]">+1 ngày</span>}
        </div>
        <AiCard title="Ôn tập cá nhân">{wrongList.length === 0 ? 'Bạn trả lời đúng hết, tuyệt vời!' : <>Bạn cần ôn lại {wrongList.length} câu. <button className="font-extrabold underline" style={{ color: '#7CF2BF' }} onClick={() => setShowExp(!showExp)}>Xem câu cần ôn ›</button></>}</AiCard>
        {showExp && wrongList.map((w) => <div key={w.id} className="card text-sm"><b className="text-white">{w.stem}</b><p className="text-g-d mt-1 font-bold">✓ {w.options[w.a]}</p><p className="text-gray-600">{w.exp}</p></div>)}
        <Link to="/" className="btn-p w-full text-lg !py-4">Về vườn <Ic n="leaf" s={22} /></Link>
        {path && <Link to="/path" className="btn-s w-full">Về lộ trình</Link>}
      </Shell>
    );
  }
  if (!q) return <Shell title="Quiz" back><p>Chưa có câu hỏi.</p></Shell>;
  const correctPick = checked && sel === q.a;
  return (
    <Shell bare hideNav>
      <div className="flex items-center gap-3 pt-5">
        <button className="iconbtn !w-14 !h-14 shrink-0" onClick={() => nav(-1)} aria-label="Đóng"><Ic n="x" s={26} /></button>
        <div className="flex-1 space-y-2"><p className="font-black text-xl text-white">{path ? `Ngày ${path} · ` : ''}Câu {k + 1}/{qs.length}</p><Segs n={qs.length} cur={k} /></div>
        {s.settings.timer ? <span className="w-[74px] h-[74px] rounded-full flex items-center justify-center text-[30px] font-black shrink-0" style={{ border: `3.5px solid ${t <= 5 ? '#FF8F85' : '#6BF0B8'}`, color: t <= 5 ? '#FF8F85' : '#6BF0B8', background: '#0B2A24' }}>{t}</span> : <span className="w-12" />}
      </div>
      <div className="card !p-4 space-y-3 relative" style={{ borderRadius: 30 }}>
        <span className="pill" style={{ background: '#0F3A30', color: '#47E0A0', borderColor: '#1F5A4A' }}><Ic n="leaf" s={18} />{label(q)}</span>
        <QImage q={q} />
        <h2 className="text-[28px] leading-[1.22] font-black text-white pb-2">{q.stem}</h2>
      </div>
      <div className="space-y-3">{opts[k].map(({ o, i }, idx) => {
        const cls = checked ? (i === q.a ? 'ok' : i === sel ? 'bad shake' : '') : sel === i ? 'sel' : '';
        return <button key={i} disabled={checked} onClick={() => setSel(i)} className={`opt text-lg ${cls}`}><span className="letter">{String.fromCharCode(65 + idx)}</span><span className="flex-1">{o}</span>{(checked ? i === q.a : sel === i) && <span className="text-g"><Ic n="check" s={24} /></span>}</button>; })}</div>
      {!checked && <AiCard title="Gợi ý">Đọc kỹ câu hỏi và chọn đáp án phù hợp nhất nhé.</AiCard>}
      {checked && <div className={`rise card border-l-8 ${correctPick ? '!border-l-g' : '!border-l-coral'}`}><b className={correctPick ? 'text-g' : 'text-coral'}>{correctPick ? 'Chuẩn rồi bà con!' : sel === -1 ? 'Hết giờ rồi nè.' : 'Chưa đúng rồi, xem lại một chút nhé.'}</b><p className="text-sm mt-1"><b>Vì sao?</b> {q.exp}</p></div>}
      <div className="fixed bottom-0 inset-x-0 z-30"><div className="mx-auto max-w-[480px] px-5 pb-6 pt-3" style={{ background: 'linear-gradient(0deg,#061814 60%,transparent)' }}>
        {!checked ? <button disabled={sel === null} onClick={() => check()} className="btn-p w-full text-xl !py-4"><Ic n="check" s={24} /> Kiểm tra đáp án</button> : <button onClick={next} className="btn-p w-full text-xl !py-4">{k + 1 < qs.length ? 'Tiếp' : 'Xem kết quả'} <Ic n="right" s={24} /></button>}
        
      </div></div>
    </Shell>
  );
}
