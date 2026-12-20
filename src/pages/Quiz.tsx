import { useMemo, useState, useEffect, useRef } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useStore, allQuestions } from '../store';
import { QUESTIONS, Question, TOPICS, CROPS } from '../data';
import { shuffle } from '../game';
import { Shell, Segs, Mascot, Plant } from '../ui';
import { MyHero } from '../hero';
import { Ic } from '../icons';

function pick(all: Question[], mastery: Record<string, number>, wrong: string[], topic?: string) {
  let pool = topic ? all.filter((q) => q.topic === topic) : all;
  if (topic && pool.length < 5) pool = all;
  const n = topic ? 3 : 5;
  const score = (q: Question) => (mastery[q.topic] ?? 50) + (wrong.includes(q.id) ? -40 : 0) + Math.random() * 40;
  const sorted = [...pool].sort((a, b) => score(a) - score(b));
  return shuffle(sorted.slice(0, Math.min(n + 3, sorted.length))).slice(0, n);
}
function QImage({ q }: { q: Question }) {
  if (q.crop === 'coffee' || /cà phê/i.test(q.stem)) return <img src="/img/coffee-branch.jpg" alt="Cà phê" className="h-36 object-contain mix-blend-multiply" />;
  if (q.crop === 'durian' || q.crop === 'pepper') return <Plant crop={q.crop} stage={5} size={140} />;
  return <Mascot size={140} />;
}
const label = (q: Question) => q.crop === 'all' ? TOPICS[q.topic] : `${TOPICS[q.topic]} ${CROPS[q.crop].name.toLowerCase()}`;

