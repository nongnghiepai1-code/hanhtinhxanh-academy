import { Link } from 'react-router-dom';
import { Shell } from '../ui';
import { useStore } from '../store';
import { TOPICS } from '../data';
const mods = [['/quiz', '❓', 'Quiz 5 phút', 'Câu hỏi mỗi ngày'], ['/learn/match', '🧩', 'Ghép đôi', 'Sản phẩm – công dụng'], ['/learn/doctor', '🩺', 'Bác sĩ cây trồng', 'Tình huống vườn'], ['/learn/roleplay', '💬', 'Đại lý ảo', 'Nhập vai khách hàng'], ['/learn/taboo', '🛑', 'Tiểu phẩm Cấm kỵ', 'Nên nói – không nên nói'], ['/learn/season', '📅', 'Lịch mùa vụ', 'Xếp thứ tự chăm cây'], ['/learn/quote', '🧮', 'Thử thách báo giá', 'Tính đơn nhanh'], ['/learn/news', '📰', 'Tin nông sản 3 phút', 'Đọc và trả lời']];
export default function Learn() {
  const m = useStore((s) => s.mastery);
  return (
    <Shell title="Học cùng vườn">
      <div className="grid grid-cols-2 gap-3">{mods.map(([to, ic, t, d]) => <Link key={to} to={to} className="card flex flex-col items-center text-center gap-1 active:scale-95 transition"><span className="text-4xl">{ic}</span><b className="text-g-d">{t}</b><span className="text-xs text-gray-500">{d}</span></Link>)}</div>
      <Link to="/path" className="btn-a w-full">🗺️ Lộ trình 30 ngày</Link>
      <div className="card space-y-2"><h3 className="font-extrabold text-g-d">Mức thành thạo theo chủ đề</h3>
        {Object.entries(TOPICS).map(([k, n]) => <div key={k} className="flex items-center gap-2 text-sm"><span className="w-24">{n}</span><div className="flex-1 h-2.5 bg-gray-200 rounded-full overflow-hidden"><div className="h-full bg-g-l" style={{ width: `${m[k] ?? 0}%` }} /></div><span className="w-8 text-right font-bold">{m[k] ?? '–'}</span></div>)}</div>
    </Shell>
  );
}
