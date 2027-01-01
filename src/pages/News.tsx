import { useState } from 'react';
import { Ic } from '../icons';
import { Shell, Done } from '../ui';
import { NEWS } from '../data';
import { useStore } from '../store';

export default function News() {
  const s = useStore(); const [i, setI] = useState<number | null>(null); const [step, setStep] = useState(0); const [ok, setOk] = useState(0); const [sel, setSel] = useState<number | null>(null); const [fin, setFin] = useState(false);
  if (i === null) return <Shell title="Tin nông sản 3 phút" back>{NEWS.map((n, k) => <button key={n.id} onClick={() => { setI(k); setStep(0); setOk(0); setSel(null); setFin(false); }} className="card w-full text-left"><b className="text-g-d">{n.title}</b><p className="text-xs text-gray-500">{n.src}</p></button>)}</Shell>;
  const n = NEWS[i];
  if (fin) return <Shell title="Tin nông sản" back><Done title="Xong bản tin!" lines={[`Đúng ${ok}/${n.qs.length} câu`]} /></Shell>;
  return (
    <Shell title="Tin nông sản 3 phút" back>
      {step === 0 ? <div className="card space-y-2"><h2 className="font-extrabold text-g-d">{n.title}</h2><p className="text-xs text-gray-500">{n.src}</p>{n.body.map((b, k) => <p key={k} className="text-sm">• {b}</p>)}<button className="btn-p w-full" onClick={() => setStep(1)}>Trả lời {n.qs.length} câu hỏi</button></div> : (
        <div className="space-y-3"><div className="card font-bold">{n.qs[step - 1].s}</div>{n.qs[step - 1].o.map((o, k) => <button key={k} disabled={sel !== null} onClick={() => { setSel(k); if (k === n.qs[step - 1].a) setOk(ok + 1); }} className={`opt ${sel !== null && k === n.qs[step - 1].a ? '!border-g !bg-g/15' : ''} ${sel === k && k !== n.qs[step - 1].a ? '!border-coral' : ''}`}>{o}</button>)}
          {sel !== null && <button className="btn-p w-full" onClick={() => { setSel(null); if (step < n.qs.length) setStep(step + 1); else { setFin(true); s.markModule('news'); s.award({ xp: 30, coins: 5 }); } }}>{step < n.qs.length ? 'Câu tiếp' : 'Hoàn thành'}</button>}</div>)}
    </Shell>
  );
}
