import { ReactNode } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useStore } from './store';
import { levelOf } from './game';
import { Crop, CROPS } from './data';

export function Mascot({ size = 90, mood = 'happy' }: { size?: number; mood?: 'happy' | 'sad' | 'cheer' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className="sway" aria-label="Cu Xanh">
      <ellipse cx="60" cy="108" rx="30" ry="6" fill="#00000014" />
      <path d="M60 40C52 18 30 12 18 20c4 20 22 30 42 24z" fill="#8BC34A" /><path d="M60 40c8-22 30-28 42-20-4 20-22 30-42 24z" fill="#66BB6A" />
      <circle cx="60" cy="74" r="32" fill="#8BC34A" /><circle cx="60" cy="74" r="32" fill="url(#g)" opacity=".25" />
      <defs><radialGradient id="g"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#1B5E20" /></radialGradient></defs>
      <path d="M26 52 60 22l34 30z" fill="#F9A825" stroke="#c78400" strokeWidth="2" /><path d="M36 48q24-8 48 0" stroke="#fff3c4" strokeWidth="3" fill="none" />
      <circle cx="47" cy="74" r="6" fill="#1B5E20" /><circle cx="73" cy="74" r="6" fill="#1B5E20" /><circle cx="49" cy="72" r="2" fill="#fff" /><circle cx="75" cy="72" r="2" fill="#fff" />
      <circle cx="38" cy="86" r="5" fill="#ffab91" opacity=".7" /><circle cx="82" cy="86" r="5" fill="#ffab91" opacity=".7" />
      {mood === 'sad' ? <path d="M50 94q10-8 20 0" stroke="#1B5E20" strokeWidth="4" fill="none" strokeLinecap="round" /> : mood === 'cheer' ? <path d="M48 86q12 16 24 0z" fill="#1B5E20" /> : <path d="M50 88q10 10 20 0" stroke="#1B5E20" strokeWidth="4" fill="none" strokeLinecap="round" />}
    </svg>
  );
}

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
      {thirst && <g><path d="M92 20q8 12 0 18q-8-6 0-18z" fill="#4FC3F7" /><text x="86" y="52" fontSize="12">💧</text></g>}
    </svg>
  );
}

export function Toasts() {
  const t = useStore((s) => s.toasts);
  return <div className="fixed top-3 inset-x-0 z-50 flex flex-col items-center gap-2 pointer-events-none">{t.map((x) => <div key={x.id} className="rise bg-g-d text-white px-4 py-2 rounded-2xl shadow-soft text-sm font-semibold max-w-[90%]">{x.msg}</div>)}</div>;
}

export function TopBar({ title, back }: { title?: string; back?: boolean }) {
  const s = useStore(); const nav = useNavigate(); const lv = levelOf(s.xp);
  return (
    <div className="sticky top-0 z-20 bg-cream/95 backdrop-blur px-4 pt-3 pb-2">
      <div className="flex items-center gap-2">
        {back && <button onClick={() => nav(-1)} className="btn-s !px-3 !py-1.5" aria-label="Quay lại">←</button>}
        {title ? <h1 className="font-extrabold text-g-d text-lg flex-1 truncate">{title}</h1> : <Link to="/profile" className="flex-1 font-bold text-g-d truncate">👤 {s.name}</Link>}
        <span className="chip text-amber">🔥 {s.streak}</span><span className="chip">🪙 {s.coins}</span><Link to="/notifications" className="chip">🔔</Link>
      </div>
      {!title && <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-g-d"><span>Cấp {lv.level}</span><div className="flex-1 h-2.5 bg-white rounded-full overflow-hidden"><div className="h-full bg-g-l rounded-full" style={{ width: `${(lv.into / lv.next) * 100}%` }} /></div><span>{lv.into}/{lv.next} XP</span></div>}
    </div>
  );
}

const tabs = [['/', '🌳', 'Vườn'], ['/learn', '📚', 'Học'], ['/rank', '🏆', 'Thi đấu'], ['/rewards', '🎁', 'Quà'], ['/profile', '🙂', 'Tôi']];
export function Shell({ children, title, back, hideNav }: { children: ReactNode; title?: string; back?: boolean; hideNav?: boolean }) {
  const rm = useStore((s) => s.settings.reduceMotion);
  return (
    <div className={`mx-auto max-w-[480px] min-h-full flex flex-col bg-cream ${rm ? 'reduce' : ''}`}>
      <Toasts /><TopBar title={title} back={back} />
      <main className="flex-1 px-4 pb-28 pt-2 space-y-4">{children}</main>
      {!hideNav && (
        <nav className="fixed bottom-0 inset-x-0 z-30"><div className="mx-auto max-w-[480px] bg-white border-t border-g/10 grid grid-cols-5 shadow-soft pb-[env(safe-area-inset-bottom)]">
          {tabs.map(([to, ic, lb]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex flex-col items-center py-2 text-xs font-bold ${isActive ? 'text-g bg-g/10' : 'text-gray-500'}`}><span className="text-xl">{ic}</span>{lb}</NavLink>)}
        </div></nav>
      )}
    </div>
  );
}
export const Progress = ({ v, max, c = 'bg-g' }: { v: number; max: number; c?: string }) => <div className="h-3 bg-gray-200 rounded-full overflow-hidden"><div className={`h-full rounded-full ${c} transition-all`} style={{ width: `${Math.min(100, (v / max) * 100)}%` }} /></div>;
export const Cu = ({ say, mood }: { say: string; mood?: 'happy' | 'sad' | 'cheer' }) => <div className="flex items-end gap-2"><Mascot size={64} mood={mood} /><div className="bg-white rounded-2xl rounded-bl-none p-3 text-sm font-medium shadow-soft flex-1">{say}</div></div>;
export const Done = ({ title, lines, to = '/learn', btn = 'Về trung tâm học' }: { title: string; lines: string[]; to?: string; btn?: string }) => (
  <div className="card text-center space-y-3 pop"><Mascot mood="cheer" size={100} /><h2 className="text-xl font-extrabold text-g-d">{title}</h2>{lines.map((l) => <p key={l} className="font-semibold">{l}</p>)}<Link to={to} className="btn-p w-full">{btn}</Link></div>
);
