import { MyHero, Celebrate } from './hero';
import { Companion } from './companion';
import { ReactNode } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useStore } from './store';
import { levelOf } from './game';
import { Crop, CROPS } from './data';
import { Ic } from './icons';

export function Mascot({ size = 90, mood = 'happy' }: { size?: number; mood?: 'happy' | 'sad' | 'cheer' }) {
  return <img src="/img/mascot.jpg" width={size} height={size} alt="Cu Xanh" className={`mix-blend-multiply rounded-3xl object-contain ${mood === 'sad' ? 'saturate-50' : ''}`} style={{ width: size, height: size }} />;
}
export const Avatar = ({ size = 48 }: { size?: number }) => <span className="inline-block rounded-full overflow-hidden border-2 border-g-l/60 bg-[#E8F3DE]" style={{ width: size, height: size }}><MyHero face size={size} /></span>;

export function Plant({ crop, stage, thirst, size = 120 }: { crop: Crop | null; stage: number; thirst?: boolean; size?: number }) {
  const fruit = crop ? CROPS[crop].fruit : '#8BC34A';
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
  if (crop === 'coffee' && stage === 2 && !thirst) return <img src="/img/coffee-young.jpg" alt="Cây cà phê" className="mix-blend-multiply object-contain" style={{ height: size }} />;
  if (crop === 'coffee' && stage >= 2 && thirst) return <img src="/img/coffee-yellow.jpg" alt="Cây cà phê khát" className="mix-blend-multiply object-contain" style={{ height: size }} />;
  return <Plant crop={crop} stage={stage} thirst={thirst} size={size} />;
}

export function Toasts() {
  const t = useStore((s) => s.toasts);
  return <div className="fixed top-3 inset-x-0 z-50 flex flex-col items-center gap-2 pointer-events-none">{t.map((x) => <div key={x.id} className="rise bg-g-d text-white px-4 py-2 rounded-2xl shadow-soft text-sm font-bold max-w-[90%]">{x.msg}</div>)}</div>;
}

export function HomeHeader() {
  const s = useStore(); const lv = levelOf(s.xp);
  return (
    <div className="px-5 pt-4 pb-1 space-y-3">
      <div className="flex items-center gap-2">
        <Link to="/profile"><Avatar size={48} /></Link>
        <div className="flex-1 min-w-0"><p className="text-[13px] font-semibold text-gray-500 leading-none whitespace-nowrap">Vườn của bạn</p><p className="text-2xl font-black text-g-d leading-tight whitespace-nowrap">Cấp {lv.level}</p></div>
        <span className="pill !px-2.5 whitespace-nowrap bg-[#FFF1CC] text-[#9A6B00]"><Ic n="flame" s={18} />{s.streak}</span>
        <span className="pill !px-2.5 whitespace-nowrap bg-[#FFF1CC] text-[#9A6B00]"><Ic n="coin" s={18} />{s.coins} hạt</span>
        <Link to="/notifications" className="iconbtn !w-10 !h-10 !rounded-full"><Ic n="bell" s={20} /></Link>
      </div>
      <div className="flex items-center gap-3 text-sm font-extrabold text-g-d"><span className="whitespace-nowrap">{lv.into} / {lv.next} XP</span><div className="xpbar flex-1"><i style={{ width: `${(lv.into / lv.next) * 100}%` }} /></div></div>
    </div>
  );
}
export function PageHeader({ title, back, right }: { title: string; back?: boolean; right?: ReactNode }) {
  const nav = useNavigate(); const s = useStore();
  return (
    <div className="sticky top-0 z-20 bg-cream/95 backdrop-blur px-5 pt-4 pb-2 flex items-center gap-3">
      {back && <button onClick={() => nav(-1)} className="iconbtn" aria-label="Quay lại"><Ic n="left" /></button>}
      <h1 className="font-black text-g-d text-2xl flex-1 truncate">{title}</h1>
      {right ?? <><span className="pill bg-[#FFF1CC] text-[#9A6B00]"><Ic n="flame" s={16} />{s.streak}</span><span className="pill bg-[#FFF1CC] text-[#9A6B00]"><Ic n="coin" s={16} />{s.coins}</span></>}
    </div>
  );
}

const tabs = [['/', 'leaf', 'Vườn'], ['/learn', 'book', 'Học'], ['/rank', 'trophy', 'Thi đấu'], ['/rewards', 'gift', 'Quà'], ['/profile', 'user', 'Tôi']];
export function BottomNav() {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-30"><div className="mx-auto max-w-[480px] bg-white/95 backdrop-blur border-t border-[#EFE9D6] grid grid-cols-5 pt-2 pb-[max(8px,env(safe-area-inset-bottom))]">
      {tabs.map(([to, ic, lb]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex flex-col items-center gap-0.5 text-[13px] font-extrabold ${isActive ? 'text-g-d' : 'text-[#7b8a73]'}`}>{({ isActive }) => <><span className={`px-5 py-1.5 rounded-full ${isActive ? 'bg-[#DDEFD3]' : ''}`}><Ic n={ic} s={26} /></span>{lb}</>}</NavLink>)}
    </div></nav>
  );
}
export function Shell({ children, title, back, hideNav, home, bare }: { children: ReactNode; title?: string; back?: boolean; hideNav?: boolean; home?: boolean; bare?: boolean }) {
  const rm = useStore((s) => s.settings.reduceMotion);
  return (
    <div className={`mx-auto max-w-[480px] min-h-full flex flex-col bg-cream ${rm ? 'reduce' : ''}`}>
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
export const Cu = ({ say, mood }: { say: string; mood?: 'happy' | 'sad' | 'cheer' }) => <div className="flex items-end gap-2"><Mascot size={64} mood={mood} /><div className="bg-white rounded-2xl rounded-bl-none p-3 text-sm font-bold shadow-soft flex-1 border border-[#EFE9D6]">{say}</div></div>;
export const Done = ({ title, lines, to = '/learn', btn = 'Về trung tâm học' }: { title: string; lines: string[]; to?: string; btn?: string }) => (
  <div className="card text-center space-y-3 pop"><Celebrate size={130} /><h2 className="text-2xl font-black text-g-d">{title}</h2>{lines.map((l) => <p key={l} className="font-bold">{l}</p>)}<Link to={to} className="btn-p w-full">{btn}</Link></div>
);
export const Ring = ({ pct, size = 48 }: { pct: number; size?: number }) => { const r = size / 2 - 5; const c = 2 * Math.PI * r; return <svg width={size} height={size}><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#DDE9D2" strokeWidth="5" /><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#6DBB5E" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${(pct / 100) * c} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} /></svg>; };
