import { useMemo, useState } from 'react';
import { Ic } from '../icons';
import { Shell } from '../ui';
import { COMBOS } from '../data';
import { shuffle, fmt, dayShuffle, dayRand } from '../game';
import { useStore } from '../store';

export default function Quote() {
  const s = useStore(); const [round, setRound] = useState(0); const r = s.pricing;
  const order = useMemo(() => { const rnd = round === 0 ? dayRand('quote') : Math.random; return (round === 0 ? dayShuffle(COMBOS, 'quote') : shuffle(COMBOS)).slice(0, 2 + Math.floor(rnd() * 2)).map((c) => ({ c, n: 1 + Math.floor(rnd() * 3) })); }, [round]);
  const sub = order.reduce((a, o) => a + o.c.price * o.n, 0);
  const pct = [...r.tiers].sort((a, b) => b.min - a.min).find((t) => sub >= t.min)?.pct ?? 0;
  const disc = Math.round((sub * pct) / 100); const ship = sub >= r.freeShipMin ? 0 : r.shipFee; const total = sub - disc + ship;
  const [v, setV] = useState(''); const [done, setDone] = useState<boolean | null>(null);
  const check = () => { const ok = Number(v.replace(/\D/g, '')) === total; setDone(ok); s.markModule('quote'); if (ok) { s.bump('quotes'); s.award({ xp: 30, coins: 5 }); } else s.award({ xp: 3 }); };
  return (
    <Shell title="Thử thách báo giá" back>
      <div className="card text-sm bg-amber/20"><b>Quy tắc demo (admin chỉnh trong CMS):</b> {r.tiers.map((t) => `đơn từ ${fmt(t.min)} giảm ${t.pct}%`).join('; ')}. Miễn phí ship từ {fmt(r.freeShipMin)}, dưới mức đó phí ship {fmt(r.shipFee)}.</div>
      <div className="card space-y-1"><b className="text-g-d">Khách đặt:</b>{order.map((o) => <p key={o.c.id} className="text-sm">• {o.n} × {o.c.name} ({fmt(o.c.price)})</p>)}</div>
      <p className="font-bold">Tổng cộng khách phải trả (sau chiết khấu, cộng phí ship) là bao nhiêu?</p>
      <input inputMode="numeric" value={v} onChange={(e) => setV(e.target.value)} placeholder="Nhập số tiền (đồng)" className="w-full rounded-2xl border-2 border-g/30 px-4 py-3 text-lg outline-none focus:border-g" />
      {done === null ? <button disabled={!v} className="btn-p w-full disabled:opacity-40" onClick={check}>Kiểm tra</button> : (
        <div className={`card rise border-l-8 ${done ? 'border-g' : 'border-coral'}`}><b>{done ? 'Chuẩn rồi bà con!' : 'Chưa đúng, xem cách tính nhé.'}</b>
          <div className="text-sm mt-2 space-y-1"><p>Tạm tính: {fmt(sub)}</p><p>Chiết khấu {pct}%: −{fmt(disc)}</p><p>Phí ship: {fmt(ship)}</p><p className="font-extrabold text-g-d">Tổng: {fmt(total)}</p></div>
          <button className="btn-p w-full mt-3" onClick={() => { setRound(round + 1); setV(''); setDone(null); }}>Đề mới</button></div>)}
    </Shell>
  );
}
