import { useState } from 'react';
import { Shell, Done, Plant } from '../ui';
import { DOCTORS } from '../data';
import { useStore } from '../store';
import { guard } from '../game';

export default function Doctor() {
  const s = useStore(); const [ci, setCi] = useState<number | null>(null); const [r, setR] = useState(0); const [pts, setPts] = useState(0); const [fb, setFb] = useState<string | null>(null); const [fin, setFin] = useState(false);
  if (ci === null) return (
    <Shell title="Bác sĩ cây trồng" back>
      <p className="text-sm text-gray-600">Chọn một ca. Mỗi ca có vài vòng: quan sát, chẩn đoán, hướng hỗ trợ, dặn dò.</p>
      {DOCTORS.map((d, i) => <button key={d.id} onClick={() => { setCi(i); setR(0); setPts(0); setFb(null); setFin(false); }} className="card w-full text-left flex items-center gap-3"><span className="text-4xl">{d.emoji}</span><div><b className="text-g-d">{d.title}</b><p className="text-xs text-gray-500">{d.rounds.length} vòng</p></div></button>)}
    </Shell>
  );
  const d = DOCTORS[ci]; const round = d.rounds[r]; const max = d.rounds.length * 10;
  if (fin) return <Shell title={d.title} back><Done title="Hoàn thành ca!" lines={[`${Math.max(0, pts)}/${max} điểm`, 'Nhớ: dinh dưỡng chỉ hỗ trợ, sức cây và chế độ nước mới quyết định.']} /></Shell>;
  return (
    <Shell title={d.title} back>
      <div className="card flex items-center gap-3"><Plant crop={d.crop} stage={3} thirst size={80} /><p className="text-sm">{d.intro}</p></div>
      <p className="text-xs font-bold text-g">Vòng {r + 1}/{d.rounds.length}</p><div className="card"><b>{round.q}</b></div>
      <div className="space-y-2">{round.opts.map((o, i) => <button key={i} disabled={fb !== null} onClick={() => { setPts(pts + o.pts); setFb(o.fb); }} className="opt">{o.t}</button>)}</div>
      {fb && <div className="card rise border-l-8 border-g"><p className="text-sm">{fb}</p><button className="btn-p w-full mt-3" onClick={() => { setFb(null); if (r + 1 < d.rounds.length) setR(r + 1); else { setFin(true); s.bump('doctors'); s.markModule(); s.award({ xp: 15 * d.rounds.length, coins: 8, water: 1 }); } }}>{r + 1 < d.rounds.length ? 'Vòng tiếp' : 'Hoàn thành'}</button></div>}
    </Shell>
  );
}
