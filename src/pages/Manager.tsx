import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AdminLayout } from '../AdminLayout';
import { useStore } from '../store';
import { Ic } from '../icons';

const COLS = ['Sản phẩm', 'Cây trồng', 'Mùa vụ', 'Tư vấn', 'Báo giá', 'Cấm kỵ', 'Tổng kết'];
const ROWS = [['AN', 'Thành viên 1'], ['BT', 'Thành viên 2'], ['CH', 'Thành viên 3'], ['DL', 'Thành viên 4'], ['EM', 'Thành viên 5']];
const hash = (a: string, b: string) => { let h = 7; for (const c of a + b) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 55 + (h % 42); };
const heat = (v: number) => (v < 60 ? ['#F8E0AE', '#5b4a1c'] : v < 70 ? ['#E7F2E1', '#355a3a'] : v < 80 ? ['#CBE6B9', '#2d5a31'] : v < 90 ? ['#9ACB84', '#1f4d25'] : ['#3E8E4E', '#fff']);
const DAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const week = [42, 63, 53, 78, 70, 88, 82]; const wl = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function Line() {
  const W = 760, H = 250, L = 60, B = 30; const x = (i: number) => L + (i * (W - L - 40)) / 6; const y = (v: number) => H - B - (v / 100) * (H - B - 20);
  const pts = week.map((v, i) => `${x(i)},${y(v)}`);
  return <svg viewBox={`0 0 ${W} ${H}`} className="w-full"><defs><linearGradient id="ar" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8BC34A" stopOpacity=".45" /><stop offset="1" stopColor="#8BC34A" stopOpacity="0" /></linearGradient></defs>
    {[0, 25, 50, 75, 100].map((g) => <g key={g}><line x1={L} x2={W - 30} y1={y(g)} y2={y(g)} stroke="#E8ECDD" /><text x={L - 10} y={y(g) + 4} fontSize="12" fill="#8a9a82" textAnchor="end">{g}%</text></g>)}
    <polygon points={`${x(0)},${y(0)} ${pts.join(' ')} ${x(6)},${y(0)}`} fill="url(#ar)" /><polyline points={pts.join(' ')} fill="none" stroke="#2E7D32" strokeWidth="4" strokeLinejoin="round" />
    {week.map((v, i) => <g key={i}><circle cx={x(i)} cy={y(v)} r="6" fill="#fff" stroke="#2E7D32" strokeWidth="3" /><text x={x(i)} y={H - 8} fontSize="13" fill="#6b7b63" textAnchor="middle">{wl[i]}</text></g>)}</svg>;
}
function Radar() {
  const ax = ['Sản phẩm', 'Cây trồng', 'Báo giá', 'Cấm kỵ', 'Tư vấn', 'Mùa vụ']; const v = [0.82, 0.74, 0.62, 0.78, 0.7, 0.58]; const cx = 150, cy = 130, R = 85;
  const pt = (i: number, f: number) => [cx + R * f * Math.sin((i * Math.PI * 2) / 6), cy - R * f * Math.cos((i * Math.PI * 2) / 6)];
  return <svg viewBox="0 0 300 270" className="w-full max-w-[420px] mx-auto">{[0.33, 0.66, 1].map((f) => <polygon key={f} points={ax.map((_, i) => pt(i, f).join(',')).join(' ')} fill="none" stroke="#DDE6D3" />)}{ax.map((_, i) => <line key={i} x1={cx} y1={cy} x2={pt(i, 1)[0]} y2={pt(i, 1)[1]} stroke="#E4EBDB" />)}
    <polygon points={v.map((f, i) => pt(i, f).join(',')).join(' ')} fill="#C5E1A5" fillOpacity=".7" stroke="#2E7D32" strokeWidth="3" />
    {ax.map((a, i) => { const [x, y] = pt(i, 1.28); return <text key={a} x={x} y={y + 4} fontSize="12" fill="#5d6d55" textAnchor="middle">{a}</text>; })}</svg>;
}
function Heat() {
  return (
    <div className="overflow-x-auto"><table className="w-full min-w-[720px] border-separate" style={{ borderSpacing: '8px 6px' }}><thead><tr><th></th>{COLS.map((c) => <th key={c} className="text-gray-500 font-bold text-base pb-1">{c}</th>)}</tr></thead>
      <tbody>{ROWS.map(([ini, n]) => <tr key={n}><td className="whitespace-nowrap"><span className="inline-flex items-center gap-3 font-extrabold text-g-d"><span className="w-10 h-10 rounded-full bg-[#DDEFD3] flex items-center justify-center text-sm">{ini}</span>{n}</span></td>
        {COLS.map((c) => { const v = hash(ini, c); const [bg, fg] = heat(v); return <td key={c} className="text-center font-black rounded-xl py-3" style={{ background: bg, color: fg }}>{v}%</td>; })}</tr>)}</tbody></table></div>
  );
}
const csv = () => { const rows = [['Thành viên', ...COLS], ...ROWS.map(([i, n]) => [n, ...COLS.map((c) => hash(i, c) + '%')])]; const blob = new Blob(['\ufeff' + rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'bao-cao-hoc-tap.csv'; a.click(); };

export default function Manager() {
  const s = useStore(); const loc = useLocation(); const d = new Date(); const date = `${DAYS[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()} · Đội ${s.team}`;
  const [task, setTask] = useState('Hoàn thành 3 bài về giữ ẩm và dưỡng rễ');
  const sub = loc.pathname.endsWith('report') ? 'report' : loc.pathname.endsWith('tasks') ? 'tasks' : 'overview';
  const exportBtn = <button className="btn-p" onClick={csv}><Ic n="download" s={22} />Xuất báo cáo</button>;
  if (sub === 'tasks') return (
    <AdminLayout title="Nhiệm vụ đội" eyebrow="Quản lý học tập" sub={date}>
      <div className="card space-y-4 max-w-3xl"><h3 className="text-2xl font-black text-g-d">Giao nhiệm vụ tuần</h3><p className="text-gray-500 font-semibold">Dữ liệu demo. Chọn hoặc nhập nhiệm vụ rồi giao cho cả đội.</p>
        <div className="flex gap-2 flex-wrap">{['Hoàn thành 3 bài về giữ ẩm và dưỡng rễ', 'Ôn nhóm sản phẩm kích rễ', 'Đạt 100% Tiểu phẩm Cấm kỵ'].map((t) => <button key={t} onClick={() => setTask(t)} className={`pill ${task === t ? 'bg-g text-white' : 'bg-white text-g-d border border-[#E7E3CF]'}`}>{t}</button>)}</div>
        <input value={task} onChange={(e) => setTask(e.target.value)} className="w-full rounded-2xl border-2 border-[#E1E8D6] px-4 py-3 font-semibold outline-none focus:border-g" />
        <div className="flex gap-3"><button className="btn-p" onClick={() => s.toast('Đã giao nhiệm vụ cho đội (demo)')}>Giao cho đội</button><button className="btn-a" onClick={() => s.toast('Đã gửi lời khen tới đội (demo)')}>Gửi lời khen cả đội</button></div></div>
    </AdminLayout>
  );
  if (sub === 'report') return (
    <AdminLayout title="Báo cáo học tập" eyebrow="Quản lý học tập" sub={date} actions={exportBtn}>
      <div className="card"><h3 className="text-2xl font-black text-g-d">Bản đồ nhiệt kiến thức</h3><p className="text-gray-500 font-semibold mb-3">Điểm theo thành viên và chủ đề học tập (dữ liệu mẫu)</p><Heat /></div>
    </AdminLayout>
  );
  const kpi: [string, string, string, string, string, string][] = [['Nhân viên tham gia', '42/48', '+5 tuần này', 'users', '#E3F1DA', '#2E7D32'], ['Hoạt động hôm nay', '82%', '+7% so với tuần trước', 'chart', '#E3F1DA', '#2E7D32'], ['Chuỗi trung bình', '9 ngày', '+2 ngày', 'flame', '#FFEFC4', '#9A6B00'], ['Điểm kiến thức', '76%', '+6 điểm', 'book', '#DDF1FA', '#1E7FA8']];
  return (
    <AdminLayout title="Tổng quan đội" eyebrow="Quản lý học tập" sub={date} actions={<><button className="btn-s"><Ic n="cal2" s={22} />7 ngày gần đây</button>{exportBtn}</>}>
      <div className="rounded-2xl px-5 py-4 flex items-center gap-3 border border-[#D5E8C6]" style={{ background: '#E8F3DE' }}><span className="text-g"><Ic n="shield" s={28} /></span><p className="font-semibold text-gray-600"><b className="text-g-d">Hỗ trợ, không dùng để kỷ luật</b> · Dữ liệu giúp quản lý đồng hành với nhân viên và tìm chủ đề cần ôn tập.</p></div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">{kpi.map(([a, b, c, ic, bg, col]) => <div key={a} className="card !p-5"><div className="flex justify-between items-start"><p className="text-lg font-bold text-g-d">{a}</p><span className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: bg, color: col }}><Ic n={ic} s={24} /></span></div><p className="text-5xl font-black text-g-d mt-2">{b}</p><p className="font-extrabold text-g mt-1">{c}</p></div>)}</div>
      <div className="grid xl:grid-cols-[1.7fr_1fr] gap-4">
        <div className="card"><div className="flex justify-between items-start"><div><h3 className="text-2xl font-black text-g-d">Hoạt động học tập</h3><p className="text-gray-500 font-semibold">Tỷ lệ thành viên hoạt động mỗi ngày</p></div><span className="pill bg-[#DDEFD3] text-g-d">Tuần này</span></div><Line /></div>
        <div className="card"><h3 className="text-2xl font-black text-g-d">Năng lực theo chủ đề</h3><p className="text-gray-500 font-semibold">Điểm trung bình của đội</p><Radar /></div>
      </div>
      <div className="card"><div className="flex flex-wrap justify-between items-start gap-2"><div><h3 className="text-2xl font-black text-g-d">Bản đồ nhiệt kiến thức</h3><p className="text-gray-500 font-semibold">Điểm theo thành viên và chủ đề học tập</p></div><div className="flex items-center gap-2 text-gray-500 font-semibold">Cần ôn {['#F8E0AE', '#E7F2E1', '#CBE6B9', '#9ACB84', '#5DA86A', '#3E8E4E'].map((c) => <i key={c} className="w-5 h-5 rounded" style={{ background: c }} />)} Vững</div></div><Heat /></div>
    </AdminLayout>
  );
}
