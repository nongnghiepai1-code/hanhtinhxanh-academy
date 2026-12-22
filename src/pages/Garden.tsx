import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useStore, plotsUnlocked } from '../store';
import { levelOf, stageOf, shuffle, pickFresh } from '../game';
import { Shell, PlantArt, Plant, Progress } from '../ui';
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
      <div className="-mx-5 relative">
        <img src="/img/garden.jpg" alt="Khu vườn" className="w-full h-44 object-cover object-top" />
        <span className="absolute top-4 left-4 pill bg-white/90 text-g-d"><Ic n="leaf" s={18} />Vườn của bạn</span>
      </div>
      <div className="-mx-5 -mt-8 bg-cream rounded-t-[36px] px-5 pt-3 pb-8 relative space-y-4">
        <div className="mx-auto w-12 h-1.5 rounded-full bg-[#D8D6C4]" />
        <div className="flex items-start justify-between">
          <div><p className="eyebrow">Ô đất {String(i + 1).padStart(2, '0')}</p><h1 className="text-4xl font-black text-g-d leading-tight">{p?.crop ? `Cây ${CROPS[p.crop].name.toLowerCase()}` : 'Ô trống'}</h1></div>
          <button className="iconbtn !w-12 !h-12" onClick={() => nav('/')} aria-label="Đóng"><Ic n="x" /></button>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">{s.plots.slice(0, unl).map((_, k) => <button key={k} onClick={() => { setI(k); setRescue(null); }} className={`pill shrink-0 ${k === i ? 'bg-g text-white' : 'bg-white text-g-d border border-[#E7E3CF]'}`}>Ô {k + 1}</button>)}</div>
        {rescue && rq ? (
          <div className="card space-y-3 rise"><b className="text-g-d">Cứu cây: câu {rescue.k + 1}/3 (đúng ≥ 2 để cứu)</b><p className="font-bold">{rq.stem}</p>
            {rq.options.map((o, k) => <button key={k} className="opt" onClick={() => { const ok = rescue.ok + (k === rq.a ? 1 : 0); if (rescue.k === 2) { if (ok >= 2) { s.rescue(i); s.toast('💧 Đã cứu cây! Cây hết khát.'); } else s.toast('Chưa đủ 2 câu đúng, thử lại nhé.'); setRescue(null); } else setRescue({ ...rescue, k: rescue.k + 1, ok }); }}><span className="letter">{String.fromCharCode(65 + k)}</span>{o}</button>)}</div>
        ) : !p.crop ? (
          <div className="card space-y-3"><b className="text-g-d text-lg">Gieo hạt vào ô {i + 1}</b><div className="grid grid-cols-3 gap-2">{(Object.keys(CROPS) as Crop[]).map((c) => <button key={c} onClick={() => s.plant(i, c)} className="card !p-2 flex flex-col items-center"><Plant crop={c} stage={3} size={80} /><b className="text-xs">{CROPS[c].name}</b></button>)}</div></div>
        ) : (<>
          <div className="rounded-[28px] border border-[#F0E6C4] flex flex-col items-center justify-center pt-4 pb-5 relative" style={{ background: '#FFF8E1' }}>
            <PlantArt crop={p.crop} stage={st} thirst={p.thirst} size={230} />
            <span className="absolute bottom-3 pill bg-[#E1F0D5] text-g-d"><Ic n="leaf" s={18} />Giai đoạn: {STAGES[st]}</span>
          </div>
          {st < 5 ? <><div className="flex justify-between font-black text-xl"><span className="text-g-d">Tiến độ phát triển</span><span className="text-g">{p.gp - STAGE_AT[st] < 0 ? 0 : p.gp}/{STAGE_AT[st + 1]}</span></div><Progress v={p.gp - STAGE_AT[st]} max={STAGE_AT[st + 1] - STAGE_AT[st]} /></> : <p className="font-black text-g text-lg">Đã thu hoạch {p.harvests} lần</p>}
          <div className="rounded-2xl px-4 py-4 flex items-center gap-3 font-extrabold" style={{ background: '#E1F2FA', color: '#1E7FA8' }}><Ic n="drop" s={24} />{msg}</div>
          {p.thirst ? <button className="btn-a w-full" onClick={() => { const rq3 = pickFresh(QUESTIONS, 3, s.seenQ); s.markSeen(rq3.map((x) => x.id)); setRescue({ qs: rq3, k: 0, ok: 0 }); }}>Cứu cây bằng 3 câu ôn</button> : st >= 5 ? <button className="btn-p w-full" onClick={() => s.harvest(i)}>Thu hoạch</button> : (
            <div className="grid grid-cols-3 gap-3 text-center">
              {([['water', 'drop', 'Tưới', s.water, '#E1F2FA', '#1E7FA8', '#1E7FA8'], ['fert', 'flask', 'Bón', s.fert, '#F4E7E2', '#2E7D32', '#7a4a3a'], ['sun', 'sun', 'Phơi nắng', s.sun, '#FFF1CC', '#2E7D32', '#9A6B00']] as const).map(([k, ic, lb, n, bg, col, bc]) => (
                <button key={k} onClick={() => s.care(i, k)} className="font-black text-lg text-g-d"><span className="relative mx-auto w-24 h-24 rounded-[28px] flex items-center justify-center mb-1" style={{ background: bg, color: col }}><Ic n={ic} s={42} /><span className="absolute -top-1 -right-1 min-w-7 h-7 px-1 rounded-full bg-white border border-[#E7E3CF] text-sm flex items-center justify-center" style={{ color: bc }}>{n}</span></span>{lb}</button>
              ))}
            </div>)}
          <p className="text-center text-gray-500 font-semibold">Chăm cây mỗi ngày để vườn thêm xanh.</p>
        </>)}
        <div className="card space-y-3"><h3 className="font-black text-g-d text-xl">Cửa hàng vườn</h3>
          <div className="grid grid-cols-2 gap-2">{ITEMS.map((it) => { const own = s.items.includes(it.id); return (
            <div key={it.id} className="rounded-2xl border-2 border-[#EDEBD8] p-3 text-center"><div className="text-3xl">{it.emoji}</div><b className="text-sm block">{it.name}</b><span className="text-xs text-gray-500">Cấp {it.lv}</span>
              <button disabled={own} onClick={() => s.buy(it.id)} className={`btn-a w-full !py-1.5 mt-1 text-sm ${own ? 'opacity-40' : ''}`}>{own ? 'Đã có' : `${it.price} hạt`}</button></div>); })}</div></div>
      </div>
    </Shell>
  );
}
