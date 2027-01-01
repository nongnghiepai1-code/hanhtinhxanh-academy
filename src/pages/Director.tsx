import { useEffect, useMemo, useState } from 'react';
import { Ic } from '../icons';
import { Link } from 'react-router-dom';
import { useStore } from '../store';

import { exportXlsx, CA_LABEL, vnd, hhmm, curMonth, DOW, SYM, COLOR, WEBC, type Report } from '../attendance';

export default function Director() {
  const s = useStore(); const [month, setMonth] = useState(curMonth()); const [rep, setRep] = useState<Report | null>(null); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const isDir = s.director || s.srv?.emp?.director;
  const load = async (m = month) => {
    setBusy(true); setErr('');
    try { const r = await fetch('/api/director/attendance?month=' + m, { headers: { authorization: 'Bearer ' + s.token } }); const d = await r.json(); if (r.ok) setRep(d); else { setRep(null); setErr(d.error || 'Không tải được.'); } } catch { setErr('Không kết nối được máy chủ.'); }
    setBusy(false);
  };
  useEffect(() => { if (s.token && isDir) load(); }, [s.token, isDir]);
  const kpi = useMemo(() => { if (!rep) return null; const c = rep.rows.reduce((t, x) => t + x.congChuan, 0), g = rep.rows.reduce((t, x) => t + x.congThuc, 0); return { n: rep.rows.length, rate: c ? Math.round((g / c) * 100) : 100, absent: rep.rows.filter((x) => x.vang >= 2), incomplete: rep.rows.filter((x) => !x.eligible && x.vang < 2), late: rep.rows.filter((x) => x.ngoaiGio > 0) }; }, [rep]);
  if (!s.token || !isDir) return <div className="min-h-full flex items-center justify-center p-6"><div className="card text-center space-y-3 max-w-sm"><p className="font-black text-g-d text-xl">Mục này dành cho tài khoản Giám đốc</p><p className="text-gray-500 font-semibold">Hãy đăng nhập bằng tài khoản Giám đốc.</p><Link to="/" className="btn-p">Về trang chủ</Link></div></div>;
  const [Y, M] = month.split('-').map(Number);
  return (
    <div className="min-h-full bg-cream text-[#E6F5EE]">
      <header className="flex flex-wrap items-center gap-3 px-5 lg:px-8 py-4 border-b border-[#235C4C] bg-[#12302A]"><Link to="/profile" className="btn-s !py-2 text-sm">← Quay lại</Link><Link to="/leave" className="btn-a !py-2 text-sm"><Ic n="pencil" s={16} /> Đơn nghỉ phép</Link><h1 className="text-2xl lg:text-3xl font-black text-g-d flex-1">Bảng chấm công tháng {String(M).padStart(2, '0')}/{Y}</h1></header>
      <main className="px-5 lg:px-8 py-5 space-y-5 max-w-[1500px] mx-auto">
        <div className="card flex flex-wrap items-end gap-3">
          <label className="font-bold text-sm text-gray-600">Chọn tháng<input type="month" value={month} max={curMonth()} onChange={(e) => { setMonth(e.target.value); if (e.target.value) load(e.target.value); }} className="block mt-1 rounded-2xl border-2 border-[#235C4C] px-4 py-2.5 font-bold outline-none focus:border-g" /></label>
          <button className="btn-s" onClick={() => load()} disabled={busy}>{busy ? 'Đang tải…' : 'Tải lại'}</button>
          <button className="btn-p" disabled={!rep || !rep.rows.length} onClick={() => rep && exportXlsx(rep)}>Tải file Excel gửi kế toán</button>
        </div>
        {err && <div className="card text-[#FF9E94] font-bold">{err}</div>}
        {rep && rep.provisional && <div className="rounded-2xl px-4 py-3 bg-[#4A3B22] border border-[#6B5528] font-bold text-[#F7C873]">Tháng này chưa kết thúc nên số liệu là TẠM TÍNH. Cuối tháng hãy bấm "Tải lại" rồi tải file để có số chính thức.</div>}
        {rep && kpi && <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Số nhân viên', String(kpi.n)], ['Tỷ lệ chuyên cần', kpi.rate + '%'], ['Người vắng từ 2 ngày', String(kpi.absent.length)], ['Tổng thưởng tháng', vnd(rep.totalPrize) || '0đ']].map(([a, b]) => <div key={a} className="card !p-4"><p className="text-sm font-bold text-gray-500">{a}</p><p className="text-3xl font-black text-g-d">{b}</p></div>)}
          </div>
          <div className="card overflow-x-auto"><h3 className="font-black text-g-d text-xl mb-2">Tổng hợp công, xếp hạng và thưởng</h3>
            <table className="w-full text-sm min-w-[1000px]"><thead><tr className="text-left text-gray-500 font-extrabold">{['Hạng', 'Mã', 'Họ tên', 'Nhóm', 'Ca', 'Công chuẩn', 'Công thực', 'Vắng', 'Ngoài giờ', 'Phép', 'Nghỉ tuần', 'Chưa đủ 3 việc', 'Điểm', 'Thưởng'].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
              <tbody>{rep.rows.map((x) => <tr key={x.code} className={`border-t border-[#235C4C] ${x.prize ? 'bg-[#0F2B25]' : ''}`}><td className="py-2 pr-3 font-black">{x.prize ? ['1', '2', '3'][rep.rows.filter((y) => y.prize && y.rank < x.rank).length] : x.rank}</td><td className="pr-3 font-bold">{x.code}</td><td className="pr-3 font-extrabold text-g-d">{x.name}</td><td className="pr-3">{x.team}</td><td className="pr-3 whitespace-nowrap">{CA_LABEL[x.ca] || 'Cả 2 ca'}</td><td className="pr-3">{x.congChuan}</td><td className="pr-3 font-black">{x.congThuc}</td><td className={`pr-3 font-black ${x.vang ? 'text-[#FF9E94]' : ''}`}>{x.vang}</td><td className={`pr-3 font-black ${x.ngoaiGio ? 'bg-[#FF0000] text-white text-center rounded' : ''}`}>{x.ngoaiGio}</td><td className="pr-3">{x.phep}</td><td className="pr-3">{x.nghiTuan}</td><td className="pr-3">{x.chuaDu3Viec}</td><td className="pr-3 font-bold">{x.score}</td><td className="pr-3 font-black text-[#F7C873]">{vnd(x.prize)}</td></tr>)}
                {!rep.rows.length && <tr><td colSpan={12} className="py-4 text-gray-500 font-semibold">Chưa có nhân viên nào.</td></tr>}</tbody></table>
          </div>
          <div className="card overflow-x-auto"><h3 className="font-black text-g-d text-xl mb-2">Chấm công theo ngày</h3>
            <table className="text-xs border-separate" style={{ borderSpacing: 2 }}><thead><tr><th className="text-left pr-3">Nhân viên</th>{Array.from({ length: rep.daysInMonth }, (_, i) => <th key={i} className="w-7 text-center text-gray-500">{i + 1}<br />{DOW[new Date(Y, M - 1, i + 1).getDay()]}</th>)}<th className="pl-2">Công</th></tr></thead>
              <tbody>{rep.rows.map((x) => <tr key={x.code}><td className="pr-3 font-bold whitespace-nowrap">{x.name}</td>{x.days.map((d) => <td key={d.d} title={d.at ? 'Điểm danh lúc ' + hhmm(d.at) : ''} className="w-7 h-7 text-center rounded font-black" style={{ background: (WEBC[d.st] || WEBC[''])[0], color: (WEBC[d.st] || WEBC[''])[1] }}>{(d.st === 'ok' || d.st === 'in') && d.ca ? (d.ca === 'sang' ? 'S' : 'C') : SYM[d.st]}</td>)}<td className="pl-2 font-black">{x.congThuc}</td></tr>)}</tbody></table>
            <p className="text-xs text-gray-500 font-semibold mt-2">S ca sáng · C ca chiều (vàng: chưa đủ 3 việc) · ! ĐỎ điểm danh ngoài giờ, không tính công · V vắng · P nghỉ phép · N nghỉ tuần · - chưa vào làm · ? hôm nay chưa điểm danh</p>
          </div>
          <div className="card space-y-2"><h3 className="font-black text-g-d text-xl">Gợi ý để quản lý</h3>
            <ul className="list-disc pl-5 font-semibold space-y-1 text-[15px]">
              {kpi.late.length > 0 && <li className="text-[#FF9E94]">Điểm danh NGOÀI GIỜ (không tính công): <b>{kpi.late.map((x) => `${x.name} (${x.ngoaiGio} ngày)`).join(', ')}</b>. Trong file Excel các ngày này tô đỏ ở trang "Cần lưu ý".</li>}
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
