import { Hero, Act, Mood, DEFAULT_AVATAR, isAvatar } from '../hero';
import { useStore } from '../store';

export type ArenaRow = { name: string; team: string; score: number; okDays: number; me: boolean; avatar?: number[]; photo?: string; meta?: string };

const CONF = ['#FFC83D', '#E8453C', '#4FC3F7', '#8BC34A', '#FF8FA3', '#fff'];
const Pow = ({ t, c, x, y, d }: { t: string; c: string; x: string; y: string; d: number }) => (
  <div className="pow" style={{ left: x, top: y, animationDelay: `${d}s` }}>
    <svg width="74" height="52" viewBox="0 0 74 52"><polygon points="37,2 45,16 60,8 55,23 72,26 56,34 64,48 47,42 37,50 29,40 12,48 18,32 2,26 20,22 14,8 30,15" fill={c} stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" /><text x="37" y="31" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff" fontFamily="Nunito,sans-serif" stroke="#00000055" strokeWidth=".6">{t}</text></svg>
  </div>
);

function Fighter({ row, me, act, mood, flip, crown, size }: { row?: ArenaRow; me: boolean; act: Act; mood: Mood; flip?: boolean; crown?: boolean; size: number }) {
  const s = useStore();
  if (!row) return <div style={{ filter: 'grayscale(1)', opacity: 0.4 }}><Hero cfg={DEFAULT_AVATAR} act="idle" mood="think" size={size} /></div>;
  const mine = row.me;
  const cfg = mine ? s.avatar : isAvatar(row.avatar) ? row.avatar : DEFAULT_AVATAR;
  const photo = mine ? s.facePhoto || undefined : row.photo; const meta = mine ? s.faceMeta : row.meta;
  void me;
  return <Hero cfg={cfg} photo={photo} meta={meta} act={act} mood={mood} flip={flip} crown={crown} size={size} />;
}

// Đấu trường top 3: nhân vật thật của từng nhân viên giành ngôi.
export function Arena({ top, hide }: { top: ArenaRow[]; hide: boolean }) {
  const [r1, r2, r3] = top; const label = (r?: ArenaRow) => (r ? (hide && r.me ? 'Ẩn danh (bạn)' : r.name.split(' ').slice(-2).join(' ')) : 'Còn trống');
  const Plate = ({ r, c, pz }: { r?: ArenaRow; c: string; pz: string }) => <div className="absolute inset-x-0 top-8 text-center leading-tight px-1"><p className="font-black text-[13px] truncate" style={{ color: c }}>{label(r)}</p><p className="text-[11px] font-extrabold opacity-90" style={{ color: c }}>{r ? `${r.score} XP` : '—'}</p><p className="text-[11px] font-black" style={{ color: c }}>💰 {pz}</p></div>;
  const ring = (r?: ArenaRow) => (r?.me ? 'drop-shadow(0 0 6px #FFE08A)' : undefined);
  return (
    <div className="arena" style={{ height: 372 }}>
      <div className="beam" style={{ left: '8%' }} /><div className="beam" style={{ left: '62%', animationDelay: '-2s' }} />
      {Array.from({ length: 16 }, (_, i) => <i key={i} className="conf" style={{ left: `${(i * 37) % 96}%`, background: CONF[i % CONF.length], animationDelay: `${(i * 0.45) % 4.4}s`, animationDuration: `${3.6 + (i % 4) * 0.5}s` }} />)}
      <p className="absolute top-3 inset-x-0 text-center text-white/90 font-black tracking-wide text-sm">⚔️ ĐẤU TRƯỜNG TRI THỨC ⚔️</p>
      {/* bục */}
      <div className="absolute bottom-0 inset-x-3 flex items-end justify-center gap-1.5">
        <div className="relative w-[31%] rounded-t-2xl" style={{ height: 90, background: 'linear-gradient(180deg,#E3E8EE,#9AA6B2)' }}><b className="absolute -top-0 inset-x-0 text-center text-2xl font-black text-white/90" style={{ textShadow: '0 1px 2px #0006' }}>2</b><Plate r={r2} c="#2b3640" pz="300K" /></div>
        <div className="relative w-[34%] rounded-t-2xl" style={{ height: 124, background: 'linear-gradient(180deg,#FFE08A,#E5A800)' }}><b className="absolute top-0 inset-x-0 text-center text-3xl font-black text-white" style={{ textShadow: '0 1px 2px #0006' }}>1</b><Plate r={r1} c="#5a3b00" pz="500K" /></div>
        <div className="relative w-[31%] rounded-t-2xl" style={{ height: 72, background: 'linear-gradient(180deg,#E8B07C,#B26B33)' }}><b className="absolute top-0 inset-x-0 text-center text-xl font-black text-white/90" style={{ textShadow: '0 1px 2px #0006' }}>3</b><Plate r={r3} c="#fff" pz="200K" /></div>
      </div>
      {/* nhân vật đứng trên bục */}
      <div className="absolute inset-x-3 bottom-0 flex items-end justify-center gap-1.5 pointer-events-none">
        <div className="w-[31%] flex justify-center" style={{ paddingBottom: 90 }}><div className="a2" style={{ filter: ring(r2) }}><Fighter row={r2} me={!!r2?.me} act={r2 ? 'punch' : 'idle'} mood={r2 ? 'effort' : 'think'} size={74} /></div></div>
        <div className="w-[34%] flex justify-center" style={{ paddingBottom: 124 }}><div className="a1" style={{ filter: ring(r1) }}><Fighter row={r1} me={!!r1?.me} act={r1 ? 'cheer' : 'idle'} mood={r1 ? 'proud' : 'think'} crown={!!r1} size={82} /></div></div>
        <div className="w-[31%] flex justify-center" style={{ paddingBottom: 72 }}><div className="a3" style={{ filter: ring(r3) }}><Fighter row={r3} me={!!r3?.me} act={r3 ? 'punch' : 'idle'} mood={r3 ? 'effort' : 'think'} flip size={74} /></div></div>
      </div>
      {r2 && <Pow t="BỤP!" c="#E8453C" x="30%" y="38%" d={0.9} />}
      {r3 && <Pow t="CHÁT!" c="#F29A2E" x="58%" y="44%" d={2.5} />}
      <p className="absolute bottom-1 inset-x-0 text-center text-[11px] font-bold text-white/70 hidden">Thưởng cuối tháng: 500K · 300K · 200K</p>
    </div>
  );
}

