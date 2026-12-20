import { ReactNode } from 'react';
import { useStore } from './store';
import { MyHero } from './hero';
import type { Act, Mood, Prop } from './avatar';

// Phương tiện nông nghiệp để nhân vật cưỡi đi lại. Tọa độ vẽ theo hệ 220x190; nhân vật cao 170, rộng 110 trong cùng hệ.
export const VEHICLES = ['Đi bộ', 'Xe đạp chở nông sản', 'Xe ba gác', 'Xe cải tiến', 'Máy cày', 'Trâu'];
export const VEH_ICON = ['🚶', '🚲', '🛺', '🚚', '🚜', '🐃'];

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
const Trau = {
  hx: 55, back: ({ go }: P) => <g className={go ? 'trot' : ''}><g className="bleg1" style={{ transformOrigin: '60px 150px' }}><rect x="56" y="148" width="11" height="32" rx="4" fill="#33333a" /></g><g className="bleg2" style={{ transformOrigin: '140px 150px' }}><rect x="136" y="148" width="11" height="32" rx="4" fill="#33333a" /></g><path d="M44 134Q30 128 28 156" stroke="#33333a" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M150 112Q176 98 186 120Q190 146 168 150L150 146Z" fill="#4a4a54" stroke="#2c2c34" strokeWidth="2" /><path d="M176 108Q168 84 150 92M188 108Q198 84 214 92" stroke="#e8e2d0" strokeWidth="5" fill="none" strokeLinecap="round" /><ellipse cx="196" cy="132" rx="18" ry="14" fill="#5a5a66" stroke="#2c2c34" strokeWidth="2" /><ellipse cx="206" cy="138" rx="7" ry="5" fill="#2c2c34" /><circle cx="190" cy="124" r="2.6" fill="#fff" /><circle cx="190" cy="124" r="1.2" fill="#111" /></g>,
  front: ({ go }: P) => <g className={go ? 'trot' : ''}><ellipse cx="100" cy="136" rx="62" ry="28" fill="#4a4a54" stroke="#2c2c34" strokeWidth="2" /><path d="M64 120Q100 108 140 120" stroke="#fff" strokeOpacity=".15" strokeWidth="6" fill="none" /><g className="bleg2" style={{ transformOrigin: '70px 150px' }}><rect x="66" y="150" width="12" height="32" rx="4" fill="#3a3a44" /></g><g className="bleg1" style={{ transformOrigin: '126px 150px' }}><rect x="122" y="150" width="12" height="32" rx="4" fill="#3a3a44" /></g><path d="M40 140Q26 140 22 168" stroke="#2c2c34" strokeWidth="4" fill="none" strokeLinecap="round" /><circle cx="22" cy="170" r="5" fill="#2c2c34" /></g>,
};
const DEFS: any[] = [null, Bike, BacGac, CaiTien, MayCay, Trau];

export function Ride({ v, size = 60, go, flip, children }: { v: number; size?: number; go?: boolean; flip?: boolean; children: ReactNode }) {
  const d = DEFS[v]; if (!d) return <>{children}</>;
  const W = size * 2.2; const H = size * 1.9;
  return (
    <div className={`ride ${go ? 'ridebob' : ''}`} style={{ position: 'relative', width: W, height: H, transform: flip ? 'scaleX(-1)' : undefined }}>
      <svg viewBox="0 0 220 190" width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>{d.back({ go })}</svg>
      <div style={{ position: 'absolute', left: (d.hx / 220) * W, top: 0 }}>{children}</div>
      <svg viewBox="0 0 220 190" width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}>{d.front({ go })}</svg>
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
