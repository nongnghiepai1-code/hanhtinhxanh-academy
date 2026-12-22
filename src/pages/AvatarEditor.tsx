import { setSound, soundOn, playMood, playUi, voiceOn, setVoice, animalSound, say } from '../sfx';
import { Ride, VEHICLES, VEH_ICON } from '../vehicles';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shell } from '../ui';
import { Hero, Act, Mood, MOODS, Avatar, SKINS, HAIRS, HAIR_COLORS, HATS, SHIRTS, ACCS, OUTFITS, PANTS, SHOES, TOOLS, GENDERS, BOTTOMS, clampA, randomAvatar } from '../hero';
import { useStore } from '../store';
import { cutFace } from '../facecut';

const Sw = ({ c, on, onClick }: { c: string; on: boolean; onClick: () => void }) => <button onClick={onClick} aria-label={c} className={`w-11 h-11 rounded-full border-4 ${on ? 'border-g-d scale-110' : 'border-white shadow'} transition`} style={{ background: c }} />;
const Chips = ({ items, v, set }: { items: string[]; v: number; set: (i: number) => void }) => <div className="flex gap-2 flex-wrap">{items.map((n, i) => <button key={n} onClick={() => set(i)} className={`pill ${v === i ? 'bg-g text-white' : 'bg-white text-g-d border border-[#E7E3CF]'}`}>{n}</button>)}</div>;
const Sec = ({ t, children }: { t: string; children: React.ReactNode }) => <div><p className="font-extrabold text-g-d mb-2">{t}</p>{children}</div>;

// Cắt ảnh mặt: kéo để dời, thanh trượt để phóng to; xuất ảnh vuông 112px nhỏ gọn.
function Cropper({ src, onDone, onCancel }: { src: string; onDone: (c: HTMLCanvasElement) => Promise<void>; onCancel: () => void }) {
  const [busy, setBusy] = useState(false);
  const cv = useRef<HTMLCanvasElement>(null); const img = useRef<HTMLImageElement>(); const [z, setZ] = useState(1); const [o, setO] = useState({ x: 0, y: 0 }); const drag = useRef<{ x: number; y: number } | null>(null); const S = 260;
  const base = () => (img.current ? S / Math.min(img.current.width, img.current.height) : 1);
  const draw = (c: HTMLCanvasElement, size: number) => { const g = c.getContext('2d')!, im = img.current; if (!im) return; g.fillStyle = '#E8F3DE'; g.fillRect(0, 0, size, size); const k = (size / S) * base() * z; const w = im.width * k, h = im.height * k; g.drawImage(im, size / 2 - w / 2 + o.x * (size / S), size / 2 - h / 2 + o.y * (size / S), w, h); };
  useEffect(() => { const i = new Image(); i.onload = () => { img.current = i; setZ(1); setO({ x: 0, y: 0 }); }; i.src = src; }, [src]);
  useEffect(() => { if (cv.current) draw(cv.current, S); });
  const pt = (e: React.PointerEvent) => ({ x: e.clientX, y: e.clientY });
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"><div className="bg-white rounded-3xl p-5 w-full max-w-[340px] space-y-3 text-center">
      <b className="text-xl text-g-d">Đặt khuôn mặt vào giữa vòng tròn</b>
      <div className="relative mx-auto touch-none" style={{ width: S, height: S }} onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); drag.current = pt(e); }} onPointerMove={(e) => { if (!drag.current) return; const p = pt(e); setO((v) => ({ x: v.x + p.x - drag.current!.x, y: v.y + p.y - drag.current!.y })); drag.current = p; }} onPointerUp={() => (drag.current = null)}>
        <canvas ref={cv} width={S} height={S} className="rounded-2xl" />
        <div className="absolute inset-0 pointer-events-none rounded-2xl" style={{ background: 'radial-gradient(circle at center, transparent 48%, rgba(0,0,0,.55) 49%)' }} />
      </div>
      <input type="range" min="1" max="3" step="0.02" value={z} onChange={(e) => setZ(+e.target.value)} className="w-full" aria-label="Phóng to" />
      <div className="grid grid-cols-2 gap-2"><button className="btn-s" disabled={busy} onClick={onCancel}>Huỷ</button><button className="btn-p" disabled={busy} onClick={async () => { setBusy(true); const c = document.createElement('canvas'); c.width = c.height = 900; draw(c, 900); await onDone(c); setBusy(false); }}>{busy ? 'Đang cắt khuôn mặt…' : 'Cắt khuôn mặt'}</button></div>
    </div></div>
  );
}

