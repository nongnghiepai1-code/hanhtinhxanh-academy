import { useEffect } from 'react';
import { Ic } from './icons';
import { Link } from 'react-router-dom';
import { useStore } from './store';
import { today } from './game';
import { playUi } from './sfx';

export interface Rem { key: string; icon: string; text: string; to: string; cta: string; urgent?: boolean; everyH: number; act?: () => void }

// Danh sách việc còn dang dở hôm nay, đúng theo giờ trong ngày.
export function pending(s: ReturnType<typeof useStore.getState>, h = new Date().getHours()): Rem[] {
  const d: any = s.token ? s.srv?.day : s.dayLog[today()]; const off = !!s.srv?.offToday; if (off) return [];
  const full = !!(d && d.in && d.quiz && d.learn); const r: Rem[] = [];
  if (!d?.in && h >= 6) r.push({ key: 'in', icon: 'sun', text: 'Bạn chưa điểm danh hôm nay. Điểm danh để ngày hôm nay được tính nhé!', to: '/', cta: 'Điểm danh', urgent: h >= 12, everyH: 3, act: () => s.checkIn() });
  if (!s.daily.quiz && h >= 8) r.push({ key: 'quiz', icon: 'pencil', text: 'Quiz hằng ngày đang chờ bạn. Làm 5 câu là xong, nhận thêm hạt.', to: '/quiz', cta: 'Làm quiz', urgent: h >= 17, everyH: 3 });
  if (!s.daily.module && h >= 10) r.push({ key: 'mod', icon: 'puzzle', text: 'Chưa chơi module nào hôm nay. Thử Ghép đôi hoặc Bác sĩ cây trồng nhé!', to: '/learn', cta: 'Vào học', urgent: h >= 17, everyH: 3 });
  const th = s.plots.filter((p) => p.crop && p.thirst).length;
  if (th) r.push({ key: 'thirst', icon: 'drop', text: `${th} cây đang khát nước. Trả lời 3 câu ôn để cứu cây!`, to: '/garden', cta: 'Cứu cây', urgent: true, everyH: 4 });
  if (s.daily.quiz && !s.daily.claimed.includes('q')) r.push({ key: 'claimq', icon: 'gift', text: 'Quà quiz hôm nay chưa nhận. Vào vườn nhận +15 hạt!', to: '/', cta: 'Nhận quà', everyH: 5, act: () => s.claim('q', 15) });
  if (!full && s.streak > 0 && h >= 19) r.push({ key: 'streak', icon: 'flame', text: `Chuỗi ${s.streak} ngày sắp đứt! Hoàn thành điểm danh, quiz và 1 module trước khi hết ngày.`, to: '/quiz', cta: 'Giữ chuỗi', urgent: true, everyH: 2 });
  if (!full && h >= 20) r.push({ key: 'rank', icon: 'trophy', text: 'Hôm nay chưa tính điểm xếp hạng. Đồng nghiệp đang leo hạng, đừng để bị bỏ lại!', to: '/rank', cta: 'Xem hạng', urgent: true, everyH: 3 });
  return r;
}

const seen = () => { try { return JSON.parse(localStorage.getItem('htx-rem') || '{}'); } catch { return {}; } };

export function useReminders() {
  const ready = useStore((s) => s.loggedIn && s.onboarded);
  useEffect(() => {
    if (!ready) return;
    const run = () => {
      const s = useStore.getState(); const log = seen(); const now = Date.now(); const dayKey = today();
      const due = pending(s).filter((r) => now - (log[dayKey + r.key] || 0) > r.everyH * 3600e3);
      if (!due.length) return; const r = due.sort((a, b) => Number(!!b.urgent) - Number(!!a.urgent))[0];
      log[dayKey + r.key] = now; localStorage.setItem('htx-rem', JSON.stringify(log));
      s.toast(r.text); playUi('remind');
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && document.hidden) new Notification('Hành Tinh Xanh Academy', { body: r.text });
    };
    const first = setTimeout(run, 4000); const id = setInterval(run, 60000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, [ready]);
}

export function RemindCard() {
  const s = useStore(); const list = pending(s);
  const canAsk = typeof Notification !== 'undefined' && Notification.permission === 'default';
  if (!list.length && !canAsk) return null;
  return (
    <div className="card space-y-2 !p-3 ring-1 ring-[#6B5528]" style={{ background: '#4A3B22' }}>
      <p className="eyebrow !m-0">NHẮC VIỆC HÔM NAY</p>
      {[...list].sort((a, b) => Number(!!b.urgent) - Number(!!a.urgent)).slice(0, 2).map((r) => <div key={r.key} className="flex items-center gap-2"><span className={`text-2xl ${r.urgent ? 'wiggle' : ''}`}><Ic n={r.icon} s={26} /></span><p className="flex-1 text-sm font-bold leading-snug text-g-d">{r.text}</p>{r.act ? <button onClick={r.act} className={`${r.urgent ? 'btn-a' : 'btn-s'} !px-3 !py-1.5 !text-sm whitespace-nowrap`}>{r.cta}</button> : <Link to={r.to} className={`${r.urgent ? 'btn-a' : 'btn-s'} !px-3 !py-1.5 !text-sm whitespace-nowrap`}>{r.cta}</Link>}</div>)}
      {list.length > 2 && <p className="text-xs font-bold text-[#F7C873]">Còn {list.length - 2} việc khác trong mục Nhiệm vụ bên dưới</p>}
      {canAsk && <button className="text-xs font-extrabold text-[#F7C873] underline" onClick={() => Notification.requestPermission().then((p) => p === 'granted' && s.toast('Đã bật thông báo nhắc việc'))}>🔔 Bật thông báo nhắc việc khi mở tab khác</button>}
    </div>
  );
}
