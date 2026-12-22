import type { ReactNode } from 'react';
import { PANTS, clampA } from './avatar';
import { useStore } from './store';
import { MyHero } from './hero';
import type { Act, Mood, Prop } from './avatar';

// Phương tiện nông nghiệp để nhân vật cưỡi đi lại. Tọa độ vẽ theo hệ 220x190; nhân vật cao 170, rộng 110 trong cùng hệ.
export const VEHICLES = ['Đi bộ', 'Xe đạp chở nông sản', 'Xe ba gác', 'Xe cải tiến', 'Máy cày', 'Trâu', 'Heo ú nu', 'Gà trống khổng lồ', 'Ếch phi nước đại', 'Voi nhà', 'Rùa thần tốc'];
export const VEH_ICON = ['🚶', '🚲', '🛺', '🚚', '🚜', '🐃', '🐷', '🐓', '🐸', '🐘', '🐢'];

const Wheel = ({ cx, cy, r, go, tire = '#2d2d2d', rim = '#cfd8dc', spokes = 8 }: { cx: number; cy: number; r: number; go?: boolean; tire?: string; rim?: string; spokes?: number }) => (
  <g className={go ? 'wheel' : ''} style={{ transformOrigin: `${cx}px ${cy}px` }}>
    <circle cx={cx} cy={cy} r={r} fill="#fff" fillOpacity=".15" stroke={tire} strokeWidth={r > 28 ? 9 : 5} />
    {Array.from({ length: spokes }, (_, i) => { const a = (i * Math.PI * 2) / spokes; return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * (r - 2)} y2={cy + Math.sin(a) * (r - 2)} stroke={rim} strokeWidth="1.4" />; })}
    <circle cx={cx} cy={cy} r={r * 0.16} fill="#78909c" />
    <circle cx={cx + r * 0.62} cy={cy} r={r * 0.09} fill="#e8453c" />
  </g>
);
const Sack = ({ x, y, c = '#C9A66B' }: { x: number; y: number; c?: string }) => <g><path d={`M${x} ${y + 24}Q${x - 4} ${y + 8} ${x + 6} ${y + 2}L${x + 22} ${y + 2}Q${x + 32} ${y + 8} ${x + 28} ${y + 24}Z`} fill={c} stroke="#8a6b34" strokeWidth="1" /><path d={`M${x + 6} ${y + 2}Q${x + 14} ${y - 4} ${x + 22} ${y + 2}`} stroke="#8a6b34" strokeWidth="1.4" fill="none" /><text x={x + 14} y={y + 18} fontSize="7" fontWeight="900" textAnchor="middle" fill="#2E7D32">HTX</text></g>;
const Cherries = ({ x, y }: { x: number; y: number }) => <g>{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={x + i * 7 - 12 + (i % 2) * 3} cy={y - (i % 2) * 5} r="5" fill="#D8322A" stroke="#8c1c17" strokeWidth=".8" />)}</g>;
const Durian = ({ x, y }: { x: number; y: number }) => <g><ellipse cx={x} cy={y} rx="13" ry="10" fill="#B7C84B" stroke="#6b7a1f" strokeWidth="1" />{[-8, -3, 3, 8].map((d) => <path key={d} d={`M${x + d} ${y - 8}l2 -4l2 4`} fill="#6b7a1f" />)}</g>;

