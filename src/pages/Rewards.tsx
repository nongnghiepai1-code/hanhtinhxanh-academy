import { useState } from 'react';
import { Shell, AiCard } from '../ui';
import { Ic } from '../icons';
import { REWARDS, BADGES } from '../data';
import { useStore } from '../store';

const RIC: Record<string, string> = { r1: 'coffee', r2: 'utensils', r3: 'palm', r4: 'gift' };
const BIC: Record<string, string> = { b1: 'leaf', b2: 'flame', b3: 'wrench', b4: 'calc', b5: 'shield', b6: 'heart', b7: 'basket', b8: 'puzzle', b9: 'pulse', b10: 'spark' };
const Tile = ({ n, on = true }: { n: string; on?: boolean }) => <span className="mx-auto w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: on ? '#0F3A30' : '#12302A', border: '1.5px solid ' + (on ? '#2E8A6C' : '#1F4A3E'), color: on ? '#47E0A0' : '#5E8076' }}><Ic n={n} s={32} /></span>;
export default function Rewards() {
  const s = useStore(); const [tab, setTab] = useState<'q' | 'h' | 'b'>('q');
  return (
    <Shell title="Quà và thành tích">
      <AiCard title="Quà của bạn" action={<span className="pill !py-1.5" style={{ background: '#4A3B22', color: '#F7C873', borderColor: '#6B5528' }}><Ic n="coin" s={18} />{s.coins} hạt</span>}>Tích hạt từ quiz, chăm vườn và điểm danh rồi đổi quà ở đây. Yêu cầu đổi quà sẽ chờ Giám đốc duyệt.</AiCard>
      <div className="grid grid-cols-3 gap-2">{([['q', 'Đổi quà'], ['h', 'Lịch sử'], ['b', 'Huy hiệu']] as const).map(([k, n]) => <button key={k} onClick={() => setTab(k)} className={tab === k ? 'btn-p !px-2' : 'btn-s !px-2'}>{n}</button>)}</div>
      {tab === 'q' && <div className="grid grid-cols-2 gap-3">{REWARDS.map((r) => <div key={r.id} className="card text-center space-y-1"><Tile n={RIC[r.id] || 'gift'} /><b className="text-sm block">{r.name}</b><button onClick={() => s.redeem(r.id)} disabled={s.coins < r.cost} className="btn-a w-full !py-2 text-sm"><Ic n="coin" s={16} /> {r.cost}</button></div>)}<p className="col-span-2 text-xs text-gray-500 text-center">Bạn có {s.coins} hạt. Đủ hạt thì nút đổi quà sáng lên.</p></div>}
      {tab === 'h' && (s.rewardReq.length ? s.rewardReq.map((r) => <div key={r.id} className="card flex justify-between items-center text-sm"><div><b>{r.reward}</b><p className="text-xs text-gray-500">{r.date} · {r.cost} hạt</p></div><span className={`chip ${r.status === 'approved' ? 'text-g' : r.status === 'rejected' ? 'text-coral' : 'text-amber'}`}>{r.status === 'pending' ? 'Chờ duyệt' : r.status === 'approved' ? 'Đã duyệt' : 'Từ chối (đã hoàn hạt)'}</span></div>) : <p className="text-center text-gray-500">Chưa có yêu cầu đổi quà.</p>)}
      {tab === 'b' && <div className="grid grid-cols-2 gap-3">{BADGES.map((b) => { const ok = s.badges.includes(b.id); return <div key={b.id} className={`card text-center ${ok ? '' : 'opacity-50 grayscale'}`}><Tile n={BIC[b.id] || 'star'} on={ok} /><b className="text-sm block mt-1">{b.name}</b><p className="text-xs text-gray-500">{b.desc}</p></div>; })}</div>}
    </Shell>
  );
}
