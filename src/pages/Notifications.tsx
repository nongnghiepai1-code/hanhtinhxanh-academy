import { Shell, Mascot } from '../ui';
import { Ic } from '../icons';
import { useStore } from '../store';
import { CROPS } from '../data';

export default function Notifications() {
  const s = useStore(); const list: string[] = [];
  s.plots.forEach((p, i) => { if (p.crop && p.thirst) list.push(`Cây ${CROPS[p.crop].name} (ô ${i + 1}) đang khát, 3 phút là tưới xong.`); });
  if (!s.daily.quiz) list.push('Quiz 5 phút hôm nay đang chờ bà con.');
  s.rewardReq.filter((r) => r.status !== 'pending').forEach((r) => list.push(`Yêu cầu "${r.reward}" ${r.status === 'approved' ? 'đã được duyệt' : 'chưa được duyệt, hạt đã hoàn lại'}.`));
  if (s.freeze > 0) list.push(`Bạn đang có ${s.freeze} khiên nước giữ chuỗi.`);
  return <Shell title="Thông báo" back>{list.length ? list.map((l) => <div key={l} className="card text-sm">{l}</div>) : <div className="card text-center space-y-2"><Mascot /><p className="font-bold">Chưa có gì ở đây.</p><p className="text-sm text-gray-500">Bắt đầu quiz đầu tiên để gieo hạt nhé.</p></div>}</Shell>;
}
