import { useEffect, useRef, useState } from 'react';
import { useStore } from './store';

// Nhân vật hoạt hình của nhân viên: 6 lựa chọn (mỗi lựa chọn là một chỉ số).
import { Avatar, SKINS, HAIRS, HAIR_COLORS, HATS, SHIRTS, ACCS, clampA } from './avatar';
export * from './avatar';
export type Act = 'walk' | 'water' | 'fert' | 'sun' | 'cheer' | 'idle';

export function Hero({ cfg, act = 'idle', size = 96, flip = false, face = false }: { cfg: Avatar; act?: Act; size?: number; flip?: boolean; face?: boolean }) {
  const [sk, h, hc, ht, sh, ac] = clampA(cfg); const skin = SKINS[sk], hair = HAIR_COLORS[hc], shirt = SHIRTS[sh];
  const dark = '#3b2a1e';
  const hairBack = h === 2 ? <><path d="M24 40C19 68 25 80 33 80L36 50Z" fill={hair} /><path d="M76 40C81 68 75 80 67 80L64 50Z" fill={hair} /></> : null;
  const hairFront = [
    <path key="0" d="M25 42C23 14 77 14 75 42C68 31 58 28 50 30C42 28 32 31 25 42Z" fill={hair} />,
    <path key="1" d="M24 44C20 12 78 8 76 40C66 34 52 24 38 32C33 36 29 41 24 44Z" fill={hair} />,
    <path key="2" d="M25 42C23 14 77 14 75 42C68 31 58 28 50 30C42 28 32 31 25 42Z" fill={hair} />,
    <g key="3"><path d="M25 42C23 14 77 14 75 42C68 31 58 28 50 30C42 28 32 31 25 42Z" fill={hair} /><circle cx="50" cy="14" r="9" fill={hair} /></g>,
    <g key="4" fill={hair}>{[[28, 34], [36, 24], [47, 19], [58, 22], [68, 28], [73, 38], [26, 44]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="9" />)}</g>,
    <path key="5" d="M27 38C28 22 72 22 73 38C66 30 34 30 27 38Z" fill={hair} />,
  ][h];
  const hat = [null,
    <g key="h1"><path d="M10 36L50 4L90 36Q50 44 10 36Z" fill="#E8C777" stroke="#C9A24F" strokeWidth="1.5" /><path d="M24 33Q50 40 76 33" stroke="#C9A24F" fill="none" strokeWidth="1.5" /><path d="M30 37L28 56M70 37L72 56" stroke="#D9534F" fill="none" strokeWidth="1.8" /></g>,
    <g key="h2"><path d="M26 34C26 12 74 12 74 34Z" fill={shirt} /><path d="M24 34H86L84 38H24Z" fill={shirt} opacity=".85" /><circle cx="50" cy="19" r="3" fill="#fff" opacity=".8" /></g>,
    <g key="h3"><path d="M26 32C26 14 74 14 74 32Z" fill="#8FB86B" /><path d="M14 36C26 28 74 28 86 36C70 42 30 42 14 36Z" fill="#79A557" /></g>][ht];
  const accessory = [null,
    <g key="a1" fill="none" stroke="#2b2b2b" strokeWidth="1.8"><circle cx="41" cy="44" r="6.5" /><circle cx="59" cy="44" r="6.5" /><path d="M47.5 44H52.5" /></g>,
    <g key="a2"><rect x="33" y="62" width="34" height="8" rx="4" fill="#E8A317" /><path d="M58 68l4 12 5-3-3-9z" fill="#E8A317" /></g>,
    <g key="a3"><circle cx="68" cy="26" r="3.2" fill="#FF8FA3" /><circle cx="64.5" cy="23.5" r="2.4" fill="#FFB3C1" /><circle cx="71.5" cy="23.5" r="2.4" fill="#FFB3C1" /><circle cx="68" cy="26" r="1.4" fill="#FFD166" /></g>][ac];
  const head = (
    <g className="hero-head">
      {hairBack}
      <circle cx="26" cy="46" r="4.5" fill={skin} /><circle cx="74" cy="46" r="4.5" fill={skin} />
      <circle cx="50" cy="42" r="25" fill={skin} />
      {hairFront}
      <circle cx="41" cy="44" r="2.8" fill={dark} /><circle cx="59" cy="44" r="2.8" fill={dark} /><circle cx="42" cy="43" r="1" fill="#fff" /><circle cx="60" cy="43" r="1" fill="#fff" />
      <ellipse cx="35" cy="52" rx="4" ry="2.6" fill="#FF9AA2" opacity=".55" /><ellipse cx="65" cy="52" rx="4" ry="2.6" fill="#FF9AA2" opacity=".55" />
      <path d={act === 'cheer' ? 'M42 52Q50 62 58 52Z' : 'M44 53Q50 58 56 53'} fill={act === 'cheer' ? '#B5413A' : 'none'} stroke={dark} strokeWidth="1.8" strokeLinecap="round" />
      {accessory && ac !== 2 ? accessory : null}{hat}
    </g>
  );
  if (face) return <svg viewBox="12 6 76 70" width={size} height={size}><circle cx="50" cy="42" r="40" fill="#E8F3DE" />{head}</svg>;
  return (
    <svg viewBox="0 0 100 134" width={size} height={size * 1.34} className={`hero ${act === 'walk' ? 'hero-walk' : ''} hero-${act}`} style={{ transform: flip ? 'scaleX(-1)' : undefined, overflow: 'visible' }}>
      <ellipse cx="50" cy="130" rx="22" ry="4" fill="#000" opacity=".15" />
      <g className="hero-body">
        <g className="hero-legL"><rect x="37" y="98" width="11" height="26" rx="5" fill="#4E5D3A" /><ellipse cx="42" cy="125" rx="8" ry="4.5" fill="#3b2a1e" /></g>
        <g className="hero-legR"><rect x="52" y="98" width="11" height="26" rx="5" fill="#4E5D3A" /><ellipse cx="58" cy="125" rx="8" ry="4.5" fill="#3b2a1e" /></g>
        <g className="hero-armL"><rect x="22" y="68" width="10" height="27" rx="5" fill={shirt} /><circle cx="27" cy="96" r="5" fill={skin} /></g>
        <rect x="31" y="64" width="38" height="38" rx="12" fill={shirt} />
        <path d="M44 64L50 72L56 64" fill="#fff" opacity=".85" /><path d="M60 82c4-5 9-4 11-1-3 4-8 5-11 1z" fill="#C5E1A5" />
        {ac === 2 ? accessory : null}
        <g className="hero-armR"><rect x="68" y="68" width="10" height="27" rx="5" fill={shirt} /><circle cx="73" cy="96" r="5" fill={skin} />
          {act === 'water' && <g className="hero-can"><path d="M70 92h20v14c0 3-2 5-5 5H75c-3 0-5-2-5-5z" fill="#4FA3D1" stroke="#2c7aa6" strokeWidth="1.5" /><path d="M90 96l12-6v5l-12 7z" fill="#4FA3D1" stroke="#2c7aa6" strokeWidth="1.5" /><path d="M72 92c0-8 16-8 16 0" fill="none" stroke="#2c7aa6" strokeWidth="2" />{[0, 1, 2].map((i) => <circle key={i} className={`drop d${i}`} cx={101 + i * 3} cy="100" r="1.8" fill="#6EC3F0" />)}</g>}
          {act === 'fert' && <g className="hero-can"><path d="M68 88h20l3 24H66z" fill="#C49A6C" stroke="#8a6a43" strokeWidth="1.5" /><path d="M72 98l6-5 6 5-6 5z" fill="#6FA84B" /></g>}
          {act === 'sun' && <g className="hero-can"><circle cx="86" cy="80" r="7" fill="#FFC83D" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} x1="86" y1="80" x2={86 + Math.cos((a * Math.PI) / 180) * 12} y2={80 + Math.sin((a * Math.PI) / 180) * 12} stroke="#FFC83D" strokeWidth="2" strokeLinecap="round" />)}</g>}
        </g>
      </g>
      <g className="hero-headwrap">{head}</g>
    </svg>
  );
}

