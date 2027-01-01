import { MyHero, Celebrate } from './hero';
import { Companion } from './companion';
import { ReactNode } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useStore } from './store';
import { levelOf, today, DAY_XP_MAX } from './game';
import { Crop, CROPS } from './data';
import { Ic } from './icons';

export function Mascot({ size = 90, mood = 'happy' }: { size?: number; mood?: 'happy' | 'sad' | 'cheer' }) {
  return <img src="/img/ui/mascot.jpg" width={size} height={size} alt="Cu Xanh AI" className={`rounded-3xl object-cover ${mood === 'sad' ? 'saturate-50' : ''}`} style={{ width: size, height: size }} />;
}
/** Chân dung tròn Cu Xanh AI (viền xanh ngọc) dùng trong thẻ gợi ý. */
export const CuFace = ({ size = 56 }: { size?: number }) => <span className="inline-block shrink-0 rounded-full overflow-hidden" style={{ width: size, height: size, border: '2.5px solid #47E0A0', boxShadow: '0 0 14px rgba(71,224,160,.35)', background: '#04201A' }}><img src="/img/ui/mascot.jpg" alt="Cu Xanh AI" className="w-full h-full object-cover" style={{ objectPosition: '50% 38%', transform: 'scale(1.25)' }} /></span>;
/** Thẻ gợi ý của Cu Xanh AI: "Cu Xanh AI · <tiêu đề>" + nội dung. */
export const AiCard = ({ title, children, action, raw }: { title: string; children: ReactNode; action?: ReactNode; raw?: boolean }) => (
  <div className="rounded-[28px] p-4 flex items-start gap-3" style={{ background: 'linear-gradient(135deg,#0F3A30,#0B2A24)', border: '1.5px solid #1F5A4A' }}>
    <CuFace size={62} /><div className="flex-1 min-w-0"><p className="font-black text-[17px]" style={{ color: '#47E0A0' }}>{raw ? title : `Cu Xanh AI · ${title}`}</p><div className="font-bold leading-snug text-[16px]" style={{ color: '#E6F5EE' }}>{children}</div>{action}</div>
  </div>
);
/** Biểu tượng 3D của AI Nexus (cắt từ bộ icon 3D). */
export const I3 = ({ n, s = 32, className = '' }: { n: string; s?: number; className?: string }) => <img src={`/img/i3/${n}.png`} alt="" width={s} height={s} className={`shrink-0 object-contain ${className}`} style={{ width: s, height: s }} draggable={false} />;
export const Avatar = ({ size = 48 }: { size?: number }) => <span className="inline-block rounded-full overflow-hidden" style={{ border: '2.5px solid #47E0A0', background: '#0F2B25', boxShadow: '0 0 12px rgba(71,224,160,.3)', width: size, height: size }}><MyHero face size={size} /></span>;

export function Plant({ crop, stage, thirst, size = 120 }: { crop: Crop | null; stage: number; thirst?: boolean; size?: number }) {
  const fruit = crop ? CROPS[crop].fruit : '#8EF5C8';
  const sc = [0.2, 0.35, 0.55, 0.8, 0.9, 1][stage];
  const leaf = thirst ? '#A5A56B' : '#43A047'; const leaf2 = thirst ? '#BDBD7E' : '#66BB6A';
  const dots = stage >= 5 ? [[-26, -20], [24, -10], [0, -34], [-12, 6], [14, 14]] : [];
  const flowers = stage === 4 ? [[-24, -22], [20, -14], [2, -36], [-10, 4], [18, 10], [-30, 0]] : [];
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={thirst ? '' : 'sway'}>
      <ellipse cx="60" cy="108" rx="42" ry="10" fill="#6D4C41" /><ellipse cx="60" cy="104" rx="38" ry="8" fill="#8D6E63" />
      {stage === 0 ? <ellipse cx="60" cy="100" rx="7" ry="5" fill="#5D4037" /> : (
        <g transform={`translate(60 102) scale(${sc}) translate(-60 -102)`}>
          <rect x="56" y="58" width="8" height="46" rx="4" fill="#795548" />
          <circle cx="60" cy="52" r="30" fill={leaf} /><circle cx="38" cy="62" r="20" fill={leaf2} /><circle cx="82" cy="62" r="20" fill={leaf2} /><circle cx="60" cy="34" r="20" fill={leaf2} />
          {flowers.map(([x, y], i) => <circle key={i} cx={60 + x} cy={52 + y} r="5" fill="#fff" stroke="#f8bbd0" />)}
          {dots.map(([x, y], i) => <g key={i}><circle cx={60 + x} cy={52 + y} r={crop === 'durian' ? 9 : 6} fill={fruit} />{crop === 'durian' && <circle cx={60 + x} cy={52 + y} r="9" fill="none" stroke="#558B2F" strokeDasharray="2 3" />}</g>)}
        </g>
      )}
      {thirst && <text x="86" y="30" fontSize="16">💧</text>}
    </svg>
  );
}
/** Ảnh minh hoạ chính thức cho cây: dùng ảnh thiết kế khi khớp, không thì vẽ SVG. */
export function PlantArt({ crop, stage, thirst, size = 200 }: { crop: Crop | null; stage: number; thirst?: boolean; size?: number }) {
  if (crop === 'coffee' && stage >= 2 && !thirst) return <img src="/img/ui/coffee3d.jpg" alt="Cây cà phê" className="object-contain rounded-3xl" style={{ height: size }} />;
  if (crop === 'coffee' && stage >= 2 && thirst) return <img src="/img/ui/sick.jpg" alt="Cây cà phê khát" className="object-cover rounded-3xl" style={{ height: size, width: size * 1.6 }} />;
  const pic = crop === 'coffee' ? (stage === 1 ? 'sprout' : '') : crop ? (stage === 1 ? 'sprout' : stage === 2 ? 'seedling' : stage >= 3 ? (crop === 'pepper' ? 'pepper' : crop === 'durian' ? 'durian' : '') : '') : '';
  if (pic) return <img src={`/img/ui/${pic}.jpg`} alt="Cây trồng" className="object-cover rounded-3xl" style={{ height: size, width: size, border: '1.5px solid #2E8A6C', filter: thirst ? 'saturate(.45) sepia(.55) brightness(.85)' : undefined }} />;
  return <Plant crop={crop} stage={stage} thirst={thirst} size={size} />;
}

