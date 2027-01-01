import { Link } from 'react-router-dom';
import { Ic } from '../icons';
import { Shell, Cu } from '../ui';
import { useStore } from '../store';

const weeks = [['Tuần 1: DNA và giọng nói', 'company'], ['Tuần 2: Sản phẩm và giai đoạn', 'product'], ['Tuần 3: Tư vấn và cấm kỵ', 'sales'], ['Tuần 4: Báo giá và thực hành', 'pricing']];
export default function Path() {
  const done = useStore((s) => s.path);
  return (
    <Shell title="Lộ trình 30 ngày" back>
      <Cu say={`Ngày ${Math.min(30, done + 1)}/30. Mỗi ngày một bài ngắn 3 câu nhé bà con.`} />
      {weeks.map(([t, topic], w) => (
        <div key={t} className="card space-y-2"><b className="text-g-d">{t}</b>
          <div className="grid grid-cols-7 gap-1.5">{Array.from({ length: w === 3 ? 9 : 7 }, (_, k) => { const day = w * 7 + k + 1; const ok = day <= done; const cur = day === done + 1;
            const inner = <div className={`aspect-square rounded-xl flex items-center justify-center text-sm font-extrabold ${ok ? 'bg-g text-white' : cur ? 'bg-amber text-earth ring-4 ring-amber/40' : 'bg-gray-200 text-gray-400'}`}>{ok ? <Ic n="check" s={18} /> : cur ? day : <Ic n="lock" s={16} />}</div>;
            return cur ? <Link key={day} to={`/quiz?day=${day}&topic=${topic}`}>{inner}</Link> : <div key={day}>{inner}</div>; })}</div></div>))}
      {done >= 30 && <div className="card text-center font-extrabold text-g-d">Chúc mừng! Bạn đã hoàn thành lộ trình 30 ngày.</div>}
    </Shell>
  );
}
