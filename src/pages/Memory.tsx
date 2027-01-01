import { playFx } from '../sfx';
import { useMemo, useState, useEffect } from 'react';
import { Shell, Done } from '../ui';
import { PRODUCTS } from '../data';
import { shuffle, pickFresh } from '../game';
import { useStore } from '../store';

export default function Memory() {
  const s = useStore(); const [round, setRound] = useState(0);
  const cards = useMemo(() => { const ps = pickFresh(PRODUCTS.map((p) => ({ ...p, id: 'pm:' + p.code })), 6, useStore.getState().seenQ); return shuffle(ps.flatMap((p) => [{ id: p.code + 'a', k: p.code, t: p.name, kind: 'n' }, { id: p.code + 'b', k: p.code, t: p.group, kind: 'g' }])); }, [round]);
  const [open, setOpen] = useState<string[]>([]); const [got, setGot] = useState<string[]>([]); const [moves, setMoves] = useState(0); const [lock, setLock] = useState(false); const [fin, setFin] = useState(false);
  const flip = (id: string) => {
    if (lock || open.includes(id) || got.includes(cards.find((c) => c.id === id)!.k)) return;
    const o = [...open, id]; setOpen(o);
    if (o.length === 2) {
      setMoves(moves + 1); setLock(true); const [a, b] = o.map((x) => cards.find((c) => c.id === x)!);
      setTimeout(() => {
        if (a.k === b.k) { playFx('match'); const g = [...got, a.k]; setGot(g); s.react('ok');  if (g.length === 6) { s.markModule('memory'); s.award({ xp: Math.min(30, Math.max(12, 42 - moves)), coins: 5 }); setFin(true); } } else s.react('bad');
        setOpen([]); setLock(false);
      }, 750);
    }
  };
  if (fin) return <Shell title="Lật thẻ trí nhớ" back><Done title="Trí nhớ siêu phàm!" lines={[`Xong sau ${moves} lượt lật`, moves <= 9 ? 'Quá đỉnh, gần như không sai lượt nào' : 'Chơi lại để ít lượt hơn nhé']} to="/learn/memory" btn="Chơi lại" /></Shell>;
  return (
    <Shell title="Lật thẻ trí nhớ" back>
      <p className="text-sm text-gray-600">Lật 2 thẻ: tên sản phẩm và nhóm công dụng đúng cặp. Càng ít lượt càng nhiều điểm. <b>Lượt: {moves}</b></p>
      <div className="grid grid-cols-3 gap-2">{cards.map((c) => { const up = open.includes(c.id) || got.includes(c.k); return <button key={c.id} onClick={() => flip(c.id)} className={`aspect-square rounded-2xl p-1.5 text-[12px] font-extrabold flex items-center justify-center text-center transition-transform duration-300 ${up ? (got.includes(c.k) ? 'bg-[#1F6B53] text-white' : c.kind === 'n' ? 'bg-[#4A3B22] text-[#F7C873]' : 'bg-[#16404A] text-[#6FD6E8]') : 'bg-[#1A4A3C] text-[#47E0A0] text-3xl border border-[#2E8A6C]'}`} style={{ transform: up ? 'rotateY(0)' : 'rotateY(180deg)' }}>{up ? c.t : <span style={{ transform: 'scaleX(-1)' }}>🌱</span>}</button>; })}</div>
    </Shell>
  );
}
