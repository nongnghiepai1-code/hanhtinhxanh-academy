import { ReactNode, useEffect, useId, useRef, useState } from 'react';
import { useStore } from './store';
import { Avatar, Act, Mood, SKINS, HAIR_COLORS, SHIRTS, PANTS, clampA, isAvatar } from './avatar';
export * from './avatar';

const cl = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
export const shade = (hex: string, f: number) => { const n = parseInt(hex.slice(1), 16); const t = f < 0 ? 0 : 255, p = Math.abs(f); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => cl(v + (t - v) * p).toString(16).padStart(2, '0')).join(''); };
const Grad = ({ id, c }: { id: string; c: string }) => <linearGradient id={id} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor={shade(c, -0.2)} /><stop offset=".3" stopColor={shade(c, 0.12)} /><stop offset=".65" stopColor={c} /><stop offset="1" stopColor={shade(c, -0.3)} /></linearGradient>;
const Star = ({ x, y, r, c = '#FFC83D' }: { x: number; y: number; r: number; c?: string }) => <path transform={`translate(${x} ${y})`} d={`M0 ${-r}Q0 0 ${r} 0Q0 0 0 ${r}Q0 0 ${-r} 0Q0 0 0 ${-r}Z`} fill={c} />;
const Heart = ({ x, y, s = 1, c = '#F0506E', cls = '' }: { x: number; y: number; s?: number; c?: string; cls?: string }) => <path className={cls} transform={`translate(${x} ${y}) scale(${s})`} d="M0 4C-8 -2 -4 -9 0 -4C4 -9 8 -2 0 4Z" fill={c} />;

