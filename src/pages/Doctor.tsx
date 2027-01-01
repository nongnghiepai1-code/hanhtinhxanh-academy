import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shell, Done, Plant, Mascot, Segs, AiCard } from '../ui';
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
      <div className="flex items-start gap-3 pt-5"><button className="iconbtn !w-14 !h-14 shrink-0" onClick={() => setCi(null)} aria-label="Quay lại"><Ic n="left" s={26} /></button><div className="flex-1 min-w-0"><h1 className="text-[32px] leading-tight font-black text-white">Bác sĩ cây trồng</h1><p className="text-lg font-semibold text-gray-500">{pr.label}</p></div></div>
      <div className="flex justify-end -mt-2"><button onClick={() => setTip(!tip)} className="pill !px-4 !py-2.5" style={{ background: '#143A31', color: '#47E0A0', borderColor: '#1F5A4A' }}><Ic n="spark" s={20} />AI hỗ trợ</button></div>
      <Segs n={d.rounds.length} cur={r} />
      <div className="card !p-3 space-y-3" style={{ borderRadius: 30 }}>
        <div className="rounded-[22px] relative flex items-center justify-center h-[250px] overflow-hidden" style={{ background: '#FFF6E2' }}>
          {d.id === 'd1' ? <img src="/img/ui/sick.jpg" alt={d.title} className="w-full h-full object-cover" /> : <Plant crop={d.crop} stage={3} thirst size={210} />}
          <i className="absolute left-4 top-4 w-9 h-9 border-l-4 border-t-4" style={{ borderColor: '#3BE3A4' }} /><i className="absolute right-4 top-4 w-9 h-9 border-r-4 border-t-4" style={{ borderColor: '#3BE3A4' }} /><i className="absolute left-4 bottom-4 w-9 h-9 border-l-4 border-b-4" style={{ borderColor: '#3BE3A4' }} /><i className="absolute right-4 bottom-4 w-9 h-9 border-r-4 border-b-4" style={{ borderColor: '#3BE3A4' }} />
          <i className="absolute inset-x-8 top-1/2 h-[2px]" style={{ background: '#3BE3A4' }} />
        </div>
        <h2 className="text-[26px] leading-[1.15] font-black text-white text-center pb-1">{d.title}</h2>
      </div>
      <AiCard raw title="AI hỗ trợ quan sát">{tip ? 'Hỏi hiện trạng trước, không kết luận bệnh vội và không hứa kết quả tuyệt đối.' : 'Triệu chứng có nhiều nguyên nhân. Cần kiểm tra thêm bộ rễ, đất và chế độ nước.'}</AiCard>
      <p className="text-[26px] leading-tight font-black text-white">{pr.ask}</p>
      <div className="space-y-3">{round.opts.map((o, i) => <button key={i} disabled={fb !== null} onClick={() => setSel(i)} className={`opt ${fb !== null ? (o.pts > 0 ? 'ok' : sel === i ? 'bad' : '') : sel === i ? 'sel' : ''}`}><span className="letter">{String.fromCharCode(65 + i)}</span><span className="flex-1">{o.t}</span>{(fb !== null ? o.pts > 0 : sel === i) && <span className="text-g"><Ic n="check" s={22} /></span>}</button>)}</div>
      {fb && <div className="card rise border-l-8 !border-l-g"><p className="font-bold">{fb}</p></div>}
      <div className="fixed bottom-0 inset-x-0 z-30"><div className="mx-auto max-w-[480px] px-5 pb-6 pt-3" style={{ background: 'linear-gradient(0deg,#061814 60%,transparent)' }}>
        {fb === null ? <button disabled={sel === null} className="btn-p w-full text-xl !py-4" onClick={() => { const o = round.opts[sel!]; setPts(pts + o.pts); setFb(o.fb); if (o.pts <= 0) s.react('bad'); }}><Ic n="check" s={24} /> Xác nhận</button> :
          <button className="btn-p w-full text-xl !py-4" onClick={() => { setFb(null); setSel(null); if (r + 1 < d.rounds.length) setR(r + 1); else { setFin(true); s.bump('doctors'); s.markModule('doctor'); s.award({ xp: 15 * d.rounds.length, coins: 8, water: 1 }); } }}>{r + 1 < d.rounds.length ? 'Vòng tiếp' : 'Hoàn thành'}</button>}
      </div></div>
    </Shell>
  );
}
