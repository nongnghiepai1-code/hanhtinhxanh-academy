import { Link, useNavigate } from 'react-router-dom';
import { MyRide } from '../vehicles';
import { today } from '../game';
import { Shell, Avatar, Ring, AiCard, Logo, I3 } from '../ui';
import { Ic } from '../icons';
import { useStore } from '../store';
import { TOPICS } from '../data';
import { levelOf, DAY_XP_MAX } from '../game';

type M = [string, string, string, string, string, string]; // to, id, label, bg, color, icon|img
const MINT = '#47E0A0', AMB = '#F7C873', CY = '#6FD6E8'; const BM = '#143A31', BA = '#4A3B22', BC = '#16404A';
const mods: M[] = [
  ['/quiz', 'quiz', 'Quiz 5 phút', BM, MINT, 'book'], ['/learn/match', 'match', 'Ghép đôi', BA, AMB, 'grid'],
  ['/learn/doctor', 'doctor', 'Bác sĩ cây trồng', BC, CY, 'search'], ['/learn/roleplay', 'role', 'Đại lý ảo', BM, MINT, 'chat'],
  ['/learn/taboo', 'taboo', 'Tiểu phẩm Cấm kỵ', BA, AMB, 'shield'], ['/learn/season', 'season', 'Lịch mùa vụ', BC, CY, 'calendar'],
  ['/learn/quote', 'quote', 'Thử thách báo giá', BA, AMB, 'calc'], ['/learn/news', 'news', 'Tin nông sản', BM, MINT, 'news'],
  ['/learn/memory', 'memory', 'Lật thẻ trí nhớ', BC, CY, 'grid'], ['/learn/tf', 'tf', 'Đúng hay Sai?', BA, AMB, 'spark'], ['/checkin', 'checkin', 'Điểm danh & Vòng quay', BM, MINT, 'calendar'],
];
const I3MAP: Record<string, string> = { quiz: 'book', match: 'puzzle', doctor: 'doctor', role: 'chat', taboo: 'shield', season: 'calendar', quote: 'calc', news: 'news', memory: 'nexus', tf: 'search', checkin: 'sun' };
const ROT = ['news', 'season', 'match', 'doctor', 'taboo', 'role', 'quote', 'memory', 'tf'];
const NAME: Record<string, string> = { quiz: 'Quiz 5 phút', match: 'Ghép đôi', doctor: 'Bác sĩ cây trồng', role: 'Đại lý ảo', taboo: 'Tiểu phẩm Cấm kỵ', season: 'Lịch mùa vụ', quote: 'Thử thách báo giá', news: 'Tin nông sản', memory: 'Lật thẻ trí nhớ', tf: 'Đúng hay Sai?', checkin: 'Điểm danh' };
const TO: Record<string, string> = Object.fromEntries(mods.map((m) => [m[1], m[0]]));

// Nhân vật chạy qua chạy lại và chỉ đúng việc tiếp theo cần làm hôm nay.
function Guide({ rec }: { rec: string }) {
  const s = useStore(); const nav = useNavigate(); const h = new Date().getHours();
  const d: any = s.token ? s.srv?.day : s.dayLog[today()];
  const tasks = [
    { id: 'in', label: 'Điểm danh', done: !!d?.in, go: () => s.checkIn(), cta: 'Điểm danh ngay' },
    { id: 'quiz', label: 'Quiz 5 phút', done: s.daily.quiz, go: () => nav('/quiz'), cta: 'Làm quiz' },
    { id: 'mod', label: NAME[rec], done: s.daily.module, go: () => nav(TO[rec]), cta: `Chơi ${NAME[rec]}` },
    { id: 'care', label: 'Chăm cây 3 lần', done: s.daily.care >= 3, go: () => nav('/garden'), cta: 'Ra vườn' },
    { id: 'chest', label: 'Mở rương', done: s.daily.claimed.includes('chest'), go: () => { s.openChest(); }, cta: 'Mở rương' },
  ];
  const cur = tasks.find((t) => !t.done); const n = tasks.filter((t) => t.done).length;
  const late = h >= 19;
  const say = !cur ? 'Xong hết nhiệm vụ hôm nay rồi! Mai quay lại nhé.' : n === 0 ? `Chào bà con! Việc đầu tiên: ${cur.label.toLowerCase()} nhé!` : late ? `⏰ Sắp hết ngày! Làm ngay: ${cur.label}` : `Giỏi lắm! Việc tiếp theo: ${cur.label}`;
  return (
    <AiCard raw title={`AI đề xuất · Cấp ${levelOf(s.xp).level}`} action={cur && <button className={`${late ? 'btn-a' : 'btn-p'} w-full !py-2.5 mt-2`} onClick={cur.go}>{cur.cta}</button>}>
      {say}
    </AiCard>
  );
}