export function Toasts() {
  const t = useStore((s) => s.toasts);
  return <div className="fixed top-3 inset-x-0 z-50 flex flex-col items-center gap-2 pointer-events-none">{t.map((x) => <div key={x.id} style={{ background: 'linear-gradient(90deg,#8EF5C8,#3BE3A4)' }} className="rise text-[#06281F] px-4 py-2 rounded-2xl shadow-soft text-sm font-bold max-w-[90%]">{x.msg}</div>)}</div>;
}

export function Logo({ size = 56 }: { size?: number }) { return <span className="rounded-2xl flex items-center justify-center overflow-hidden shrink-0" style={{ width: size, height: size, background: '#fff', border: '1.5px solid #47E0A0', boxShadow: '0 0 14px rgba(71,224,160,.35)' }}><img src="/img/logo.jpg" alt="Phân hữu cơ Hành Tinh Xanh" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /></span>; }
export function Brand({ right }: { right?: ReactNode }) {
  return <div className="flex items-center gap-3"><Logo /><div className="flex-1 leading-tight"><p className="text-[21px] font-black text-white">Hành Tinh Xanh</p><p className="text-sm font-extrabold tracking-[.12em]" style={{ color: '#47E0A0' }}>ACADEMY</p></div>{right}</div>;
}
export function HomeHeader() {
  const s = useStore(); const lv = levelOf(s.xp);
  const dayXp = Math.min(DAY_XP_MAX, Math.max(s.dayLog[today()]?.xp || 0, s.srv?.day?.xp || 0));
  return (
    <div className="px-5 pt-4 pb-1 space-y-2.5">
      <div className="flex items-center gap-3">
        <Logo size={50} />
        <div className="flex-1 min-w-0"><p className="text-[20px] font-black leading-tight text-white truncate">Hành Tinh Xanh</p><p className="text-[13px] font-semibold text-gray-500 truncate flex items-center gap-1"><span className="inline-flex items-center gap-1 text-[#F7C873]"><I3 n="flame" s={18} />{s.streak} ngày</span> · Cấp {lv.level} · {dayXp}/{DAY_XP_MAX} XP</p></div>
        <Link to="/profile" className="shrink-0" aria-label="Hồ sơ"><Avatar size={42} /></Link>
        <Link to="/notifications" className="iconbtn !w-11 !h-11 !rounded-2xl shrink-0" aria-label="Thông báo"><I3 n="bell" s={34} /></Link>
      </div>
      <div className="xpbar"><i style={{ width: `${(dayXp / DAY_XP_MAX) * 100}%` }} /></div>
    </div>
  );
}
export function PageHeader({ title, back, right }: { title: string; back?: boolean; right?: ReactNode }) {
  const nav = useNavigate(); const s = useStore();
  return (
    <div className="sticky top-0 z-20 px-5 pt-5 pb-2 flex items-center gap-3 backdrop-blur" style={{ background: 'rgba(7,33,28,.92)' }}>
      {back && <button onClick={() => nav(-1)} className="iconbtn !w-14 !h-14" aria-label="Quay lại"><Ic n="left" s={26} /></button>}
      <Logo size={36} /><h1 className="font-black text-white text-[22px] leading-[1.15] flex-1 min-w-0">{title}</h1>
      {right ?? <><span className="pill !px-2.5 bg-[#4A3B22] text-[#F7C873]"><Ic n="flame" s={16} />{s.streak}</span><span className="pill !px-2.5 bg-[#4A3B22] text-[#F7C873]"><Ic n="coin" s={16} />{s.coins}</span></>}
    </div>
  );
}

