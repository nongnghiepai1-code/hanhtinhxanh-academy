import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useStore, plotsUnlocked } from '../store';
import { levelOf, stageOf, shuffle, pickFresh } from '../game';
import { Shell, PlantArt, Plant, Progress, AiCard } from '../ui';
import { Ic } from '../icons';
import { CROPS, Crop, STAGES, STAGE_AT, ITEMS, QUESTIONS } from '../data';

export default function Garden() {
  const s = useStore(); const loc = useLocation(); const nav = useNavigate();
  const [i, setI] = useState<number>((loc.state as any)?.i ?? 0);
  const [rescue, setRescue] = useState<{ qs: typeof QUESTIONS; k: number; ok: number } | null>(null);
  const lv = levelOf(s.xp).level; const unl = plotsUnlocked(lv); const p = s.plots[i]; const st = stageOf(p?.gp || 0);
  const rq = rescue && rescue.qs[rescue.k];
  const msg = p?.crop ? (p.thirst ? 'Cây đang khát, làm bài ôn để cứu cây nhé' : s.water < 1 ? 'Hết nước rồi, học thêm để nhận nhé' : st >= 5 ? 'Cây đã ra trái, thu hoạch thôi!' : 'Cây đang khoẻ, tưới thêm để lớn nhanh nhé') : '';
  return (
    <Shell bare hideNav>
      <div className="pt-5 flex items-start gap-3">
        <button className="iconbtn !w-14 !h-14 shrink-0" onClick={() => nav(-1)} aria-label="Quay lại"><Ic n="left" s={26} /></button>
        <div className="flex-1 min-w-0"><h1 className="text-[36px] font-black text-white leading-tight">{p?.crop ? `Cây ${CROPS[p.crop].name.toLowerCase()}` : 'Ô trống'}</h1><p className="text-lg font-semibold text-gray-500">Ô đất {String(i + 1).padStart(2, '0')}{p?.crop ? ` · ${st >= 3 ? 'Cây trưởng thành' : st >= 1 ? 'Cây non' : 'Hạt giống'}` : ''}</p></div>
      </div>
      {p?.crop && p.thirst && <div className="flex justify-end -mt-2"><span className="pill !px-4 !py-2" style={{ background: '#16404A', color: '#6FD6E8', borderColor: '#1F5A6A' }}><Ic n="drop" s={20} />Đang khát</span></div>}
      <div className="space-y-4">
        <div className="flex gap-2 overflow-x-auto pb-1">{s.plots.slice(0, unl).map((_, k) => <button key={k} onClick={() => { setI(k); setRescue(null); }} className={`pill shrink-0 ${k === i ? 'bg-g text-[#06281F]' : 'bg-white text-g-d'}`}>Ô {k + 1}</button>)}</div>
        {rescue && rq ? (
          <div className="card space-y-3 rise"><b className="text-g-d">Cứu cây: câu {rescue.k + 1}/3 (đúng ≥ 2 để cứu)</b><p className="font-bold">{rq.stem}</p>
            {rq.options.map((o, k) => <button key={k} className="opt" onClick={() => { const ok = rescue.ok + (k === rq.a ? 1 : 0); if (rescue.k === 2) { if (ok >= 2) { s.rescue(i); s.toast('Đã cứu cây! Cây hết khát.'); } else s.toast('Chưa đủ 2 câu đúng, thử lại nhé.'); setRescue(null); } else setRescue({ ...rescue, k: rescue.k + 1, ok }); }}><span className="letter">{String.fromCharCode(65 + k)}</span>{o}</button>)}</div>
        ) : !p.crop ? (
          <div className="card space-y-3"><b className="text-g-d text-lg">Gieo hạt vào ô {i + 1}</b><div className="grid grid-cols-3 gap-2">{(Object.keys(CROPS) as Crop[]).map((c) => <button key={c} onClick={() => s.plant(i, c)} className="card !p-2 flex flex-col items-center gap-1"><div className="rounded-xl overflow-hidden w-full flex justify-center" style={{ background: '#04201A' }}><PlantArt crop={c} stage={4} size={92} /></div><b className="text-xs">{CROPS[c].name}</b></button>)}</div></div>
        ) : (<>
          <div className="rounded-[30px] p-3 space-y-2" style={{ background: 'linear-gradient(180deg,#0F3A30,#0A2923)', border: '1.5px solid #1F5A4A' }}>
            <div className="rounded-[22px] flex items-center justify-center py-2 overflow-hidden" style={{ background: '#04201A' }}><PlantArt crop={p.crop} stage={st} thirst={p.thirst} size={300} /></div>
            <div className="rounded-[20px] px-4 py-3 flex items-center justify-between font-black text-lg" style={{ border: '1.5px solid #1F5A4A', background: 'rgba(5,24,21,.6)' }}><span className="text-white">Giai đoạn: {STAGES[st]}</span><span style={{ color: '#47E0A0' }}>{st < 5 ? `${p.gp}/${STAGE_AT[st + 1]}` : 'Tối đa'}</span></div>
          </div>
          {st < 5 ? <><Progress v={p.gp - STAGE_AT[st]} max={STAGE_AT[st + 1] - STAGE_AT[st]} /><div className="flex justify-between font-semibold text-gray-500 -mt-2"><span>Tiến độ phát triển</span><span className="font-extrabold" style={{ color: '#47E0A0' }}>{Math.round(((p.gp - STAGE_AT[st]) / (STAGE_AT[st + 1] - STAGE_AT[st])) * 100)}%</span></div></> : <p className="font-black text-g text-lg">Đã thu hoạch {p.harvests} lần</p>}
          <AiCard title={p.thirst ? 'Cảnh báo' : 'Gợi ý'}>{msg.replace(', làm bài ôn để cứu cây nhé', '. Làm bài ôn để cứu cây nhé.')}</AiCard>
          {p.thirst ? <button className="btn-a w-full" onClick={() => { const rq3 = pickFresh(QUESTIONS, 3, s.seenQ); s.markSeen(rq3.map((x) => x.id)); setRescue({ qs: rq3, k: 0, ok: 0 }); }}>Cứu cây bằng 3 câu ôn</button> : st >= 5 ? <button className="btn-p w-full" onClick={() => s.harvest(i)}>Thu hoạch</button> : (
            <><h2 className="text-[30px] font-black text-white pt-1">Chăm cây</h2><div className="grid grid-cols-3 gap-3 text-center">
              {([['water', 'drop', 'Tưới', s.water, '#16404A', '#6FD6E8', '#6FD6E8'], ['fert', 'flask', 'Bón', s.fert, '#143A31', '#47E0A0', '#47E0A0'], ['sun', 'sun', 'Phơi nắng', s.sun, '#4A3B22', '#F7C873', '#F7C873']] as const).map(([k, ic, lb, n, bg, col, bc]) => (
                <button key={k} onClick={() => s.care(i, k)} disabled={n < 1} className="card !p-3 !rounded-[26px] pt-5 pb-5 active:scale-95 transition disabled:opacity-50"><span className="mx-auto w-[68px] h-[68px] rounded-2xl flex items-center justify-center mb-2" style={{ background: bg, color: col, border: '1.5px solid #1F5A4A' }}><Ic n={ic} s={34} /></span><b className="block text-[18px] whitespace-nowrap" style={{ color: bc }}>{lb}</b><span className="text-gray-500 font-semibold">{n} còn lại</span></button>
              ))}
            </div></>)}
          
        </>)}
        <div className="card space-y-3"><h3 className="font-black text-g-d text-xl">Cửa hàng vườn</h3>
          <div className="grid grid-cols-2 gap-2">{ITEMS.map((it) => { const own = s.items.includes(it.id); return (
            <div key={it.id} className="rounded-2xl border-2 border-[#235C4C] p-3 text-center"><div className="text-3xl">{it.emoji}</div><b className="text-sm block">{it.name}</b><span className="text-xs text-gray-500">Cấp {it.lv}</span>
              <button disabled={own} onClick={() => s.buy(it.id)} className={`btn-a w-full !py-1.5 mt-1 text-sm ${own ? 'opacity-40' : ''}`}>{own ? 'Đã có' : `${it.price} hạt`}</button></div>); })}</div></div>
      </div>
    </Shell>
  );
}
