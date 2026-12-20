import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shell } from '../ui';
import type { Avatar as AvatarT } from '../avatar';
import { Hero, SKINS, HAIRS, HAIR_COLORS, HATS, SHIRTS, ACCS, Act } from '../hero';
import { useStore } from '../store';

const Sw = ({ c, on, onClick }: { c: string; on: boolean; onClick: () => void }) => <button onClick={onClick} aria-label={c} className={`w-11 h-11 rounded-full border-4 ${on ? 'border-g-d scale-110' : 'border-white shadow'} transition`} style={{ background: c }} />;
const Chips = ({ items, v, set }: { items: string[]; v: number; set: (i: number) => void }) => <div className="flex gap-2 flex-wrap">{items.map((n, i) => <button key={n} onClick={() => set(i)} className={`pill ${v === i ? 'bg-g text-white' : 'bg-white text-g-d border border-[#E7E3CF]'}`}>{n}</button>)}</div>;

export default function AvatarEditor() {
  const s = useStore(); const nav = useNavigate(); const [a, setA] = useState<AvatarT>(s.avatar); const [act, setAct] = useState<Act>('walk');
  const up = (i: number, v: number) => setA(a.map((x, k) => (k === i ? v : x)) as AvatarT);
  const rnd = () => setA([R(SKINS.length), R(HAIRS.length), R(HAIR_COLORS.length), R(HATS.length), R(SHIRTS.length), R(ACCS.length)] as AvatarT);
  return (
    <Shell title="Nhân vật của tôi" back>
      <div className="rounded-[28px] border border-[#D5E8C6] flex flex-col items-center py-5 gap-3" style={{ background: 'linear-gradient(180deg,#EEF6E4,#DCEBCB)' }}>
        <Hero cfg={a} act={act} size={150} />
        <div className="flex gap-2 flex-wrap justify-center">{([['walk', 'Đi bộ'], ['water', 'Tưới cây'], ['fert', 'Bón phân'], ['sun', 'Phơi nắng'], ['cheer', 'Ăn mừng'], ['idle', 'Đứng']] as [Act, string][]).map(([k, n]) => <button key={k} onClick={() => setAct(k)} className={`pill !py-1.5 ${act === k ? 'bg-g text-white' : 'bg-white text-g-d'}`}>{n}</button>)}</div>
      </div>
      <div className="card space-y-4">
        <div><p className="font-extrabold text-g-d mb-2">Màu da</p><div className="flex gap-2">{SKINS.map((c, i) => <Sw key={c} c={c} on={a[0] === i} onClick={() => up(0, i)} />)}</div></div>
        <div><p className="font-extrabold text-g-d mb-2">Kiểu tóc</p><Chips items={HAIRS} v={a[1]} set={(i) => up(1, i)} /></div>
        <div><p className="font-extrabold text-g-d mb-2">Màu tóc</p><div className="flex gap-2">{HAIR_COLORS.map((c, i) => <Sw key={c} c={c} on={a[2] === i} onClick={() => up(2, i)} />)}</div></div>
        <div><p className="font-extrabold text-g-d mb-2">Mũ</p><Chips items={HATS} v={a[3]} set={(i) => up(3, i)} /></div>
        <div><p className="font-extrabold text-g-d mb-2">Màu áo</p><div className="flex gap-2">{SHIRTS.map((c, i) => <Sw key={c} c={c} on={a[4] === i} onClick={() => up(4, i)} />)}</div></div>
        <div><p className="font-extrabold text-g-d mb-2">Phụ kiện</p><Chips items={ACCS} v={a[5]} set={(i) => up(5, i)} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3"><button className="btn-s" onClick={rnd}>🎲 Ngẫu nhiên</button><button className="btn-p" onClick={() => { s.setAvatar(a); s.toast('Đã lưu nhân vật của bạn!'); nav('/'); }}>Lưu nhân vật</button></div>
      <p className="text-center text-sm text-gray-500 font-semibold flex items-center justify-center gap-2">Hình đại diện: <Face a={a} /></p>
    </Shell>
  );
}
const R = (n: number) => Math.floor(Math.random() * n);

import { Hero as H2 } from '../hero';
const Face = ({ a }: { a: AvatarT }) => <span className="inline-block rounded-full overflow-hidden border-2 border-g-l/60"><H2 cfg={a} face size={36} /></span>;