type P = { go?: boolean };
const Bike = {
  hx: 55, back: ({ go }: P) => <g><Wheel cx={52} cy={152} r={27} go={go} /><Wheel cx={168} cy={152} r={27} go={go} /><rect x="20" y="104" width="52" height="8" rx="3" fill="#6d4c41" /></g>,
  front: () => <g><path d="M52 152L96 120L142 120L168 152M96 120L110 152L52 152M142 120L150 98" stroke="#2E7D32" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" /><rect x="92" y="112" width="26" height="7" rx="3" fill="#333" /><path d="M144 98h18" stroke="#333" strokeWidth="5" strokeLinecap="round" /><Sack x={22} y={78} /><Sack x={46} y={82} c="#D8B67A" /><Cherries x={64} y={76} /><circle cx="110" cy="152" r="6" fill="#78909c" /><rect x="104" y="160" width="14" height="5" rx="2" fill="#333" /></g>,
};
const BacGac = {
  hx: 80, back: ({ go }: P) => <g><rect x="12" y="104" width="100" height="44" rx="5" fill="#B9854A" stroke="#7a5326" strokeWidth="2" /><path d="M32 104v44M54 104v44M76 104v44M96 104v44" stroke="#7a5326" strokeWidth="1.4" /><Sack x={18} y={78} /><Sack x={44} y={80} c="#D8B67A" /><Durian x={84} y={96} /><Durian x={100} y={98} /><Wheel cx={58} cy={160} r={22} go={go} /></g>,
  front: ({ go }: P) => <g><path d="M104 132H182Q202 134 204 152L204 160H104Z" fill="#D8493B" stroke="#8c2a20" strokeWidth="2" /><rect x="112" y="138" width="38" height="14" rx="4" fill="#fff" fillOpacity=".25" /><path d="M172 130L178 98L196 98" stroke="#333" strokeWidth="5" fill="none" strokeLinecap="round" /><circle cx="198" cy="144" r="5" fill="#FFE27A" stroke="#b58b00" /><Wheel cx={178} cy={160} r={22} go={go} /></g>,
};
const CaiTien = {
  hx: 92, back: ({ go }: P) => <g><rect x="6" y="100" width="112" height="46" rx="4" fill="#2E7D32" stroke="#1B5E20" strokeWidth="2" /><path d="M30 100v46M56 100v46M82 100v46" stroke="#1B5E20" strokeWidth="1.4" /><Sack x={14} y={74} /><Sack x={40} y={76} c="#D8B67A" /><Cherries x={78} y={96} /><Cherries x={96} y={98} /><Wheel cx={48} cy={160} r={22} go={go} /></g>,
  front: ({ go }: P) => <g><path d="M112 128H190Q208 130 210 150L210 162H112Z" fill="#F2B33D" stroke="#a87100" strokeWidth="2" /><rect x="122" y="134" width="44" height="18" rx="4" fill="#fff" fillOpacity=".3" /><path d="M176 128L176 84" stroke="#a87100" strokeWidth="4" /><path d="M170 84h22" stroke="#333" strokeWidth="5" strokeLinecap="round" /><rect x="196" y="140" width="10" height="9" rx="3" fill="#FFE27A" stroke="#b58b00" /><Wheel cx={178} cy={162} r={22} go={go} /></g>,
};
const MayCay = {
  hx: 62, back: ({ go }: P) => <g><rect x="6" y="116" width="86" height="34" rx="4" fill="#8D6E63" stroke="#5d4037" strokeWidth="2" /><Sack x={12} y={90} /><Sack x={38} y={92} c="#D8B67A" /><Durian x={72} y={108} /><Wheel cx={42} cy={160} r={21} go={go} /></g>,
  front: ({ go }: P) => <g><rect x="88" y="124" width="34" height="14" rx="4" fill="#37474f" /><path d="M118 112H186L196 138H122Z" fill="#E8453C" stroke="#9a1f18" strokeWidth="2" /><rect x="186" y="84" width="7" height="32" rx="2" fill="#546e7a" /><g className={go ? 'puff' : ''}><circle cx="190" cy="76" r="7" fill="#fff" fillOpacity=".8" /><circle cx="198" cy="64" r="9" fill="#fff" fillOpacity=".6" /></g><path d="M122 112L146 92" stroke="#333" strokeWidth="5" strokeLinecap="round" /><Wheel cx={166} cy={148} r={33} go={go} spokes={10} tire="#3a2f2a" /></g>,
};
// ===== Vật cưỡi: nhân vật NGỒI TRÊN LƯNG con vật (cắt chân nhân vật, vẽ chân vắt hai bên sườn) =====
type Q = { cx: number; cy: number; rx: number; ry: number; body: string; dark: string; hoof: string; legs: [number, number, number, number]; legW: number; legTop: number; head: ReactNode; tail?: ReactNode; extra?: ReactNode; behind?: ReactNode; cloth: string; clothW?: number };
const Sad = ({ x, y, w, c }: { x: number; y: number; w: number; c: string }) => <g><path d={`M${x - w} ${y + 3}Q${x} ${y - 7} ${x + w} ${y + 3}L${x + w - 4} ${y + 26}Q${x} ${y + 32} ${x - w + 4} ${y + 26}Z`} fill={c} stroke="#00000033" strokeWidth="1.4" /><path d={`M${x - w + 4} ${y + 22}Q${x} ${y + 28} ${x + w - 4} ${y + 22}`} stroke="#FFE27A" strokeWidth="2" fill="none" /><text x={x} y={y + 14} fontSize="8" fontWeight="900" textAnchor="middle" fill="#FFE27A">HTX</text></g>;
const quad = (q: Q) => {
  const top = q.cy - q.ry; const L = (x: number, i: number, c: string) => <g key={i} className={i % 2 ? 'bleg2' : 'bleg1'} style={{ transformOrigin: `${x + q.legW / 2}px ${q.legTop}px` }}><rect x={x} y={q.legTop} width={q.legW} height={182 - q.legTop} rx={q.legW / 2.6} fill={c} /><rect x={x - 0.5} y={175} width={q.legW + 1} height={7} rx="3" fill={q.hoof} /></g>;
  return {
    hx: q.cx - 63, sy: top + 4 - 124, hipX: q.cx - 8, hipY: top + 4, ankleY: Math.min(top + 50, q.cy + q.ry - 4),
    back: ({ go }: P) => <g className={go ? 'trot' : ''}>{q.behind}{q.tail}{L(q.legs[0], 0, q.dark)}{L(q.legs[2], 2, q.dark)}</g>,
    front: ({ go }: P) => <g className={go ? 'trot' : ''}>{L(q.legs[1], 1, q.body)}{L(q.legs[3], 3, q.body)}<ellipse cx={q.cx} cy={q.cy} rx={q.rx} ry={q.ry} fill={q.body} stroke="#00000040" strokeWidth="2" />{q.extra}<Sad x={q.cx} y={top - 1} w={q.clothW ?? 34} c={q.cloth} />{q.head}</g>,
  };
};
const Trau = quad({
  cx: 100, cy: 138, rx: 68, ry: 30, body: '#4b4f5c', dark: '#34373f', hoof: '#1f2026', legs: [50, 66, 122, 138], legW: 14, legTop: 150, cloth: '#D8493B',
  tail: <g><path d="M34 128Q14 136 18 166" stroke="#34373f" strokeWidth="5" fill="none" strokeLinecap="round" /><ellipse cx="18" cy="170" rx="5" ry="9" fill="#23242b" /></g>,
  behind: <path d="M184 112Q186 90 162 76Q176 100 172 112Z" fill="#cfc6a8" stroke="#9a916f" strokeWidth="1.4" />,
  extra: <path d="M44 124Q100 108 156 124" stroke="#fff" strokeOpacity=".13" strokeWidth="6" fill="none" />,
  head: <g><path d="M148 112Q178 102 192 120Q198 140 188 152Q170 160 148 148Z" fill="#4b4f5c" stroke="#00000040" strokeWidth="2" /><path d="M174 112Q162 88 136 80Q144 98 158 114Z" fill="#efe8d2" stroke="#9a916f" strokeWidth="1.6" /><ellipse cx="172" cy="118" rx="10" ry="5" transform="rotate(-25 172 118)" fill="#34373f" /><ellipse cx="198" cy="142" rx="14" ry="11" fill="#6c707e" stroke="#00000040" strokeWidth="1.6" /><circle cx="203" cy="139" r="2.4" fill="#1a1a1f" /><circle cx="202" cy="151" r="4.5" fill="none" stroke="#E0B341" strokeWidth="2" /><circle cx="188" cy="126" r="3.6" fill="#fff" /><circle cx="189" cy="126" r="1.8" fill="#111" /><path d="M186 120l8 -3" stroke="#222" strokeWidth="1.6" /></g>,
});
const Heo = quad({
  cx: 100, cy: 142, rx: 62, ry: 32, body: '#F4A6B7', dark: '#DB8197', hoof: '#8d4a5a', legs: [50, 66, 122, 138], legW: 14, legTop: 160, cloth: '#3F8FD2', clothW: 32,
  tail: <path d="M42 130q-14 -4 -10 -14q6 -8 12 0q4 8 -6 6" stroke="#DB8197" strokeWidth="4" fill="none" strokeLinecap="round" />,
  extra: <ellipse cx="100" cy="158" rx="38" ry="9" fill="#fff" fillOpacity=".18" />,
  head: <g><circle cx="168" cy="138" r="27" fill="#F4A6B7" stroke="#00000040" strokeWidth="2" /><path d="M152 116Q146 94 170 108Z" fill="#DB8197" stroke="#00000030" strokeWidth="1.4" /><ellipse cx="192" cy="146" rx="13" ry="11" fill="#F9C3CF" stroke="#c97a8e" strokeWidth="1.6" /><ellipse cx="189" cy="146" rx="2.2" ry="3.4" fill="#8d4a5a" /><ellipse cx="197" cy="146" rx="2.2" ry="3.4" fill="#8d4a5a" /><circle cx="176" cy="130" r="3.6" fill="#222" /><circle cx="177" cy="129" r="1.2" fill="#fff" /><circle cx="166" cy="146" r="6" fill="#FF8FA3" fillOpacity=".5" /><path d="M180 158q8 5 16 0" stroke="#8d4a5a" strokeWidth="2" fill="none" strokeLinecap="round" /></g>,
});
const Ga = quad({
  cx: 100, cy: 128, rx: 56, ry: 40, body: '#D0502F', dark: '#E6B52F', hoof: '#E6B52F', legs: [86, 94, 108, 116], legW: 7, legTop: 154, cloth: '#2E7D32', clothW: 30,
  behind: <g><path d="M50 120Q6 100 12 58Q40 74 58 108Z" fill="#2E7D32" /><path d="M50 124Q4 120 4 84Q36 90 58 116Z" fill="#1E88E5" /><path d="M52 112Q18 84 34 44Q52 70 62 104Z" fill="#F9A825" /><path d="M56 128Q10 140 6 108Q34 108 60 122Z" fill="#C62828" /></g>,
  extra: <g><path d="M70 132Q100 112 128 134Q112 158 82 156Z" fill="#B5391F" stroke="#00000035" strokeWidth="1.6" /><path d="M82 138Q100 132 118 140M84 148Q100 144 114 150" stroke="#00000030" strokeWidth="1.6" fill="none" /></g>,
  head: <g><path d="M130 100Q152 92 158 70L180 72Q176 116 148 132Z" fill="#D0502F" stroke="#00000040" strokeWidth="2" /><circle cx="171" cy="68" r="16" fill="#E8603C" stroke="#00000040" strokeWidth="2" /><circle cx="163" cy="50" r="6.5" fill="#E53935" /><circle cx="172" cy="47" r="7.5" fill="#E53935" /><circle cx="181" cy="51" r="6" fill="#E53935" /><path d="M184 64L204 71L184 77Z" fill="#F9A825" stroke="#b9781a" strokeWidth="1.4" /><ellipse cx="186" cy="87" rx="4.5" ry="8" fill="#E53935" /><circle cx="176" cy="63" r="3.4" fill="#fff" /><circle cx="177" cy="63" r="1.7" fill="#111" /></g>,
});
const Ech = quad({
  cx: 100, cy: 150, rx: 60, ry: 32, body: '#5DBB63', dark: '#3F9B4A', hoof: '#3F9B4A', legs: [30, 40, 132, 142], legW: 10, legTop: 176, cloth: '#F4B63D', clothW: 30,
  extra: <g><ellipse cx="108" cy="166" rx="40" ry="14" fill="#CDEFB7" /><ellipse cx="58" cy="158" rx="26" ry="20" fill="#4CAF50" stroke="#00000035" strokeWidth="2" /><path d="M36 172Q58 190 100 184L100 177Q70 178 52 168Z" fill="#4CAF50" stroke="#00000035" strokeWidth="2" /><path d="M140 160Q150 176 142 183L166 183Q164 168 156 156Z" fill="#4CAF50" stroke="#00000035" strokeWidth="2" /><circle cx="70" cy="146" r="3" fill="#2f8a3b" /><circle cx="90" cy="140" r="3.4" fill="#2f8a3b" /><circle cx="120" cy="144" r="3" fill="#2f8a3b" /></g>,
  head: <g><ellipse cx="164" cy="140" rx="31" ry="24" fill="#5DBB63" stroke="#00000040" strokeWidth="2" /><circle cx="152" cy="116" r="12" fill="#5DBB63" stroke="#00000040" strokeWidth="2" /><circle cx="178" cy="118" r="12" fill="#5DBB63" stroke="#00000040" strokeWidth="2" /><circle cx="152" cy="115" r="8.5" fill="#fff" /><circle cx="178" cy="117" r="8.5" fill="#fff" /><circle cx="154" cy="116" r="4.4" fill="#111" /><circle cx="180" cy="118" r="4.4" fill="#111" /><path d="M140 148Q168 172 196 146" stroke="#2f6b34" strokeWidth="3.4" fill="none" strokeLinecap="round" /><circle cx="186" cy="136" r="2" fill="#2f6b34" /><circle cx="192" cy="139" r="2" fill="#2f6b34" /><ellipse cx="170" cy="162" rx="9" ry="5" fill="#FF7B93" /></g>,
});
const Voi = quad({
  cx: 96, cy: 124, rx: 68, ry: 40, body: '#9AA5B1', dark: '#7E8A97', hoof: '#6a737d', legs: [34, 58, 108, 132], legW: 22, legTop: 146, cloth: '#C62828', clothW: 42,
  tail: <g><path d="M30 112Q14 130 22 152" stroke="#7E8A97" strokeWidth="5" fill="none" strokeLinecap="round" /><ellipse cx="22" cy="156" rx="5" ry="8" fill="#5f6973" /></g>,
  extra: <path d="M40 116Q96 92 152 116" stroke="#fff" strokeOpacity=".15" strokeWidth="6" fill="none" />,
  head: <g><circle cx="176" cy="112" r="31" fill="#9AA5B1" stroke="#00000040" strokeWidth="2" /><ellipse cx="156" cy="106" rx="20" ry="30" fill="#8793A0" stroke="#00000045" strokeWidth="2" /><ellipse cx="156" cy="108" rx="11" ry="20" fill="#E9A5B0" fillOpacity=".55" /><path d="M196 126Q216 152 206 176Q200 186 192 178Q198 156 184 138Z" fill="#9AA5B1" stroke="#00000040" strokeWidth="2" /><path d="M192 136Q216 144 214 164" stroke="#F4EBD0" strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx="190" cy="104" r="3.6" fill="#fff" /><circle cx="191" cy="104" r="1.8" fill="#111" /></g>,
});
const Rua = quad({
  cx: 100, cy: 140, rx: 66, ry: 42, body: '#6B8E3A', dark: '#8CB04E', hoof: '#6e8d36', legs: [44, 62, 122, 142], legW: 20, legTop: 160, cloth: '#D8493B', clothW: 34,
  tail: <path d="M36 150L22 160L40 164Z" fill="#8CB04E" />,
  extra: <g><ellipse cx="100" cy="170" rx="62" ry="9" fill="#C9B26B" /><path d="M52 150Q60 120 84 114M84 114L116 114M116 114Q140 120 148 150M84 114L72 146M116 114L128 146M72 146L128 146" stroke="#3f5a1c" strokeWidth="2.4" fill="none" /><ellipse cx="100" cy="132" rx="46" ry="16" fill="#fff" fillOpacity=".08" /></g>,
  head: <g><path d="M150 142Q164 134 180 140Q196 144 194 158Q186 170 166 168Q150 164 150 142Z" fill="#A5C96A" stroke="#00000040" strokeWidth="2" /><circle cx="184" cy="148" r="3.4" fill="#fff" /><circle cx="185" cy="148" r="1.8" fill="#111" /><path d="M176 160q8 4 14 -2" stroke="#4a6b1f" strokeWidth="2" fill="none" strokeLinecap="round" /></g>,
});
const DEFS: any[] = [null, Bike, BacGac, CaiTien, MayCay, Trau, Heo, Ga, Ech, Voi, Rua];