// Nhân vật của chính người chơi (lấy từ cấu hình đã lưu)
export const MyHero = (p: { act?: Act; size?: number; flip?: boolean; face?: boolean }) => { const a = useStore((s) => s.avatar); return <Hero cfg={a} {...p} />; };

// Khu vườn: nhân vật tự đi lại, và đi tới đúng ô đất khi người chơi tưới / bón / phơi nắng.
const SPOTS: [number, number][] = [[22, 78], [50, 78], [77, 78], [22, 98], [50, 98], [77, 98]];
const WANDER: [number, number][] = [[12, 92], [36, 90], [63, 90], [88, 92], [50, 60], [30, 70], [70, 70]];
export function GardenHero() {
  const cfg = useStore((s) => s.avatar); const act = useStore((s) => s.act);
  const [pos, setPos] = useState<[number, number]>([40, 92]); const [mode, setMode] = useState<Act>('idle'); const [flip, setFlip] = useState(false); const busy = useRef(false); const lastX = useRef(40); const lastAct = useRef(0);
  const go = (to: [number, number]) => { setFlip(to[0] < lastX.current); lastX.current = to[0]; setPos(to); };
  useEffect(() => { // đi dạo tự động
    const id = setInterval(() => { if (busy.current) return; const to = WANDER[Math.floor(Math.random() * WANDER.length)]; setMode('walk'); go(to); setTimeout(() => !busy.current && setMode('idle'), 2300); }, 5200);
    return () => clearInterval(id);
  }, []);
  useEffect(() => { // làm việc theo hành động của người chơi
    if (!act || act.t === lastAct.current) return; lastAct.current = act.t; busy.current = true;
    const spot = SPOTS[act.plot] || SPOTS[0]; setMode('walk'); go([spot[0], Math.min(96, spot[1])]);
    const a = setTimeout(() => setMode(act.kind), 2300); const b = setTimeout(() => { setMode('idle'); busy.current = false; }, 5200);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [act?.t]);
  return <div className="absolute pointer-events-none" style={{ left: `${pos[0]}%`, top: `${pos[1] * 0.92}%`, transform: 'translate(-50%,-100%)', transition: 'left 2.2s linear, top 2.2s linear', width: '17%' }}><Hero cfg={cfg} act={mode} flip={flip} size={64} /></div>;
}
