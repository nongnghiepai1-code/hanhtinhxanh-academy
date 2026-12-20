import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shell, Done, Plant, Mascot, Segs } from '../ui';
import { MyHero } from '../hero';
import { Ic } from '../icons';
import { DOCTORS } from '../data';
import { useStore } from '../store';

function parseRound(q: string, n: number, total: number) {
  const m = q.match(/^Vòng (\d+): (.*)$/); const body = m ? m[2] : q; const dot = body.indexOf('. ');
  if (dot > 0) return { label: `Vòng ${n}/${total}: ${body.slice(0, dot)}`, ask: body.slice(dot + 2) };
  return { label: `Vòng ${n}/${total}`, ask: body };
}
export default function Doctor() {
  const s = useStore(); const nav = useNavigate(); const [ci, setCi] = useState<number | null>(null); const [r, setR] = useState(0); const [pts, setPts] = useState(0); const [sel, setSel] = useState<number | null>(null); const [fb, setFb] = useState<string | null>(null); const [fin, setFin] = useState(false); const [tip, setTip] = useState(false);
  if (ci === null) return (
    <Shell title="Bác sĩ cây trồng" back>
      <p className="font-semibold text-gray-600">Chọn một ca. Mỗi ca có vài vòng: quan sát, chẩn đoán, hướng hỗ trợ, dặn dò.</p>
      {DOCTORS.map((d, i) => <button key={d.id} onClick={() => { setCi(i); setR(0); setPts(0); setSel(null); setFb(null); setFin(false); }} className="card w-full text-left flex items-center gap-3"><span className="text-4xl">{d.emoji}</span><div><b className="text-g-d text-lg">{d.title}</b><p className="text-sm text-gray-500 font-semibold">{d.rounds.length} vòng</p></div></button>)}
    </Shell>
  );
  const d = DOCTORS[ci]; const round = d.rounds[r]; const max = d.rounds.length * 10; const pr = parseRound(round.q, r + 1, d.rounds.length);
  if (fin) return <Shell title={d.title} back><Done title="Hoàn thành ca!" lines={[`${Math.max(0, pts)}/${max} điểm`, 'Nhớ: dinh dưỡng chỉ hỗ trợ, sức cây và chế độ nước mới quyết định.']} to="/learn/doctor" btn="Chọn ca khác" /></Shell>;
  return (
    <Shell bare hideNav>
      <div className="flex items-center gap-3 pt-2"><button className="iconbtn !w-12 !h-12" onClick={() => setCi(null)} aria-label="Quay lại"><Ic n="left" /></button><h1 className="flex-1 text-center text-2xl font-black text-g-d">Bác sĩ cây trồng</h1><button className="iconbtn !border-0 !shadow-none" onClick={() => setTip(!tip)} aria-label="Trợ giúp"><Ic n="help" s={28} /></button></div>
      {tip && <div className="card text-sm font-bold bg-[#FFF1CC] rise">Gợi ý: hỏi hiện trạng trước, không kết luận bệnh vội và không hứa kết quả tuyệt đối.</div>}
      <div className="flex items-center justify-between"><span className="pill bg-[#DDEFD3] text-g-d"><Ic n="shield" s={18} />{pr.label}</span><span className="font-black">{Math.round((r / d.rounds.length) * 100)}%</span></div>
      <Segs n={d.rounds.length} cur={r} />
      <div className="rounded-[28px] border border-[#F0E6C4] relative flex items-center justify-center h-[250px] overflow-hidden" style={{ background: '#FFF6D8' }}>
        {d.id === 'd1' ? <img src="/img/coffee-yellow.jpg" alt={d.title} className="h-60 object-contain mix-blend-multiply" /> : <Plant crop={d.crop} stage={3} thirst size={210} />}
        <span className="absolute top-3 left-3 w-12 h-12 rounded-2xl bg-white shadow flex items-center justify-center text-g-d"><Ic n="search" s={26} /></span>
        <span className="absolute bottom-2 right-2"><MyHero act={fb ? "cheer" : "idle"} mood={fb ? 'wow' : 'think'} size={56} /></span>
      </div>
      <h2 className="text-[32px] leading-[1.15] font-black text-g-d">{d.title}</h2>
      <p className="text-lg font-extrabold">{pr.ask}</p>
      <div className="space-y-3">{round.opts.map((o, i) => <button key={i} disabled={fb !== null} onClick={() => setSel(i)} className={`opt ${fb !== null ? (o.pts > 0 ? 'ok' : sel === i ? 'bad' : '') : sel === i ? 'sel' : ''}`}><span className="letter">{String.fromCharCode(65 + i)}</span><span className="flex-1">{o.t}</span>{(fb !== null ? o.pts > 0 : sel === i) && <span className="text-g"><Ic n="check" s={22} /></span>}</button>)}</div>
      {fb && <div className="card rise border-l-8 !border-l-g"><p className="font-bold">{fb}</p></div>}
      <div className="fixed bottom-0 inset-x-0 z-30"><div className="mx-auto max-w-[480px] px-5 pb-6 pt-3 bg-gradient-to-t from-cream via-cream to-transparent">
        {fb === null ? <button disabled={sel === null} className="btn-p w-full text-xl !py-4" onClick={() => { const o = round.opts[sel!]; setPts(pts + o.pts); setFb(o.fb); if (o.pts <= 0) s.react('bad'); }}>Xác nhận <Ic n="check" s={24} /></button> :
          <button className="btn-p w-full text-xl !py-4" onClick={() => { setFb(null); setSel(null); if (r + 1 < d.rounds.length) setR(r + 1); else { setFin(true); s.bump('doctors'); s.markModule('doctor'); s.award({ xp: 15 * d.rounds.length, coins: 8, water: 1 }); } }}>{r + 1 < d.rounds.length ? 'Vòng tiếp' : 'Hoàn thành'}</button>}
      </div></div>
    </Shell>
  );
}
