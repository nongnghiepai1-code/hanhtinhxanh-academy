import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from './store';
import { today, DAY_XP_MAX } from './game';

/** Đủ 100% XP trong ngày thì khoá các mục học/thi. Chỉ kiểm tra lúc mở trang, để người đang làm dở vẫn xem được kết quả. */
export function dayXp() { const s = useStore.getState(); return Math.max(s.dayLog[today()]?.xp || 0, s.srv?.day?.xp || 0); }
export default function DayGate({ children }: { children: ReactNode }) {
  const [locked] = useState(() => dayXp() >= DAY_XP_MAX);
  if (!locked) return <>{children}</>;
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#F4FAEC]">
      <div className="card max-w-sm w-full text-center space-y-3">
        <div className="text-6xl">🏆</div>
        <h1 className="text-2xl font-black text-g-d">Hôm nay bạn đã hoàn thành 100%!</h1>
        <p className="font-bold text-g-d">{DAY_XP_MAX}/{DAY_XP_MAX} XP</p>
        <p className="text-sm font-semibold text-gray-600">Mỗi ngày chỉ tính tối đa {DAY_XP_MAX} XP cho tất cả mọi người, nên không cần làm thêm. Mai quay lại để giữ chuỗi ngày và tiếp tục thi đấu nhé.</p>
        <Link to="/rank" className="btn-p w-full block">Xem bảng xếp hạng</Link>
        <Link to="/garden" className="btn-s w-full block">Ra vườn chăm cây</Link>
        <Link to="/" className="text-sm font-bold text-gray-500 block">Về trang chủ</Link>
      </div>
    </div>
  );
}
