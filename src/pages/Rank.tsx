import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shell } from '../ui';
import { Ic } from '../icons';
import { useStore, restoreState } from '../store';
import { Hero, MyHero, isAvatar } from '../hero';
import { Arena, Climb } from './RankArena';
import { downloadAttendance, curMonth } from '../attendance';
const Face = ({ a, p, m }: { a?: number[]; p?: string; m?: string }) => <span className="inline-block rounded-full overflow-hidden border-2 border-g-l/60 shrink-0 bg-[#143A31]">{isAvatar(a) ? <Hero cfg={a} photo={p} meta={m} face size={36} /> : <span className="block w-9 h-9" />}</span>;

type Row = { name: string; team: string; score: number; okDays: number; missed: number; eligible: boolean; me: boolean; avatar?: number[]; photo?: string; meta?: string };
const PRIZES = ['500.000đ', '300.000đ', '200.000đ'];
const DEMO: Row[] = [
  { name: 'Thu Hà (mẫu)', team: 'Kinh doanh', score: 820, okDays: 12, missed: 0, eligible: true, me: false, avatar: [0, 2, 1, 4, 3, 1, 1, 1, 1, 2] },
  { name: 'Quốc Bảo (mẫu)', team: 'Kỹ thuật', score: 790, okDays: 12, missed: 0, eligible: true, me: false, avatar: [2, 0, 0, 0, 1, 0, 2, 3, 2, 1] },
  { name: 'Mai Lan (mẫu)', team: 'CSKH', score: 740, okDays: 12, missed: 0, eligible: true, me: false, avatar: [1, 4, 3, 2, 5, 3, 3, 0, 3, 0] },
  { name: 'Văn Tài (mẫu)', team: 'Kho vận', score: 655, okDays: 11, missed: 0, eligible: true, me: false, avatar: [3, 5, 5, 3, 0, 0, 4, 2, 0, 3] },
  { name: 'Bạn (dùng thử)', team: '', score: 600, okDays: 11, missed: 0, eligible: true, me: true },
];
const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const api = (path: string, token: string, body?: unknown) => fetch(path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: body ? JSON.stringify(body) : undefined });

// Gửi tiến độ lên máy chủ mỗi khi có thay đổi; máy chủ trả lại trạng thái "ngày học" theo ca.
export function useSync() {
  const stReady = useStore((x) => x.stReady); const tk = useStore((x) => x.token);
  useEffect(() => { if (tk) void restoreState(); }, [tk]);
  const token = useStore((s) => s.token); const setSrv = useStore((s) => s.setSrv); const dayLog = useStore((s) => s.dayLog); const xp = useStore((s) => s.xp); const logout = useStore((s) => s.logout); const avatar = useStore((s) => s.avatar); const photo = useStore((s) => s.faceThumb || (s.facePhoto.length < 40000 ? s.facePhoto : '')); const meta = useStore((s) => s.faceMeta);
  const key = Object.values(dayLog).map((d) => `${+d.in}${+d.quiz}${+d.learn}`).join('') + xp;
  useEffect(() => {
    if (!token || !stReady) return;
    const days = Object.keys(dayLog).sort(); const last = dayLog[days[days.length - 1]] || { in: false, quiz: false, learn: false };
    // gộp cờ của 2 ngày lịch gần nhất để ca qua nửa đêm không bị mất
    const prev = dayLog[days[days.length - 2]] || { in: false, quiz: false, learn: false };
    const flags = { in: last.in || prev.in, quiz: last.quiz || prev.quiz, learn: last.learn || prev.learn };
    const id = setTimeout(() => { api('/api/sync', token, { v: 2, today: flags, total: xp, avatar, photo, meta }).then(async (r) => { if (r.status === 401) { logout(); return; } setSrv(await r.json()); }).catch(() => {}); }, 90000); return () => clearTimeout(id);
  }, [token, stReady, key, avatar.join(''), photo.length, meta]);
  // Ảnh cũ chưa có bản thu nhỏ: tạo một lần để gửi lên máy chủ (bảng xếp hạng cần bản nhỏ).
  const facePhoto = useStore((x) => x.facePhoto); const faceThumb = useStore((x) => x.faceThumb);
  useEffect(() => { if (!token || !facePhoto || faceThumb) return; const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 160; c.getContext('2d')!.drawImage(im, 0, 0, 160, 160); const t = c.toDataURL('image/jpeg', 0.8); if (t.length < 40000) useStore.setState({ faceThumb: t }); }; im.src = facePhoto; }, [token, facePhoto, faceThumb]);
  useEffect(() => { if (token) api('/api/me', token).then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) { setSrv(d); useStore.getState().applyProfile(d.emp); } }).catch(() => {}); }, [token]);
}

