import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useStore, plotsUnlocked } from '../store';
import { levelOf, stageOf } from '../game';
import { Shell, Plant, Progress, Cu } from '../ui';
import { CROPS, Crop, STAGES, STAGE_AT, ITEMS, QUESTIONS } from '../data';
import { shuffle } from '../game';

export default function Garden() {
  const s = useStore(); const loc = useLocation(); const nav = useNavigate();
  const [i, setI] = useState<number>((loc.state as any)?.i ?? 0);
  const [rescue, setRescue] = useState<{ qs: typeof QUESTIONS; k: number; ok: number } | null>(null);
  const lv = levelOf(s.xp).level; const p = s.plots[i]; const st = stageOf(p?.gp || 0);
  const startRescue = () => setRescue({ qs: shuffle(QUESTIONS).slice(0, 3), k: 0, ok: 0 });
  const rq = rescue && rescue.qs[rescue.k];
  return (
    <Shell title="Khu vườn" back>
      <div className="flex gap-2 overflow-x-auto">{s.plots.slice(0, plotsUnlocked(lv)).map((_, k) => <button key={k} onClick={() => setI(k)} className={`chip !px-4 ${k === i ? '!bg-g text-white' : ''}`}>Ô {k + 1}</button>)}</div>
      {rescue && rq ? (
        <div className="card space-y-3 rise"><b className="text-g-d">Cứu cây: câu {rescue.k + 1}/3 (đúng ≥ 2 để cứu)</b><p className="font-semibold">{rq.stem}</p>
          {rq.options.map((o, k) => <button key={k} className="opt" onClick={() => { const ok = rescue.ok + (k === rq.a ? 1 : 0); if (rescue.k === 2) { if (ok >= 2) { s.rescue(i); s.toast('💧 Đã cứu cây! Cây hết khát.'); } else s.toast('Chưa đủ 2 câu đúng, thử lại nhé.'); setRescue(null); } else setRescue({ ...rescue, k: rescue.k + 1, ok }); }}>{o}</button>)}</div>
      ) : !p.crop ? (
        <div className="card space-y-3"><b className="text-g-d">Gieo hạt vào ô {i + 1}</b><div className="grid grid-cols-3 gap-2">{(Object.keys(CROPS) as Crop[]).map((c) => <button key={c} onClick={() => s.plant(i, c)} className="card !p-2 flex flex-col items-center"><Plant crop={c} stage={3} size={80} /><b className="text-xs">{CROPS[c].name}</b></button>)}</div></div>
      ) : (
        <div className="card space-y-3 text-center">
          <h2 className="font-extrabold text-g-d">Cây {CROPS[p.crop].name} · {STAGES[st]}</h2>
          <div className="flex justify-center"><Plant crop={p.crop} stage={st} thirst={p.thirst} size={190} /></div>
          {st < 5 ? <><Progress v={p.gp - STAGE_AT[st]} max={STAGE_AT[st + 1] - STAGE_AT[st]} /><p className="text-xs text-gray-500">{p.gp}/{STAGE_AT[st + 1]} điểm đến giai đoạn "{STAGES[st + 1]}"</p></> : <p className="font-bold text-g">Cây đã ra trái. Thu hoạch thôi! (Đã thu hoạch {p.harvests} lần)</p>}
          {p.thirst ? <button className="btn-a w-full" onClick={startRescue}>💧 Cứu cây bằng 3 câu ôn</button> : st >= 5 ? <button className="btn-p w-full" onClick={() => s.harvest(i)}>🧺 Thu hoạch</button> : (
            <div className="grid grid-cols-3 gap-2"><button className="btn-s flex-col !gap-0" onClick={() => s.care(i, 'water')}>💧<span className="text-xs">Tưới ({s.water})</span></button><button className="btn-s flex-col !gap-0" onClick={() => s.care(i, 'fert')}>🌿<span className="text-xs">Bón ({s.fert})</span></button><button className="btn-s flex-col !gap-0" onClick={() => s.care(i, 'sun')}>☀️<span className="text-xs">Phơi ({s.sun})</span></button></div>)}
          <p className="text-xs text-gray-500">Mỗi ô nhận tối đa 100 điểm chăm sóc mỗi ngày. Học đúng để nhận thêm nước, phân, nắng.</p>
        </div>
      )}
      <div className="card space-y-3"><h3 className="font-extrabold text-g-d">🏪 Cửa hàng vườn</h3>
        <div className="grid grid-cols-2 gap-2">{ITEMS.map((it) => { const own = s.items.includes(it.id); return (
          <div key={it.id} className="rounded-2xl border-2 border-g/15 p-3 text-center"><div className="text-3xl">{it.emoji}</div><b className="text-sm block">{it.name}</b><span className="text-xs text-gray-500">Cấp {it.lv}</span>
            <button disabled={own} onClick={() => s.buy(it.id)} className={`btn-a w-full !py-1.5 mt-1 text-sm ${own ? 'opacity-40' : ''}`}>{own ? 'Đã có' : `🪙 ${it.price}`}</button></div>); })}</div></div>
      <Cu say="Học đều mỗi ngày là cây sung nhất bà con nhé." />
    </Shell>
  );
}
