import { Link, Navigate } from 'react-router-dom';
import { useStore } from '../store';
import { TOPICS } from '../data';

const members = ['LT', 'MH', 'NQ', 'TH', 'PD', 'HN', 'DV', 'KA'];
const hash = (a: string, b: string) => { let h = 7; for (const c of a + b) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 30 + (h % 70); };
export default function Manager() {
  const s = useStore(); if (s.role === 'employee') return <Navigate to="/profile" />;
  const topics = Object.entries(TOPICS);
  const avg = (t: string) => Math.round(members.reduce((a, m) => a + hash(m, t), 0) / members.length);
  const week = [62, 71, 68, 80, 77, 84, 79];
  return (
    <div className="mx-auto max-w-5xl p-4 space-y-4">
      <div className="flex items-center gap-3"><Link to="/profile" className="btn-s !px-3 !py-1.5">←</Link><h1 className="text-2xl font-extrabold text-g-d">Tổng quan đội {s.team}</h1><span className="chip ml-auto">Dữ liệu mẫu demo</span></div>
      <div className="card bg-sky/20 font-semibold text-g-d">🌱 Dashboard dùng để hỗ trợ, không dùng để kỷ luật. Hãy khen trước, kèm cặp sau.</div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{[['Hoạt động hôm nay', '82%'], ['Chuỗi trung bình', '9 ngày'], ['Hoàn thành quiz', '76%'], ['Điểm đội tuần', Math.max(412, s.weekXp).toString()]].map(([k, v]) => <div key={k} className="card text-center"><p className="text-xs text-gray-500">{k}</p><b className="text-2xl text-g-d">{v}</b></div>)}</div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card"><h3 className="font-extrabold text-g-d mb-2">Hoạt động 7 ngày (%)</h3><svg viewBox="0 0 280 120" className="w-full"><polyline fill="none" stroke="#2E7D32" strokeWidth="3" points={week.map((v, i) => `${20 + i * 40},${110 - v}`).join(' ')} />{week.map((v, i) => <g key={i}><circle cx={20 + i * 40} cy={110 - v} r="4" fill="#F9A825" /><text x={20 + i * 40} y="118" fontSize="9" textAnchor="middle">T{i + 2 > 8 ? 'CN' : i + 2}</text></g>)}</svg></div>
        <div className="card"><h3 className="font-extrabold text-g-d mb-2">Điểm trung bình theo chủ đề</h3>{topics.map(([k, n]) => <div key={k} className="flex items-center gap-2 text-sm py-0.5"><span className="w-24">{n}</span><div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden"><div className="h-full bg-g-l" style={{ width: `${avg(k)}%` }} /></div><b className="w-8 text-right">{avg(k)}</b></div>)}</div>
      </div>
      <div className="card overflow-x-auto"><h3 className="font-extrabold text-g-d mb-2">Bản đồ nhiệt kiến thức (ô đỏ cam là nơi cần kèm cặp)</h3>
        <table className="w-full text-center text-xs"><thead><tr><th></th>{topics.map(([k, n]) => <th key={k} className="p-1">{n}</th>)}</tr></thead><tbody>{members.map((m) => <tr key={m}><td className="font-bold p-1">{m}</td>{topics.map(([k]) => { const v = hash(m, k); return <td key={k} className="p-1"><div className="rounded-lg py-2 font-bold" style={{ background: v < 50 ? '#FFCC80' : v < 70 ? '#DCEDC8' : '#A5D6A7' }}>{v}</div></td>; })}</tr>)}</tbody></table></div>
      <div className="card space-y-2"><h3 className="font-extrabold text-g-d">Giao nhiệm vụ tuần</h3><div className="flex gap-2 flex-wrap">{['Hoàn thành 3 bài về giữ ẩm và dưỡng rễ', 'Ôn nhóm sản phẩm kích rễ', 'Đạt 100% Tiểu phẩm Cấm kỵ'].map((t) => <button key={t} className="btn-s text-sm" onClick={() => s.toast('Đã giao nhiệm vụ cho đội (demo)')}>{t}</button>)}</div>
        <button className="btn-a" onClick={() => s.toast('Đã gửi lời khen tới đội (demo)')}>👏 Gửi lời khen cả đội</button></div>
      <button className="btn-p" onClick={() => { const rows = [['Thành viên', ...topics.map(([, n]) => n)], ...members.map((m) => [m, ...topics.map(([k]) => String(hash(m, k)))])]; const blob = new Blob(['\ufeff' + rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'bao-cao-doi.csv'; a.click(); }}>⬇ Xuất báo cáo CSV</button>
    </div>
  );
}
