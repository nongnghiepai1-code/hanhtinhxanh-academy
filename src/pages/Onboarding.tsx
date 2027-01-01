import { useState } from 'react';
import { Ic } from '../icons';
import { useStore } from '../store';
import { CROPS, Crop, TEAMS } from '../data';
import { Mascot, Plant, Toasts } from '../ui';

export default function Onboarding() {
  const onboard = useStore((s) => s.onboard);
  const [step, setStep] = useState(0); const [name, setName] = useState(''); const [team, setTeam] = useState(TEAMS[0]); const [crop, setCrop] = useState<Crop>('coffee');
  return (
    <div className="mx-auto max-w-[480px] min-h-full bg-cream p-5 flex flex-col"><Toasts />
      {step === 0 && <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 rise">
        <Mascot size={140} mood="cheer" />
        <h1 className="text-3xl font-extrabold text-g-d">Hành Tinh Xanh Academy</h1>
        <p className="text-lg font-semibold text-earth">Vườn Học Vui</p>
        <p className="text-gray-600">Mỗi ngày 10 phút: học, chơi, chăm vườn. Đất khoẻ, cây sung, mùa nào cũng trúng.</p>
        <div className="card w-full space-y-2 text-left"><p className="font-bold text-g-d">Bản dùng thử, không cần đăng nhập</p><p className="text-sm text-gray-600">Dữ liệu lưu ngay trên trình duyệt của bạn. Vào Hồ sơ để đổi chế độ Nhân viên / Quản lý / Admin.</p></div>
        <button className="btn-p w-full text-lg" onClick={() => setStep(1)}>Bắt đầu</button>
      </div>}
      {step === 1 && <div className="flex-1 space-y-4 rise"><p className="text-sm font-bold text-g">Bước 1/3</p><h2 className="text-2xl font-extrabold text-g-d">Bà con tên gì ạ?</h2>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Tên hiển thị" maxLength={20} className="w-full rounded-2xl border-2 border-g/30 px-4 py-3 text-lg outline-none focus:border-g" />
        <p className="font-bold text-g-d">Đội của bạn</p><div className="grid grid-cols-2 gap-2">{TEAMS.map((t) => <button key={t} onClick={() => setTeam(t)} className={`opt text-center ${team === t ? '!border-g bg-g/10' : ''}`}>{t}</button>)}</div>
        <button className="btn-p w-full" onClick={() => setStep(2)}>Tiếp tục</button></div>}
      {step === 2 && <div className="flex-1 space-y-4 rise"><p className="text-sm font-bold text-g">Bước 2/3</p><h2 className="text-2xl font-extrabold text-g-d">Chọn cây khởi đầu</h2>
        <div className="grid grid-cols-3 gap-2">{(Object.keys(CROPS) as Crop[]).map((c) => <button key={c} onClick={() => setCrop(c)} className={`card flex flex-col items-center !p-2 border-2 ${crop === c ? 'border-g' : 'border-transparent'}`}><Plant crop={c} stage={5} size={90} /><b className="text-sm">{CROPS[c].name}</b>{crop === c && <span className="text-g"><Ic n="check" s={18} /></span>}</button>)}</div>
        <button className="btn-p w-full" onClick={() => setStep(3)}>Tiếp tục</button></div>}
      {step === 3 && <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 rise"><p className="text-sm font-bold text-g">Bước 3/3</p>
        <Mascot size={120} mood="cheer" /><h2 className="text-2xl font-extrabold text-g-d">Hạt giống đã sẵn sàng!</h2><p>Học đúng thì cây lớn. Bỏ học vài ngày thì cây khát nước. Cây không bao giờ mất, em hứa.</p>
        <button className="btn-p w-full text-lg" onClick={() => onboard(name, team, crop)}>Vào vườn</button></div>}
    </div>
  );
}
