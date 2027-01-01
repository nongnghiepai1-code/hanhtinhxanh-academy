import { playFx, cheerAnswer } from '../sfx';
import { Ic } from '../icons';
import { useMemo, useState, useEffect } from 'react';
import { Shell, Done } from '../ui';
import { QUESTIONS } from '../data';
import { shuffle, pickFresh } from '../game';
import { useStore } from '../store';

export default function TrueFalse() {
  const s = useStore(); const [round, setRound] = useState(0);
  const items = useMemo(() => { const qs = pickFresh(QUESTIONS.filter((q) => q.status !== 'draft'), 10, useStore.getState().seenQ); return qs.map((q, i) => { const truth = i % 2 === 0 || Math.random() < 0.3; const wrong = shuffle(q.options.map((o, k) => ({ o, k })).filter((x) => x.k !== q.a))[0]; const opt = truth ? q.options[q.a] : wrong.o; return { id: q.id, s: q.stem, o: opt, truth, exp: q.exp }; }); }, [round]);
  useEffect(() => { s.markSeen(items.map((x) => x.id)); }, [items]);
  const [k, setK] = useState(0); const [ok, setOk] = useState(0); const [t, setT] = useState(8); const [fb, setFb] = useState<null | boolean>(null); const [fin, setFin] = useState(false); const [combo, setCombo] = useState(0);
  useEffect(() => { if (fb !== null || fin) return; if (t <= 0) { ans(null); return; } const id = setTimeout(() => setT(t - 1), 1000); return () => clearTimeout(id); }, [t, fb, fin]);
  const ans = (v: boolean | null) => {
    if (fb !== null) return; const good = v === items[k].truth; setFb(good); cheerAnswer(good); if (good) { playFx(combo >= 2 ? 'combo' : 'pop'); setOk(ok + 1); setCombo(combo + 1); s.react('ok');  } else { setCombo(0); s.react('bad'); }
    setTimeout(() => { if (k + 1 < items.length) { setK(k + 1); setFb(null); setT(8); } else { setFin(true); s.markModule('tf'); s.award({ xp: ok + (good ? 1 : 0) >= 8 ? 30 : 12, coins: 4 }); } }, 1500);
  };
  if (fin) return <Shell title="Đúng hay Sai?" back><Done title="Hết giờ rồi!" lines={[`Đúng ${ok}/${items.length} câu`, ok >= 8 ? 'Nhà vườn thông thái!' : 'Ôn thêm rồi chơi lại nhé']} to="/learn/tf" btn="Chơi lại" /></Shell>;
  const it = items[k];
  return (
    <Shell title="Đúng hay Sai?" back>
      <div className="flex justify-between text-sm font-extrabold"><span>Câu {k + 1}/{items.length}</span><span className={t <= 3 ? 'text-coral' : ''}><Ic n="clock" s={16} /> {t}s</span><span className="inline-flex items-center gap-1"><Ic n="flame" s={16} /> Combo {combo}</span></div>
      <div className="xpbar"><i style={{ width: `${(t / 8) * 100}%` }} /></div>
      <div className="card space-y-3 text-center"><p className="font-bold text-gray-600 text-sm">{it.s}</p><p className="text-xl font-black text-g-d leading-snug">“{it.o}”</p>
        {fb !== null && <p className={`text-sm font-bold rise ${fb ? 'text-g' : 'text-coral'}`}>{fb ? 'Chuẩn!' : `Sai rồi. Đáp án: câu này ${it.truth ? 'ĐÚNG' : 'SAI'}.`} {it.exp}</p>}</div>
      <div className="grid grid-cols-2 gap-3"><button disabled={fb !== null} className="btn-p !py-5 text-2xl" onClick={() => ans(true)}>ĐÚNG</button><button disabled={fb !== null} className="btn-a !py-5 text-2xl" onClick={() => ans(false)}>SAI</button></div>
    </Shell>
  );
}
