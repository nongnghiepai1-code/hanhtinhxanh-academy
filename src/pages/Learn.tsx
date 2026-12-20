import { Link } from 'react-router-dom';
import { Shell, Avatar, Ring } from '../ui';
import { Ic } from '../icons';
import { useStore } from '../store';
import { TOPICS } from '../data';
import { levelOf } from '../game';

type M = [string, string, string, string, string, string]; // to, id, label, bg, color, icon|img
const mods: M[] = [
  ['/quiz', 'quiz', 'Quiz 5 phút', '#E3F1DA', '#1B5E20', 'book'], ['/learn/match', 'match', 'Ghép đôi', '#FFF3E0', '', '/img/icon-puzzle.jpg'],
  ['/learn/doctor', 'doctor', 'Bác sĩ cây trồng', '#FFF3E0', '', '/img/icon-doctor.jpg'], ['/learn/roleplay', 'role', 'Đại lý ảo', '#E3F1DA', '#1B5E20', 'chat'],
  ['/learn/taboo', 'taboo', 'Tiểu phẩm Cấm kỵ', '#FBE4E2', '#2E7D32', 'shield'], ['/learn/season', 'season', 'Lịch mùa vụ', '#F3E4DE', '#2E7D32', 'calendar'],
  ['/learn/quote', 'quote', 'Thử thách báo giá', '#FFEFC4', '#2E7D32', 'calc'], ['/learn/news', 'news', 'Tin nông sản', '#DDF1FA', '#2E7D32', 'news'],
];
export default function Learn() {
  const s = useStore(); const lv = levelOf(s.xp); const pctXp = Math.round((lv.into / lv.next) * 100);
  return (
    <Shell bare>
      <div className="flex items-start justify-between pt-4"><div><p className="eyebrow">Hành Tinh Xanh Academy</p><h1 className="text-[34px] font-black text-g-d leading-tight">Học cùng vườn</h1></div><Link to="/profile"><Avatar size={56} /></Link></div>
      {s.live && <div className="rounded-2xl p-3 border border-[#F0D9A8] bg-[#FFF6DD] space-y-1"><p className="text-[11px] font-extrabold tracking-wider text-[#8a5a00]">CẬP NHẬT {s.live.date.split('-').reverse().join('/')} · ĐÚNG THỜI VỤ</p>{s.live.headline && <p className="font-black text-g-d text-sm">{s.live.headline}</p>}{s.live.season && <p className="text-xs font-semibold text-gray-700">🌱 {s.live.season.stage}: {s.live.season.focus}</p>}{s.live.season?.weather && <p className="text-xs text-gray-600">⛅ {s.live.season.weather}</p>}{s.live.season?.combo && <p className="text-xs text-gray-600">🧺 Combo hợp mùa: <b>{s.live.season.combo}</b></p>}</div>}
      <div className="rounded-3xl p-4 border border-[#D5E8C6]" style={{ background: 'linear-gradient(180deg,#EEF6E4,#E6F1DA)' }}>
        <div className="flex items-center gap-3"><span className="pill bg-white/70 text-g-d"><Ic n="spark" s={18} />Cấp {lv.level}</span><span className="text-xl font-black text-g-d">Tiếp tục hành trình</span></div>
        <div className="xpbar mt-3"><i style={{ width: `${pctXp}%` }} /></div>
        <div className="flex justify-between mt-2 font-bold text-gray-500"><span>{lv.into} / {lv.next} XP</span><span>{pctXp}%</span></div>
      </div>
      <div className="grid grid-cols-2 gap-4">{mods.map(([to, id, lb, bg, col, ic]) => { const pct = Math.min(100, (s.mods[id] || 0) * 10); return (
        <Link key={id} to={to} className="card !p-4 space-y-3 active:scale-[.98] transition">
          <div className="flex items-start justify-between"><span className="w-16 h-16 rounded-2xl flex items-center justify-center overflow-hidden" style={{ background: bg, color: col }}>{ic.startsWith('/') ? <img src={ic} alt="" className="w-full h-full object-cover" /> : <Ic n={ic} s={34} />}</span><Ring pct={pct} /></div>
          <div><p className="text-lg font-black text-g-d leading-tight">{lb}</p><p className="text-gray-500 font-semibold">Tiến độ {pct}%</p></div>
        </Link>); })}</div>
      <Link to="/path" className="btn-a w-full">Lộ trình 30 ngày</Link>
      <div className="card space-y-2"><h3 className="font-black text-g-d text-xl">Mức thành thạo theo chủ đề</h3>
        {Object.entries(TOPICS).map(([k, n]) => <div key={k} className="flex items-center gap-2 text-sm font-bold"><span className="w-24">{n}</span><div className="xpbar flex-1"><i style={{ width: `${s.mastery[k] ?? 0}%` }} /></div><span className="w-8 text-right">{s.mastery[k] ?? '–'}</span></div>)}</div>
    </Shell>
  );
}
