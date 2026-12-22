import { Link, useNavigate } from 'react-router-dom';
import { MyRide } from '../vehicles';
import { today } from '../game';
import { Shell, Avatar, Ring } from '../ui';
import { Ic } from '../icons';
import { useStore } from '../store';
import { TOPICS } from '../data';
import { levelOf, DAY_XP_MAX } from '../game';

type M = [string, string, string, string, string, string]; // to, id, label, bg, color, icon|img
const mods: M[] = [
  ['/quiz', 'quiz', 'Quiz 5 phút', '#E3F1DA', '#1B5E20', 'book'], ['/learn/match', 'match', 'Ghép đôi', '#FFF3E0', '', '/img/icon-puzzle.jpg'],
  ['/learn/doctor', 'doctor', 'Bác sĩ cây trồng', '#FFF3E0', '', '/img/icon-doctor.jpg'], ['/learn/roleplay', 'role', 'Đại lý ảo', '#E3F1DA', '#1B5E20', 'chat'],
  ['/learn/taboo', 'taboo', 'Tiểu phẩm Cấm kỵ', '#FBE4E2', '#2E7D32', 'shield'], ['/learn/season', 'season', 'Lịch mùa vụ', '#F3E4DE', '#2E7D32', 'calendar'],
  ['/learn/quote', 'quote', 'Thử thách báo giá', '#FFEFC4', '#2E7D32', 'calc'], ['/learn/news', 'news', 'Tin nông sản', '#DDF1FA', '#2E7D32', 'news'],
  ['/learn/memory', 'memory', 'Lật thẻ trí nhớ', '#EDE7F6', '', 'emoji:🧠'], ['/learn/tf', 'tf', 'Đúng hay Sai?', '#FFF3E0', '', 'emoji:⚡'], ['/checkin', 'checkin', 'Điểm danh & Vòng quay', '#FFF0CC', '', 'emoji:📅'],
];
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
  const say = !cur ? '🎉 Xong hết nhiệm vụ hôm nay rồi! Mai quay lại nhé.' : n === 0 ? `Chào bà con! Việc đầu tiên: ${cur.label.toLowerCase()} nhé!` : late ? `⏰ Sắp hết ngày! Làm ngay: ${cur.label}` : `Giỏi lắm! Việc tiếp theo: ${cur.label}`;
  return (
    <div className="rounded-3xl border border-[#D5E8C6] overflow-hidden" style={{ background: 'linear-gradient(180deg,#F4FAEC,#E4F1D6)' }}>
      <div className="relative h-[92px] overflow-hidden">
        <div className="absolute bottom-0 inset-x-0 h-3" style={{ background: 'repeating-linear-gradient(90deg,#9BCB7E 0 14px,#8CC06E 14px 28px)' }} />
        <div className="runlane absolute bottom-1 left-0"><div className="runflip"><MyRide act="run" mood={cur ? (late ? 'worry' : 'happy') : 'proud'} size={s.vehicle ? 38 : 52} go quiet /></div></div>
      </div>
      <div className="p-3 space-y-2 bg-white/60">
        <p className="font-black text-g-d leading-snug">{say}</p>
        <div className="flex gap-1.5 flex-wrap">{tasks.map((t) => <span key={t.id} className={`pill !py-0.5 !text-xs ${t.done ? 'bg-[#CDE9BE] text-g-d' : t.id === cur?.id ? 'bg-amber text-white wiggle' : 'bg-white text-gray-500'}`}>{t.done ? '✅' : t.id === cur?.id ? '👉' : '⬜'} {t.label}</span>)}</div>
        {cur && <button className={`${late ? 'btn-a' : 'btn-p'} w-full`} onClick={cur.go}>{cur.cta}</button>}
      </div>
    </div>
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
      <div className="flex items-start justify-between pt-4"><div><p className="eyebrow">Hành Tinh Xanh Academy</p><h1 className="text-[34px] font-black text-g-d leading-tight">Học cùng vườn</h1></div><Link to="/profile"><Avatar size={56} /></Link></div>
      <div className="rounded-2xl px-4 py-2.5 font-extrabold text-g-d bg-[#E4F1D6] border border-[#D5E8C6]">Hôm nay bạn đã làm {doneN}/{mods.length} mục. Điểm hôm nay: {Math.min(DAY_XP_MAX, dayXpNow)}/{DAY_XP_MAX} XP. Mỗi mục chỉ tính điểm 1 lần/ngày, làm lại để ôn luyện. Tiến độ lưu theo tài khoản.<div className="h-2 rounded-full bg-white mt-1.5 overflow-hidden"><div className="h-full bg-g" style={{ width: `${Math.min(100, (dayXpNow / DAY_XP_MAX) * 100)}%` }} /></div></div>
      <Guide rec={rec} />
      {s.live && <div className="rounded-2xl p-3 border border-[#F0D9A8] bg-[#FFF6DD] space-y-1"><p className="text-[11px] font-extrabold tracking-wider text-[#8a5a00]">CẬP NHẬT {s.live.date.split('-').reverse().join('/')} · ĐÚNG THỜI VỤ</p>{s.live.headline && <p className="font-black text-g-d text-sm">{s.live.headline}</p>}{s.live.season && <p className="text-xs font-semibold text-gray-700">🌱 {s.live.season.stage}: {s.live.season.focus}</p>}{s.live.season?.weather && <p className="text-xs text-gray-600">⛅ {s.live.season.weather}</p>}{s.live.season?.combo && <p className="text-xs text-gray-600">🧺 Combo hợp mùa: <b>{s.live.season.combo}</b></p>}</div>}
      <div className="rounded-3xl p-4 border border-[#D5E8C6]" style={{ background: 'linear-gradient(180deg,#EEF6E4,#E6F1DA)' }}>
        <div className="flex items-center gap-3"><span className="pill bg-white/70 text-g-d"><Ic n="spark" s={18} />Cấp {lv.level}</span><span className="text-xl font-black text-g-d">Tiếp tục hành trình</span></div>
        <div className="xpbar mt-3"><i style={{ width: `${pctXp}%` }} /></div>
        <div className="flex justify-between mt-2 font-bold text-gray-500"><span>{lv.into} / {lv.next} XP</span><span>{pctXp}%</span></div>
      </div>
      <div className="grid grid-cols-2 gap-4">{mods.map(([to, id, lb, bg, col, ic]) => { const pct = Math.min(100, (s.mods[id] || 0) * 10); return (
        <Link key={id} to={to} className={`card !p-4 space-y-3 active:scale-[.98] transition relative ${hot === id ? 'ring-2 ring-amber glow' : ''}`}>{hot === id && <span className="absolute -top-2 left-3 pill !py-0.5 !text-xs bg-amber text-white wiggle">👉 Làm ngay</span>}
          <div className="flex items-start justify-between"><span className="w-16 h-16 rounded-2xl flex items-center justify-center overflow-hidden" style={{ background: bg, color: col }}>{ic.startsWith('/') ? <img src={ic} alt="" className="w-full h-full object-cover" /> : ic.startsWith('emoji:') ? <span className="text-4xl">{ic.slice(6)}</span> : <Ic n={ic} s={34} />}</span><Ring pct={pct} /></div>
          <div><p className="text-lg font-black text-g-d leading-tight">{lb}</p><p className="text-gray-500 font-semibold">Tiến độ {pct}% · đã chơi {s.mods[id] || 0} lần</p><p className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-sm font-extrabold ${doneToday(id) ? 'bg-[#CDE9BE] text-g-d' : 'bg-[#F1EFE4] text-gray-500'}`}>{doneToday(id) ? '✅ Hôm nay đã làm' : '⬜ Hôm nay chưa làm'}</p></div>
        </Link>); })}</div>
      <Link to="/path" className="btn-a w-full">Lộ trình 30 ngày</Link>
      <div className="card space-y-2"><h3 className="font-black text-g-d text-xl">Mức thành thạo theo chủ đề</h3>
        {Object.entries(TOPICS).map(([k, n]) => <div key={k} className="flex items-center gap-2 text-sm font-bold"><span className="w-24">{n}</span><div className="xpbar flex-1"><i style={{ width: `${s.mastery[k] ?? 0}%` }} /></div><span className="w-8 text-right">{s.mastery[k] ?? '–'}</span></div>)}</div>
    </Shell>
  );
}
