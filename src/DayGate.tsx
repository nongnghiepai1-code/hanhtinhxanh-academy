import { useEffect, useState, type ReactNode } from 'react';
import { Ic } from './icons';
import { Link } from 'react-router-dom';
import { useStore } from './store';
import { today, DAY_XP_MAX } from './game';

/** Đủ 100% XP trong ngày thì khoá các mục học/thi. Chỉ khoá lúc mở trang (kể cả điểm về chậm vài giây), để người đang làm dở vẫn xem được kết quả. */
export function dayXp() { const s = useStore.getState(); return Math.max(s.dayLog[today()]?.xp || 0, s.srv?.day?.xp || 0); }
export default function DayGate({ children }: { children: ReactNode }) {
  const [locked, setLocked] = useState(() => dayXp() >= DAY_XP_MAX);
  const xp = useStore((s) => Math.max(s.dayLog[today()]?.xp || 0, s.srv?.day?.xp || 0)); const [t0] = useState(() => Date.now());
  // Điểm từ máy chủ có thể về sau vài giây: trong 4 giây đầu vẫn cập nhật khoá. Sau đó, điểm tăng do chính lượt làm này thì không khoá giữa chừng.
  useEffect(() => { if (xp >= DAY_XP_MAX && Date.now() - t0 < 4000) setLocked(true); }, [xp, t0]);
  if (!locked) return <>{children}</>;
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#143A31]">
      <div className="card max-w-sm w-full text-center space-y-3">
        <div className="flex justify-center" style={{ color: '#F7C873' }}><Ic n="trophy" s={64} /></div>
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
