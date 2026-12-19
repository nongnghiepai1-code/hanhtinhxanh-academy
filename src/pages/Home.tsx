import { Link, useNavigate } from 'react-router-dom';
import { useStore, plotsUnlocked } from '../store';
import { levelOf, stageOf } from '../game';
import { Shell, Plant, Cu, Progress } from '../ui';
import { CROPS, STAGES, ITEMS, STAGE_AT } from '../data';

const greet = ['Chào bà con, hôm nay vườn em cần chăm rồi!', 'Một ngày mới, đất khoẻ thì cây sung nhé bà con.', 'Bón đúng giai đoạn là tiết kiệm tiền phân đó bà con.'];
export default function Home() {
  const s = useStore(); const nav = useNavigate(); const lv = levelOf(s.xp).level; const unlocked = plotsUnlocked(lv);
  const thirsty = s.plots.some((p) => p.crop && p.thirst);
  return (
    <Shell>
      <Cu say={thirsty ? 'Cây đang khát rồi! Làm bài ôn 3 câu để cứu cây nhé.' : greet[new Date().getDate() % 3]} mood={thirsty ? 'sad' : 'happy'} />
      <div className="card !p-3 bg-gradient-to-b from-sky/20 to-g-l/30">
        <div className="grid grid-cols-3 gap-2">
          {s.plots.map((p, i) => i >= unlocked ? (
            <div key={i} className="aspect-square rounded-2xl bg-white/60 flex flex-col items-center justify-center text-gray-400 text-xs font-bold"><span className="text-2xl">🔒</span>Cấp {[0, 0, 2, 3, 5, 7][i]}</div>
          ) : (
            <button key={i} onClick={() => nav('/garden', { state: { i } })} className="aspect-square rounded-2xl bg-white/70 flex flex-col items-center justify-end overflow-hidden relative active:scale-95 transition">
              {p.crop ? <><Plant crop={p.crop} stage={stageOf(p.gp)} thirst={p.thirst} size={96} /><span className="text-[10px] font-bold text-g-d mb-1">{STAGES[stageOf(p.gp)]}</span></> : <div className="m-auto text-center text-g font-bold text-xs"><span className="text-3xl block">➕</span>Gieo hạt</div>}
            </button>
          ))}
        </div>
        <div className="flex justify-center gap-1 mt-2 text-xl">{s.items.map((id) => <span key={id}>{ITEMS.find((x) => x.id === id)?.emoji}</span>)}</div>
        <div className="flex justify-around mt-2 text-sm font-bold"><span className="chip">💧 {s.water}</span><span className="chip">🌿 {s.fert}</span><span className="chip">☀️ {s.sun}</span><span className="chip">🛡️ {s.freeze}</span></div>
      </div>
      <div className="card space-y-3">
        <h2 className="font-extrabold text-g-d">Nhiệm vụ hôm nay</h2>
        <Link to="/quiz" className={`btn-p w-full ${s.daily.quiz ? '!bg-gray-300 !text-gray-600' : ''}`}>{s.daily.quiz ? '✓ Đã xong quiz hôm nay (luyện thêm)' : '▶ Quiz 5 phút'}</Link>
        {[['q', 'Hoàn thành quiz hằng ngày', s.daily.quiz, 15], ['m', 'Chơi 1 module trong mục Học', s.daily.module, 10], ['c', 'Chăm cây 3 lần', s.daily.care >= 3, 10]].map(([id, t, ok, c]) => (
          <div key={id as string} className="flex items-center gap-2 text-sm"><span>{ok ? '✅' : '⬜'}</span><span className="flex-1">{t as string}</span>
            {ok && !s.daily.claimed.includes(id as string) ? <button className="btn-a !py-1 !px-3 text-xs" onClick={() => s.claim(id as string, c as number)}>Nhận +{c as number}🪙</button> : s.daily.claimed.includes(id as string) ? <span className="text-xs text-gray-400">Đã nhận</span> : <span className="text-xs text-gray-400">+{c as number}🪙</span>}</div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Link to="/learn" className="card text-center font-bold text-g-d">📚 Trung tâm học</Link>
        <Link to="/arcade" className="card text-center font-bold text-g-d">🎮 Góc thư giãn</Link>
        <Link to="/path" className="card text-center font-bold text-g-d">🗺️ Lộ trình 30 ngày</Link>
        <Link to="/garden" className="card text-center font-bold text-g-d">🏪 Cửa hàng vườn</Link>
      </div>
    </Shell>
  );
}
