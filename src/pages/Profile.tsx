import { useEffect, useState } from 'react';
import { MyHero } from '../hero';
import { Link } from 'react-router-dom';
import { Shell } from '../ui';
import { Ic } from '../icons';
import { useStore } from '../store';
import { levelOf } from '../game';

export default function Profile() {
  const s = useStore(); const lv = levelOf(s.xp); const isDir = !!(s.director || s.srv?.emp?.director); const [pend, setPend] = useState(0);
  useEffect(() => { if (s.token && isDir) fetch('/api/leave', { headers: { authorization: 'Bearer ' + s.token } }).then((r) => r.json()).then((d) => setPend(d.pending || 0)).catch(() => {}); }, [s.token, isDir]);
  const T = ({ k, label }: { k: 'timer' | 'hideRank' | 'reduceMotion'; label: string }) => <label className="flex items-center justify-between py-2"><span>{label}</span><input type="checkbox" className="w-6 h-6" checked={s.settings[k]} onChange={(e) => s.setSetting(k, e.target.checked)} /></label>;
  return (
    <Shell title="Hồ sơ">
      <div className="card text-center space-y-1"><div className="flex justify-center"><MyHero act="idle" mood="happy" size={72} /></div><Link to="/avatar" className="btn-a !py-2 mx-auto inline-flex items-center gap-2"><Ic n="pencil" s={18} /> Đổi nhân vật</Link><h2 className="text-xl font-extrabold text-g-d">{s.name}</h2><p className="text-sm text-gray-500">Đội {s.team} · Cấp {lv.level}</p>
        <div className="grid grid-cols-3 gap-2 pt-2 text-sm"><div className="bg-cream rounded-xl p-2"><b className="block text-lg">{s.xp}</b>XP</div><div className="bg-cream rounded-xl p-2"><b className="block text-lg">{s.longest}</b>Chuỗi dài nhất</div><div className="bg-cream rounded-xl p-2"><b className="block text-lg">{s.stats.quizzes}</b>Lượt quiz</div></div></div>
      {s.token && <Link to="/leave" className="btn-p w-full flex items-center justify-center gap-2"><Ic n="pencil" s={20} /> {isDir ? 'Đơn xin nghỉ phép' : 'Xin nghỉ phép'}{pend > 0 && <span className="pill !py-0.5 bg-[#FF8F85] text-[#3A0F0C]">{pend} chờ duyệt</span>}</Link>}
      {(s.director || s.srv?.emp?.director) && <Link to="/director" className="btn-a w-full flex items-center justify-center gap-2"><Ic n="clipboard" s={20} /> Bảng chấm công & xuất file cho kế toán</Link>}
      {Object.keys(s.xpHist || {}).length > 0 && <div className="card space-y-2"><h3 className="font-extrabold text-g-d inline-flex items-center gap-2"><Ic n="medal" s={20} /> Thành tích các tháng trước</h3>{Object.entries(s.xpHist).sort((a, b) => b[0].localeCompare(a[0])).map(([m, x]) => <div key={m} className="flex justify-between text-sm font-bold"><span>{m.startsWith('truoc-') ? 'Trước tháng ' + m.slice(11) + '/' + m.slice(6, 10) : 'Tháng ' + m.slice(5) + '/' + m.slice(0, 4)}</span><span className="text-g-d">{x} XP</span></div>)}</div>}
      <div className="card divide-y"><h3 className="font-extrabold text-g-d pb-2">Cài đặt</h3><T k="timer" label="Đồng hồ đếm ngược khi làm quiz" /><T k="reduceMotion" label="Giảm chuyển động" /><T k="hideRank" label="Ẩn tên tôi trong xếp hạng" /></div>
      {!s.token && <div className="card"><h3 className="font-extrabold text-g-d">Chế độ xem (demo)</h3><p className="text-xs text-gray-500 mb-2">Chuyển nhanh vai trò để xem giao diện Quản lý và Admin.</p>
        {!s.token && <div className="grid grid-cols-3 gap-2">{([['employee', 'Nhân viên'], ['manager', 'Quản lý'], ['admin', 'Admin']] as const).map(([r, n]) => <button key={r} onClick={() => s.setRole(r)} className={s.role === r ? 'btn-p !px-2' : 'btn-s !px-2'}>{n}</button>)}</div>}
        <div className="mt-3 grid grid-cols-2 gap-2">{(s.role === 'manager' || s.role === 'admin') && <Link to="/manager" className="btn-a flex items-center justify-center gap-2"><Ic n="chart" s={18} /> Dashboard đội</Link>}{s.role === 'admin' && <Link to="/admin" className="btn-a flex items-center justify-center gap-2"><Ic n="wrench" s={18} /> Admin / CMS</Link>}</div></div> }
      <Link to="/path" className="btn-s w-full flex items-center justify-center gap-2"><Ic n="map" s={20} /> Lộ trình 30 ngày</Link>
      <button className="btn-s w-full" onClick={() => s.logout()}>Đăng xuất</button>
      <button className="btn-s w-full !text-coral" onClick={() => { if (confirm('Xoá toàn bộ tiến độ và bắt đầu lại?')) { s.reset(); } }}>Xoá dữ liệu demo</button>
      <p className="text-xs text-center text-gray-400">Hành Tinh Xanh Academy · Bản demo chạy trên trình duyệt, dữ liệu lưu cục bộ</p>
    </Shell>
  );
}
