import { useState } from 'react';
import { useStore } from '../store';
import { Ic } from '../icons';

export default function Login() {
  const login = useStore((s) => s.login); const setSession = useStore((s) => s.setSession); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [show, setShow] = useState(false);
  return (
    <div className="mx-auto max-w-[480px] min-h-full flex flex-col relative overflow-hidden px-5">
      <div className="flex items-center gap-3 pt-5"><span className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: '#0F3A30', border: '1.5px solid #1F5A4A', color: '#47E0A0' }}><Ic n="leaf" s={30} /></span><div className="flex-1 leading-tight"><p className="text-[21px] font-black text-white">Hành Tinh Xanh</p><p className="text-sm font-extrabold tracking-[.12em]" style={{ color: '#47E0A0' }}>ACADEMY</p></div><span className="pill !px-4 !py-2.5" style={{ background: '#0F3A30', color: '#47E0A0', borderColor: '#1F5A4A' }}><Ic n="spark" s={20} />Trợ lý AI</span></div>
      <div className="text-center relative z-10">
        <img src="/img/ui/mascot.jpg" alt="Cu Xanh AI" className="mx-auto w-[300px] max-w-[78%] rounded-[36px] object-cover" style={{ maskImage: 'radial-gradient(closest-side, #000 72%, transparent 100%)', WebkitMaskImage: 'radial-gradient(closest-side, #000 72%, transparent 100%)' }} />
        <h1 className="text-[44px] leading-[1.08] font-black text-white -mt-2">Hành Tinh Xanh<br /><span style={{ color: '#6BF0B8' }}>Academy</span></h1>
        <p className="text-2xl font-extrabold mt-2 mb-5" style={{ color: '#F7C873' }}>Vườn Học Vui</p>
      </div>
      <form onSubmit={async (e) => { e.preventDefault(); setErr(''); setBusy(true); try { const r = await fetch('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: email, password: pw }) }); const d = await r.json(); if (!r.ok) setErr(d.error || 'Đăng nhập thất bại.'); else setSession(d.token, d.emp); } catch { setErr('Không kết nối được máy chủ.'); } setBusy(false); }} className="rounded-[36px] shadow-soft border border-[#235C4C] p-6 relative z-10 space-y-3" style={{ background: 'linear-gradient(180deg,#123A31,#0C2B25)', border: '1.5px solid #1F5A4A' }}>
        <h2 className="text-3xl font-black text-g-d">Đăng nhập</h2><p className="text-gray-500 font-semibold -mt-1">Cu Xanh AI sẵn sàng đồng hành cùng bạn.</p>
        <label className="block font-extrabold text-g-d pt-2">Mã nhân viên</label>
        <div className="flex items-center gap-3 rounded-2xl border-[1.5px] border-[#1F5A4A] bg-[#071F1A] px-4 py-3.5 text-g"><Ic n="user" /><input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Ví dụ: nv001" className="flex-1 bg-transparent outline-none text-white font-semibold placeholder:text-gray-400" /></div>
        <label className="block font-extrabold text-g-d">Mật khẩu</label>
        <div className="flex items-center gap-3 rounded-2xl border-[1.5px] border-[#1F5A4A] bg-[#071F1A] px-4 py-3.5 text-g"><Ic n="lock" /><input type={show ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} placeholder="••••••••" className="flex-1 bg-transparent outline-none text-white font-semibold placeholder:text-gray-400" /><button type="button" onClick={() => setShow(!show)} aria-label="Hiện mật khẩu"><Ic n="eye" /></button></div>
        <div className="text-right"><button type="button" onClick={() => useStore.getState().toast('Liên hệ quản lý để được cấp lại mật khẩu.')} className="font-extrabold text-g">Quên mật khẩu?</button></div>
        {err && <p className="text-coral font-bold text-sm">{err}</p>}
        <button disabled={busy} className="btn-p w-full text-lg !py-4">{busy ? 'Đang vào…' : 'Đăng nhập'}</button>
      </form>
      <p className="text-center text-gray-500 font-semibold mt-6">Phát Triển Hành Tinh Xanh</p>
      <p className="text-center text-xs text-gray-400 mt-1 mb-6 px-8">Nhân viên đăng nhập bằng mã và mật khẩu do quản lý cấp.</p>
    </div>
  );
}
