import { ReactNode } from 'react';
import { NavLink, Link, Navigate, useLocation } from 'react-router-dom';
import { useStore } from './store';
import { Ic } from './icons';
import { Toasts, CuFace } from './ui';

const NAV: { sec: string; items: [string, string, string, 'manager' | 'admin'][] }[] = [
  { sec: 'Tổng quan', items: [['/manager', 'grid', 'Tổng quan đội', 'manager'], ['/manager/report', 'chart', 'Báo cáo học tập', 'manager'], ['/manager/tasks', 'cal2', 'Nhiệm vụ đội', 'manager']] },
  { sec: 'Quản trị', items: [['/admin', 'book', 'Ngân hàng câu hỏi', 'admin'], ['/admin/ai', 'spark', 'Sinh câu hỏi bằng AI', 'admin'], ['/admin/users', 'users', 'Người dùng và đội', 'admin'], ['/admin/rewards', 'gift', 'Yêu cầu đổi quà', 'admin'], ['/admin/settings', 'gear', 'Cài đặt', 'admin']] },
];
export function AdminLayout({ title, eyebrow, sub, actions, children }: { title: string; eyebrow: string; sub?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  const role = useStore((s) => s.role); const loc = useLocation();
  if (role === 'employee') return <Navigate to="/profile" />;
  const items = NAV.map((g) => ({ ...g, items: g.items.filter((i) => role === 'admin' || i[3] === 'manager') })).filter((g) => g.items.length);
  const flat = items.flatMap((g) => g.items);
  return (
    <div className="min-h-full flex bg-cream text-[#E6F5EE]">
      <Toasts />
      <aside className="hidden lg:flex w-72 shrink-0 flex-col border-r border-[#235C4C] bg-[#09231E] sticky top-0 h-screen px-6 py-6">
        <div className="flex items-center gap-3 mb-8"><span className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: '#0F3A30', border: '1.5px solid #1F5A4A', color: '#47E0A0' }}><Ic n="leaf" s={30} /></span><div><p className="text-xl font-black text-white leading-tight">Hành Tinh Xanh</p><p className="text-sm font-extrabold tracking-[.12em]" style={{ color: '#47E0A0' }}>ACADEMY</p></div></div>
        <nav className="flex-1 space-y-1 overflow-auto">{items.map((g) => <div key={g.sec} className="mb-4"><p className="eyebrow mb-2 px-2">{g.sec}</p>{g.items.map(([to, ic, lb]) => <NavLink key={to} to={to} end className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-3 py-3.5 font-extrabold text-lg border-l-4 ${isActive ? 'bg-[#143A31] text-[#7CF2BF] border-g' : 'text-g-d/80 border-transparent hover:bg-[#143A31]'}`}><Ic n={ic} s={24} />{lb}</NavLink>)}</div>)}</nav>
        <div className="rounded-3xl p-3 mb-3 space-y-2" style={{ background: 'linear-gradient(135deg,#0F3A30,#0B2A24)', border: '1.5px solid #1F5A4A' }}><div className="flex items-center gap-2"><CuFace size={46} /><div><p className="font-black" style={{ color: '#47E0A0' }}>Cu Xanh AI</p><p className="text-sm text-gray-500 font-semibold">Trợ lý quản trị</p></div></div><Link to={role === 'admin' ? '/admin/ai' : '/manager/report'} className="btn-s !py-2.5 w-full !rounded-2xl"><Ic n="chat" s={20} />Hỏi AI</Link></div>
        <Link to="/" className="btn-s !py-2.5 mb-4 text-sm">← Về ứng dụng</Link>
        <div className="border-t border-[#235C4C] pt-4 flex items-center gap-3"><CuFace size={48} /><div><p className="font-black text-white">Hành Tinh Xanh</p><p className="text-gray-500 font-semibold text-sm">{role === 'admin' ? 'Quản trị viên' : 'Quản lý đội'}</p></div></div>
      </aside>
      <div className="flex-1 min-w-0">
        <header className="flex items-center gap-4 px-6 lg:px-8 py-4 border-b border-[#235C4C] bg-[#09231E]">
          <p className="font-extrabold text-white text-lg flex-1"><span className="text-gray-500">Academy</span> <span className="text-gray-400 mx-2">/</span> {title}</p>
          <label className="hidden md:flex items-center gap-2 rounded-2xl border-[1.5px] border-[#1F5A4A] px-4 py-2.5 w-72 text-gray-400 font-semibold" style={{ background: '#0B2A24' }}><Ic n="search" s={20} /><input placeholder="Tìm kiếm" className="outline-none bg-transparent flex-1 text-white" /></label>
          <button className="iconbtn"><Ic n="bell" /></button><CuFace size={46} />
        </header>
        <nav className="lg:hidden flex gap-2 overflow-x-auto px-4 py-3 border-b border-[#235C4C]">{flat.map(([to, ic, lb]) => <Link key={to} to={to} className={`pill shrink-0 ${loc.pathname === to ? 'bg-g text-white' : 'bg-white text-g-d border border-[#235C4C]'}`}><Ic n={ic} s={16} />{lb}</Link>)}<Link to="/" className="pill shrink-0 bg-white text-g-d border border-[#235C4C]">← Ứng dụng</Link></nav>
        <main className="px-5 lg:px-8 py-6 space-y-5 max-w-[1500px]">
          <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">{eyebrow}</p><h1 className="text-4xl lg:text-5xl font-black text-white leading-tight">{title}</h1>{sub && <p className="text-gray-500 font-semibold text-lg mt-1">{sub}</p>}</div><div className="flex items-center gap-3">{actions}</div></div>
          {children}
        </main>
      </div>
    </div>
  );
}
export const StatusPill = ({ st }: { st?: string }) => st === 'published' || !st ? <span className="pill !py-1 bg-[#143A31] text-g-d">Xuất bản</span> : st === 'review' ? <span className="pill !py-1 bg-[#4A3B22] text-[#F7C873]">Chờ duyệt</span> : <span className="pill !py-1 bg-[#4A2626] text-[#F2B5A8]">Nháp</span>;