const TABS = ['Khuôn mặt', 'Tóc & mũ', 'Quần áo', 'Giày dép', 'Dụng cụ', 'Phương tiện'];
export default function AvatarEditor() {
  const s = useStore(); const [snd, setSnd] = useState(soundOn()); const [vc, setVc] = useState(voiceOn()); const [veh, setVeh] = useState(useStore.getState().vehicle || 0); const nav = useNavigate(); const [a, setA] = useState<Avatar>(clampA(s.avatar)); const [act, setAct] = useState<Act>('idle'); const [tab, setTab] = useState(0); const [mood, setMood] = useState<Mood>('happy'); const [pulse, setPulse] = useState<Mood | null>(null); const tm = useRef<any>(null);
  const react = (k: Mood) => { setPulse(k); clearTimeout(tm.current); tm.current = setTimeout(() => setPulse(null), 1700); };
  const TAB_MOOD: Mood[] = ['happy', 'cool', 'proud', 'happy', 'effort', 'happy'];
  const [photo, setPhoto] = useState(s.facePhoto); const [meta, setMeta] = useState(s.faceMeta); const [thumb, setThumb] = useState(s.faceThumb); const [share, setShare] = useState(true); const [nm, setNm] = useState(s.name); const [nmMsg, setNmMsg] = useState('');
  const saveName = async () => { const n = nm.trim(); if (n.length < 2) { setNmMsg('Tên cần từ 2 ký tự trở lên.'); return; } try { const r = await fetch('/api/name', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + s.token }, body: JSON.stringify({ name: n }) }); const d = await r.json(); if (r.ok) { s.setName(d.name); setNm(d.name); setNmMsg('✅ Đã đổi tên!'); } else setNmMsg(d.error || 'Không đổi được tên.'); } catch { setNmMsg('Không kết nối được máy chủ.'); } }; const [src, setSrc] = useState('');
  const up = (i: number, v: number) => { setA(a.map((x, k) => (k === i ? v : x))); react('wow'); };
  useEffect(() => { const id = setTimeout(() => { s.setAvatar(a); s.setVehicle(veh); s.setFace(photo, share, meta, thumb); }, 400); return () => clearTimeout(id); }, [a.join(','), veh, photo, share, meta, thumb]); // tự lưu để bảng xếp hạng luôn đúng nhân vật
  const pick = (f?: File) => { if (!f) return; const r = new FileReader(); r.onload = () => setSrc(String(r.result)); r.readAsDataURL(f); };
  return (
    <Shell title="Nhân vật của tôi" back>
      <div className="rounded-[28px] border border-[#D5E8C6] flex flex-col items-center py-5 gap-3" style={{ background: 'linear-gradient(180deg,#EEF6E4,#DCEBCB)' }}>
        {veh ? <Ride v={veh} size={86} go={act === 'walk'}><Hero cfg={a} photo={photo || undefined} meta={meta} act={act === 'cheer' ? 'cheer' : 'idle'} mood={pulse || mood} size={86} /></Ride> : <Hero cfg={a} photo={photo || undefined} meta={meta} act={act} mood={pulse || mood} size={150} />}
        <div className="flex gap-2 flex-wrap justify-center px-2">{([['walk', 'Đi bộ'], ['water', 'Tưới cây'], ['fert', 'Bón phân'], ['sun', 'Phơi nắng'], ['dig', 'Cuốc đất'], ['harvest', 'Thu hoạch'], ['cheer', 'Ăn mừng'], ['idle', 'Đứng']] as [Act, string][]).map(([k, n]) => <button key={k} onClick={() => setAct(k)} className={`pill !py-1.5 ${act === k ? 'bg-g text-white' : 'bg-white text-g-d'}`}>{n}</button>)}</div>
        <div className="flex gap-1.5 flex-wrap justify-center px-2"><button onClick={() => { setSound(!snd); setSnd(!snd); }} className="pill !py-1 !text-sm bg-white text-g-d">{snd ? '🔊 Âm thanh: Bật' : '🔇 Âm thanh: Tắt'}</button><button onClick={() => { setVoice(!vc); setVc(!vc); if (!vc) say(`Xin chào ${useStore.getState().name || 'bạn'}!`, true); }} className="pill !py-1 !text-sm bg-white text-g-d">{vc ? '🗣️ Giọng đọc tên: Bật' : '🤐 Giọng đọc tên: Tắt'}</button>{MOODS.map(([k, n]) => <button key={k} onClick={() => { setMood(k); setAct('idle'); playMood(k); }} className={`pill !py-1 !text-sm ${mood === k ? 'bg-amber text-white' : 'bg-white text-g-d'}`}>{n}</button>)}</div>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">{TABS.map((t, i) => <button key={t} onClick={() => { setTab(i); setMood(TAB_MOOD[i]); react('wow'); }} className={`pill shrink-0 ${tab === i ? 'bg-g text-white' : 'bg-white text-g-d border border-[#E7E3CF]'}`}>{t}</button>)}</div>
      <div className="card space-y-4">
        {tab === 0 && <>
          <Sec t="Tên nhân vật"><div className="flex gap-2"><input value={nm} maxLength={20} onChange={(e) => { setNm(e.target.value); setNmMsg(''); }} placeholder="Nhập tên bạn muốn" className="flex-1 min-w-0 rounded-2xl border-2 border-[#E7E3CF] px-4 py-2.5 font-bold text-g-d" /><button className="btn-p !py-2.5 !px-4" onClick={saveName}>Lưu tên</button></div>{nmMsg && <p className="text-sm font-bold mt-1 text-g-d">{nmMsg}</p>}<p className="text-xs text-gray-500 font-semibold mt-1">Tên này hiện trên bảng xếp hạng (tối đa 20 ký tự).</p></Sec>
          <Sec t="Giới tính nhân vật"><Chips items={GENDERS} v={a[10]} set={(i) => up(10, i)} /></Sec>
          <Sec t="Ảnh mặt của bạn"><div className="flex items-center gap-3">{photo ? <img src={photo} alt="" className="w-20 h-20 rounded-full object-contain bg-[#E8F3DE] border-4 border-white shadow" /> : <span className="w-20 h-20 rounded-full bg-[#E8F3DE] flex items-center justify-center text-3xl">🙂</span>}
            <div className="space-y-2"><label className="btn-p !py-2.5 !px-4 cursor-pointer inline-flex">📷 Chụp / chọn ảnh<input type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} /></label>
              {photo && <button className="btn-s !py-2 !px-4 block" onClick={() => setPhoto('')}>Dùng mặt hoạt hình</button>}</div></div>
            <p className="text-xs text-gray-500 font-semibold mt-2">Ảnh được thu nhỏ và lưu ngay trên máy bạn. Chỉ khi bạn bật ô bên dưới thì ảnh mới được gửi lên để đồng nghiệp thấy trên bảng xếp hạng.</p>
            <p className="mt-2 text-sm font-bold text-gray-600">Ảnh mặt được lưu trong tài khoản và hiện trên bảng xếp hạng.</p></Sec>
          {!photo && <Sec t="Màu da (mặt hoạt hình)"><div className="flex gap-2">{SKINS.map((c, i) => <Sw key={c} c={c} on={a[0] === i} onClick={() => up(0, i)} />)}</div></Sec>}
          {!photo && <Sec t="Kiểu tóc"><Chips items={HAIRS} v={a[1]} set={(i) => up(1, i)} /></Sec>}
          {!photo && <Sec t="Màu tóc"><div className="flex gap-2">{HAIR_COLORS.map((c, i) => <Sw key={c} c={c} on={a[2] === i} onClick={() => up(2, i)} />)}</div></Sec>}
          <Sec t="Phụ kiện mặt và cổ"><Chips items={ACCS} v={a[5]} set={(i) => up(5, i)} /></Sec></>}
        {tab === 1 && <Sec t="Mũ / khăn đội đầu"><Chips items={HATS} v={a[3]} set={(i) => up(3, i)} /></Sec>}
        {tab === 2 && <><Sec t="Kiểu trang phục"><Chips items={OUTFITS} v={a[6]} set={(i) => up(6, i)} /></Sec><Sec t="Màu áo"><div className="flex gap-2 flex-wrap">{SHIRTS.map((c, i) => <Sw key={c} c={c} on={a[4] === i} onClick={() => up(4, i)} />)}</div></Sec><Sec t="Quần / váy"><Chips items={BOTTOMS} v={a[11]} set={(i) => up(11, i)} /></Sec><Sec t="Màu quần / váy"><div className="flex gap-2 flex-wrap">{PANTS.map((c, i) => <Sw key={c} c={c} on={a[7] === i} onClick={() => up(7, i)} />)}</div></Sec></>}
        {tab === 3 && <Sec t="Giày dép"><Chips items={SHOES} v={a[8]} set={(i) => up(8, i)} /></Sec>}
        {tab === 5 && <Sec t="Phương tiện nông nghiệp (nhân vật cưỡi đi khắp phần mềm)"><div className="flex gap-2 flex-wrap">{VEHICLES.map((n, i) => <button key={n} onClick={() => { setVeh(i); animalSound(i); react('happy'); playUi(i ? 'whoosh' : 'tap'); }} className={`pill !py-2 ${veh === i ? 'bg-g text-white' : 'bg-white text-g-d'}`}>{VEH_ICON[i]} {n}</button>)}</div><p className="text-xs text-gray-500 mt-2">Bấm "Đi bộ" ở hàng nút phía trên để xem bánh xe quay.</p></Sec>}
        {tab === 4 && <Sec t="Dụng cụ cầm tay"><Chips items={TOOLS} v={a[9]} set={(i) => up(9, i)} /></Sec>}
      </div>
      <div className="grid grid-cols-2 gap-3"><button className="btn-s" onClick={() => setA(randomAvatar())}>🎲 Ngẫu nhiên</button><button className="btn-p" onClick={() => { s.setAvatar(a); s.setVehicle(veh); s.setFace(photo, share, meta, thumb); s.toast('Đã lưu nhân vật của bạn! Bảng xếp hạng sẽ cập nhật.'); nav('/'); }}>Lưu nhân vật</button></div>
      {src && <Cropper src={src} onCancel={() => setSrc('')} onDone={async (c) => { const r = await cutFace(c); setPhoto(r.url); setThumb(r.thumb); setMeta(r.skin + '|' + r.hair + '|' + (r.full ? '1' : '0')); if (!photo) setShare(true); setSrc(''); }} />}
    </Shell>
  );
}