const tabs: [string, string, string][] = [['/', 'garden', 'Vườn'], ['/learn', 'book', 'Học'], ['/quiz', 'cu', 'Cu Xanh AI'], ['/rank', 'trophy', 'Thi đấu'], ['/rewards', 'gift', 'Quà'], ['/profile', 'farmer', 'Tôi']];
export function BottomNav() {
  const left = tabs.filter((x) => x[1] !== 'cu').slice(0, 2); const right = tabs.filter((x) => x[1] !== 'cu').slice(2);
  const item = ([to, ic, lb]: [string, string, string]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `relative flex flex-col items-center gap-0.5 text-[12.5px] font-extrabold ${isActive ? 'text-[#47E0A0]' : 'text-[#8FB6A8]'}`}>{({ isActive }) => <><span className="w-[52px] h-[48px] rounded-2xl flex items-center justify-center transition" style={isActive ? { background: '#123B31', border: '1.5px solid #47E0A0', boxShadow: '0 0 14px rgba(71,224,160,.35)' } : { border: '1.5px solid transparent' }}><I3 n={ic} s={isActive ? 40 : 36} /></span>{lb}{isActive && <i className="absolute -top-2 h-[3px] w-8 rounded-full" style={{ background: '#47E0A0' }} />}</>}</NavLink>;
  return (
    <nav className="fixed bottom-0 inset-x-0 z-30"><div className="mx-auto max-w-[480px] grid grid-cols-6 items-end pt-3 pb-[max(8px,env(safe-area-inset-bottom))] backdrop-blur rounded-t-[30px]" style={{ background: 'rgba(6,26,22,.97)', borderTop: '1.5px solid #1F5A4A' }}>
      {left.map(item)}
      <NavLink to="/quiz" className="relative flex flex-col items-center gap-0.5 text-[12.5px] font-extrabold text-[#47E0A0]"><span className="-mt-8 rounded-full" style={{ boxShadow: '0 0 22px rgba(71,224,160,.55)' }}><CuFace size={62} /></span><span className="whitespace-nowrap">Cu Xanh</span></NavLink>
      {right.map(item)}
    </div></nav>
  );
}
export function Shell({ children, title, back, hideNav, home, bare }: { children: ReactNode; title?: string; back?: boolean; hideNav?: boolean; home?: boolean; bare?: boolean }) {
  const rm = useStore((s) => s.settings.reduceMotion);
  return (
    <div className={`mx-auto max-w-[480px] min-h-full flex flex-col ${rm ? 'reduce' : ''}`}>
      <Toasts />
      {!bare && (home ? <HomeHeader /> : <PageHeader title={title || ''} back={back} />)}
      <main className={`flex-1 px-5 ${hideNav ? 'pb-32' : 'pb-28'} pt-2 space-y-4`}>{children}</main>
      {!hideNav && !bare && !home && <Companion />}
      {!hideNav && <BottomNav />}
    </div>
  );
}
export const Progress = ({ v, max }: { v: number; max: number }) => <div className="xpbar"><i style={{ width: `${Math.min(100, (v / max) * 100)}%` }} /></div>;
export const Segs = ({ n, cur }: { n: number; cur: number }) => <div className="flex gap-2">{Array.from({ length: n }, (_, i) => <div key={i} className={`seg ${i < cur ? 'done' : i === cur ? 'cur' : ''}`} />)}</div>;
export const Cu = ({ say, title = 'Gợi ý' }: { say: string; mood?: 'happy' | 'sad' | 'cheer'; title?: string }) => <AiCard title={title}>{say}</AiCard>;
export const Done = ({ title, lines, to = '/learn', btn = 'Về trung tâm học' }: { title: string; lines: string[]; to?: string; btn?: string }) => (
  <div className="card text-center space-y-3 pop"><img src="/img/ui/trophy.jpg" alt="" className="mx-auto rounded-3xl w-48" /><h2 className="text-2xl font-black text-g-d">{title}</h2>{lines.map((l) => <p key={l} className="font-bold">{l}</p>)}<Link to={to} className="btn-p w-full">{btn}</Link></div>
);
export const Ring = ({ pct, size = 48, color = '#47E0A0' }: { pct: number; size?: number; color?: string }) => { const r = size / 2 - 5; const c = 2 * Math.PI * r; return <svg width={size} height={size}><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#235C4C" strokeWidth="5" /><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${(pct / 100) * c} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} /></svg>; };
