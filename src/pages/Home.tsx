import { Link, useNavigate } from 'react-router-dom';
import { today } from '../game';
import { useStore, plotsUnlocked } from '../store';
import { levelOf, stageOf, rankOf, streakMult } from '../game';
import { Shell, PlantArt, AiCard, I3 } from '../ui';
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
        if (done) return <div className="rounded-2xl px-4 py-2.5 flex items-center gap-2 bg-[#143A31] text-g-d font-extrabold"><Ic n="check" s={20} /> Đã điểm danh, tính công hôm nay{sd?.inAt ? ` (lúc ${hh(sd.inAt)})` : ''}</div>;
        return <div className="rounded-3xl p-4 space-y-2 border-2" style={{ background: out ? '#4A2626' : '#4A3B22', borderColor: out ? '#D93025' : '#6B5528' }}>
          <p className="text-xl font-black" style={{ color: out ? '#FF9E94' : '#F7C873' }}>{out ? `Điểm danh lúc ${hh(sd?.inAt)} là NGOÀI GIỜ, chưa tính công` : 'Điểm danh vào ca ngay'}</p>
          <p className="text-sm font-bold" style={{ color: out ? '#FF9E94' : '#F7C873' }}>{s.srv?.planToday === 'S' ? 'Lịch trực hôm nay của bạn: CA SÁNG (6h–14h), điểm danh 06:00–08:00. ' : s.srv?.planToday === 'T' ? 'Lịch trực hôm nay của bạn: CA TỐI (14h–22h), điểm danh 14:00–16:00. ' : s.srv?.planToday === 'N' ? 'Hôm nay bạn nghỉ theo lịch trực. ' : 'Ca sáng điểm danh 06:00–08:00 · Ca chiều 14:00–16:00. '}Điểm danh sai giờ hoặc sai ca sẽ không được tính công và Giám đốc thấy báo đỏ.</p>
          <button className="btn-p w-full text-xl !py-4 wiggle" onClick={() => s.checkIn()}>{out ? 'ĐIỂM DANH LẠI TRONG GIỜ CA' : 'ĐIỂM DANH NGAY'}</button></div>; })()}
      <RemindCard />
      <div className="rounded-[30px] p-3 space-y-2" style={{ background: 'linear-gradient(180deg,#0F3A30,#0A2923)', border: '1.5px solid #1F5A4A' }}>
        <Link to="/garden" className="block">
          <div className="rounded-[22px] px-4 py-3 flex items-center justify-between" style={{ border: '1.5px solid #1F5A4A', background: 'rgba(5,24,21,.6)' }}><span className="text-[22px] font-black text-white">Vườn thông minh</span><span className="font-extrabold" style={{ color: '#47E0A0' }}>{String(unlocked).padStart(2, '0')} ô đất</span></div>
          <img src="/img/ui/garden3d.jpg" alt="Vườn thông minh" className="w-full block rounded-[22px] mt-2" />
        </Link>
        <div className="flex items-center justify-between gap-2">
          {thirsty > 0 ? <span className="pill !py-2.5 !text-base" style={{ background: '#16404A', color: '#6FD6E8', borderColor: '#1F5A6A' }}><I3 n="drop" s={24} />{thirsty} cây cần tưới</span> : <span className="pill !py-2.5 !text-base" style={{ background: '#143A31', color: '#47E0A0' }}><Ic n="leaf" s={20} />Vườn khoẻ re</span>}
          <span className="pill !py-2.5 !text-base" style={{ background: '#4A3B22', color: '#F7C873', borderColor: '#6B5528' }}><I3 n="coin" s={26} />{s.coins} hạt</span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3 font-extrabold">
        <span className="rounded-2xl py-3 px-2 flex items-center justify-center gap-1.5 whitespace-nowrap text-[15px]" style={{ background: '#16404A', color: '#6FD6E8' }}><I3 n="drop" s={30} />Nước {s.water}</span>
        <span className="rounded-2xl py-3 px-2 flex items-center justify-center gap-1.5 whitespace-nowrap text-[15px]" style={{ background: '#4A2626', color: '#F2B5A8' }}><I3 n="fert" s={30} />Phân {s.fert}</span>
        <span className="rounded-2xl py-3 px-2 flex items-center justify-center gap-1.5 whitespace-nowrap text-[15px]" style={{ background: '#4A3B22', color: '#F7C873' }}><I3 n="sun" s={30} />Nắng {s.sun}</span>
      </div>
      <div className="flex items-baseline justify-between pt-1"><h3 className="text-xl font-black text-g-d">Nhiệm vụ hôm nay</h3><span className="font-bold text-gray-500">{doneN}/3</span></div>
      <div className="card !p-3 flex items-center gap-3">
        <span className="w-14 h-14 rounded-2xl flex items-center justify-center text-g-d shrink-0" style={{ background: '#143A31' }}><I3 n="book" s={44} /></span>
        <div className="flex-1"><p className="text-lg font-black text-g-d whitespace-nowrap">Quiz 5 phút</p><p className="text-gray-500 font-semibold text-sm whitespace-nowrap">+75 XP · +3 nước</p></div>
        <Link to="/quiz" className="btn-p !px-4 !py-3 whitespace-nowrap">{s.daily.quiz ? 'Luyện thêm' : 'Bắt đầu'}</Link>
      </div>
      {tasks.slice(1).map(([id, t, ok, c]) => (
        <div key={id} className="rounded-2xl px-4 py-3 flex items-center gap-3 font-bold" style={{ background: '#143A31' }}>
          <span className="text-g"><Ic n="leaf" s={22} /></span><span className="flex-1">{t}</span>
          {ok && !s.daily.claimed.includes(id) ? <button className="btn-a !py-1.5 !px-3 text-sm" onClick={() => s.claim(id, c)}>Nhận +{c}</button> : <span className={`w-9 h-9 rounded-full flex items-center justify-center ${ok ? 'bg-[#143A31] text-g' : 'bg-white text-gray-300'}`}><Ic n="check" s={20} /></span>}
        </div>
      ))}
      {doneN === 3 && !s.daily.claimed.includes('chest') && <button className="btn-a w-full text-lg !py-4 wiggle" onClick={() => s.openChest()}>Xong 3 nhiệm vụ! Mở rương hôm nay</button>}
      {doneN === 3 && s.daily.claimed.includes('chest') && <p className="text-center text-sm font-bold text-g-d">Đã mở rương hôm nay. Mai quay lại để có rương mới!</p>}
      {s.daily.quiz && !s.daily.claimed.includes('q') && <button className="btn-a w-full" onClick={() => s.claim('q', 15)}>Nhận thưởng quiz +15 hạt</button>}
      {(() => { const d = s.token ? s.srv?.day : s.dayLog[today()]; const ok = !!(d && d.in && d.quiz && d.learn) || !!s.srv?.offToday; return (
        <div className={`rounded-3xl p-4 flex items-center gap-3 border ${ok ? 'border-[#235C4C] bg-[#143A31]' : 'border-[#6B5528] bg-[#4A3B22]'}`}>
          <span className="text-4xl"><Ic n={ok ? 'check' : 'trophy'} s={36} /></span>
          <div className="flex-1 min-w-0"><p className="font-black text-g-d leading-tight">{s.srv?.offToday ? 'Hôm nay là ngày nghỉ của bạn' : ok ? 'Hôm nay đã được tính điểm' : 'Điểm danh + quiz + 1 module mới được tính điểm'}</p><p className="text-sm font-semibold text-gray-600">Cuối tháng: hạng 1 thưởng 500K, hạng 2 thưởng 300K, hạng 3 thưởng 200K</p></div>
          {!d?.in ? <button className="btn-p !px-4 !py-2.5" onClick={() => s.checkIn()}>Điểm danh</button> : <Link to="/rank" className="btn-s !px-4 !py-2.5">Xếp hạng</Link>}
        </div>); })()}
      {(() => { const rk = rankOf(lv); const m = streakMult(s.streak); const xpToNext = rk.next ? null : null; void xpToNext; return (
        <div className="rounded-2xl p-3 flex items-center gap-3 border" style={{ background: rk.color + '14', borderColor: rk.color + '55' }}>
          <span className="text-4xl wiggle">{rk.icon}</span>
          <div className="flex-1 min-w-0"><p className="text-[11px] font-extrabold tracking-wider" style={{ color: rk.color }}>CẤP BẬC · CẤP {lv}</p><p className="font-black text-g-d leading-tight">{rk.title}</p><p className="text-xs font-semibold text-gray-600">{rk.next ? `Đạt cấp ${rk.next.at} để lên "${rk.next.title}"` : 'Bạn đã ở bậc cao nhất!'}</p></div>
          {m > 1 && <span className="pill bg-[#4A3B22] text-[#F7C873] whitespace-nowrap"><Ic n="flame" s={16} /> Hạt ×{m}</span>}
        </div>); })()}
      <h3 className="text-xl font-black text-g-d pt-1">Ô đất của bạn</h3>
      <div className="grid grid-cols-3 gap-3">
        {s.plots.map((p, i) => i >= unlocked ? (
          <div key={i} className="aspect-square rounded-2xl border border-dashed border-[#235C4C] flex flex-col items-center justify-center text-gray-400 text-xs font-extrabold"><Ic n="lock" s={24} />Cấp {[0, 0, 2, 3, 5, 7][i]}</div>
        ) : (
          <button key={i} onClick={() => nav('/garden', { state: { i } })} className="aspect-square rounded-2xl border border-[#235C4C] bg-[#04201A] flex flex-col items-center justify-end overflow-hidden active:scale-95 transition shadow-sm">
            {p.crop ? <><PlantArt crop={p.crop} stage={stageOf(p.gp)} thirst={p.thirst} size={84} /><span className="text-[11px] font-extrabold text-g-d mb-1">{STAGES[stageOf(p.gp)]}</span></> : <div className="m-auto text-center text-g font-extrabold text-xs"><Ic n="plus" s={28} /><br />Gieo hạt</div>}
          </button>
        ))}
      </div>
      <div className="flex justify-center gap-1 text-2xl">{s.items.map((id) => <span key={id}>{ITEMS.find((x) => x.id === id)?.emoji}</span>)}</div>
      <div className="grid grid-cols-4 gap-2 text-center">
        {([['/checkin', 'calendar', 'Điểm danh'], ['/avatar', 'farmer', 'Nhân vật'], ['/arcade', 'puzzle', 'Thư giãn'], ['/path', 'garden', 'Lộ trình']] as const).map(([to, ic, lb]) => <Link key={to} to={to} className="rounded-2xl py-3 flex flex-col items-center gap-1.5 text-[13px] font-extrabold text-g-d" style={{ background: '#0F3A30', border: '1.5px solid #1F5A4A' }}><I3 n={ic} s={38} />{lb}</Link>)}
      </div>
    </Shell>
  );
}