export function Ride({ v, size = 60, go, flip, children, pants }: { v: number; size?: number; go?: boolean; flip?: boolean; children: ReactNode; pants?: string }) {
  const av = useStore((s) => s.avatar); const d = DEFS[v]; if (!d) return <>{children}</>;
  const W = size * 2.2; const H = size * 1.9; const k = W / 220; const sit = d.sy !== undefined; const pc = pants || PANTS[clampA(av)[7]];
  return (
    <div className={`ride ${go ? 'ridebob' : ''}`} style={{ position: 'relative', width: W, height: H, transform: flip ? 'scaleX(-1)' : undefined }}>
      <svg viewBox="0 0 220 190" width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>{d.back({ go })}</svg>
      <div style={{ position: 'absolute', left: d.hx * k, top: (sit ? d.sy : 0) * k, clipPath: sit ? 'inset(-100px -100px 24% -100px)' : undefined }}>{children}</div>
      <svg viewBox="0 0 220 190" width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}>{d.front({ go })}
        {sit && <g><path d={`M${d.hipX - 4} ${d.hipY - 2}L${d.hipX + 22} ${d.hipY + 12}L${d.hipX + 18} ${d.ankleY - 4}`} stroke={pc} strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d={`M${d.hipX - 4} ${d.hipY - 2}L${d.hipX + 22} ${d.hipY + 12}`} stroke="#fff" strokeOpacity=".12" strokeWidth="3" fill="none" strokeLinecap="round" /><ellipse cx={d.hipX + 22} cy={d.ankleY + 1} rx="10" ry="5.5" fill="#3b2f2a" /></g>}
      </svg>
    </div>
  );
}

// Nhân vật của tôi, tự cưỡi phương tiện đã chọn (hoặc đi bộ nếu chưa chọn).
export function MyRide({ act = 'idle', mood, size = 60, go, flip, prop, quiet, crown }: { act?: Act; mood?: Mood; size?: number; go?: boolean; flip?: boolean; prop?: Prop; quiet?: boolean; crown?: boolean }) {
  const v = useStore((s) => s.vehicle || 0);
  if (!v) return <MyHero act={act} mood={mood} size={size} flip={flip} prop={prop} quiet={quiet} crown={crown} />;
  const a: Act = act === 'cheer' ? 'cheer' : 'idle';
  return <Ride v={v} size={size} go={go || act === 'walk' || act === 'run'} flip={flip}><MyHero act={a} mood={mood} size={size} prop={prop} quiet={quiet} crown={crown} /></Ride>;
}
