import { MyHero } from '../hero';
import { useState } from 'react';
import { Shell } from '../ui';
import { REWARDS, BADGES } from '../data';
import { useStore } from '../store';

export default function Rewards() {
  const s = useStore(); const [tab, setTab] = useState<'q' | 'h' | 'b'>('q');
  return (
    <Shell title="Quà và thành tích">
      <div className="card flex items-center gap-3 bg-[#EAF3DF]"><MyHero act="idle" mood="love" size={56} /><p className="font-extrabold text-g-d">Bạn có {s.coins} hạt. Chọn quà mình thích nhé!</p></div>
      <div className="grid grid-cols-3 gap-2">{([['q', 'Đổi quà'], ['h', 'Lịch sử'], ['b', 'Huy hiệu']] as const).map(([k, n]) => <button key={k} onClick={() => setTab(k)} className={tab === k ? 'btn-p !px-2' : 'btn-s !px-2'}>{n}</button>)}</div>
      {tab === 'q' && <div className="grid grid-cols-2 gap-3">{REWARDS.map((r) => <div key={r.id} className="card text-center space-y-1"><div className="text-4xl">{r.emoji}</div><b className="text-sm">{r.name}</b><button onClick={() => s.redeem(r.id)} className="btn-a w-full !py-1.5 text-sm">🪙 {r.cost}</button></div>)}<p className="col-span-2 text-xs text-gray-500 text-center">Bạn có {s.coins} hạt. Yêu cầu sẽ chờ admin duyệt (vào Hồ sơ → chế độ Admin để duyệt thử).</p></div>}
      {tab === 'h' && (s.rewardReq.length ? s.rewardReq.map((r) => <div key={r.id} className="card flex justify-between items-center text-sm"><div><b>{r.reward}</b><p className="text-xs text-gray-500">{r.date} · {r.cost} hạt</p></div><span className={`chip ${r.status === 'approved' ? 'text-g' : r.status === 'rejected' ? 'text-coral' : 'text-amber'}`}>{r.status === 'pending' ? 'Chờ duyệt' : r.status === 'approved' ? 'Đã duyệt' : 'Từ chối (đã hoàn hạt)'}</span></div>) : <p className="text-center text-gray-500">Chưa có yêu cầu đổi quà.</p>)}
      {tab === 'b' && <div className="grid grid-cols-2 gap-3">{BADGES.map((b) => { const ok = s.badges.includes(b.id); return <div key={b.id} className={`card text-center ${ok ? '' : 'opacity-50 grayscale'}`}><div className="text-4xl">{b.emoji}</div><b className="text-sm">{b.name}</b><p className="text-xs text-gray-500">{b.desc}</p></div>; })}</div>}
    </Shell>
  );
}
