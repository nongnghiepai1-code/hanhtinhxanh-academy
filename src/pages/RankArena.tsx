import { Hero, DEFAULT_AVATAR, isAvatar } from '../hero';
import { useStore } from '../store';
import { Ic } from '../icons';

export type ArenaRow = { name: string; team: string; score: number; okDays: number; me: boolean; avatar?: number[]; photo?: string; meta?: string };

const TIER = [
  { n: 1, h: 150, ring: '#F7C873', glow: 'rgba(247,200,115,.55)', top: '#8A6A1F', bot: '#3A2C0C', txt: '#F7C873', pz: '500K', size: 86 },
  { n: 2, h: 124, ring: '#BFD3CC', glow: 'rgba(191,211,204,.4)', top: '#3F5C55', bot: '#14302A', txt: '#DDEBE6', pz: '300K', size: 70 },
  { n: 3, h: 104, ring: '#D79A62', glow: 'rgba(215,154,98,.4)', top: '#6E4524', bot: '#2A1C10', txt: '#F0C9A0', pz: '200K', size: 70 },
];

function Face({ row, size, ring, glow }: { row?: ArenaRow; size: number; ring: string; glow: string }) {
  const s = useStore();
  const wrap = { width: size, height: size, borderRadius: '50%', border: `3px solid ${ring}`, boxShadow: `0 0 18px ${glow}`, overflow: 'hidden', background: '#0F3A30' } as const;
  if (!row) return <div style={{ ...wrap, opacity: 0.35, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#5E8076' }}><Ic n="user" s={size * 0.5} /></div>;
  const mine = row.me; const cfg = mine ? s.avatar : isAvatar(row.avatar) ? row.avatar : DEFAULT_AVATAR;
  const photo = mine ? s.facePhoto || undefined : row.photo; const meta = mine ? s.faceMeta : row.meta;
  return <div style={wrap}><Hero cfg={cfg} photo={photo} meta={meta} face size={size} /></div>;
}

// Bục top 3: ảnh mặt từng nhân viên trong vòng sáng, bục tối ánh kim, không hoạt hình.
export function Arena({ top, hide }: { top: ArenaRow[]; hide: boolean }) {
  const [r1, r2, r3] = top; const rows = [r2, r1, r3]; const tiers = [TIER[1], TIER[0], TIER[2]];
  const label = (r?: ArenaRow) => (r ? (hide && r.me ? 'Ẩn danh (bạn)' : r.name.split(' ').slice(-2).join(' ')) : 'Còn trống');
  return (
    <div className="relative rounded-3xl overflow-hidden border border-[#235C4C] px-3 pt-4" style={{ background: 'radial-gradient(120% 80% at 50% 0%, #1B5A47 0%, #0F3A30 45%, #0A2A23 100%)' }}>
      <p className="text-center eyebrow !mb-0 flex items-center justify-center gap-2"><Ic n="trophy" s={16} /> Đấu trường tri thức</p>
      <div className="flex items-end justify-center gap-2 pt-2">
        {rows.map((r, i) => { const t = tiers[i]; return (
          <div key={t.n} className="flex-1 min-w-0 flex flex-col items-center" style={{ maxWidth: 140 }}>
            <div className="relative">{t.n === 1 && <span className="absolute -top-6 left-1/2 -translate-x-1/2" style={{ color: t.ring }}><Ic n="crown" s={28} fill={t.ring} /></span>}<Face row={r} size={t.size} ring={t.ring} glow={t.glow} /></div>
            <div className="w-full mt-2 rounded-t-2xl text-center px-1 pt-2" style={{ height: t.h, background: `linear-gradient(180deg, ${t.top}, ${t.bot})`, borderTop: `2px solid ${t.ring}`, boxShadow: `0 -6px 22px -10px ${t.glow}` }}>
              <b className="block text-3xl font-black leading-none" style={{ color: t.txt }}>{t.n}</b>
              <p className="font-black text-[13px] truncate mt-1" style={{ color: t.txt }}>{label(r)}</p>
              <p className="text-[12px] font-extrabold" style={{ color: t.txt, opacity: 0.9 }}>{r ? `${r.score} XP` : '—'}</p>
              <p className="text-[11px] font-black inline-flex items-center gap-1 mt-0.5" style={{ color: t.txt }}><Ic n="medal" s={13} />{t.pz}</p>
            </div>
          </div>); })}
      </div>
    </div>
  );
}

// Hành trình leo hạng: thanh tiến độ tới vị trí dẫn đầu, các đồng nghiệp là chấm tròn.
export function Climb({ rows, hide, offcut }: { rows: ArenaRow[]; hide: boolean; offcut: boolean }) {
  const s = useStore(); void hide;
  const me = rows.findIndex((r) => r.me); const max = Math.max(1, ...rows.map((r) => r.score));
  const mineRow = rows[me]; const f = mineRow ? Math.min(1, mineRow.score / max) : 0;
  const ahead = me > 0 ? rows[me - 1] : undefined; const gap = ahead && mineRow ? Math.max(1, ahead.score - mineRow.score + 1) : 0;
  let status = 'Đang leo lên', msg = 'Học đủ mỗi ngày để leo tiếp.';
  if (offcut) { status = 'Đang nghỉ chân'; msg = 'Bạn đã bỏ lỡ ngày học nên chưa đủ điều kiện nhận thưởng tháng này.'; }
  else if (me < 0) { status = 'Chuẩn bị xuất phát'; msg = 'Hoàn thành điểm danh, quiz và 1 module để bắt đầu leo.'; }
  else if (me === 0) { status = 'Đang đứng đầu'; msg = 'Bạn đang dẫn đầu. Giữ vững mỗi ngày nhé.'; }
  else if (gap <= 30) { status = 'Đang bám đuổi sát nút'; msg = `Chỉ cần thêm ${gap} XP là vượt hạng ${me}.`; }
  else msg = `Còn ${gap} XP để vượt hạng ${me}. Mỗi ngày học đủ là một bậc.`;
  return (
    <div className="card space-y-3">
      <div className="flex items-center justify-between gap-2"><b className="text-lg text-white">Hành trình leo hạng</b><span className="pill !py-1 text-xs whitespace-nowrap" style={{ background: '#143A31', color: '#47E0A0', borderColor: '#1F5A4A' }}>{status}</span></div>
      <div className="relative h-16">
        <div className="absolute left-3 right-9 top-8 h-2 rounded-full" style={{ background: '#143A31' }}><i className="block h-full rounded-full" style={{ width: `${f * 100}%`, background: 'linear-gradient(90deg,#47E0A0,#8EF5C8)' }} /></div>
        <span className="absolute right-0 top-4" style={{ color: '#F7C873' }}><Ic n="trophy" s={30} /></span>
        {rows.map((r, i) => r.me ? null : <span key={i} className="absolute -translate-x-1/2 rounded-full overflow-hidden border-2 border-[#47E0A0]/60 bg-[#143A31]" style={{ left: `calc(12px + (100% - 48px) * ${Math.min(1, r.score / max)})`, top: 20, width: 24, height: 24 }} title={r.name}><Hero cfg={isAvatar(r.avatar) ? r.avatar : DEFAULT_AVATAR} photo={r.photo} meta={r.meta} face size={24} /></span>)}
        <span className="absolute -translate-x-1/2 rounded-full overflow-hidden bg-[#143A31]" style={{ left: `calc(12px + (100% - 48px) * ${f})`, top: 8, width: 40, height: 40, border: '3px solid #47E0A0', boxShadow: '0 0 14px rgba(71,224,160,.6)' }}><Hero cfg={s.avatar} photo={s.facePhoto || undefined} meta={s.faceMeta} face size={40} /></span>
        {mineRow && <span className="absolute -translate-x-1/2 pill !py-0.5 text-[11px] whitespace-nowrap" style={{ left: `calc(12px + (100% - 48px) * ${f})`, top: -6, background: '#47E0A0', color: '#06261D', borderColor: '#47E0A0' }}>Bạn · hạng {me + 1}</span>}
      </div>
      <p className="font-bold text-g-d">{msg}</p>
      <p className="text-xs text-gray-500 font-semibold">Mỗi chấm tròn là một đồng nghiệp, càng gần cúp càng nhiều điểm.</p>
    </div>
  );
}
