import { GardenHero } from '../hero';
import { Link, useNavigate } from 'react-router-dom';
import { today } from '../game';
import { useStore, plotsUnlocked } from '../store';
import { levelOf, stageOf, rankOf, streakMult } from '../game';
import { Shell, Plant } from '../ui';
import { Ic } from '../icons';
import { RemindCard } from '../reminders';
import { STAGES, ITEMS } from '../data';

export default function Home() {
  const s = useStore(); const nav = useNavigate(); const lv = levelOf(s.xp).level; const unlocked = plotsUnlocked(lv);
  const thirsty = s.plots.filter((p) => p.crop && p.thirst).length;
  const tasks: [string, string, boolean, number][] = [['q', 'Hoàn thành quiz hằng ngày', s.daily.quiz, 15], ['m', 'Chơi 1 module trong mục Học', s.daily.module, 10], ['c', 'Chăm cây trong vườn (3 lần)', s.daily.care >= 3, 10]];
  const doneN = tasks.filter((t) => t[2]).length;
  return (
    <Shell home>
      {(() => { const logged = !!s.token; if (logged && !s.srv) return null; const sd = s.srv?.day; const done = logged ? !!sd?.in : !!s.dayLog[today()]?.in; const out = logged && !done && !!sd?.out; const hh = (iso?: string) => { if (!iso) return ''; const x = new Date(new Date(iso).getTime() + 7 * 3600e3); return `${String(x.getUTCHours()).padStart(2, '0')}:${String(x.getUTCMinutes()).padStart(2, '0')}`; };
        if (done) return <div className="rounded-2xl px-4 py-2.5 flex items-center gap-2 bg-[#DDEFD3] text-g-d font-extrabold">✅ Đã điểm danh, tính công hôm nay{sd?.inAt ? ` (lúc ${hh(sd.inAt)})` : ''}</div>;
        return <div className="rounded-3xl p-4 space-y-2 border-2" style={{ background: out ? '#FDE3E0' : '#FFF0CC', borderColor: out ? '#D93025' : '#F0B429' }}>
          <p className="text-xl font-black" style={{ color: out ? '#B3261E' : '#7a5200' }}>{out ? `⛔ Điểm danh lúc ${hh(sd?.inAt)} là NGOÀI GIỜ, chưa tính công` : '📍 Điểm danh vào ca ngay'}</p>
          <p className="text-sm font-bold" style={{ color: out ? '#B3261E' : '#8a6410' }}>Ca sáng điểm danh 06:00–08:00 · Ca chiều 14:00–16:00. Điểm danh ngoài giờ sẽ không được tính công ngày đó và kế toán thấy báo đỏ.</p>
          <button className="btn-p w-full text-xl !py-4 wiggle" onClick={() => s.checkIn()}>✅ {out ? 'ĐIỂM DANH LẠI TRONG GIỜ CA' : 'ĐIỂM DANH NGAY'}</button></div>; })()}
      {(() => { const rk = rankOf(lv); const m = streakMult(s.streak); const xpToNext = rk.next ? null : null; void xpToNext; return (
        <div className="rounded-2xl p-3 flex items-center gap-3 border" style={{ background: rk.color + '14', borderColor: rk.color + '55' }}>
          <span className="text-4xl wiggle">{rk.icon}</span>
          <div className="flex-1 min-w-0"><p className="text-[11px] font-extrabold tracking-wider" style={{ color: rk.color }}>CẤP BẬC · CẤP {lv}</p><p className="font-black text-g-d leading-tight">{rk.title}</p><p className="text-xs font-semibold text-gray-600">{rk.next ? `Đạt cấp ${rk.next.at} để lên "${rk.next.title}"` : 'Bạn đã ở bậc cao nhất!'}</p></div>
          {m > 1 && <span className="pill bg-[#FFE7C2] text-[#9A5A00] whitespace-nowrap">🔥 Hạt ×{m}</span>}
        </div>); })()}
      <RemindCard />
      <h2 className="text-[32px] leading-[1.15] font-black text-g-d pt-1">{thirsty ? 'Chào bà con, hôm nay vườn cần tưới rồi!' : 'Chào bà con, vườn hôm nay khoẻ re!'}</h2>
      <div className="flex items-center justify-between font-extrabold"><span className="flex items-center gap-2 text-[#9A6B00]"><Ic n="flame" s={20} />Chuỗi {s.streak} ngày</span><span className="text-gray-500">{unlocked} ô đất</span></div>
      <Link to="/garden" className="block relative rounded-[28px] overflow-hidden border border-[#EFE9D6] shadow-soft">
        <img src="/img/garden.jpg" alt="Khu vườn" className="w-full block" /><GardenHero />
        {thirsty > 0 && <span className="absolute top-3 right-3 pill bg-[#DFF1FA] text-[#1E7FA8]"><Ic n="drop" s={18} />{thirsty} cây cần tưới</span>}
      </Link>
      <div className="grid grid-cols-3 gap-3 font-extrabold">
        <span className="rounded-2xl py-3 px-2 flex items-center justify-center gap-1.5 whitespace-nowrap text-[15px]" style={{ background: '#E4F4FB', color: '#1E7FA8' }}><Ic n="drop" s={20} />Nước {s.water}</span>
        <span className="rounded-2xl py-3 px-2 flex items-center justify-center gap-1.5 whitespace-nowrap text-[15px]" style={{ background: '#F4E7E2', color: '#7a4a3a' }}><Ic n="flask" s={20} />Phân {s.fert}</span>
        <span className="rounded-2xl py-3 px-2 flex items-center justify-center gap-1.5 whitespace-nowrap text-[15px]" style={{ background: '#FFF1CC', color: '#9A6B00' }}><Ic n="sun" s={20} />Nắng {s.sun}</span>
      </div>
      {(() => { const d = s.token ? s.srv?.day : s.dayLog[today()]; const ok = !!(d && d.in && d.quiz && d.learn) || !!s.srv?.offToday; return (
        <div className={`rounded-3xl p-4 flex items-center gap-3 border ${ok ? 'border-[#D5E8C6] bg-[#E8F3DE]' : 'border-[#F0DDA0] bg-[#FFF0CC]'}`}>
          <span className="text-4xl">{ok ? '✅' : '🏆'}</span>
          <div className="flex-1 min-w-0"><p className="font-black text-g-d leading-tight">{s.srv?.offToday ? 'Hôm nay là ngày nghỉ của bạn' : ok ? 'Hôm nay đã được tính điểm' : 'Điểm danh + quiz + 1 module mới được tính điểm'}</p><p className="text-sm font-semibold text-gray-600">Cuối tháng: hạng 1 thưởng 500K, hạng 2 thưởng 300K, hạng 3 thưởng 200K</p></div>
          {!d?.in ? <button className="btn-p !px-4 !py-2.5" onClick={() => s.checkIn()}>Điểm danh</button> : <Link to="/rank" className="btn-s !px-4 !py-2.5">Xếp hạng</Link>}
        </div>); })()}
      <div className="flex items-baseline justify-between pt-1"><h3 className="text-2xl font-black text-g-d">Nhiệm vụ hôm nay</h3><span className="font-bold text-gray-500">{doneN}/3</span></div>
      <div className="card !p-3 flex items-center gap-3">
        <span className="w-14 h-14 rounded-2xl flex items-center justify-center text-g-d shrink-0" style={{ background: '#E3F1DA' }}><Ic n="book" s={34} /></span>
        <div className="flex-1"><p className="text-lg font-black text-g-d whitespace-nowrap">Quiz 5 phút</p><p className="text-gray-500 font-semibold text-sm whitespace-nowrap">+15 XP · +3 nước</p></div>
        <Link to="/quiz" className="btn-p !px-4 !py-3 whitespace-nowrap">{s.daily.quiz ? 'Luyện thêm' : 'Bắt đầu'}</Link>
      </div>
      {tasks.slice(1).map(([id, t, ok, c]) => (
        <div key={id} className="rounded-2xl px-4 py-3 flex items-center gap-3 font-bold" style={{ background: '#F1F2E4' }}>
          <span className="text-g"><Ic n="leaf" s={22} /></span><span className="flex-1">{t}</span>
          {ok && !s.daily.claimed.includes(id) ? <button className="btn-a !py-1.5 !px-3 text-sm" onClick={() => s.claim(id, c)}>Nhận +{c}</button> : <span className={`w-9 h-9 rounded-full flex items-center justify-center ${ok ? 'bg-[#CDE9BE] text-g' : 'bg-white text-gray-300'}`}><Ic n="check" s={20} /></span>}
        </div>
      ))}
      {doneN === 3 && !s.daily.claimed.includes('chest') && <button className="btn-a w-full text-lg !py-4 wiggle" onClick={() => s.openChest()}>🎁 Xong 3 nhiệm vụ! Mở rương hôm nay</button>}
      {doneN === 3 && s.daily.claimed.includes('chest') && <p className="text-center text-sm font-bold text-g-d">🎁 Đã mở rương hôm nay. Mai quay lại để có rương mới!</p>}
      {s.daily.quiz && !s.daily.claimed.includes('q') && <button className="btn-a w-full" onClick={() => s.claim('q', 15)}>Nhận thưởng quiz +15 hạt</button>}
      <h3 className="text-2xl font-black text-g-d pt-2">Ô đất của bạn</h3>
      <div className="grid grid-cols-3 gap-3">
        {s.plots.map((p, i) => i >= unlocked ? (
          <div key={i} className="aspect-square rounded-2xl bg-white/70 border border-dashed border-[#D9D4BC] flex flex-col items-center justify-center text-gray-400 text-xs font-extrabold"><Ic n="lock" s={24} />Cấp {[0, 0, 2, 3, 5, 7][i]}</div>
        ) : (
          <button key={i} onClick={() => nav('/garden', { state: { i } })} className="aspect-square rounded-2xl bg-white border border-[#EFE9D6] flex flex-col items-center justify-end overflow-hidden active:scale-95 transition shadow-sm">
            {p.crop ? <><Plant crop={p.crop} stage={stageOf(p.gp)} thirst={p.thirst} size={84} /><span className="text-[11px] font-extrabold text-g-d mb-1">{STAGES[stageOf(p.gp)]}</span></> : <div className="m-auto text-center text-g font-extrabold text-xs"><Ic n="plus" s={28} /><br />Gieo hạt</div>}
          </button>
        ))}
      </div>
      <div className="flex justify-center gap-1 text-2xl">{s.items.map((id) => <span key={id}>{ITEMS.find((x) => x.id === id)?.emoji}</span>)}</div>
      <div className="grid grid-cols-2 gap-3">
        <Link to="/checkin" className="btn-s">📅 Điểm danh</Link><Link to="/avatar" className="btn-s">🧑‍🌾 Nhân vật</Link><Link to="/arcade" className="btn-s">Góc thư giãn</Link><Link to="/path" className="btn-s">Lộ trình 30 ngày</Link>
      </div>
    </Shell>
  );
}
