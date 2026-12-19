import { useEffect, useRef, useState } from 'react';
import { Shell } from '../ui';
import { useStore } from '../store';

type Fruit = { id: number; x: number; y: number; bad: boolean; v: number };
function Harvest({ onEnd }: { onEnd: (n: number) => void }) {
  const [fruits, setFruits] = useState<Fruit[]>([]); const [score, setScore] = useState(0); const [t, setT] = useState(45); const id = useRef(0); const sc = useRef(0);
  useEffect(() => { const sp = setInterval(() => setFruits((f) => [...f, { id: id.current++, x: 5 + Math.random() * 80, y: 0, bad: Math.random() < 0.25, v: 0.7 + Math.random() * 0.8 }]), 650);
    const mv = setInterval(() => setFruits((f) => f.map((x) => ({ ...x, y: x.y + x.v * 2.2 })).filter((x) => x.y < 92)), 50);
    const tm = setInterval(() => setT((x) => x - 1), 1000); return () => { clearInterval(sp); clearInterval(mv); clearInterval(tm); }; }, []);
  useEffect(() => { if (t <= 0) onEnd(sc.current); }, [t]);
  const hit = (f: Fruit) => { setFruits((a) => a.filter((x) => x.id !== f.id)); sc.current = Math.max(0, sc.current + (f.bad ? -10 : 10)); setScore(sc.current); };
  return <div><div className="flex justify-between font-bold mb-2"><span>Điểm {score}</span><span>⏱ {t}s</span></div>
    <div className="relative h-80 rounded-2xl bg-gradient-to-b from-sky/40 to-g-l/50 overflow-hidden touch-none select-none">{fruits.map((f) => <button key={f.id} onPointerDown={() => hit(f)} className="absolute text-3xl" style={{ left: `${f.x}%`, top: `${f.y}%` }}>{f.bad ? '🐛' : '🍈'}</button>)}<div className="absolute bottom-1 inset-x-0 text-center text-4xl">🧺</div></div><p className="text-xs text-gray-500 text-center mt-1">Chạm trái chín 🍈 (+10), tránh trái sâu 🐛 (−10)</p></div>;
}
function Bugs({ onEnd }: { onEnd: (n: number) => void }) {
  const [on, setOn] = useState<number | null>(null); const [score, setScore] = useState(0); const [t, setT] = useState(30); const sc = useRef(0);
  useEffect(() => { const a = setInterval(() => setOn(Math.floor(Math.random() * 9)), 700); const b = setInterval(() => setT((x) => x - 1), 1000); return () => { clearInterval(a); clearInterval(b); }; }, []);
  useEffect(() => { if (t <= 0) onEnd(sc.current); }, [t]);
  return <div><div className="flex justify-between font-bold mb-2"><span>Điểm {score}</span><span>⏱ {t}s</span></div>
    <div className="grid grid-cols-3 gap-3">{Array.from({ length: 9 }, (_, i) => <button key={i} onPointerDown={() => { if (on === i) { sc.current += 10; setScore(sc.current); setOn(null); } }} className="aspect-square rounded-2xl bg-g/20 text-5xl flex items-center justify-center">{on === i ? '🪲' : '🍃'}</button>)}</div><p className="text-xs text-gray-500 text-center mt-2">Bắt sâu trong game, chỉ mang tính giải trí</p></div>;
}
export default function Arcade() {
  const s = useStore(); const [g, setG] = useState<null | 'h' | 'b'>(null); const [last, setLast] = useState<number | null>(null);
  const end = (n: number) => { setLast(n); setG(null); s.markModule('arcade'); s.arcadeEnd(n); };
  return (
    <Shell title="Góc thư giãn" back>
      <div className="card text-sm">Mini-game 1–2 phút. Tối đa 3 lượt/ngày tính thưởng, tối đa 20 hạt/ngày. Hôm nay: {s.arcade.plays}/3 lượt · {s.arcade.coins}/20 hạt.</div>
      {last !== null && !g && <div className="card text-center font-extrabold text-g-d pop">Kết quả: {last} điểm</div>}
      {g === 'h' && <Harvest onEnd={end} />}{g === 'b' && <Bugs onEnd={end} />}
      {!g && <div className="grid grid-cols-2 gap-3"><button className="card text-center active:scale-95" onClick={() => setG('h')}><div className="text-5xl">🧺</div><b className="text-g-d">Hái trái</b></button><button className="card text-center active:scale-95" onClick={() => setG('b')}><div className="text-5xl">🪲</div><b className="text-g-d">Bắt sâu</b></button></div>}
    </Shell>
  );
}
