import { useState } from 'react';
import { useStore } from '../store';
import { Ic } from '../icons';

export default function Login() {
  const login = useStore((s) => s.login); const setSession = useStore((s) => s.setSession); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [show, setShow] = useState(false);
  return (
    <div className="mx-auto max-w-[480px] min-h-full bg-cream flex flex-col relative overflow-hidden">
      <div className="text-center pt-10 px-6 relative z-10">
        <img src="/img/mascot.jpg" alt="Cu Xanh" className="mx-auto w-44 h-44 rounded-[36px] mix-blend-multiply object-cover" />
        <h1 className="text-[34px] leading-[1.1] font-black text-g-d mt-3">Hành Tinh Xanh<br />Academy</h1>
        <p className="text-xl font-extrabold mt-2" style={{ color: '#6b5a35' }}>Vườn Học Vui</p>
      </div>
      <svg viewBox="0 0 480 140" className="w-full -mb-16 -mt-6" preserveAspectRatio="none"><path d="M0 70C60 40 120 40 190 60s140 0 290-40v120H0z" fill="#C5E1A5" /><path d="M0 100C120 70 200 100 300 70s130-30 180-20v90H0z" fill="#7CB769" /><path d="M30 60c-8-20 0-35 14-42 10 20 6 38-14 42zM420 62c22-14 36-12 46-4-14 14-30 16-46 4z" fill="none" stroke="#2E7D32" strokeWidth="2" /></svg>
      <form onSubmit={async (e) => { e.preventDefault(); setErr(''); setBusy(true); try { const r = await fetch('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: email, password: pw }) }); const d = await r.json(); if (!r.ok) setErr(d.error || 'Đăng nhập thất bại.'); else setSession(d.token, d.emp); } catch { setErr('Không kết nối được máy chủ.'); } setBusy(false); }} className="mx-5 bg-white rounded-[32px] shadow-soft border border-[#EFE9D6] p-6 relative z-10 space-y-3">
        <h2 className="text-3xl font-black text-g-d">Đăng nhập</h2><p className="text-gray-500 font-semibold -mt-1">Chào mừng bà con trở lại vườn!</p>
        <label className="block font-extrabold text-g-d pt-2">Mã nhân viên</label>
        <div className="flex items-center gap-3 rounded-2xl border-2 border-[#E1E8D6] bg-[#FAFBF6] px-4 py-3.5 text-g"><Ic n="user" /><input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Ví dụ: nv001" className="flex-1 bg-transparent outline-none text-gray-700 font-semibold placeholder:text-gray-400" /></div>
        <label className="block font-extrabold text-g-d">Mật khẩu</label>
        <div className="flex items-center gap-3 rounded-2xl border-2 border-[#E1E8D6] bg-[#FAFBF6] px-4 py-3.5 text-g"><Ic n="lock" /><input type={show ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} placeholder="••••••••" className="flex-1 bg-transparent outline-none text-gray-700 font-semibold placeholder:text-gray-400" /><button type="button" onClick={() => setShow(!show)} aria-label="Hiện mật khẩu"><Ic n="eye" /></button></div>
        <div className="text-right"><button type="button" onClick={() => useStore.getState().toast('Liên hệ quản lý để được cấp lại mật khẩu.')} className="font-extrabold text-g">Quên mật khẩu?</button></div>
        {err && <p className="text-coral font-bold text-sm">{err}</p>}
        <button disabled={busy} className="btn-p w-full text-lg !py-4">{busy ? 'Đang vào…' : 'Đăng nhập'}</button>
        <button type="button" onClick={() => login('demo')} className="btn-s w-full">Dùng thử (không tính điểm thi đấu)</button>
      </form>
      <p className="text-center text-gray-500 font-semibold mt-6">Phát Triển Hành Tinh Xanh</p>
      <p className="text-center text-xs text-gray-400 mt-1 mb-6 px-8">Nhân viên đăng nhập bằng mã và mật khẩu do quản lý cấp. Chế độ dùng thử chỉ lưu trên máy này.</p>
    </div>
  );
}
