import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shell } from '../ui';
import { Ic } from '../icons';
import { useStore, dayOk } from '../store';
import { today } from '../game';

type Row = { id: string; name: string; team: string; score: number; okDays: number; missed: number; eligible: boolean };
const mask = (e: string) => e.replace(/^(.).*(@.*)$/, '$1***$2');
const PRIZE = '500.000đ'; const START = '2026-12-19';

export function useSync() {
  const s = useStore(); const t = today(); const d = s.dayLog[t];
  useEffect(() => {
    if (!s.email || !d) return;
    fetch('/api/sync', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: s.email, name: s.name, team: s.team, today: d }) }).catch(() => {});
  }, [s.email, s.name, s.team, d?.in, d?.quiz, d?.learn, d?.xp]);
}

export default function Rank() {
  const s = useStore(); useSync();
  const [data, setData] = useState<{ rows: Row[]; dom: number; month: string } | null>(null); const [err, setErr] = useState(false);
  const load = () => fetch('/api/leaderboard').then((r) => r.json()).then(setData).catch(() => setErr(true));
  useEffect(() => { const id = setTimeout(load, 700); return () => clearTimeout(id); }, [s.dayLog]);
  const t = today(); const month = t.slice(0, 7); const dom = Number(t.slice(8)); const dim = new Date(Number(t.slice(0, 4)), Number(t.slice(5, 7)), 0).getDate();
  const myMask = mask(s.email); const rows = data?.rows ?? [];
  const eligible = rows.filter((r) => r.eligible); const rest = rows.filter((r) => !r.eligible);
  const myIdx = eligible.findIndex((r) => r.id === myMask && r.name === s.name);
  const daysLeft = dim - dom;
  const cells = Array.from({ length: dim }, (_, i) => { const k = `${month}-${String(i + 1).padStart(2, '0')}`; const rec = s.dayLog[k]; return { n: i + 1, ok: dayOk(rec), part: !!rec?.in && !dayOk(rec), past: i + 1 < dom && k >= START, pre: k < START, today: i + 1 === dom }; });
  const myMissed = cells.filter((c) => c.past && !c.ok).length; const myOk = cells.filter((c) => c.ok).length;
  const myScore = cells.reduce((a, c) => a + (c.ok ? s.dayLog[`${month}-${String(c.n).padStart(2, '0')}`].xp : 0), 0);
  const d = s.dayLog[t];
  const steps: [string, boolean][] = [['Điểm danh', !!d?.in], ['Quiz hằng ngày', !!d?.quiz], ['Học 1 module', !!d?.learn]];
  return (
    <Shell bare>
      <div className="pt-4"><p className="eyebrow">Giải đấu tháng {month.slice(5)}/{month.slice(0, 4)}</p><h1 className="text-[34px] font-black text-g-d leading-tight">Xếp hạng</h1></div>
      <div className="rounded-3xl p-4 flex items-center gap-3 border border-[#F0DDA0]" style={{ background: '#FFF0CC' }}>
        <span className="text-5xl">🏆</span><div><p className="text-xl font-black text-[#7a5200]">Hạng 1 cuối tháng nhận {PRIZE}</p><p className="font-semibold text-[#8a6410] text-sm">Chỉ tính người học đủ mọi ngày trong tháng. Còn {daysLeft} ngày nữa chốt giải.</p></div>
      </div>
      <div className="card space-y-3">
        <div className="flex items-center justify-between"><b className="text-xl text-g-d">Hôm nay của bạn</b><span className={`pill ${dayOk(d) ? 'bg-[#DDEFD3] text-g-d' : 'bg-[#FDECEA] text-coral'}`}>{dayOk(d) ? 'Đã tính điểm' : 'Chưa tính điểm'}</span></div>
        <div className="grid grid-cols-3 gap-2">{steps.map(([n, ok]) => <div key={n} className={`rounded-2xl p-3 text-center font-extrabold text-sm ${ok ? 'bg-[#DDEFD3] text-g-d' : 'bg-[#F4F1E4] text-gray-500'}`}><Ic n={ok ? 'check' : 'clock'} s={22} /><p className="mt-1">{n}</p></div>)}</div>
        {!d?.in ? <button className="btn-p w-full" onClick={() => s.checkIn()}><Ic n="check" s={22} />Điểm danh ngay</button> : !d?.quiz ? <Link to="/quiz" className="btn-p w-full">Làm quiz hằng ngày</Link> : !d?.learn ? <Link to="/learn" className="btn-a w-full">Chọn 1 module để học</Link> : <p className="text-center font-bold text-g-d">Xong! Điểm hôm nay đã được tính vào giải.</p>}
        <p className="text-xs text-gray-500">Ngày nào thiếu một trong ba bước thì điểm XP của ngày đó không được tính, và bỏ lỡ một ngày là mất điều kiện nhận thưởng tháng này.</p>
      </div>
      <div className="card space-y-3">
        <div className="flex items-center justify-between"><b className="text-xl text-g-d">Điểm danh tháng này</b><span className="font-bold text-gray-500">{myOk}/{cells.filter((c) => !c.pre && c.n <= dom).length} ngày</span></div>
        <div className="grid grid-cols-7 gap-1.5">{cells.map((c) => <div key={c.n} className={`aspect-square rounded-xl flex items-center justify-center text-sm font-extrabold ${c.pre ? 'bg-[#F4F1E4] text-gray-300' : c.ok ? 'bg-g text-white' : c.today ? 'border-2 border-g text-g-d' : c.past ? 'bg-[#F6E4DF] text-[#8A4B3F]' : c.part ? 'bg-[#FFEFC4] text-[#9A6B00]' : 'bg-[#F4F1E4] text-gray-400'}`}>{c.n}</div>)}</div>
        <p className="text-sm font-bold">{myMissed === 0 ? <span className="text-g-d">Bạn đang đủ điều kiện nhận thưởng. Điểm tháng: {myScore} XP{myIdx >= 0 ? ` · hạng ${myIdx + 1}` : ''}</span> : <span className="text-coral">Bạn đã bỏ lỡ {myMissed} ngày nên không còn điều kiện nhận thưởng tháng này. Vẫn tiếp tục học để giữ chuỗi nhé.</span>}</p>
      </div>
      <div className="card space-y-2">
        <b className="text-xl text-g-d">Bảng xếp hạng nhân viên</b>
        {err && <p className="text-coral text-sm font-bold">Không tải được bảng xếp hạng. Kiểm tra mạng rồi thử lại.</p>}
        {!data && !err && <p className="text-gray-500 font-semibold">Đang tải…</p>}
        {data && eligible.length === 0 && <p className="text-gray-500 font-semibold">Chưa có ai đủ điều kiện. Hãy là người đầu tiên!</p>}
        {eligible.map((r, i) => <div key={r.id + r.name} className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 ${r.id === myMask && r.name === s.name ? 'bg-[#EAF3DF] ring-2 ring-g' : i === 0 ? 'bg-[#FFF0CC]' : ''}`}><span className="w-8 text-center text-xl font-black">{['🥇', '🥈', '🥉'][i] ?? i + 1}</span><div className="flex-1 min-w-0"><p className="font-extrabold text-g-d truncate">{s.settings.hideRank && r.id === myMask ? 'Ẩn danh (bạn)' : r.name}</p><p className="text-xs text-gray-500 font-semibold">{r.team} · {r.okDays} ngày đủ</p></div><b className="text-g-d">{r.score} XP</b></div>)}
        {rest.length > 0 && <><p className="eyebrow pt-2">Chưa đủ điều kiện nhận thưởng</p>{rest.map((r) => <div key={r.id + r.name} className="flex items-center gap-3 px-3 py-2 opacity-60"><span className="w-8 text-center">–</span><div className="flex-1"><p className="font-bold truncate">{r.name}</p><p className="text-xs">{r.team} · bỏ lỡ {r.missed} ngày</p></div><span className="font-bold">{r.score} XP</span></div>)}</>}
      </div>
      <p className="text-xs text-gray-500 text-center pb-4">Bảng xếp hạng dùng chung cho mọi nhân viên đăng nhập bằng email công ty. Ngày tính theo giờ Việt Nam do máy chủ ghi nhận.</p>
    </Shell>
  );
}
