import { ReactNode } from 'react';
import { NavLink, Link, Navigate, useLocation } from 'react-router-dom';
import { useStore } from './store';
import { Ic } from './icons';
import { Toasts } from './ui';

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
    <div className="min-h-full flex bg-cream text-[#26372a]">
      <Toasts />
      <aside className="hidden lg:flex w-72 shrink-0 flex-col border-r border-[#EFE9D6] bg-[#FFFDF5] sticky top-0 h-screen px-6 py-6">
        <div className="flex items-center gap-3 mb-8"><span className="w-14 h-14 rounded-2xl bg-g text-white flex items-center justify-center" style={{ boxShadow: '0 4px 0 #1B5E20' }}><Ic n="leaf" s={30} /></span><div><p className="text-xl font-black text-g-d leading-tight">Hành Tinh Xanh</p><p className="text-xs text-gray-500 font-semibold">ACADEMY · Vườn Học Vui</p></div></div>
        <nav className="flex-1 space-y-1 overflow-auto">{items.map((g) => <div key={g.sec} className="mb-4"><p className="eyebrow mb-2 px-2">{g.sec}</p>{g.items.map(([to, ic, lb]) => <NavLink key={to} to={to} end className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-3 py-3.5 font-extrabold text-lg border-l-4 ${isActive ? 'bg-[#DDEFD3] text-g-d border-g' : 'text-g-d/80 border-transparent hover:bg-[#F1F5E6]'}`}><Ic n={ic} s={24} />{lb}</NavLink>)}</div>)}</nav>
        <Link to="/" className="btn-s !py-2.5 mb-4 text-sm">← Về ứng dụng</Link>
        <div className="border-t border-[#EFE9D6] pt-4 flex items-center gap-3"><span className="w-12 h-12 rounded-full bg-[#DDEFD3] text-g-d font-black flex items-center justify-center">HT</span><div><p className="font-black text-g-d">Hành Tinh Xanh</p><p className="text-gray-500 font-semibold text-sm">{role === 'admin' ? 'Quản trị viên' : 'Quản lý đội'}</p></div></div>
      </aside>
      <div className="flex-1 min-w-0">
        <header className="flex items-center gap-4 px-6 lg:px-8 py-4 border-b border-[#EFE9D6] bg-[#FFFDF5]">
          <p className="font-extrabold text-g-d text-lg flex-1"><span className="text-gray-500">Academy</span> <span className="text-gray-400 mx-2">/</span> {title}</p>
          <label className="hidden md:flex items-center gap-2 rounded-2xl border border-[#E7E3CF] bg-white px-4 py-2.5 w-72 text-gray-400 font-semibold"><Ic n="search" s={20} /><input placeholder="Tìm kiếm" className="outline-none bg-transparent flex-1 text-gray-700" /></label>
          <button className="iconbtn"><Ic n="bell" /></button><span className="w-11 h-11 rounded-full bg-[#DDEFD3] text-g-d font-black flex items-center justify-center">HT</span>
        </header>
        <nav className="lg:hidden flex gap-2 overflow-x-auto px-4 py-3 border-b border-[#EFE9D6]">{flat.map(([to, ic, lb]) => <Link key={to} to={to} className={`pill shrink-0 ${loc.pathname === to ? 'bg-g text-white' : 'bg-white text-g-d border border-[#E7E3CF]'}`}><Ic n={ic} s={16} />{lb}</Link>)}<Link to="/" className="pill shrink-0 bg-white text-g-d border border-[#E7E3CF]">← Ứng dụng</Link></nav>
        <main className="px-5 lg:px-8 py-6 space-y-5 max-w-[1500px]">
          <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">{eyebrow}</p><h1 className="text-4xl lg:text-5xl font-black text-g-d leading-tight">{title}</h1>{sub && <p className="text-gray-500 font-semibold text-lg mt-1">{sub}</p>}</div><div className="flex items-center gap-3">{actions}</div></div>
          {children}
        </main>
      </div>
    </div>
  );
}
export const StatusPill = ({ st }: { st?: string }) => st === 'published' || !st ? <span className="pill !py-1 bg-[#DDEFD3] text-g-d">Xuất bản</span> : st === 'review' ? <span className="pill !py-1 bg-[#FFEFC4] text-[#9A6B00]">Chờ duyệt</span> : <span className="pill !py-1 bg-[#F6E4DF] text-[#8A4B3F]">Nháp</span>;