function Tool({ tool }: { tool: number }) {
  const wood = 'url(#woodG)';
  if (tool === 1) return <g className="hero-tool" transform="translate(0 6)"><path d="M73 98L92 56" stroke="#7a4c1f" strokeWidth="3.4" strokeLinecap="round" /><path d="M73 98L92 56" stroke="#b07a3f" strokeWidth="1.2" strokeLinecap="round" opacity=".7" /><path d="M85 55L102 50L100 61L89 66Z" fill="#aab3bd" stroke="#6b737c" strokeWidth="1" /><path d="M87 57L99 53" stroke="#fff" strokeWidth="1" opacity=".6" /></g>;
  if (tool === 2) return <g className="hero-tool" transform="translate(0 6)"><path d="M73 98L90 60" stroke="#7a4c1f" strokeWidth="3.4" strokeLinecap="round" /><path d="M84 60Q91 48 99 60Q94 70 84 60Z" fill="#aab3bd" stroke="#6b737c" strokeWidth="1" /><path d="M88 58Q91 53 95 59" stroke="#fff" strokeWidth="1" fill="none" opacity=".6" /></g>;
  if (tool === 3) return <g className="hero-tool" transform="translate(0 6)"><rect x="69" y="84" width="17" height="26" rx="5" fill="#E8A317" stroke="#b97d0b" strokeWidth="1.2" /><rect x="71" y="87" width="5" height="19" rx="2.5" fill="#fff" opacity=".25" /><rect x="72" y="79" width="10" height="6" rx="2" fill="#4a4a4a" /><path d="M86 90h9l4-6" stroke="#555" strokeWidth="2.2" fill="none" /><rect x="96" y="80" width="7" height="5" rx="1.5" fill="#555" /><circle cx="103" cy="82" r="1.3" fill="#9bd" /></g>;
  if (tool === 4) return <g className="hero-tool" transform="translate(0 6)"><path d="M62 96H94L89 118Q78 123 67 118Z" fill="#C9A06C" stroke="#8a6a43" strokeWidth="1.3" /><path d="M65 102H91M66 108H90M67 113H89" stroke="#8a6a43" strokeWidth="1" opacity=".8" />{[[70, 93], [78, 90], [86, 94], [74, 96], [83, 97]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.8" fill={['#D9534F', '#E8A317', '#D9534F', '#7CB342', '#E8A317'][i]} />)}<path d="M64 96Q78 78 92 96" stroke="#8a6a43" strokeWidth="2.2" fill="none" /></g>;
  if (tool === 5) return <g className="hero-tool" transform="translate(0 6)"><path d="M73 98L86 86M73 98L88 94" stroke="#c33" strokeWidth="3" strokeLinecap="round" /><path d="M86 86L99 74M88 94L102 90" stroke="#aab3bd" strokeWidth="2.8" strokeLinecap="round" /><circle cx="73" cy="98" r="1.5" fill="#444" /></g>;
  void wood; return null;
}

export function Hero({ cfg, act = 'idle', size = 96, flip = false, face = false, photo, meta, mood = 'neutral', crown = false }: { cfg: Avatar; act?: Act; size?: number; flip?: boolean; face?: boolean; photo?: string; meta?: string; mood?: Mood; crown?: boolean }) {
  const a = clampA(cfg); const [sk, h, hc, ht, sh, ac, outfit, pn, shoe, tool] = a; const [mSkin, mHair, mFull] = (meta || '').split('|'); const full = !!photo && mFull === '1';
  const skin = photo && mSkin ? mSkin : SKINS[sk], hair = photo && mHair ? mHair : HAIR_COLORS[hc], shirt = SHIRTS[sh], pants = PANTS[pn];
  const dark = '#3b2a1e'; const uid = 'c' + useId().replace(/\W/g, '');
  const eyeY = photo ? (full ? 38 : 36) : 44; const eyeDx = photo ? 11 : 9;
  const showHair = !photo;
  const photoHair = <g fill={hair}>{h === 5 ? <path d="M26 28C28 14 72 14 74 28C66 22 34 22 26 28Z" /> : <path d="M22 40C10 -12 90 -12 78 40C73 27 62 16 50 16C38 16 27 27 22 40Z" />}{h === 3 && <circle cx="50" cy="8" r="9" />}{h === 4 && [[30, 16], [40, 10], [50, 8], [60, 10], [70, 16]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7" />)}</g>;
  const photoBack = photo && h === 2 ? <g fill={hair}><path d="M22 28C14 56 22 72 34 72L36 40Z" /><path d="M78 28C86 56 78 72 66 72L64 40Z" /></g> : null;
  const hairBack = showHair && h === 2 ? <><path d="M24 40C19 68 25 80 33 80L36 50Z" fill={hair} /><path d="M76 40C81 68 75 80 67 80L64 50Z" fill={hair} /></> : null;
  const hl = <path d="M32 26Q42 18 56 20" stroke="#fff" strokeWidth="2.2" fill="none" opacity=".22" strokeLinecap="round" />;
  const hairFront = showHair ? [
    <g key="0"><path d="M25 42C23 14 77 14 75 42C68 31 58 28 50 30C42 28 32 31 25 42Z" fill={hair} />{hl}</g>,
    <g key="1"><path d="M24 44C20 12 78 8 76 40C66 34 52 24 38 32C33 36 29 41 24 44Z" fill={hair} />{hl}</g>,
    <g key="2"><path d="M25 42C23 14 77 14 75 42C68 31 58 28 50 30C42 28 32 31 25 42Z" fill={hair} />{hl}</g>,
    <g key="3"><path d="M25 42C23 14 77 14 75 42C68 31 58 28 50 30C42 28 32 31 25 42Z" fill={hair} /><circle cx="50" cy="14" r="9" fill={hair} />{hl}</g>,
    <g key="4" fill={hair}>{[[28, 34], [36, 24], [47, 19], [58, 22], [68, 28], [73, 38], [26, 44]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="9" />)}</g>,
    <g key="5"><path d="M27 38C28 22 72 22 73 38C66 30 34 30 27 38Z" fill={hair} />{hl}</g>,
  ][h] : null;
  const hatShift = full ? -10 : 0;
  const hat = [null,
    // nón lá
    <g key="h1"><defs><linearGradient id={uid + 'n'} x1="0" x2="1"><stop offset="0" stopColor="#C9A24F" /><stop offset=".45" stopColor="#F0D68A" /><stop offset="1" stopColor="#C9A24F" /></linearGradient></defs><path d="M6 38L50 0L94 38Q50 48 6 38Z" fill={`url(#${uid}n)`} stroke="#B98F3A" strokeWidth="1.3" /><g stroke="#B98F3A" strokeWidth=".8" fill="none" opacity=".75"><path d="M50 0L24 41M50 0L38 44M50 0L50 45M50 0L62 44M50 0L76 41" /><path d="M20 30Q50 40 80 30M30 20Q50 28 70 20M38 11Q50 16 62 11" /></g><path d="M20 37Q50 46 80 37" stroke="#8a6a2b" strokeWidth="2" fill="none" /><path d="M27 41Q26 56 38 66M73 41Q74 56 62 66" stroke="#D9534F" strokeWidth="1.8" fill="none" /></g>,
    // mũ lưỡi trai
    <g key="h2"><path d="M24 36C24 10 76 10 76 36Z" fill={shirt} /><path d="M24 36C24 10 76 10 76 36Z" fill="url(#hatSh)" /><path d="M50 12V36M38 15Q36 26 35 36M62 15Q64 26 65 36" stroke="#000" strokeWidth=".9" opacity=".2" fill="none" /><circle cx="50" cy="12" r="2.6" fill={shade(shirt, -0.25)} /><path d="M20 37C32 31 68 31 80 37C76 42 64 40 50 40C36 40 24 42 20 37Z" fill={shade(shirt, -0.12)} /><path d="M50 36C70 35 90 40 92 44C84 46 66 42 50 40Z" fill={shade(shirt, -0.28)} /><path d="M26 36H74" stroke="#fff" strokeWidth="1.2" opacity=".3" /></g>,
    // mũ tai bèo
    <g key="h3"><path d="M27 34C27 12 73 12 73 34Z" fill="#9CC474" /><path d="M27 34C27 12 73 12 73 34Z" fill="url(#hatSh)" /><path d="M10 38C24 29 76 29 90 38C76 47 24 47 10 38Z" fill="#86B15F" stroke="#6f9a4b" strokeWidth="1" /><path d="M16 38Q50 30 84 38M22 39Q50 33 78 39" stroke="#6f9a4b" strokeWidth=".8" fill="none" opacity=".7" /><rect x="28" y="28" width="44" height="4" rx="2" fill="#E8A317" opacity=".9" /></g>,
    // khăn rằn
    <g key="h4"><defs><clipPath id={uid + 'k'}><path d="M23 38C23 8 77 8 77 38C64 29 36 29 23 38Z" /></clipPath></defs><path d="M23 38C23 8 77 8 77 38C64 29 36 29 23 38Z" fill="#E4EDE8" /><g clipPath={`url(#${uid}k)`} stroke="#2E7D5B" strokeWidth="2.4" opacity=".85">{[16, 24, 32, 40, 48, 56, 64, 72, 80].map((x) => <line key={'v' + x} x1={x} y1="6" x2={x} y2="40" />)}{[14, 20, 26, 32, 38].map((y) => <line key={'h' + y} x1="20" y1={y} x2="80" y2={y} />)}</g><path d="M23 38C36 29 64 29 77 38" stroke="#1d5a41" strokeWidth="1.6" fill="none" /><path d="M72 33L88 44L80 48L72 40Z" fill="#E4EDE8" stroke="#2E7D5B" strokeWidth="1" /><path d="M76 40L92 52L84 54Z" fill="#CFE0D6" stroke="#2E7D5B" strokeWidth=".8" /></g>,
    // mũ bảo hộ
    <g key="h5"><path d="M22 36C22 6 78 6 78 36Z" fill="#FFC83D" /><path d="M22 36C22 6 78 6 78 36Z" fill="url(#hatSh)" /><path d="M46 7V30M54 7V30" stroke="#E0A200" strokeWidth="3" opacity=".8" /><rect x="18" y="33" width="64" height="6" rx="3" fill="#F0A800" /><path d="M30 14Q40 8 52 9" stroke="#fff" strokeWidth="2.4" fill="none" opacity=".5" strokeLinecap="round" /><rect x="44" y="20" width="12" height="7" rx="2" fill="#fff" opacity=".85" /></g>][ht];
  const acHead = [null,
    <g key="a1"><circle cx={50 - eyeDx} cy={eyeY} r="7.4" fill="#cfe9f5" fillOpacity=".35" stroke="#2b2b2b" strokeWidth="1.8" /><circle cx={50 + eyeDx} cy={eyeY} r="7.4" fill="#cfe9f5" fillOpacity=".35" stroke="#2b2b2b" strokeWidth="1.8" /><path d={`M${57.4 - eyeDx} ${eyeY - 1}Q50 ${eyeY - 3} ${42.6 + eyeDx} ${eyeY - 1}`} stroke="#2b2b2b" strokeWidth="1.6" fill="none" /><path d={`M${50 - eyeDx - 7} ${eyeY - 1}L${50 - eyeDx - 12} ${eyeY - 3}M${50 + eyeDx + 7} ${eyeY - 1}L${50 + eyeDx + 12} ${eyeY - 3}`} stroke="#2b2b2b" strokeWidth="1.5" /><path d={`M${50 - eyeDx - 4} ${eyeY - 4}L${50 - eyeDx + 1} ${eyeY - 5}`} stroke="#fff" strokeWidth="1.6" opacity=".8" strokeLinecap="round" /></g>,
    null,
    <g key="a3"><g transform="translate(69 22)"><path d="M0 0Q-9 6 -6 12Q0 9 0 0Z" fill="#6FA84B" /><circle cx="0" cy="-5" r="3.6" fill="#FF8FA3" /><circle cx="4.8" cy="-1" r="3.6" fill="#FF8FA3" /><circle cx="3" cy="5" r="3.6" fill="#FF8FA3" /><circle cx="-3" cy="5" r="3.6" fill="#FF8FA3" /><circle cx="-4.8" cy="-1" r="3.6" fill="#FF8FA3" /><circle cx="0" cy="0" r="3" fill="#FFD166" /><circle cx="-.8" cy="-.8" r=".9" fill="#fff" opacity=".7" /></g></g>,
    <g key="a4"><path d={`M28 ${eyeY + 6}Q50 ${eyeY + 1} 72 ${eyeY + 6}Q74 ${eyeY + 22} 50 ${eyeY + 30}Q26 ${eyeY + 22} 28 ${eyeY + 6}Z`} fill="#EAF3F8" stroke="#bcccd6" strokeWidth="1" /><path d={`M32 ${eyeY + 12}Q50 ${eyeY + 16} 68 ${eyeY + 12}M32 ${eyeY + 17}Q50 ${eyeY + 21} 68 ${eyeY + 17}M34 ${eyeY + 22}Q50 ${eyeY + 25} 66 ${eyeY + 22}`} stroke="#bcccd6" strokeWidth="1" fill="none" /><path d={`M28 ${eyeY + 8}Q22 ${eyeY + 6} 22 ${eyeY - 2}M72 ${eyeY + 8}Q78 ${eyeY + 6} 78 ${eyeY - 2}`} stroke="#cfd8e0" strokeWidth="1.2" fill="none" /></g>,
    null][ac];
  const shades = mood === 'cool' ? <g><rect x={50 - eyeDx - 9} y={eyeY - 5} width="18" height="10.5" rx="4.5" fill="#101418" /><rect x={50 + eyeDx - 9} y={eyeY - 5} width="18" height="10.5" rx="4.5" fill="#101418" /><path d={`M${50 - eyeDx + 9} ${eyeY - 2}H${50 + eyeDx - 9}`} stroke="#101418" strokeWidth="2.2" /><path d={`M${50 - eyeDx - 6} ${eyeY - 3}l5 -1M${50 + eyeDx - 6} ${eyeY - 3}l5 -1`} stroke="#fff" strokeWidth="1.6" opacity=".55" strokeLinecap="round" /><Star x={50 + eyeDx + 6} y={eyeY - 7} r={3.4} c="#fff" /></g> : null;
  const extras = <>
    {mood === 'sad' && <><ellipse className="tear" cx={50 - eyeDx + 1} cy={eyeY + 5} rx="1.7" ry="2.6" fill="#7CC4F5" /><ellipse className="tear t2" cx={50 + eyeDx - 1} cy={eyeY + 5} rx="1.7" ry="2.6" fill="#7CC4F5" /></>}
    {(mood === 'love' || mood === 'happy' || mood === 'proud') && photo && <><ellipse cx={50 - eyeDx - 2} cy={eyeY + 10} rx="4.6" ry="2.8" fill="#FF7A90" opacity={mood === 'love' ? 0.4 : 0.22} /><ellipse cx={50 + eyeDx + 2} cy={eyeY + 10} rx="4.6" ry="2.8" fill="#FF7A90" opacity={mood === 'love' ? 0.4 : 0.22} /></>}
    {(mood === 'worry' || mood === 'effort') && <path className="sweat" d={`M${50 + eyeDx + 9} ${eyeY - 8}q3 5 0 7.5q-3 -2.5 0 -7.5z`} fill="#7CC4F5" stroke="#4aa3dc" strokeWidth=".6" />}
    {photo && (mood === 'sad' || mood === 'worry') && <g stroke={hair} strokeWidth="2" strokeLinecap="round" opacity=".85"><path d={`M${50 - eyeDx - 5} ${eyeY - 9}L${50 - eyeDx + 4} ${eyeY - 12}`} /><path d={`M${50 + eyeDx + 5} ${eyeY - 9}L${50 + eyeDx - 4} ${eyeY - 12}`} /></g>}
    {photo && mood === 'wow' && <ellipse cx="50" cy={eyeY + 20} rx="3.6" ry="4.6" fill="#7a2a2a" opacity=".85" />}
  </>;
  const cartoonFace = (() => {
    const e = (cx: number) => <g key={cx}><circle cx={cx} cy="44" r="2.9" fill={dark} /><circle cx={cx + 1} cy="43" r="1" fill="#fff" /></g>;
    const line = (d: string) => <path d={d} stroke={dark} strokeWidth="1.8" fill="none" strokeLinecap="round" />;
    const brows = (l: string, r: string) => <g stroke={dark} strokeWidth="1.8" strokeLinecap="round"><path d={l} /><path d={r} /></g>;
    let eyes: ReactNode, mouth: ReactNode, br: ReactNode = null;
    switch (mood) {
      case 'happy': case 'proud': eyes = <g stroke={dark} strokeWidth="2" fill="none" strokeLinecap="round"><path d="M36.5 46Q41 40 45.5 46" /><path d="M54.5 46Q59 40 63.5 46" /></g>; mouth = <path d="M42 52Q50 63 58 52Z" fill="#B5413A" stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />; break;
      case 'love': eyes = <g><Heart x={41} y={44} s={1.1} /><Heart x={59} y={44} s={1.1} /></g>; mouth = <path d="M43 53Q50 60 57 53" stroke={dark} strokeWidth="1.8" fill="none" strokeLinecap="round" />; break;
      case 'sad': eyes = <>{e(41)}{e(59)}</>; br = brows('M35 38L45 35', 'M65 38L55 35'); mouth = line('M44 58Q50 52 56 58'); break;
      case 'wow': eyes = <g><circle cx="41" cy="44" r="4.4" fill="#fff" stroke={dark} strokeWidth="1.4" /><circle cx="59" cy="44" r="4.4" fill="#fff" stroke={dark} strokeWidth="1.4" /><circle cx="41" cy="44" r="2" fill={dark} /><circle cx="59" cy="44" r="2" fill={dark} /></g>; br = brows('M35 35Q41 31 46 35', 'M54 35Q59 31 65 35'); mouth = <ellipse cx="50" cy="56" rx="3.8" ry="4.8" fill="#7a2a2a" stroke={dark} strokeWidth="1.4" />; break;
      case 'think': eyes = <g><circle cx="41" cy="44" r="2.9" fill={dark} /><circle cx="59" cy="44" r="2.9" fill={dark} /><circle cx="42.4" cy="42.8" r="1" fill="#fff" /><circle cx="60.4" cy="42.8" r="1" fill="#fff" /></g>; br = brows('M35 38L45 37', 'M55 35Q60 32 65 35'); mouth = line('M45 56Q50 53 56 55'); break;
      case 'sleepy': eyes = <g stroke={dark} strokeWidth="2" strokeLinecap="round"><path d="M37 45Q41 48 45 45" fill="none" /><path d="M55 45Q59 48 63 45" fill="none" /></g>; mouth = <ellipse cx="50" cy="56" rx="2.4" ry="3" fill="#B5413A" stroke={dark} strokeWidth="1.2" />; break;
      case 'cool': eyes = null; mouth = line('M44 55Q50 57 57 52'); break;
      case 'worry': eyes = <>{e(41)}{e(59)}</>; br = brows('M35 38L45 35', 'M65 38L55 35'); mouth = line('M43 57Q46 54 49 57Q52 60 57 56'); break;
      case 'effort': eyes = <g stroke={dark} strokeWidth="2" strokeLinecap="round"><path d="M37 41L45 45L37 48" fill="none" /><path d="M63 41L55 45L63 48" fill="none" /></g>; mouth = <path d="M42 54H58" stroke={dark} strokeWidth="2.2" strokeLinecap="round" />; break;
      default: eyes = <>{e(41)}{e(59)}</>; mouth = <path d={act === 'cheer' ? 'M42 52Q50 62 58 52Z' : 'M44 53Q50 58 56 53'} fill={act === 'cheer' ? '#B5413A' : 'none'} stroke={dark} strokeWidth="1.8" strokeLinecap="round" />;
    }
    return <>{eyes}{br}<ellipse cx="35" cy="52" rx="4" ry="2.6" fill="#FF9AA2" opacity={mood === 'love' ? 0.8 : 0.55} /><ellipse cx="65" cy="52" rx="4" ry="2.6" fill="#FF9AA2" opacity={mood === 'love' ? 0.8 : 0.55} />{mouth}</>;
  })();
  const headTop = <>{acHead && ac !== 2 ? acHead : null}{shades}{extras}<g transform={`translate(0 ${hatShift})`}>{hat}</g></>;
  const head = (
    <g className="hero-head" transform="translate(50 41) scale(1.34) translate(-50 -42)">
      {!photo && hairBack}
      {!photo && <><circle cx="26" cy="46" r="4.5" fill={skin} /><circle cx="74" cy="46" r="4.5" fill={skin} /></>}
      {!photo && <><circle cx="50" cy="42" r="25" fill={skin} /><ellipse cx="42" cy="30" rx="12" ry="7" fill="#fff" opacity=".18" /></>}
      {photo ? <>{!full && photoBack}<image href={photo} x={full ? 8 : 17} y={full ? 1 : 9} width={full ? 84 : 66} height={full ? 69 : 61} preserveAspectRatio="xMidYMax meet" />{!full && photoHair}</> : <>{hairFront}{cartoonFace}</>}
      {headTop}
    </g>
  );
  const defs = (
    <defs>
      <linearGradient id="hatSh" x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".18" /><stop offset=".35" stopColor="#fff" stopOpacity=".18" /><stop offset="1" stopColor="#000" stopOpacity=".25" /></linearGradient>
      <Grad id={uid + 's'} c={shirt} /><Grad id={uid + 'p'} c={pants} /><Grad id={uid + 'k'} c={skin} /><Grad id={uid + 'g'} c="#6B7782" /><Grad id={uid + 'v'} c="#FF8A1F" /><Grad id={uid + 'w'} c="#F4F4F0" /><Grad id={uid + 'b'} c="#2F6B3B" />
      <clipPath id={uid + 'tc'}><path d="M34 77Q34 71 41 70L59 70Q66 71 66 77L68 107Q50 113 32 107Z" /></clipPath>
    </defs>
  );
  if (face) return <svg viewBox="8 0 84 80" width={size} height={size}>{defs}<circle cx="50" cy="41" r="44" fill="#E8F3DE" />{head}</svg>;

  // ---- Thân người ----
  const foot = (x: number) => {
    if (shoe === 0) return <g><path d={`M${x - 6} 108H${x + 6}L${x + 6.5} 123Q${x + 11} 124 ${x + 11} 127H${x - 8}Q${x - 8} 124 ${x - 6.5} 123Z`} fill={`url(#${uid}b)`} /><rect x={x - 6.5} y="107" width="13" height="4.5" rx="2" fill="#244f2c" /><path d={`M${x - 3.5} 112V122`} stroke="#fff" strokeWidth="1.6" opacity=".25" strokeLinecap="round" /><path d={`M${x - 8.5} 126.5H${x + 11.5}`} stroke="#111" strokeWidth="2.6" strokeLinecap="round" /></g>;
    if (shoe === 1) return <g><ellipse cx={x} cy="126" rx="9.5" ry="3.4" fill="#C9A21B" /><ellipse cx={x} cy="125" rx="9" ry="2.8" fill="#E8C23A" /><ellipse cx={x} cy="121.5" rx="5.6" ry="3.6" fill={skin} /><path d={`M${x - 6} 122Q${x} 114 ${x + 6} 122`} stroke="#D9A31A" strokeWidth="3" fill="none" /><g fill="#B58A12" opacity=".7">{[-5, -1.6, 1.8, 5].map((d, i) => <circle key={i} cx={x + d} cy="125.5" r=".9" />)}</g>{[4.2, 6.2, 8.2].map((d, i) => <circle key={i} cx={x + d - 4} cy={121 - i * 0.2} r="1.1" fill={shade(skin, -0.12)} />)}</g>;
    if (shoe === 2) return <g><path d={`M${x - 8} 124Q${x - 8} 114 ${x - 3} 113L${x + 3} 113Q${x + 4} 119 ${x + 10} 120Q${x + 12} 123 ${x + 10} 125H${x - 8}Z`} fill={`url(#${uid}w)`} stroke="#c3c9cf" strokeWidth=".8" /><path d={`M${x + 3} 119Q${x + 8} 120 ${x + 10} 123`} stroke="#cfd5da" strokeWidth="1" fill="none" /><g stroke="#aeb6bd" strokeWidth="1.1"><path d={`M${x - 3} 115.5L${x + 1} 117M${x - 3} 118.5L${x + 1.5} 120`} /></g><path d={`M${x - 8} 121.5H${x + 3}`} stroke={shirt} strokeWidth="1.8" opacity=".9" /><rect x={x - 9} y="124" width="21" height="3.6" rx="1.8" fill="#fff" stroke="#b9c0c7" strokeWidth=".8" /><path d={`M${x - 8} 126H${x + 11}`} stroke="#9aa3ab" strokeWidth=".9" /></g>;
    return <g><ellipse cx={x} cy="126" rx="9.5" ry="2.6" fill="#1f2a44" /><ellipse cx={x} cy="125" rx="9" ry="2.4" fill="#3E7CB1" /><ellipse cx={x} cy="121.5" rx="5.6" ry="3.6" fill={skin} /><path d={`M${x - 4} 124L${x} 118.5L${x + 4} 124`} stroke="#2C5F8E" strokeWidth="2.2" fill="none" strokeLinejoin="round" />{[3.2, 5.6, 8].map((d, i) => <circle key={i} cx={x + d - 3.6} cy={121.2 - i * 0.1} r="1.1" fill={shade(skin, -0.12)} />)}</g>;
  };
  const cuff = (x: number) => shoe !== 0 && outfit !== 99 ? <><rect x={x - 6} y="116" width="12" height="4.2" rx="2" fill={shade(pants, 0.18)} /><path d={`M${x - 6} 116.2H${x + 6}`} stroke="#000" strokeWidth=".6" opacity=".2" /></> : null;
  const leg = (x: number, cls: string) => (
    <g className={cls}>
      <path d={`M${x - 6.2} 103H${x + 6.2}L${x + 5.6} 125H${x - 5.6}Z`} fill={`url(#${uid}p)`} />
      <path d={`M${x + 3.4} 105L${x + 3} 124`} stroke="#000" strokeWidth=".8" opacity=".22" />
      <path d={`M${x - 4} 114Q${x} 116.5 ${x + 4} 114M${x - 3.6} 117.5Q${x} 119.5 ${x + 3.6} 117.5`} stroke="#000" strokeWidth=".8" fill="none" opacity=".16" />
      {cuff(x)}{foot(x)}
    </g>
  );
  const sc = outfit === 3 ? '#6B7782' : shirt; const sleeveLen = outfit === 1 ? 29 : outfit === 3 ? 29 : outfit === 2 ? 14 : 13; const sGrad = outfit === 3 ? `url(#${uid}g)` : `url(#${uid}s)`;
  const hand = (cx: number, dir: number) => <g><ellipse cx={cx} cy="104.2" rx="4.7" ry="5" fill={`url(#${uid}k)`} /><ellipse cx={cx + dir * 3.8} cy="101.6" rx="1.9" ry="3.2" fill={skin} transform={`rotate(${-dir * 20} ${cx + dir * 3.8} 101.6)`} /><path d={`M${cx - 2.2} 107.4V105M${cx} 107.8V105M${cx + 2.2} 107.4V105`} stroke={shade(skin, -0.3)} strokeWidth=".6" opacity=".7" /></g>;
  const arm = (cx: number, cls: string, dir: number, inner?: ReactNode) => (
    <g className={cls}>
      <rect x={cx - 4.2} y="74" width="8.4" height="31" rx="4.2" fill={`url(#${uid}k)`} />
      <rect x={cx - 5.4} y="72.5" width="10.8" height={sleeveLen} rx="4.8" fill={sGrad} />
      {sleeveLen > 20 ? <rect x={cx - 5} y={72.5 + sleeveLen - 4} width="10" height="4" rx="2" fill={shade(sc, -0.28)} /> : <rect x={cx - 5.4} y={72.5 + sleeveLen - 3} width="10.8" height="3" rx="1.5" fill={outfit === 2 ? '#fff' : shade(sc, 0.22)} />}
      <path d={`M${cx - dir * 2} 76Q${cx - dir * 3} 86 ${cx - dir * 2} 96`} stroke="#fff" strokeWidth="1.2" opacity=".16" fill="none" />
      {hand(cx, dir)}{inner}
    </g>
  );
  const workTool = act === 'dig' ? 1 : act === 'harvest' ? 4 : act === 'water' || act === 'fert' || act === 'sun' ? 0 : tool;
  const folds = <g fill="none" stroke="#000" strokeWidth="1" opacity=".13" strokeLinecap="round"><path d="M40 96Q45 92 50 97" /><path d="M54 99Q59 95 64 99" /><path d="M36 86Q39 84 42 87" /></g>;
  const torsoBase = <path d="M34 77Q34 71 41 70L59 70Q66 71 66 77L68 107Q50 113 32 107Z" fill={outfit === 3 ? `url(#${uid}g)` : `url(#${uid}s)`} />;
  const shadeR = <path d="M55 71Q62 90 58 110L68 107L66 77Q66 71 59 70Z" fill="#000" opacity=".1" />;
  const body = (() => {
    switch (outfit) {
      case 0: return <g>{torsoBase}<g clipPath={`url(#${uid}tc)`}>{[79, 86, 93, 100, 107].map((y) => <path key={y} d={`M30 ${y}Q50 ${y + 4} 70 ${y}`} stroke="#FFF3D6" strokeWidth="3.4" fill="none" opacity=".92" />)}{shadeR}</g>{folds}<path d="M41 70.5Q50 80 59 70.5" stroke={shade(shirt, -0.32)} strokeWidth="3" fill="none" strokeLinecap="round" /><path d="M42.4 71Q50 78 57.6 71Z" fill={skin} /></g>;
      case 1: return <g>{torsoBase}{shadeR}{folds}<path d="M50 74V108" stroke={shade(shirt, -0.3)} strokeWidth="1.2" /><path d="M43 69L44 74Q50 78 56 74L57 69Q50 72 43 69Z" fill={shade(shirt, -0.18)} stroke={shade(shirt, -0.35)} strokeWidth=".8" /><path d="M44 74.5Q50 79 56 74.5Q50 83 44 74.5Z" fill={skin} /><g>{[81, 89, 97].map((y) => <g key={y}><circle cx="50" cy={y} r="1.7" fill="#F2E6C8" stroke="#b9a77a" strokeWidth=".5" /></g>)}</g><g fill="none" stroke={shade(shirt, -0.35)} strokeWidth=".9" strokeDasharray="2 1.4"><rect x="36" y="94" width="10" height="9" rx="1.8" /><rect x="54" y="94" width="10" height="9" rx="1.8" /></g></g>;
      case 2: return <g>{torsoBase}{shadeR}{folds}<path d="M50 74V86" stroke={shade(shirt, -0.3)} strokeWidth="1.1" /><circle cx="50" cy="78" r="1" fill="#fff" /><circle cx="50" cy="83" r="1" fill="#fff" /><path d="M41 70L49 79L50 72ZM59 70L51 79L50 72Z" fill="#fff" stroke="#d5dbd0" strokeWidth=".8" strokeLinejoin="round" /><path d="M42.6 70.4Q50 76 57.4 70.4L50 75Z" fill={skin} /><circle cx="42" cy="85" r="4.4" fill="#fff" /><path d="M42 88.5Q39 84 42 81Q45 84 42 88.5Z" fill="#6FA84B" /><path d="M42 88L42 82" stroke="#2E7D32" strokeWidth=".6" /><rect x="53" y="82" width="8" height="5" rx="1" fill="#fff" stroke="#cbd3c7" strokeWidth=".6" /><path d="M54.4 84H59.6M54.4 85.8H58" stroke="#8a9a85" strokeWidth=".6" /></g>;
      case 3: return <g>{torsoBase}<path d="M33 76Q40 71 41 70L59 70Q60 71 67 76" fill="none" /><path d="M36 78L42 71L48 82L50 76L52 82L58 71L64 78L66 108Q50 113 34 108Z" fill={`url(#${uid}v)`} stroke="#E06F00" strokeWidth=".8" /><path d="M41 71L48 82L50 108M59 71L52 82L50 108" stroke="#E06F00" strokeWidth=".7" fill="none" opacity=".7" /><g fill="#E9F2F5" opacity=".95"><path d="M35 93Q50 97 65.5 93L65.7 98Q50 102 34.7 98Z" /><path d="M35.6 103Q50 107 65.4 103L65.5 106.4Q50 110.5 35.4 106.6Z" /><path d="M41 71.5L43.6 71L50.6 83L47.6 83Z" /><path d="M59 71.5L56.4 71L49.4 83L52.4 83Z" /></g><path d="M50 82V108" stroke="#fff" strokeWidth=".8" opacity=".5" /><rect x="53.5" y="85" width="8" height="6" rx="1" fill="none" stroke="#E06F00" strokeWidth=".8" /><path d="M42.6 70.4Q50 77 57.4 70.4L52 76L48 76Z" fill={skin} />{shadeR}</g>;
      default: return <g>{torsoBase}<g clipPath={`url(#${uid}tc)`}>{shadeR}</g><path d="M41 70.5Q50 79 59 70.5" stroke={shade(shirt, -0.32)} strokeWidth="3" fill="none" strokeLinecap="round" /><path d="M42.4 71Q50 78 57.4 71Z" fill={skin} /><g><path d="M41 82H59V108Q50 112 41 108Z" fill={`url(#${uid}p)`} stroke={shade(pants, -0.3)} strokeWidth=".8" /><path d="M41.6 84L38.4 70.6M58.4 84L61.6 70.6" stroke={`url(#${uid}p)`} strokeWidth="4.4" strokeLinecap="round" /><path d="M41.6 84L38.8 71.6M58.4 84L61.2 71.6" stroke={shade(pants, -0.3)} strokeWidth=".7" strokeDasharray="1.6 1.2" /><rect x="44.6" y="88" width="10.8" height="8" rx="1.4" fill="none" stroke={shade(pants, -0.35)} strokeWidth=".9" strokeDasharray="1.8 1.2" /><circle cx="42.4" cy="83.8" r="2" fill="#D9B54A" stroke="#a8861f" strokeWidth=".6" /><circle cx="57.6" cy="83.8" r="2" fill="#D9B54A" stroke="#a8861f" strokeWidth=".6" /><path d="M50 98V108" stroke={shade(pants, -0.3)} strokeWidth=".7" strokeDasharray="1.4 1.2" /></g></g>;
    }
  })();
  const neckV = photo ? <path d="M42.6 70.4Q50 79 57.4 70.4L50 74Z" fill={skin} opacity="0" /> : null;
  const scarf = ac === 2 ? <g><path d="M36 71Q50 83 64 71L63.5 78Q50 90 36.5 78Z" fill="#E8A317" stroke="#b97d0b" strokeWidth=".8" /><path d="M40 75Q50 83 60 75" stroke="#b97d0b" strokeWidth="1.1" fill="none" opacity=".7" /><path d="M54 82L58 102L66 99L62 80Z" fill="#E8A317" stroke="#b97d0b" strokeWidth=".8" /><path d="M56.4 90L63.6 88M57.4 95L64.6 93" stroke="#fff" strokeWidth="1.6" opacity=".7" /><path d="M58 102l-.6 3M60.4 101l-.4 3M62.8 100.2l-.2 3M65 99.4l.1 3" stroke="#b97d0b" strokeWidth="1" /></g> : null;
  const pack = ac === 5 ? <g><rect x="58" y="74" width="20" height="30" rx="8" fill="#C0793A" stroke="#8a5222" strokeWidth="1.2" /><rect x="62" y="90" width="12" height="11" rx="3.5" fill="#A8622B" stroke="#8a5222" strokeWidth="1" /><path d="M60 80Q68 76 76 80" stroke="#8a5222" strokeWidth="1.3" fill="none" /><rect x="64.5" y="93" width="7" height="2.8" rx="1" fill="#E8C777" /></g> : null;
  const packStraps = ac === 5 ? <g><path d="M40 71L38.4 98M60 71L61.8 98" stroke="#8a5222" strokeWidth="4" strokeLinecap="round" /><path d="M40 71L38.4 98M60 71L61.8 98" stroke="#C0793A" strokeWidth="2" strokeLinecap="round" /><rect x="36.3" y="92" width="4.2" height="2.6" rx=".8" fill="#E8C777" /><rect x="59.7" y="92" width="4.2" height="2.6" rx=".8" fill="#E8C777" /></g> : null;
  const gadgets = <g transform="translate(0 6)">
    {act === 'water' && <g className="hero-can"><path d="M70 92h20v14c0 3-2 5-5 5H75c-3 0-5-2-5-5z" fill="#4FA3D1" stroke="#2c7aa6" strokeWidth="1.5" /><rect x="72" y="94" width="4" height="14" rx="2" fill="#fff" opacity=".3" /><path d="M90 96l12-6v5l-12 7z" fill="#4FA3D1" stroke="#2c7aa6" strokeWidth="1.5" /><path d="M72 92c0-8 16-8 16 0" fill="none" stroke="#2c7aa6" strokeWidth="2" />{[0, 1, 2].map((i) => <circle key={i} className={`drop d${i}`} cx={101 + i * 3} cy="100" r="1.8" fill="#6EC3F0" />)}</g>}
    {act === 'fert' && <g className="hero-can"><path d="M66 86h22l4 26H64z" fill="#D8B27C" stroke="#8a6a43" strokeWidth="1.5" /><path d="M68 90h18" stroke="#8a6a43" strokeWidth="1" strokeDasharray="2 2" /><path d="M72 99l6-5 6 5-6 5z" fill="#6FA84B" /><path d="M64 112h28" stroke="#8a6a43" strokeWidth="1.5" /></g>}
    {act === 'sun' && <g className="hero-can"><circle cx="86" cy="80" r="7" fill="#FFC83D" />{[0, 45, 90, 135, 180, 225, 270, 315].map((d) => <line key={d} x1="86" y1="80" x2={86 + Math.cos((d * Math.PI) / 180) * 12} y2={80 + Math.sin((d * Math.PI) / 180) * 12} stroke="#FFC83D" strokeWidth="2" strokeLinecap="round" />)}</g>}
  </g>;
  const emote = (() => {
    switch (mood) {
      case 'happy': return <g><g className="emo twk"><Star x={90} y={6} r={6.5} /><Star x={103} y={22} r={4} c="#FFE08A" /></g><g className="emo twk d2"><Star x={14} y={10} r={4.5} /></g></g>;
      case 'proud': return <g className="emo pulse"><Star x={94} y={4} r={8.5} /><Star x={106} y={20} r={4} c="#FFE08A" /><Star x={10} y={14} r={4} c="#FFE08A" /></g>;
      case 'sad': return <g><g className="emo"><ellipse cx="50" cy="-6" rx="17" ry="7" fill="#9AA8B5" /><ellipse cx="38" cy="-3" rx="10" ry="6" fill="#B4C0CB" /><ellipse cx="62" cy="-3" rx="10" ry="6" fill="#B4C0CB" /></g>{[40, 50, 60].map((x, i) => <path key={x} className={`rain r${i}`} d={`M${x} 4q2 3 0 5q-2 -2 0 -5z`} fill="#7CC4F5" />)}</g>;
      case 'wow': return <g className="emo pulse"><circle cx="94" cy="6" r="10" fill="#fff" stroke="#E8453C" strokeWidth="2" /><text x="94" y="12" textAnchor="middle" fontSize="16" fontWeight="900" fill="#E8453C" fontFamily="Nunito,sans-serif">!</text></g>;
      case 'think': return <g className="emo"><circle cx="76" cy="14" r="2.4" fill="#fff" stroke="#9aa7b2" /><circle cx="83" cy="7" r="3.6" fill="#fff" stroke="#9aa7b2" /><ellipse cx="96" cy="-4" rx="12" ry="10" fill="#fff" stroke="#9aa7b2" strokeWidth="1.4" /><text x="96" y="2" textAnchor="middle" fontSize="15" fontWeight="900" fill="#2E7D32" fontFamily="Nunito,sans-serif">?</text></g>;
      case 'love': return <g><Heart x={90} y={8} s={1.5} cls="heartUp" /><Heart x={102} y={14} s={1} c="#FF8FA3" cls="heartUp h2" /><Heart x={14} y={12} s={1.1} c="#FF8FA3" cls="heartUp h3" /></g>;
      case 'sleepy': return <g fontFamily="Nunito,sans-serif" fontWeight="900" fill="#6a8fb5">{[[84, 10, 9, 0], [93, 0, 12, 1], [103, -12, 15, 2]].map(([x, y, s, i]) => <text key={String(i)} className={`zz z${i}`} x={x} y={y} fontSize={s}>Z</text>)}</g>;
      case 'worry': return <g className="emo"><path className="sweat" d="M84 14q4 7 0 11q-4 -4 0 -11z" fill="#7CC4F5" stroke="#4aa3dc" strokeWidth=".8" /></g>;
      case 'effort': return <g><path className="sweat" d="M86 12q3 6 0 9q-3 -3 0 -9z" fill="#7CC4F5" stroke="#4aa3dc" strokeWidth=".7" /><path className="sweat s2" d="M96 22q3 6 0 9q-3 -3 0 -9z" fill="#7CC4F5" stroke="#4aa3dc" strokeWidth=".7" /></g>;
      case 'cool': return <g className="emo twk"><Star x={92} y={6} r={5.5} c="#fff" /><Star x={102} y={16} r={3.4} c="#FFE08A" /></g>;
      default: return null;
    }
  })();
  return (
    <svg viewBox="0 0 110 134" width={size * 1.1} height={size * 1.34} className={`hero ${act === 'walk' ? 'hero-walk' : ''} hero-${act} mood-${mood}`} style={{ transform: flip ? 'scaleX(-1)' : undefined, overflow: 'visible' }}>
      {defs}
      <ellipse cx="50" cy="129" rx="22" ry="4" fill="#000" opacity=".15" />
      {pack}
      <g className="hero-body">
        {leg(43.4, 'hero-legL')}{leg(56.6, 'hero-legR')}
        {body}{neckV}{scarf}{packStraps}
        {arm(27, 'hero-armL', 1)}
        {arm(73, 'hero-armR', -1, <><Tool tool={workTool} />{gadgets}</>)}
      </g>
      <g className="hero-headwrap">{head}</g>
      {crown && <g transform={`translate(50 ${photo ? (full ? -12 : -2) : 5})`}><g className="crownw"><path d="M-13 3L-15 -9L-7 -3L0 -13L7 -3L15 -9L13 3Z" fill="#FFC83D" stroke="#C48A00" strokeWidth="1.2" strokeLinejoin="round" /><rect x="-13" y="1" width="26" height="4" rx="1.5" fill="#F0A800" stroke="#C48A00" strokeWidth=".8" /><circle cx="0" cy="-9" r="1.8" fill="#E8453C" /><circle cx="-9" cy="-4" r="1.3" fill="#4FC3F7" /><circle cx="9" cy="-4" r="1.3" fill="#4FC3F7" /></g></g>}
      {act === 'run' && <g stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".85" className="speed"><path d="M-6 70H8M-10 84H6M-4 98H10" /></g>}
      <g className="hero-emote" style={{ flip: undefined } as any}>{emote}</g>
    </svg>
  );
}

// Cảm xúc tạm thời (phản ứng khi bấm/chọn); hết ~2,4 giây thì quay về cảm xúc nền của trang.
export const MyHero = ({ mood, ...p }: { act?: Act; size?: number; flip?: boolean; face?: boolean; mood?: Mood }) => {
  const a = useStore((s) => s.avatar); const photo = useStore((s) => s.facePhoto); const meta = useStore((s) => s.faceMeta); const flash = useStore((s) => s.flash);
  const [, tick] = useState(0);
  useEffect(() => { if (!flash) return; const left = 2400 - (Date.now() - flash.t); if (left <= 0) return; const id = setTimeout(() => tick((n) => n + 1), left + 20); return () => clearTimeout(id); }, [flash?.t]);
  const live = flash && Date.now() - flash.t < 2400 ? flash.k : undefined;
  return <Hero cfg={a} photo={photo || undefined} meta={meta} mood={live || mood || 'neutral'} {...p} />;
};

// Khu vườn: nhân vật tự đi lại, và đi tới đúng ô đất khi người chơi chăm cây.
const SPOTS: [number, number][] = [[22, 78], [50, 78], [77, 78], [22, 98], [50, 98], [77, 98]];
const WANDER: [number, number][] = [[12, 92], [36, 90], [63, 90], [88, 92], [50, 60], [30, 70], [70, 70]];
const ACT_MOOD: Partial<Record<Act, Mood>> = { water: 'happy', fert: 'happy', sun: 'cool', dig: 'effort', harvest: 'love', cheer: 'proud' };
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
    const x = setTimeout(() => setMode(act.kind), 2300); const y = setTimeout(() => { setMode('cheer'); }, 5200); const z = setTimeout(() => { setMode('idle'); busy.current = false; }, 6800);
    return () => { clearTimeout(x); clearTimeout(y); clearTimeout(z); };
  }, [act?.t]);
  return <div className="absolute pointer-events-none" style={{ left: `${pos[0]}%`, top: `${pos[1] * 0.92}%`, transform: 'translate(-50%,-100%)', transition: 'left 2.2s linear, top 2.2s linear', width: '19%' }}><Hero cfg={cfg} photo={photo || undefined} meta={meta} act={mode} mood={ACT_MOOD[mode] || 'neutral'} flip={flip} size={62} /></div>;
}
export { isAvatar };