// Hành trình leo hạng của chính mình + mọi người trên cùng sườn núi.
export function Climb({ rows, hide, offcut }: { rows: ArenaRow[]; hide: boolean; offcut: boolean }) {
  const s = useStore();
  const me = rows.findIndex((r) => r.me); const max = Math.max(1, ...rows.map((r) => r.score));
  const mineRow = rows[me]; const f = mineRow ? Math.min(1, mineRow.score / max) : 0;
  const ahead = me > 0 ? rows[me - 1] : undefined; const gap = ahead && mineRow ? Math.max(1, ahead.score - mineRow.score + 1) : 0;
  let act: Act = 'climb', mood: Mood = 'effort', status = 'Đang leo lên', msg = 'Học đủ mỗi ngày để leo tiếp!';
  if (offcut) { act = 'idle'; mood = 'sad'; status = 'Đang nghỉ chân'; msg = 'Bạn đã bỏ lỡ ngày học nên chưa đủ điều kiện nhận thưởng tháng này.'; }
  else if (me < 0) { act = 'idle'; mood = 'think'; status = 'Chuẩn bị xuất phát'; msg = 'Hoàn thành điểm danh + quiz + 1 module để bắt đầu leo.'; }
  else if (me === 0) { act = 'cheer'; mood = 'proud'; status = 'Đang đứng đầu!'; msg = 'Bạn đang dẫn đầu. Giữ vững mỗi ngày nhé!'; }
  else if (me <= 2) { act = 'punch'; mood = 'effort'; status = 'Đang giành ngôi đầu'; msg = `Cách hạng ${me} chỉ ${gap} XP. Cố lên!`; }
  else if (gap <= 30) { act = 'run'; mood = 'worry'; status = 'Đang bám đuổi sát nút'; msg = `Chỉ cần thêm ${gap} XP là vượt hạng ${me}.`; }
  else { msg = `Còn ${gap} XP để vượt hạng ${me}. Mỗi ngày học đủ là một bậc.`; }
  const pt = (k: number) => ({ left: `${8 + k * 70}%`, bottom: `${35.3 + k * 46.1}%` });
  return (
    <div className="card space-y-3">
      <div className="flex items-center justify-between gap-2"><b className="text-xl text-g-d">Hành trình leo hạng của bạn</b><span className="pill bg-[#DDEFD3] text-g-d whitespace-nowrap">{status}</span></div>
      <div className="relative rounded-3xl overflow-hidden" style={{ height: 250, background: 'linear-gradient(180deg,#CDEBFA 0%,#EAF7E0 60%,#B9DC9B 100%)' }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full"><path d="M0 100V62L100 4V100Z" fill="#7FB35E" /><path d="M0 100V70L100 12V100Z" fill="#5E9B45" opacity=".55" /><path d="M6 66L94 8" stroke="#fff" strokeWidth=".9" strokeDasharray="2.4 1.8" opacity=".9" /></svg>
        <div className="absolute right-[3%] top-[1%] text-4xl select-none">🏆</div><div className="absolute right-[14%] top-[2%] text-2xl select-none">🚩</div>
        {rows.map((r, i) => r.me ? null : <span key={i} className="absolute -translate-x-1/2 translate-y-1/2 rounded-full overflow-hidden border-2 border-white shadow bg-[#E8F3DE]" style={{ ...pt(Math.min(1, r.score / max)), width: 30, height: 30 }} title={r.name}><Hero cfg={isAvatar(r.avatar) ? r.avatar : DEFAULT_AVATAR} photo={r.photo} meta={r.meta} face size={30} /></span>)}
        {mineRow && <div className="absolute slope-me -translate-x-1/2" style={pt(f)}><Hero cfg={s.avatar} photo={s.facePhoto || undefined} meta={s.faceMeta} act={act} mood={mood} size={64} /></div>}
        {!mineRow && <div className="absolute" style={{ left: '8%', bottom: '8%' }}><Hero cfg={s.avatar} photo={s.facePhoto || undefined} meta={s.faceMeta} act={act} mood={mood} size={64} /></div>}
        {mineRow && <span className="absolute pill bg-white/90 text-g-d !py-0.5 text-xs shadow" style={{ ...pt(f), marginLeft: 26, marginBottom: 30 }}>{hide ? 'Bạn' : 'Bạn'} · hạng {me + 1}</span>}
      </div>
      <p className="font-bold text-g-d">{msg}</p>
      <p className="text-xs text-gray-500 font-semibold">Mỗi chấm tròn là một đồng nghiệp trên cùng sườn núi, càng gần cờ càng nhiều điểm.</p>
    </div>
  );
}