export default function Learn() {
  const s = useStore(); const lv = levelOf(s.xp);
  const dayXpNow = Math.max(s.dayLog[today()]?.xp || 0, s.srv?.day?.xp || 0);
  const fresh = s.daily.date === today(); const played: string[] = fresh ? (s.daily as any).played || [] : []; const ciDone = !!(s.token ? s.srv?.day?.in : s.dayLog[today()]?.in);
  const doneToday = (id: string) => (id === 'quiz' ? fresh && s.daily.quiz : id === 'checkin' ? ciDone : played.includes(id)); const doneN = mods.filter((m) => doneToday(m[1])).length; const doy = Math.floor(Date.now() / 864e5);
  const order = s.live ? ['news', ...ROT.filter((x) => x !== 'news')] : [...ROT.slice(doy % ROT.length), ...ROT.slice(0, doy % ROT.length)];
  const rec = order.find((x) => !played.includes(x)) || order[0];
  const hot = !s.daily.quiz ? 'quiz' : !s.daily.module ? rec : ''; const pctXp = Math.round((lv.into / lv.next) * 100);
  return (
    <Shell bare>
      <div className="pt-5 flex items-center gap-3"><Logo size={44} /><div className="flex-1 min-w-0"><h1 className="text-[28px] font-black text-white leading-tight">Học cùng vườn</h1><p className="text-sm font-semibold text-gray-500">Lộ trình riêng với Cu Xanh AI</p></div><Link to="/profile"><Avatar size={48} /></Link></div>
      <Guide rec={rec} />
      {s.live && <div className="rounded-2xl p-3 border border-[#6B5528] bg-[#4A3B22] space-y-1"><p className="text-[11px] font-extrabold tracking-wider text-[#F7C873]">CẬP NHẬT {s.live.date.split('-').reverse().join('/')} · ĐÚNG THỜI VỤ</p>{s.live.headline && <p className="font-black text-g-d text-sm">{s.live.headline}</p>}{s.live.season && <p className="text-xs font-semibold text-gray-700">{s.live.season.stage}: {s.live.season.focus}</p>}{s.live.season?.weather && <p className="text-xs text-gray-600">{s.live.season.weather}</p>}{s.live.season?.combo && <p className="text-xs text-gray-600">Combo hợp mùa: <b>{s.live.season.combo}</b></p>}</div>}
      <div><div className="xpbar"><i style={{ width: `${Math.min(100, (dayXpNow / DAY_XP_MAX) * 100)}%` }} /></div><div className="flex justify-between mt-2 font-extrabold" style={{ color: '#47E0A0' }}><span>{Math.min(DAY_XP_MAX, dayXpNow)}/{DAY_XP_MAX} XP</span><span>{Math.round((Math.min(DAY_XP_MAX, dayXpNow) / DAY_XP_MAX) * 100)}%</span></div></div>
      <p className="text-xs font-semibold text-gray-500 -mb-2">Mỗi mục chỉ tính điểm 1 lần/ngày, làm lại để ôn luyện. Tiến độ lưu theo tài khoản.</p>
      <div className="grid grid-cols-2 gap-3">{mods.map(([to, id, lb, bg, col, ic]) => { const pct = Math.min(100, (s.mods[id] || 0) * 10); return (
        <Link key={id} to={to} className={`card !p-3.5 space-y-2 active:scale-[.98] transition relative ${hot === id ? 'ring-2 ring-amber glow' : ''}`}>{hot === id && <span className="absolute -top-2 left-3 pill !py-0.5 !text-xs bg-amber text-white wiggle">Làm ngay</span>}
          <div className="flex items-start justify-between"><span className="w-[58px] h-[58px] rounded-2xl flex items-center justify-center overflow-hidden" style={{ background: bg, color: col, border: '1.5px solid #1F5A4A' }}><I3 n={I3MAP[id] || 'book'} s={54} /></span><Ring pct={pct} size={52} color={col} /></div>
          <div><p className="text-[17px] font-black text-white leading-tight min-h-[42px]">{lb}</p><p className="text-gray-500 text-[13px] font-semibold">Tiến độ {pct}%</p><p className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[13px] font-extrabold whitespace-nowrap ${doneToday(id) ? 'bg-[#143A31] text-g-d' : 'bg-[#143A31] text-gray-500'}`}>{doneToday(id) ? <><Ic n="check" s={14} />Đã làm</> : 'Chưa làm'}</p></div>
        </Link>); })}</div>
      <Link to="/path" className="btn-a w-full">Lộ trình 30 ngày</Link>
      <div className="card space-y-2"><h3 className="font-black text-g-d text-xl">Mức thành thạo theo chủ đề</h3>
        {Object.entries(TOPICS).map(([k, n]) => <div key={k} className="flex items-center gap-2 text-sm font-bold"><span className="w-24">{n}</span><div className="xpbar flex-1"><i style={{ width: `${s.mastery[k] ?? 0}%` }} /></div><span className="w-8 text-right">{s.mastery[k] ?? '–'}</span></div>)}</div>
    </Shell>
  );
}
