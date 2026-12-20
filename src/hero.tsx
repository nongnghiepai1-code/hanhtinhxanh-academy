import { useEffect, useId, useRef, useState } from 'react';
import { useStore } from './store';
import { Avatar, Act, SKINS, HAIR_COLORS, SHIRTS, PANTS, clampA, isAvatar } from './avatar';
export * from './avatar';

function Tool({ tool }: { tool: number }) {
  if (tool === 1) return <g className="hero-tool"><path d="M73 98L92 58" stroke="#8a5a2b" strokeWidth="3" strokeLinecap="round" /><path d="M86 58L100 54L98 62L90 66Z" fill="#9aa3ad" stroke="#6b737c" strokeWidth="1" /></g>;
  if (tool === 2) return <g className="hero-tool"><path d="M73 98L90 62" stroke="#8a5a2b" strokeWidth="3" strokeLinecap="round" /><path d="M85 62Q92 52 99 62Q94 70 85 62Z" fill="#9aa3ad" stroke="#6b737c" strokeWidth="1" /></g>;
  if (tool === 3) return <g className="hero-tool"><rect x="70" y="86" width="16" height="24" rx="5" fill="#E8A317" stroke="#b97d0b" strokeWidth="1.2" /><path d="M86 92h8l3-5" stroke="#555" strokeWidth="2" fill="none" /><rect x="94" y="84" width="7" height="4" rx="1" fill="#555" /></g>;
  if (tool === 4) return <g className="hero-tool"><path d="M64 96H92L88 116Q78 120 68 116Z" fill="#C49A6C" stroke="#8a6a43" strokeWidth="1.3" /><path d="M66 102H90M67 108H89" stroke="#8a6a43" strokeWidth="1" />{[[72, 94], [80, 92], [87, 95]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.6" fill={i === 1 ? '#E8A317' : '#D9534F'} />)}</g>;
  if (tool === 5) return <g className="hero-tool"><path d="M73 98L88 84M73 98L90 92" stroke="#b33" strokeWidth="2.5" strokeLinecap="round" /><path d="M88 84L97 76M90 92L100 90" stroke="#9aa3ad" strokeWidth="2.5" strokeLinecap="round" /></g>;
  return null;
}

export function Hero({ cfg, act = 'idle', size = 96, flip = false, face = false, photo, meta }: { cfg: Avatar; act?: Act; size?: number; flip?: boolean; face?: boolean; photo?: string; meta?: string }) {
  const a = clampA(cfg); const [sk, h, hc, ht, sh, ac, outfit, pn, shoe, tool] = a; const [mSkin, mHair, mFull] = (meta || '').split('|'); const full = !!photo && mFull === '1'; const skin = photo && mSkin ? mSkin : SKINS[sk], hair = photo && mHair ? mHair : HAIR_COLORS[hc], shirt = SHIRTS[sh], pants = PANTS[pn];
  const dark = '#3b2a1e'; const uid = 'c' + useId().replace(/\W/g, '');
  const showHair = !photo;
  const photoHair = <g fill={hair}>{h === 5 ? <path d="M26 28C28 14 72 14 74 28C66 22 34 22 26 28Z" /> : <path d="M22 40C10 -12 90 -12 78 40C73 27 62 16 50 16C38 16 27 27 22 40Z" />}{h === 3 && <circle cx="50" cy="8" r="9" />}{h === 4 && [[30, 16], [40, 10], [50, 8], [60, 10], [70, 16]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7" />)}</g>;
  const photoBack = photo && h === 2 ? <g fill={hair}><path d="M22 28C14 56 22 72 34 72L36 40Z" /><path d="M78 28C86 56 78 72 66 72L64 40Z" /></g> : null;
  const hairBack = showHair && h === 2 ? <><path d="M24 40C19 68 25 80 33 80L36 50Z" fill={hair} /><path d="M76 40C81 68 75 80 67 80L64 50Z" fill={hair} /></> : null;
  const hairFront = showHair ? [
    <path key="0" d="M25 42C23 14 77 14 75 42C68 31 58 28 50 30C42 28 32 31 25 42Z" fill={hair} />,
    <path key="1" d="M24 44C20 12 78 8 76 40C66 34 52 24 38 32C33 36 29 41 24 44Z" fill={hair} />,
    <path key="2" d="M25 42C23 14 77 14 75 42C68 31 58 28 50 30C42 28 32 31 25 42Z" fill={hair} />,
    <g key="3"><path d="M25 42C23 14 77 14 75 42C68 31 58 28 50 30C42 28 32 31 25 42Z" fill={hair} /><circle cx="50" cy="14" r="9" fill={hair} /></g>,
    <g key="4" fill={hair}>{[[28, 34], [36, 24], [47, 19], [58, 22], [68, 28], [73, 38], [26, 44]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="9" />)}</g>,
    <path key="5" d="M27 38C28 22 72 22 73 38C66 30 34 30 27 38Z" fill={hair} />,
  ][h] : null;
  const hat = [null,
    <g key="h1"><path d="M10 36L50 4L90 36Q50 44 10 36Z" fill="#E8C777" stroke="#C9A24F" strokeWidth="1.5" /><path d="M24 33Q50 40 76 33" stroke="#C9A24F" fill="none" strokeWidth="1.5" /><path d="M30 37L28 56M70 37L72 56" stroke="#D9534F" fill="none" strokeWidth="1.8" /></g>,
    <g key="h2"><path d="M26 34C26 12 74 12 74 34Z" fill={shirt} /><path d="M24 34H86L84 38H24Z" fill={shirt} opacity=".85" /><circle cx="50" cy="19" r="3" fill="#fff" opacity=".8" /></g>,
    <g key="h3"><path d="M26 32C26 14 74 14 74 32Z" fill="#8FB86B" /><path d="M14 36C26 28 74 28 86 36C70 42 30 42 14 36Z" fill="#79A557" /></g>,
    <g key="h4"><path d="M24 36C24 10 76 10 76 36C64 28 36 28 24 36Z" fill="#D9534F" /><path d="M30 24l6 6M42 18l6 6M56 18l6 6M66 24l6 6" stroke="#fff" strokeWidth="2" opacity=".7" /><path d="M72 34l10 12-8 2z" fill="#D9534F" /></g>,
    <g key="h5"><path d="M25 34C25 8 75 8 75 34Z" fill="#FFC83D" /><rect x="22" y="32" width="56" height="5" rx="2.5" fill="#F0A800" /><rect x="46" y="10" width="8" height="18" rx="3" fill="#F0A800" /></g>][ht];
  const accessory = [null,
    <g key="a1" fill="none" stroke="#2b2b2b" strokeWidth="1.8"><circle cx="41" cy="44" r="6.5" /><circle cx="59" cy="44" r="6.5" /><path d="M47.5 44H52.5" /></g>,
    <g key="a2"><rect x="33" y="62" width="34" height="8" rx="4" fill="#E8A317" /><path d="M58 68l4 12 5-3-3-9z" fill="#E8A317" /></g>,
    <g key="a3"><circle cx="68" cy="26" r="3.2" fill="#FF8FA3" /><circle cx="64.5" cy="23.5" r="2.4" fill="#FFB3C1" /><circle cx="71.5" cy="23.5" r="2.4" fill="#FFB3C1" /><circle cx="68" cy="26" r="1.4" fill="#FFD166" /></g>,
    <g key="a4"><path d="M32 50Q50 46 68 50Q66 64 50 66Q34 64 32 50Z" fill="#F4F7FA" stroke="#cfd8e0" strokeWidth="1" /><path d="M32 50L26 48M68 50L74 48" stroke="#cfd8e0" strokeWidth="1.2" /></g>,
    null][ac];
  const headTop = (
    <>
      {accessory && ac !== 2 ? accessory : null}{full ? <g transform="translate(0 -10)">{hat}</g> : hat}
    </>
  );
  const head = (
    <g className="hero-head" transform="translate(50 41) scale(1.34) translate(-50 -42)">
      {!photo && hairBack}
      {photo && null}
      {!photo && <><circle cx="26" cy="46" r="4.5" fill={skin} /><circle cx="74" cy="46" r="4.5" fill={skin} /></>}
      {!photo && <><circle cx="50" cy="42" r="25" fill={skin} /><ellipse cx="42" cy="30" rx="12" ry="7" fill="#fff" opacity=".18" /></>}
      {photo ? <>{!full && photoBack}<image href={photo} x={full ? 8 : 17} y={full ? 1 : 9} width={full ? 84 : 66} height={full ? 69 : 61} preserveAspectRatio="xMidYMax meet" />{!full && photoHair}</> : <>
        {hairFront}
        <circle cx="41" cy="44" r="2.8" fill={dark} /><circle cx="59" cy="44" r="2.8" fill={dark} /><circle cx="42" cy="43" r="1" fill="#fff" /><circle cx="60" cy="43" r="1" fill="#fff" />
        <ellipse cx="35" cy="52" rx="4" ry="2.6" fill="#FF9AA2" opacity=".55" /><ellipse cx="65" cy="52" rx="4" ry="2.6" fill="#FF9AA2" opacity=".55" />
        <path d={act === 'cheer' ? 'M42 52Q50 62 58 52Z' : 'M44 53Q50 58 56 53'} fill={act === 'cheer' ? '#B5413A' : 'none'} stroke={dark} strokeWidth="1.8" strokeLinecap="round" /></>}
      {headTop}
    </g>
  );
  if (face) return <svg viewBox="8 0 84 80" width={size} height={size}><circle cx="50" cy="41" r="44" fill="#E8F3DE" />{head}</svg>;
  const boots = shoe === 0; const foot = (x: number) => shoe === 0 ? <><rect x={x - 6} y="108" width="12" height="16" rx="3" fill="#2F6B3B" /><rect x={x - 6.5} y="107" width="13" height="4" rx="2" fill="#3d8a4d" /><ellipse cx={x} cy="125" rx="8.5" ry="4.5" fill="#235230" /></>
    : shoe === 1 ? <><ellipse cx={x} cy="125" rx="8.5" ry="3.8" fill="#F29A2E" /><ellipse cx={x} cy="122" rx="5.5" ry="3.4" fill={skin} /><path d={`M${x - 6} 123Q${x} 117 ${x + 6} 123`} stroke="#F29A2E" strokeWidth="2.4" fill="none" /></>
    : shoe === 2 ? <><ellipse cx={x} cy="124" rx="9" ry="5" fill="#fff" stroke="#c9d1d9" strokeWidth="1.2" /><path d={`M${x - 6} 124h12`} stroke={shirt} strokeWidth="2" /></>
    : <><ellipse cx={x} cy="125" rx="8.5" ry="3.8" fill="#3E7CB1" /><ellipse cx={x} cy="122" rx="5.5" ry="3.4" fill={skin} /><path d={`M${x - 5} 123L${x} 119L${x + 5} 123`} stroke="#3E7CB1" strokeWidth="2.2" fill="none" /></>;
  const workTool = act === 'dig' ? 1 : act === 'harvest' ? 4 : act === 'water' || act === 'fert' || act === 'sun' ? 0 : tool;
  return (
    <svg viewBox="0 0 110 134" width={size * 1.1} height={size * 1.34} className={`hero ${act === 'walk' ? 'hero-walk' : ''} hero-${act}`} style={{ transform: flip ? 'scaleX(-1)' : undefined, overflow: 'visible' }}>
      <ellipse cx="50" cy="130" rx="22" ry="4" fill="#000" opacity=".15" />
      {ac === 5 && <rect x="62" y="62" width="16" height="30" rx="6" fill="#8a5a2b" />}
      <g className="hero-body">
        <g className="hero-legL"><rect x="38" y="100" width="11" height="24" rx="5" fill={pants} /><rect x="37.5" y="112" width="12" height="4" rx="2" fill="#fff" opacity=".35" />{foot(42)}</g>
        <g className="hero-legR"><rect x="51" y="100" width="11" height="24" rx="5" fill={pants} /><rect x="50.5" y="112" width="12" height="4" rx="2" fill="#fff" opacity=".35" />{foot(57)}</g>
        <g transform="translate(0 7)"><g className="hero-armL"><rect x="22" y="68" width="10" height={outfit === 1 ? 20 : 27} rx="5" fill={outfit === 3 ? '#E8E8E8' : shirt} /><circle cx="27" cy="96" r="5" fill={skin} /></g></g>
        <g transform="translate(0 7)">
        <rect x="33" y="64" width="34" height="38" rx="13" fill={shirt} />
        {outfit === 0 && <g clipPath={`url(#${uid}t)`}><defs><clipPath id={`${uid}t`}><rect x="33" y="64" width="34" height="38" rx="13" /></clipPath></defs>{[72, 80, 88, 96].map((y) => <rect key={y} x="33" y={y} width="34" height="3.6" fill="#FFF3D6" opacity=".92" />)}</g>}
        
        {outfit === 1 && <><path d="M45 64L50 69L55 64" fill="none" stroke="#fff" strokeWidth="2" /><g fill="#fff">{[74, 82, 90].map((y) => <circle key={y} cx="50" cy={y} r="1.6" />)}</g></>}
        {outfit === 2 && <><path d="M42 64L50 74L58 64" fill="#fff" /><path d="M57 80c5-6 11-4 12 0-4 5-10 6-12 0z" fill="#C5E1A5" /><rect x="35" y="86" width="12" height="10" rx="2.5" fill="#000" opacity=".12" /></>}
        {outfit === 3 && <><rect x="32" y="66" width="36" height="34" rx="11" fill="#FF8A1F" /><rect x="32" y="78" width="36" height="4.5" fill="#E9F2F5" /><rect x="32" y="89" width="36" height="4.5" fill="#E9F2F5" /><path d="M44 64L50 71L56 64" fill="#fff" opacity=".9" /></>}
        {outfit === 4 && <><rect x="36" y="80" width="28" height="22" rx="6" fill={pants} /><path d="M40 80L38 66M60 80L62 66" stroke={pants} strokeWidth="4" strokeLinecap="round" /><rect x="44" y="86" width="12" height="8" rx="2" fill="#000" opacity=".15" /></>}
        {photo && <path d="M41 64L50 78L59 64Z" fill={skin} />}
        {ac === 2 && accessory}
        {ac === 5 && <path d="M38 66L40 90M62 66L60 90" stroke="#8a5a2b" strokeWidth="3" strokeLinecap="round" />}
        </g>
        <g transform="translate(0 7)"><g className="hero-armR"><rect x="68" y="68" width="10" height={outfit === 1 ? 20 : 27} rx="5" fill={outfit === 3 ? '#E8E8E8' : shirt} /><circle cx="73" cy="96" r="5" fill={skin} />
          <Tool tool={workTool} />
          {act === 'water' && <g className="hero-can"><path d="M70 92h20v14c0 3-2 5-5 5H75c-3 0-5-2-5-5z" fill="#4FA3D1" stroke="#2c7aa6" strokeWidth="1.5" /><path d="M90 96l12-6v5l-12 7z" fill="#4FA3D1" stroke="#2c7aa6" strokeWidth="1.5" /><path d="M72 92c0-8 16-8 16 0" fill="none" stroke="#2c7aa6" strokeWidth="2" />{[0, 1, 2].map((i) => <circle key={i} className={`drop d${i}`} cx={101 + i * 3} cy="100" r="1.8" fill="#6EC3F0" />)}</g>}
          {act === 'fert' && <g className="hero-can"><path d="M68 88h20l3 24H66z" fill="#C49A6C" stroke="#8a6a43" strokeWidth="1.5" /><path d="M72 98l6-5 6 5-6 5z" fill="#6FA84B" /></g>}
          {act === 'sun' && <g className="hero-can"><circle cx="86" cy="80" r="7" fill="#FFC83D" />{[0, 45, 90, 135, 180, 225, 270, 315].map((d) => <line key={d} x1="86" y1="80" x2={86 + Math.cos((d * Math.PI) / 180) * 12} y2={80 + Math.sin((d * Math.PI) / 180) * 12} stroke="#FFC83D" strokeWidth="2" strokeLinecap="round" />)}</g>}
        </g></g>
      </g>
      <g className="hero-headwrap">{head}</g>
    </svg>
  );
}

export const MyHero = (p: { act?: Act; size?: number; flip?: boolean; face?: boolean }) => { const a = useStore((s) => s.avatar); const photo = useStore((s) => s.facePhoto); const meta = useStore((s) => s.faceMeta); return <Hero cfg={a} photo={photo || undefined} meta={meta} {...p} />; };

// Khu vườn: nhân vật tự đi lại, và đi tới đúng ô đất khi người chơi chăm cây.
const SPOTS: [number, number][] = [[22, 78], [50, 78], [77, 78], [22, 98], [50, 98], [77, 98]];
const WANDER: [number, number][] = [[12, 92], [36, 90], [63, 90], [88, 92], [50, 60], [30, 70], [70, 70]];
export function GardenHero() {
  const cfg = useStore((s) => s.avatar); const photo = useStore((s) => s.facePhoto); const meta = useStore((s) => s.faceMeta); const act = useStore((s) => s.act);
  const [pos, setPos] = useState<[number, number]>([40, 92]); const [mode, setMode] = useState<Act>('idle'); const [flip, setFlip] = useState(false); const busy = useRef(false); const lastX = useRef(40); const lastAct = useRef(0);
  const go = (to: [number, number]) => { setFlip(to[0] < lastX.current); lastX.current = to[0]; setPos(to); };
  useEffect(() => {
    const id = setInterval(() => { if (busy.current) return; const to = WANDER[Math.floor(Math.random() * WANDER.length)]; setMode('walk'); go(to); setTimeout(() => !busy.current && setMode('idle'), 2300); }, 5200);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (!act || act.t === lastAct.current) return; lastAct.current = act.t; busy.current = true;
    const spot = SPOTS[act.plot] || SPOTS[0]; setMode('walk'); go([spot[0], Math.min(96, spot[1])]);
    const x = setTimeout(() => setMode(act.kind), 2300); const y = setTimeout(() => { setMode('idle'); busy.current = false; }, 5200);
    return () => { clearTimeout(x); clearTimeout(y); };
  }, [act?.t]);
  return <div className="absolute pointer-events-none" style={{ left: `${pos[0]}%`, top: `${pos[1] * 0.92}%`, transform: 'translate(-50%,-100%)', transition: 'left 2.2s linear, top 2.2s linear', width: '19%' }}><Hero cfg={cfg} photo={photo || undefined} meta={meta} act={mode} flip={flip} size={62} /></div>;
}
export { isAvatar };
