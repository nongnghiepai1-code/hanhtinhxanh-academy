import { useState } from 'react';
import { Ic } from '../icons';
import { Link } from 'react-router-dom';
import { Shell } from '../ui';
import { useStore } from '../store';
import { today } from '../game';
import { MyRide } from '../vehicles';

const WHEEL = [['coin', '10 hạt', '#4A3B22'], ['coin', '25 hạt', '#6B5528'], ['drop', '3 nước', '#16404A'], ['flask', '2 phân', '#3A3024'], ['star', '20 XP', '#143A31'], ['shield', 'Khiên', '#2E2A4A'], ['spark', 'May mắn', '#1B3B33']];
const MILES: [number, number][] = [[7, 40], [14, 80], [21, 120], [26, 200]];

export default function Checkin() {
  const s = useStore(); const t = today(); const month = t.slice(0, 7); const dom = Number(t.slice(8));
  const [deg, setDeg] = useState(0); const [spun, setSpun] = useState(false);
  const logged = !!s.token && !!s.srv?.cal;
  const dayState = (d: number): string => {
    const k = `${month}-${String(d).padStart(2, '0')}`; const rec: any = s.dayLog[k]; if (k < '2026-12-20') return 'off';
    if (logged) { const c = s.srv.cal[d]; if (c === 'off') return 'off'; if (c === 'ok') return 'ok'; if (c === 'part') return 'part'; if (c === 'miss') return rec?.in ? 'part' : 'miss'; return d === dom ? (rec?.in ? 'part' : 'todo') : 'future'; }
    if (d > dom) return 'future'; if (rec?.in) return rec.quiz && rec.learn ? 'ok' : 'part'; return d === dom ? 'todo' : 'miss';
  };
  const days = Array.from({ length: new Date(Number(t.slice(0, 4)), Number(t.slice(5, 7)), 0).getDate() }, (_, i) => i + 1);
  const firstDow = (new Date(Number(t.slice(0, 4)), Number(t.slice(5, 7)) - 1, 1).getDay() + 6) % 7;
  const inCount = days.filter((d) => d <= dom && (s.dayLog[`${month}-${String(d).padStart(2, '0')}`]?.in)).length;
  const srvCi = logged ? s.srv.checkins ?? inCount : inCount; const doneToday = !!(logged ? s.srv.day?.in : s.dayLog[t]?.in) || !!s.dayLog[t]?.in;
  const spinUsed = s.daily.claimed.includes('spin');
  const doSpin = () => { const i = s.spin(); if (i < 0) return; setSpun(true); const seg = 360 / WHEEL.length; setDeg(360 * 6 + (360 - (i * seg + seg / 2))); };
  const icon: Record<string, string> = { ok: '✓', part: '•', miss: '✕', off: '–', todo: '›', future: '' };
  return (
    <Shell title="Điểm danh" back>
      <div className="card text-center space-y-2" style={{ background: doneToday ? '#143A31' : '#4A3B22' }}>
        <div className="flex justify-center"><MyRide act={doneToday ? 'cheer' : 'idle'} mood={doneToday ? 'proud' : 'think'} size={70} go={!doneToday} /></div>
        <p className="text-xl font-black text-g-d">{doneToday ? 'Hôm nay bạn đã điểm danh!' : 'Hôm nay bạn chưa điểm danh'}</p>
        <p className="text-sm font-bold text-gray-600">Mỗi ngày điểm danh được <b className="text-g-d">+20 điểm</b> vào xếp hạng cuối tháng (thưởng 500K, 300K, 200K).</p>
        {!doneToday ? <button className="btn-p w-full text-xl !py-4 wiggle" onClick={() => s.checkIn()}>Điểm danh ngay</button> : <Link to="/learn" className="btn-s w-full">Đi học tiếp</Link>}
        <div className="grid grid-cols-3 gap-2 text-center pt-1"><div className="rounded-2xl bg-white py-2"><p className="text-2xl font-black text-g-d">{srvCi}</p><p className="text-[11px] font-bold text-gray-500">ngày đã vào</p></div><div className="rounded-2xl bg-white py-2"><p className="text-2xl font-black text-[#F7C873]">{s.streak}</p><p className="text-[11px] font-bold text-gray-500">chuỗi ngày</p></div><div className="rounded-2xl bg-white py-2"><p className="text-2xl font-black text-g-d">+{srvCi * 20}</p><p className="text-[11px] font-bold text-gray-500">điểm điểm danh</p></div></div>
      </div>

      <div className="card space-y-2"><h3 className="font-black text-g-d text-lg">Lịch tháng {month.slice(5)}/{month.slice(0, 4)}</h3>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-extrabold text-gray-400">{['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((x) => <span key={x}>{x}</span>)}</div>
        <div className="grid grid-cols-7 gap-1">{Array.from({ length: firstDow }, (_, i) => <span key={'b' + i} />)}{days.map((d) => { const st = dayState(d); return <div key={d} className={`aspect-square rounded-xl flex flex-col items-center justify-center text-[11px] font-bold ${st === 'ok' ? 'bg-[#143A31]' : st === 'part' ? 'bg-[#4A3B22]' : st === 'miss' ? 'bg-[#4A2626]' : st === 'todo' ? 'bg-amber/30 ring-2 ring-amber' : st === 'off' ? 'bg-gray-100' : 'bg-white'} ${d === dom ? 'font-black' : ''}`}><span>{d}</span><span className="text-sm leading-none">{icon[st]}</span></div>; })}</div>
        <p className="text-[11px] text-gray-500 font-semibold">✓ đủ 3 việc · • có điểm danh nhưng chưa đủ · ✕ bỏ lỡ · – ngày nghỉ/phép (không tính)</p></div>

      <div className="card space-y-2"><h3 className="font-black text-g-d text-lg">Mốc điểm danh trong tháng</h3>
        {MILES.map(([n, c]) => { const k = `${month}-${n}`; const got = s.ciClaimed.includes(k); const ok = inCount >= n; return <div key={n} className="flex items-center gap-2"><span className="flex-1 font-bold text-sm">Đủ {n} ngày <span className="text-gray-400">({Math.min(inCount, n)}/{n})</span></span>{got ? <span className="text-g font-extrabold">Đã nhận</span> : <button disabled={!ok} className="btn-a !py-1.5 !px-3 text-sm" onClick={() => s.claimMilestone(n, c)}>Nhận +{c} hạt</button>}</div>; })}</div>

      <div className="card text-center space-y-3"><h3 className="font-black text-g-d text-lg">Vòng quay may mắn hằng ngày</h3>
        <div className="relative mx-auto" style={{ width: 220, height: 220 }}>
          <div className="absolute left-1/2 -top-2 -translate-x-1/2 z-10 text-3xl"><Ic n="pin" s={28} c="#F7C873" /></div>
          <div className="rounded-full border-4 border-[#F7C873] shadow-soft" style={{ width: 220, height: 220, background: `conic-gradient(${WHEEL.map((w, i) => `${w[2]} ${(i * 100) / WHEEL.length}% ${((i + 1) * 100) / WHEEL.length}%`).join(',')})`, transform: `rotate(${deg}deg)`, transition: 'transform 3.2s cubic-bezier(.15,.8,.15,1)' }}>
            {WHEEL.map((w, i) => { const a = ((i + 0.5) * 360) / WHEEL.length; return <span key={i} className="absolute left-1/2 top-1/2 text-xl" style={{ transform: `rotate(${a}deg) translateY(-80px) rotate(${-a}deg) translate(-50%,-50%)` }}><Ic n={w[0]} s={22} c="#F7E3B0" /></span>; })}
          </div>
        </div>
        <button className="btn-a w-full" disabled={!doneToday || spinUsed} onClick={doSpin}>{spinUsed ? (spun ? 'Đang quay...' : 'Đã quay hôm nay, mai quay tiếp!') : doneToday ? 'Quay ngay' : 'Điểm danh xong mới được quay'}</button>
      </div>
    </Shell>
  );
}