function ExportAttendance({ token }: { token: string }) {
  const canDl = useStore((x) => x.director || !!x.srv?.emp?.director); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  return <div className="space-y-1"><button className="btn-a w-full" disabled={busy || !canDl} title={canDl ? undefined : 'Chỉ Giám đốc và Kế toán được tải'} onClick={async () => { setBusy(true); setMsg(''); setMsg(await downloadAttendance(token).catch(() => 'Không kết nối được máy chủ.')); setBusy(false); }}>{busy ? 'Đang tạo file…' : `⬇️ Tải bảng chấm công gửi kế toán tính lương tháng ${Number(curMonth().slice(5))}/${curMonth().slice(0, 4)}`}</button>{msg && <p className="text-coral text-sm font-bold">{msg}</p>}{!canDl && <p className="text-xs text-amber font-bold">🔒 Chỉ Giám đốc và Kế toán được tải file này. Bà con xem bảng chấm công ở nút bên trên.</p>}<p className="text-xs text-gray-500 font-semibold">Tháng này, có ngày giờ điểm danh từng người. Chọn tháng khác ở mục "Bảng chấm công" trong Hồ sơ.</p></div>;
}
export default function Rank() {
  const s = useStore(); const srv = s.srv; const [rows, setRows] = useState<Row[] | null>(null); const [err, setErr] = useState(false);
  useEffect(() => { if (!s.token) return; const id = setTimeout(() => api('/api/leaderboard', s.token).then((r) => r.json()).then((d) => setRows(d.rows)).catch(() => setErr(true)), 800); return () => clearTimeout(id); }, [s.token, srv?.score, srv?.day?.xp]);
  if (!s.token) return (
    <Shell bare><div className="pt-4"><p className="eyebrow">Giải đấu tháng</p><h1 className="text-[34px] font-black text-g-d leading-tight">Xếp hạng</h1></div>
      <div className="rounded-3xl p-4 flex items-center gap-3 border border-[#6B5528]" style={{ background: '#4A3B22' }}><span className="text-5xl">🏆</span><div><p className="text-sm font-extrabold text-[#F7C873]">Thưởng cuối tháng</p><p className="text-lg font-black text-[#F7C873] leading-snug">🥇 500.000đ · 🥈 300.000đ · 🥉 200.000đ</p></div></div>
      <Arena top={DEMO.slice(0, 3)} hide={false} />
      <Climb rows={DEMO} hide={false} offcut={false} />
      <p className="text-center text-xs font-bold text-gray-500">Hình minh họa với dữ liệu mẫu. Khi đăng nhập, đấu trường dùng nhân vật thật của đồng nghiệp.</p>
      <div className="card space-y-3 text-center"><p className="font-bold">Bạn đang ở chế độ dùng thử nên không có điểm thi đấu.</p><p className="text-gray-500 font-semibold text-sm">Đăng nhập bằng mã nhân viên do quản lý cấp để điểm danh và tham gia xếp hạng.</p><button className="btn-p w-full" onClick={() => s.logout()}>Đăng nhập bằng mã nhân viên</button></div>
    </Shell>);
  const d = srv?.day; const steps: [string, boolean][] = [['Điểm danh', !!d?.in], ['Quiz hằng ngày', !!d?.quiz], ['Học 1 module', !!d?.learn]]; const ok = !!(d?.in && d?.quiz && d?.learn);
  const eligible = (rows || []).filter((r) => r.eligible); const rest = (rows || []).filter((r) => !r.eligible); const myRank = eligible.findIndex((r) => r.me);
  const cal = srv?.cal || {}; const dim = srv ? new Date(Number(srv.month.slice(0, 4)), Number(srv.month.slice(5, 7)), 0).getDate() : 30;
  const cellCls = (st?: string, n?: number) => st === 'ok' ? 'bg-g text-white' : st === 'miss' ? 'bg-[#4A2626] text-[#F2B5A8]' : st === 'off' ? 'bg-[#16404A] text-[#5b7289]' : st === 'part' ? 'border-2 border-g text-g-d bg-[#4A3B22]' : st === 'todo' ? 'border-2 border-g text-g-d' : 'bg-[#143A31] text-gray-400';
  return (
    <Shell bare>
      <div className="pt-4"><p className="eyebrow">Giải đấu tháng {srv?.month.slice(5)}/{srv?.month.slice(0, 4)}</p><h1 className="text-[34px] font-black text-g-d leading-tight">Xếp hạng</h1></div>
      <div className="rounded-3xl p-4 flex items-center gap-3 border border-[#6B5528]" style={{ background: '#4A3B22' }}>
        <MyHero act="idle" mood={ok ? 'proud' : 'cool'} size={52} /><div><p className="text-lg font-black text-[#F7C873] leading-snug">🥇 500K · 🥈 300K · 🥉 200K cuối tháng 🏆</p><p className="font-semibold text-[#F7C873] text-sm">Chỉ tính người học đủ mọi ngày làm việc trong tháng, theo ca của riêng bạn. Điểm danh mỗi ngày được +20 điểm.</p></div>
      </div>
      {rows && <Arena top={eligible.slice(0, 3)} hide={!!s.settings.hideRank} />}
      {rows && <Climb rows={eligible} hide={!!s.settings.hideRank} offcut={!!srv && srv.missed > 0} />}
      <div className="card space-y-3">
        <div className="flex items-center justify-between"><b className="text-xl text-g-d">Ngày học hôm nay</b><span className={`pill ${srv?.offToday ? 'bg-[#16404A] text-[#5b7289]' : ok ? 'bg-[#143A31] text-g-d' : 'bg-[#4A2626] text-coral'}`}>{srv?.offToday ? 'Ngày nghỉ' : ok ? 'Đã tính điểm' : 'Chưa tính điểm'}</span></div>
        {srv?.offToday ? <p className="font-semibold text-gray-600">Hôm nay là ngày nghỉ theo lịch ca của bạn nên không bắt buộc. Bạn vẫn có thể học để lấy XP.</p> : <>
          <div className="grid grid-cols-3 gap-2">{steps.map(([n, v]) => <div key={n} className={`rounded-2xl p-3 text-center font-extrabold text-sm ${v ? 'bg-[#143A31] text-g-d' : 'bg-[#143A31] text-gray-500'}`}><Ic n={v ? 'check' : 'clock'} s={22} /><p className="mt-1">{n}</p></div>)}</div>
          {!d?.in ? <button className="btn-p w-full" onClick={() => s.checkIn()}><Ic n="check" s={22} />Điểm danh ngay</button> : !d?.quiz ? <Link to="/quiz" className="btn-p w-full">Làm quiz hằng ngày</Link> : !d?.learn ? <Link to="/learn" className="btn-a w-full">Chọn 1 module để học</Link> : <p className="text-center font-bold text-g-d">Xong! Điểm hôm nay đã được tính vào giải.</p>}</>}
        <p className="text-xs text-gray-500">Ngày học tính 24 giờ từ giờ vào ca của bạn, nên ca tối hay ca đêm không bị cắt ở 0 giờ.</p>
      </div>
      <div className="card space-y-3">
        <div className="flex items-center justify-between"><b className="text-xl text-g-d">Lịch tháng này</b><span className="font-bold text-gray-500">{srv?.ok ?? 0} ngày đủ</span></div>
        <div className="grid grid-cols-7 gap-1.5">{Array.from({ length: dim }, (_, i) => <div key={i} className={`aspect-square rounded-xl flex items-center justify-center text-sm font-extrabold ${cellCls(cal[i + 1])}`}>{i + 1}</div>)}</div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-bold text-gray-500"><span><i className="inline-block w-3 h-3 rounded bg-g mr-1" />Đủ</span><span><i className="inline-block w-3 h-3 rounded bg-[#4A2626] mr-1" />Bỏ lỡ</span><span><i className="inline-block w-3 h-3 rounded bg-[#16404A] mr-1" />Nghỉ / phép</span></div>
        <p className="text-sm font-bold">{!srv ? '' : srv.missed === 0 ? <span className="text-g-d">Bạn đang đủ điều kiện nhận thưởng. Điểm tháng: {srv.score} XP{myRank >= 0 ? ` · hạng ${myRank + 1}${myRank < 3 ? ` · dự kiến nhận ${PRIZES[myRank]}` : ''}` : ''}</span> : <span className="text-coral">Bạn đã bỏ lỡ {srv.missed} ngày nên không còn điều kiện nhận thưởng tháng này. Nếu có lý do chính đáng, nhờ quản lý ghi nhận ngày nghỉ phép.</span>}</p>
      </div>
      <div className="card space-y-2">
        <b className="text-xl text-g-d">Bảng xếp hạng nhân viên</b>
        <Link to="/attendance" className="btn-s !py-2 text-sm inline-block">📋 Xem bảng chấm công của mọi người</Link>
        {(s.director || srv?.emp?.director) && <ExportAttendance token={s.token} />}
        {err && <p className="text-coral text-sm font-bold">Không tải được bảng xếp hạng.</p>}
        {!rows && !err && <p className="text-gray-500 font-semibold">Đang tải…</p>}
        {rows && eligible.length === 0 && <p className="text-gray-500 font-semibold">Chưa có ai đủ điều kiện.</p>}
        {eligible.map((r, i) => <div key={r.name + i} className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 ${r.me ? 'bg-[#143A31] ring-2 ring-g' : i === 0 ? 'bg-[#4A3B22]' : ''}`}><span className="w-8 text-center text-xl font-black">{['🥇', '🥈', '🥉'][i] ?? i + 1}</span><Face a={r.avatar} p={r.photo} m={r.meta} /><div className="flex-1 min-w-0"><p className="font-extrabold text-g-d truncate">{s.settings.hideRank && r.me ? 'Ẩn danh (bạn)' : r.name}</p><p className="text-xs text-gray-500 font-semibold">{r.team} · {r.okDays} ngày đủ</p></div><b className="text-g-d">{r.score} XP</b></div>)}
        {rest.length > 0 && <><p className="eyebrow pt-2">Chưa đủ điều kiện nhận thưởng</p>{rest.map((r, i) => <div key={r.name + i} className={`flex items-center gap-3 px-3 py-2 opacity-70 ${r.me ? 'font-black' : ''}`}><span className="w-8 text-center">–</span><div className="flex-1"><p className="font-bold truncate">{r.name}{r.me ? ' (bạn)' : ''}</p><p className="text-xs">{r.team} · bỏ lỡ {r.missed} ngày</p></div><span className="font-bold">{r.score} XP</span></div>)}</>}
      </div>
    </Shell>
  );
}
