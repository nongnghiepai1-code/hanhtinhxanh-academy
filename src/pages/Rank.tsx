import { useMemo, useState } from 'react';
import { Shell } from '../ui';
import { TEAMS } from '../data';
import { useStore } from '../store';
import { levelOf } from '../game';

const seed = (str: string) => { let h = 0; for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
export default function Rank() {
  const s = useStore(); const [tab, setTab] = useState<'team' | 'league'>('team'); const [per, setPer] = useState<'week' | 'month'>('week');
  const teams = useMemo(() => TEAMS.map((t) => { const base = 380 + (seed(t) % 420); const mult = per === 'week' ? 1 : 3.6; const mine = t === s.team ? Math.min(1500, s.weekXp) : 0; return { t, score: Math.round(base * mult * 0.85 + mine * 0.2), act: 55 + (seed(t + 'a') % 40) }; }).sort((a, b) => b.score - a.score), [s.team, s.weekXp, per]);
  const names = ['Minh', 'Lan', 'Hùng', 'Thảo', 'Quang', 'Hà', 'Phúc', 'Nga', 'Dũng', 'Mai'];
  const league = useMemo(() => [...names.map((n, i) => ({ n, xp: 300 + ((seed(n) % 900)), me: false })), { n: s.settings.hideRank ? 'Ẩn danh (bạn)' : s.name + ' (bạn)', xp: s.xp, me: true }].sort((a, b) => b.xp - a.xp), [s.xp, s.name]);
  return (
    <Shell title="Thi đấu">
      <div className="grid grid-cols-2 gap-2"><button onClick={() => setTab('team')} className={tab === 'team' ? 'btn-p' : 'btn-s'}>Xếp hạng đội</button><button onClick={() => setTab('league')} className={tab === 'league' ? 'btn-p' : 'btn-s'}>Giải đấu tháng</button></div>
      {tab === 'team' ? <>
        <div className="flex gap-2 justify-center">{(['week', 'month'] as const).map((p) => <button key={p} onClick={() => setPer(p)} className={`chip ${per === p ? '!bg-g text-white' : ''}`}>{p === 'week' ? 'Tuần' : 'Tháng'}</button>)}</div>
        <div className="flex items-end justify-center gap-2">{[1, 0, 2].map((k) => teams[k] && <div key={k} className={`card text-center flex-1 ${k === 0 ? 'pb-8 bg-amber/30' : ''}`}><div className="text-2xl">{['🥇', '🥈', '🥉'][k]}</div><b className="text-xs">{teams[k].t}</b><p className="text-sm font-extrabold text-g-d">{teams[k].score}</p></div>)}</div>
        <div className="space-y-2">{teams.map((t, i) => <div key={t.t} className={`card flex items-center gap-3 ${t.t === s.team ? 'ring-2 ring-g' : ''}`}><b className="w-6">{i + 1}</b><div className="flex-1"><b className="text-sm">{t.t} {t.t === s.team && '(đội của bạn)'}</b><div className="h-2 bg-gray-200 rounded-full mt-1"><div className="h-full bg-g-l rounded-full" style={{ width: `${t.act}%` }} /></div><span className="text-[11px] text-gray-500">{t.act}% thành viên hoạt động</span></div><b className="text-g-d">{t.score}</b></div>)}</div>
        <p className="text-xs text-gray-500 text-center">Điểm đội = trung bình điểm tuần của thành viên đang hoạt động, để đội nhỏ không bị thiệt. Dữ liệu các đội khác là mẫu demo.</p></> : <>
        <div className="card text-center"><h2 className="font-extrabold text-g-d">Giải đấu tháng 12</h2><p className="text-sm">Top 3 nhận +300 / +200 / +100 hạt</p></div>
        <div className="space-y-2">{league.map((p, i) => <div key={p.n} className={`card flex items-center gap-3 ${p.me ? 'ring-2 ring-g' : ''} ${i < 3 ? 'bg-g/10' : ''}`}><b className="w-6">{i + 1}</b><span className="text-2xl">{['🌳', '🌴', '🌱', '🍀', '🌾'][i % 5]}</span><b className="flex-1 text-sm">{p.n}</b><span className="font-bold text-g-d">{p.xp} XP</span></div>)}</div></>}
    </Shell>
  );
}
