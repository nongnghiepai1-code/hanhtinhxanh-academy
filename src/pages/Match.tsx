import { playFx } from '../sfx';
import { Ic } from '../icons';
import { useMemo, useState, useEffect } from 'react';
import { Shell, Done } from '../ui';
import { PRODUCTS } from '../data';
import { shuffle, pickFresh } from '../game';
import { useStore } from '../store';

export default function Match() {
  const s = useStore(); const [round, setRound] = useState(0);
  const pairs = useMemo(() => pickFresh(PRODUCTS.map((p) => ({ ...p, id: 'pm:' + p.code })), 5, useStore.getState().seenQ), [round]);
  useEffect(() => { useStore.getState().markSeen(pairs.map((p) => p.id)); }, [pairs]);
  const rights = useMemo(() => shuffle(pairs.map((p) => p.code)), [pairs]);
  const [sel, setSel] = useState<string | null>(null); const [matched, setMatched] = useState<string[]>([]); const [bad, setBad] = useState(0); const [fin, setFin] = useState(false); const [wrongKey, setWrongKey] = useState('');
  const tryR = (code: string) => {
    if (!sel) return s.toast('Chọn sản phẩm bên trái trước nhé.');
    if (sel === code) { playFx('match'); const m = [...matched, code]; setMatched(m); setSel(null);  if (m.length === pairs.length) { s.bump('matches'); s.markModule('match'); s.award({ xp: 30, coins: 5, water: 2 }); setFin(true); } }
    else { s.react('bad'); setBad(bad + 1); setWrongKey(code); setTimeout(() => setWrongKey(''), 400); if (bad + 1 >= 3) s.toast(`Gợi ý: ${PRODUCTS.find((p) => p.code === sel)!.group}`); }
  };
  if (fin) return <Shell title="Ghép đôi" back><Done title="Ghép xong!" lines={[`Sai ${bad} lần`, '+XP · +5 hạt · +2 nước']} /><button className="btn-s w-full" onClick={() => { setRound(round + 1); setMatched([]); setBad(0); setSel(null); setFin(false); }}>Chơi lượt mới</button></Shell>;
  return (
    <Shell title="Ghép đôi Sản phẩm – Công dụng" back>
      <p className="text-sm text-gray-600">Chạm sản phẩm bên trái, rồi chạm đúng công dụng và giai đoạn bên phải.</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">{pairs.map((p) => <button key={p.code} disabled={matched.includes(p.code)} onClick={() => setSel(p.code)} className={`opt text-sm font-bold ${sel === p.code ? '!border-g !bg-g/10' : ''} ${matched.includes(p.code) ? 'opacity-30' : ''}`}>{p.name}</button>)}</div>
        <div className="space-y-2">{rights.map((c) => { const p = pairs.find((x) => x.code === c)!; return <button key={c} disabled={matched.includes(c)} onClick={() => tryR(c)} className={`opt text-xs ${matched.includes(c) ? '!border-g !bg-g/15' : ''} ${wrongKey === c ? 'shake !border-coral' : ''}`}><b>{p.stage}</b><br />{p.benefit}</button>; })}</div>
      </div>
      <p className="text-center text-sm font-semibold">Đã ghép {matched.length}/{pairs.length} · Sai {bad}</p>
    </Shell>
  );
}