export default function Quiz() {
  const s = useStore(); const nav = useNavigate(); const [sp] = useSearchParams(); const path = Number(sp.get('day') || 0); const topic = sp.get('topic') || undefined;
  const qs = useMemo(() => pick(allQuestions(s), s.mastery, s.wrong, topic), []);
  const practice = s.daily.quiz && !path;
  const snap = useRef({ xp: s.xp, coins: s.coins, water: s.water });
  const [k, setK] = useState(0); const [sel, setSel] = useState<number | null>(null); const [checked, setChecked] = useState(false); const [ok, setOk] = useState(0); const [t, setT] = useState(20); const [done, setDone] = useState<null | { counted: boolean }>(null); const [wrongList, setWrongList] = useState<Question[]>([]); const [showExp, setShowExp] = useState(false);
  const opts = useMemo(() => qs.map((q) => shuffle(q.options.map((o, i) => ({ o, i })))), [qs]);
  const q = qs[k];
  useEffect(() => { if (!s.settings.timer || checked || done) return; if (t <= 0) { check(-1); return; } const id = setTimeout(() => setT((x) => x - 1), 1000); return () => clearTimeout(id); }, [t, checked, done]);
  function check(pickIdx: number | null = sel) {
    if (checked) return; const choice = pickIdx ?? -1; setSel(choice); setChecked(true); const good = choice === q.a; s.answer(q, good);
    if (good) { setOk((x) => x + 1); s.award({ xp: 10 + 2 * (q.d - 1) + (20 - t >= 12 ? 2 : 0), water: 1 }); } else setWrongList((w) => [...w, q]);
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
        <div className="flex items-center pt-2"><button className="iconbtn" onClick={() => nav('/')} aria-label="Đóng"><Ic n="x" /></button></div>
        <div className="text-center space-y-3 pop -mt-8">
          <div className="relative mx-auto w-56 h-48 flex items-end justify-center gap-1"><img src="/img/trophy.jpg" alt="Cúp" className="w-36 h-36 rounded-[28px] mix-blend-multiply object-cover" /><MyHero act="cheer" mood={ok / qs.length >= 0.5 ? 'proud' : 'sad'} size={84} /></div>
          <div className="flex justify-center items-center gap-2 text-amber text-2xl">{Array.from({ length: 5 }, (_, i) => <span key={i} className={i < stars ? '' : 'opacity-30'}>★</span>)}</div>
          <h2 className="text-[32px] leading-tight font-black text-g-d">{path ? `Xong bài ngày ${path}!` : done.counted ? <>Hôm nay vườn đã<br />được chăm đủ!</> : 'Luyện tập xong!'}</h2>
          <span className="pill bg-[#DDEFD3] text-g-d text-lg !px-6 !py-2.5"><Ic n="check" s={20} />{ok}/{qs.length} câu đúng</span>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          {[['spark', `+${dx} XP`, 'Kinh nghiệm', '#E3F1DA', '#2E7D32'], ['coin', `+${dc} hạt`, 'Xu thưởng', '#FFF1CC', '#9A6B00'], ['drop', `+${dw} nước`, 'Chăm cây', '#E1F2FA', '#1E7FA8']].map(([ic, a, b, bg, col]) => (
            <div key={a} className="card !p-3 space-y-1"><span className="mx-auto w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: bg, color: col }}><Ic n={ic} s={26} /></span><p className="font-black text-xl text-g-d">{a}</p><p className="text-sm text-gray-500 font-semibold">{b}</p></div>))}
        </div>
        <div className="rounded-3xl p-4 flex items-center gap-3 border border-[#F3DFA6]" style={{ background: '#FFEFC9' }}>
          <span className="w-14 h-14 rounded-2xl flex items-center justify-center text-[#9A6B00]" style={{ background: '#FFE29A' }}><Ic n="flame" s={30} /></span>
          <div className="flex-1"><p className="text-xl font-black text-[#7a5200]">Chuỗi {s.streak} ngày</p><p className="font-semibold text-[#9A6B00]">Giữ nhịp học mỗi ngày nhé!</p></div>
          {done.counted && <span className="pill bg-[#FFE29A] text-[#9A6B00]">+1 ngày</span>}
        </div>
        <div className="card space-y-1">
          <div className="flex items-center justify-between"><b className="text-xl text-g-d">Câu cần ôn lại</b><span className="pill bg-[#F6E4DF] text-[#8A4B3F]">{wrongList.length} câu</span></div>
          {wrongList.length === 0 ? <p className="text-gray-500 font-semibold">Bạn trả lời đúng hết, tuyệt vời!</p> : <>
            <p className="text-gray-500 font-semibold">{wrongList[0].stem}</p>
            <button className="font-extrabold text-g flex items-center gap-1" onClick={() => setShowExp(!showExp)}>Xem giải thích <Ic n="right" s={18} /></button>
            {showExp && wrongList.map((w) => <div key={w.id} className="bg-cream rounded-xl p-3 text-sm mt-2"><b>{w.stem}</b><p className="text-g-d mt-1 font-bold">✓ {w.options[w.a]}</p><p className="text-gray-600">{w.exp}</p></div>)}</>}
        </div>
        <Link to="/" className="btn-p w-full text-lg !py-4">Về vườn <Ic n="leaf" s={22} /></Link>
        {path && <Link to="/path" className="btn-s w-full">Về lộ trình</Link>}
      </Shell>
    );
  }
  if (!q) return <Shell title="Quiz" back><p>Chưa có câu hỏi.</p></Shell>;
  const correctPick = checked && sel === q.a;
  return (
    <Shell bare hideNav>
      <div className="flex items-center gap-3 pt-2">
        <button className="iconbtn !w-12 !h-12" onClick={() => nav(-1)} aria-label="Đóng"><Ic n="x" /></button>
        <p className="flex-1 text-center font-black text-xl text-g-d">{path ? `Ngày ${path} · ` : ''}Câu {k + 1}/{qs.length}</p>
        {s.settings.timer ? <span className={`pill !px-4 !py-2.5 text-xl ${t <= 5 ? 'bg-[#FDECEA] text-coral' : 'bg-[#FFEFC4] text-[#9A6B00]'}`}><Ic n="clock" s={22} />{t}</span> : <span className="w-12" />}
      </div>
      <Segs n={qs.length} cur={k} />
      <div className="rounded-[28px] border border-[#F0E6C4] relative flex items-center justify-center h-[210px] overflow-hidden" style={{ background: '#FFF6DB' }}>
        <QImage q={q} />
        <span className="absolute bottom-0 right-2 pointer-events-none"><MyHero act={checked ? (sel === q.a ? "cheer" : "idle") : "idle"} mood={checked ? (sel === q.a ? 'happy' : 'sad') : t <= 5 ? 'worry' : 'think'} size={58} /></span><span className="absolute bottom-3 left-3 pill bg-[#E1F0D5] text-g-d"><Ic n="book" s={18} />{label(q)}</span>
      </div>
      <h2 className="text-[26px] leading-[1.25] font-black text-g-d">{q.stem}</h2>
      <div className="space-y-3">{opts[k].map(({ o, i }, idx) => {
        const cls = checked ? (i === q.a ? 'ok' : i === sel ? 'bad shake' : '') : sel === i ? 'sel' : '';
        return <button key={i} disabled={checked} onClick={() => setSel(i)} className={`opt text-lg ${cls}`}><span className="letter">{String.fromCharCode(65 + idx)}</span><span className="flex-1">{o}</span>{(checked ? i === q.a : sel === i) && <span className="text-g"><Ic n="check" s={24} /></span>}</button>; })}</div>
      {checked && <div className={`rise card border-l-8 ${correctPick ? '!border-l-g' : '!border-l-coral'}`}><b className={correctPick ? 'text-g' : 'text-coral'}>{correctPick ? 'Chuẩn rồi bà con!' : sel === -1 ? 'Hết giờ rồi nè.' : 'Chưa đúng rồi, xem lại một chút nhé.'}</b><p className="text-sm mt-1"><b>Vì sao?</b> {q.exp}</p></div>}
      <div className="fixed bottom-0 inset-x-0 z-30"><div className="mx-auto max-w-[480px] px-5 pb-6 pt-3 bg-gradient-to-t from-cream via-cream to-transparent">
        {!checked ? <button disabled={sel === null} onClick={() => check()} className="btn-p w-full text-xl !py-4">Kiểm tra <Ic n="check" s={24} /></button> : <button onClick={next} className="btn-p w-full text-xl !py-4">{k + 1 < qs.length ? 'Tiếp' : 'Xem kết quả'} <Ic n="right" s={24} /></button>}
        <p className="text-center text-gray-500 font-semibold mt-2 text-sm">{checked ? '' : 'Chọn một đáp án phù hợp nhất.'}</p>
      </div></div>
    </Shell>
  );
}
