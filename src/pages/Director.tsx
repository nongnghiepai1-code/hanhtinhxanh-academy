import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store';

type Day = { d: number; st: string; at?: string };
type Row = { code: string; name: string; team: string; shift: number; off: number[]; from: string; days: Day[]; congChuan: number; congThuc: number; vang: number; chuaDu3Viec: number; phep: number; nghiTuan: number; okDays: number; score: number; eligible: boolean; rank: number; prize: number };
type Report = { month: string; daysInMonth: number; provisional: boolean; generatedAt: string; prizes: number[]; rows: Row[]; totalPrize: number };

const vnd = (n: number) => (n ? n.toLocaleString('vi-VN') + 'đ' : '');
const DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const SYM: Record<string, string> = { ok: 'X', in: 'X', miss: 'V', leave: 'P', off: 'N', pre: '-', todo: '?', '': '' };
const COLOR: Record<string, string> = { ok: '#DDEFD3', in: '#FFF0CC', miss: '#F6E4DF', leave: '#E1F2FA', off: '#EEEEEE', pre: '#FAFAFA', todo: '#FFFFFF', '': '#FFFFFF' };
const hhmm = (iso?: string) => { if (!iso) return ''; const d = new Date(new Date(iso).getTime() + 7 * 3600e3); return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`; };
const curMonth = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 7);

async function exportXlsx(r: Report) {
  const XLSX = await import('xlsx'); const [Y, M] = r.month.split('-').map(Number); const wb = XLSX.utils.book_new();
  const title = `BẢNG CHẤM CÔNG THÁNG ${String(M).padStart(2, '0')}/${Y} - CÔNG TY TNHH PHÁT TRIỂN HÀNH TINH XANH`;
  const note = r.provisional ? 'Số liệu TẠM TÍNH (tháng chưa kết thúc). Xuất lại sau ngày cuối tháng để có số chính thức.' : 'Số liệu chính thức cuối tháng.';
  const head = ['STT', 'Mã NV', 'Họ tên', 'Nhóm', 'Công chuẩn', 'Công thực tế', 'Vắng', 'Nghỉ phép', 'Nghỉ tuần', 'Chưa đủ 3 việc', 'Điểm', 'Thứ hạng', 'Đủ điều kiện thưởng', 'Thưởng (đ)', 'Ghi chú'];
  const sum: (string | number)[][] = [[title], [note], [`Xuất lúc: ${new Date(r.generatedAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`], [], head];
  r.rows.forEach((x, i) => sum.push([i + 1, x.code, x.name, x.team, x.congChuan, x.congThuc, x.vang, x.phep, x.nghiTuan, x.chuaDu3Viec, x.score, x.rank, x.eligible ? 'Có' : 'Không', x.prize, '']));
  sum.push([], ['', '', 'TỔNG', '', r.rows.reduce((t, x) => t + x.congChuan, 0), r.rows.reduce((t, x) => t + x.congThuc, 0), r.rows.reduce((t, x) => t + x.vang, 0), r.rows.reduce((t, x) => t + x.phep, 0), r.rows.reduce((t, x) => t + x.nghiTuan, 0), '', '', '', '', r.totalPrize, '']);
  const s1 = XLSX.utils.aoa_to_sheet(sum); s1['!cols'] = [6, 10, 24, 18, 11, 12, 8, 10, 10, 14, 8, 10, 18, 14, 24].map((w) => ({ wch: w })); XLSX.utils.book_append_sheet(wb, s1, 'Tổng hợp');

  const dayHead = Array.from({ length: r.daysInMonth }, (_, i) => `${i + 1}\n${DOW[new Date(Y, M - 1, i + 1).getDay()]}`);
  const det: (string | number)[][] = [[title], ['Ký hiệu: X = có công (điểm danh) · V = vắng · P = nghỉ phép · N = nghỉ tuần · - = chưa vào làm · ? = hôm nay chưa điểm danh'], [], ['STT', 'Mã NV', 'Họ tên', ...dayHead, 'Công thực tế']];
  r.rows.forEach((x, i) => det.push([i + 1, x.code, x.name, ...x.days.map((d) => SYM[d.st] ?? ''), x.congThuc]));
  const s2 = XLSX.utils.aoa_to_sheet(det); s2['!cols'] = [{ wch: 6 }, { wch: 10 }, { wch: 24 }, ...Array.from({ length: r.daysInMonth }, () => ({ wch: 4 })), { wch: 12 }]; XLSX.utils.book_append_sheet(wb, s2, 'Chấm công theo ngày');

  const tm: (string | number)[][] = [[title], ['Giờ điểm danh theo giờ Việt Nam (do máy chủ ghi nhận từ ngày bắt đầu lưu giờ; ngày cũ để trống)'], [], ['STT', 'Mã NV', 'Họ tên', ...Array.from({ length: r.daysInMonth }, (_, i) => String(i + 1))]];
  r.rows.forEach((x, i) => tm.push([i + 1, x.code, x.name, ...x.days.map((d) => hhmm(d.at))]));
  const s3 = XLSX.utils.aoa_to_sheet(tm); s3['!cols'] = [{ wch: 6 }, { wch: 10 }, { wch: 24 }, ...Array.from({ length: r.daysInMonth }, () => ({ wch: 6 }))]; XLSX.utils.book_append_sheet(wb, s3, 'Giờ điểm danh');

  const rk: (string | number)[][] = [[title.replace('BẢNG CHẤM CÔNG', 'XẾP HẠNG & THƯỞNG')], [note], [], ['Thứ hạng', 'Mã NV', 'Họ tên', 'Nhóm', 'Điểm', 'Ngày đủ 3 việc', 'Đủ điều kiện', 'Thưởng (đ)']];
  r.rows.forEach((x) => rk.push([x.rank, x.code, x.name, x.team, x.score, x.okDays, x.eligible ? 'Có' : 'Không (có ngày chưa đủ 3 việc)', x.prize]));
  rk.push([], ['', '', 'Tổng thưởng', '', '', '', '', r.totalPrize], [], ['Quy tắc: thưởng cuối tháng 500.000đ / 300.000đ / 200.000đ cho 3 người điểm cao nhất, chỉ tính người không có ngày nào chưa đủ 3 việc (điểm danh, quiz, học).']);
  const s4 = XLSX.utils.aoa_to_sheet(rk); s4['!cols'] = [10, 10, 24, 18, 8, 15, 30, 14].map((w) => ({ wch: w })); XLSX.utils.book_append_sheet(wb, s4, 'Xếp hạng & thưởng');
  XLSX.writeFile(wb, `Cham-cong-${r.month}.xlsx`);
}

export default function Director() {
  const s = useStore(); const [month, setMonth] = useState(curMonth()); const [rep, setRep] = useState<Report | null>(null); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const isDir = s.director || s.srv?.emp?.director;
  const load = async (m = month) => {
    setBusy(true); setErr('');
    try { const r = await fetch('/api/director/attendance?month=' + m, { headers: { authorization: 'Bearer ' + s.token } }); const d = await r.json(); if (r.ok) setRep(d); else { setRep(null); setErr(d.error || 'Không tải được.'); } } catch { setErr('Không kết nối được máy chủ.'); }
    setBusy(false);
  };
  useEffect(() => { if (s.token && isDir) load(); }, [s.token, isDir]);
  const kpi = useMemo(() => { if (!rep) return null; const c = rep.rows.reduce((t, x) => t + x.congChuan, 0), g = rep.rows.reduce((t, x) => t + x.congThuc, 0); return { n: rep.rows.length, rate: c ? Math.round((g / c) * 100) : 100, absent: rep.rows.filter((x) => x.vang >= 2), incomplete: rep.rows.filter((x) => !x.eligible && x.vang < 2) }; }, [rep]);
  if (!s.token || !isDir) return <div className="min-h-full flex items-center justify-center p-6"><div className="card text-center space-y-3 max-w-sm"><p className="font-black text-g-d text-xl">Mục này dành cho tài khoản Giám đốc</p><p className="text-gray-500 font-semibold">Hãy đăng nhập bằng tài khoản Giám đốc.</p><Link to="/" className="btn-p">Về trang chủ</Link></div></div>;
  const [Y, M] = month.split('-').map(Number);
  return (
    <div className="min-h-full bg-cream text-[#26372a]">
      <header className="flex flex-wrap items-center gap-3 px-5 lg:px-8 py-4 border-b border-[#EFE9D6] bg-[#FFFDF5]"><Link to="/profile" className="btn-s !py-2 text-sm">← Quay lại</Link><h1 className="text-2xl lg:text-3xl font-black text-g-d flex-1">Bảng chấm công tháng {String(M).padStart(2, '0')}/{Y}</h1></header>
      <main className="px-5 lg:px-8 py-5 space-y-5 max-w-[1500px] mx-auto">
        <div className="card flex flex-wrap items-end gap-3">
          <label className="font-bold text-sm text-gray-600">Chọn tháng<input type="month" value={month} max={curMonth()} onChange={(e) => { setMonth(e.target.value); if (e.target.value) load(e.target.value); }} className="block mt-1 rounded-2xl border-2 border-[#E1E8D6] px-4 py-2.5 font-bold outline-none focus:border-g" /></label>
          <button className="btn-s" onClick={() => load()} disabled={busy}>{busy ? 'Đang tải…' : 'Tải lại'}</button>
          <button className="btn-p" disabled={!rep || !rep.rows.length} onClick={() => rep && exportXlsx(rep)}>⬇️ Tải file Excel gửi kế toán</button>
        </div>
        {err && <div className="card text-[#B3261E] font-bold">{err}</div>}
        {rep && rep.provisional && <div className="rounded-2xl px-4 py-3 bg-[#FFF0CC] border border-[#F0DDA0] font-bold text-[#8a6410]">Tháng này chưa kết thúc nên số liệu là TẠM TÍNH. Cuối tháng hãy bấm "Tải lại" rồi tải file để có số chính thức.</div>}
        {rep && kpi && <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Số nhân viên', String(kpi.n)], ['Tỷ lệ chuyên cần', kpi.rate + '%'], ['Người vắng từ 2 ngày', String(kpi.absent.length)], ['Tổng thưởng tháng', vnd(rep.totalPrize) || '0đ']].map(([a, b]) => <div key={a} className="card !p-4"><p className="text-sm font-bold text-gray-500">{a}</p><p className="text-3xl font-black text-g-d">{b}</p></div>)}
          </div>
          <div className="card overflow-x-auto"><h3 className="font-black text-g-d text-xl mb-2">Tổng hợp công, xếp hạng và thưởng</h3>
            <table className="w-full text-sm min-w-[900px]"><thead><tr className="text-left text-gray-500 font-extrabold">{['Hạng', 'Mã', 'Họ tên', 'Nhóm', 'Công chuẩn', 'Công thực', 'Vắng', 'Phép', 'Nghỉ tuần', 'Chưa đủ 3 việc', 'Điểm', 'Thưởng'].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
              <tbody>{rep.rows.map((x) => <tr key={x.code} className={`border-t border-[#EFE9D6] ${x.prize ? 'bg-[#FFF8E1]' : ''}`}><td className="py-2 pr-3 font-black">{x.prize ? ['🥇', '🥈', '🥉'][rep.rows.filter((y) => y.prize && y.rank < x.rank).length] : x.rank}</td><td className="pr-3 font-bold">{x.code}</td><td className="pr-3 font-extrabold text-g-d">{x.name}</td><td className="pr-3">{x.team}</td><td className="pr-3">{x.congChuan}</td><td className="pr-3 font-black">{x.congThuc}</td><td className={`pr-3 font-black ${x.vang ? 'text-[#B3261E]' : ''}`}>{x.vang}</td><td className="pr-3">{x.phep}</td><td className="pr-3">{x.nghiTuan}</td><td className="pr-3">{x.chuaDu3Viec}</td><td className="pr-3 font-bold">{x.score}</td><td className="pr-3 font-black text-[#9A6B00]">{vnd(x.prize)}</td></tr>)}
                {!rep.rows.length && <tr><td colSpan={12} className="py-4 text-gray-500 font-semibold">Chưa có nhân viên nào.</td></tr>}</tbody></table>
          </div>
          <div className="card overflow-x-auto"><h3 className="font-black text-g-d text-xl mb-2">Chấm công theo ngày</h3>
            <table className="text-xs border-separate" style={{ borderSpacing: 2 }}><thead><tr><th className="text-left pr-3">Nhân viên</th>{Array.from({ length: rep.daysInMonth }, (_, i) => <th key={i} className="w-7 text-center text-gray-500">{i + 1}<br />{DOW[new Date(Y, M - 1, i + 1).getDay()]}</th>)}<th className="pl-2">Công</th></tr></thead>
              <tbody>{rep.rows.map((x) => <tr key={x.code}><td className="pr-3 font-bold whitespace-nowrap">{x.name}</td>{x.days.map((d) => <td key={d.d} title={d.at ? 'Điểm danh lúc ' + hhmm(d.at) : ''} className="w-7 h-7 text-center rounded font-black" style={{ background: COLOR[d.st] }}>{SYM[d.st]}</td>)}<td className="pl-2 font-black">{x.congThuc}</td></tr>)}</tbody></table>
            <p className="text-xs text-gray-500 font-semibold mt-2">X có công (vàng: chưa đủ 3 việc) · V vắng · P nghỉ phép · N nghỉ tuần · - chưa vào làm · ? hôm nay chưa điểm danh</p>
          </div>
          <div className="card space-y-2"><h3 className="font-black text-g-d text-xl">Gợi ý để quản lý</h3>
            <ul className="list-disc pl-5 font-semibold space-y-1 text-[15px]">
              {kpi.absent.length ? <li>Vắng từ 2 ngày: <b>{kpi.absent.map((x) => `${x.name} (${x.vang})`).join(', ')}</b>. Nên hỏi thăm lý do và bổ sung đơn nghỉ phép nếu có.</li> : <li>Không ai vắng từ 2 ngày trở lên.</li>}
              {kpi.incomplete.length > 0 && <li>Có điểm danh nhưng chưa đủ 3 việc (mất điều kiện xếp hạng thưởng): <b>{kpi.incomplete.map((x) => x.name).join(', ')}</b>.</li>}
              {rep.rows.filter((x) => x.prize).length > 0 && <li>Đang dẫn đầu và nhận thưởng: <b>{rep.rows.filter((x) => x.prize).map((x) => `${x.name} (${vnd(x.prize)})`).join(', ')}</b>.</li>}
              <li>Ngày nghỉ phép của từng người cần được nhập trong trang quản trị để không bị tính vắng.</li>
            </ul></div>
        </>}
      </main>
    </div>
  );
}
