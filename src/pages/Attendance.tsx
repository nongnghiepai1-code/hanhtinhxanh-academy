import { useEffect, useMemo, useState } from 'react';
import { Ic } from '../icons';
import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { CA_LABEL, hhmm, curMonth, DOW, SYM, COLOR, WEBC, type Report } from '../attendance';

// Bảng chấm công chung: ai cũng xem được của tất cả để tự soát và nhắc đồng nghiệp.
export default function Attendance() {
  const s = useStore(); const [month, setMonth] = useState(curMonth()); const [rep, setRep] = useState<(Report & { me?: string }) | null>(null); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const load = async (m = month) => {
    setBusy(true); setErr('');
    try { const r = await fetch('/api/attendance?month=' + m, { headers: { authorization: 'Bearer ' + s.token } }); const d = await r.json(); if (r.ok) setRep(d); else { setRep(null); setErr(d.error || 'Không tải được.'); } } catch { setErr('Không kết nối được máy chủ.'); }
    setBusy(false);
  };
  useEffect(() => { if (s.token) load(); }, [s.token]);
  const myCode = rep?.me || "";
  const rows = useMemo(() => (rep ? [...rep.rows].sort((a, b) => Number(b.code === myCode) - Number(a.code === myCode) || a.name.localeCompare(b.name, 'vi')) : []), [rep, myCode]);
  if (!s.token) return <div className="min-h-full flex items-center justify-center p-6"><div className="card text-center space-y-3 max-w-sm"><p className="font-black text-g-d text-xl">Hãy đăng nhập để xem bảng chấm công</p><Link to="/" className="btn-p">Về trang chủ</Link></div></div>;
  const [Y, M] = month.split('-').map(Number);
  return (
    <div className="min-h-full bg-cream text-[#E6F5EE]">
      <header className="flex flex-wrap items-center gap-3 px-5 lg:px-8 py-4 border-b border-[#235C4C] bg-[#12302A]"><Link to="/rank" className="btn-s !py-2 text-sm">← Quay lại</Link><h1 className="text-2xl lg:text-3xl font-black text-g-d flex-1">Bảng chấm công chung tháng {String(M).padStart(2, '0')}/{Y}</h1></header>
      <main className="px-5 lg:px-8 py-5 space-y-5 max-w-[1500px] mx-auto">
        <div className="card flex flex-wrap items-end gap-3">
          <label className="font-bold text-sm text-gray-600">Chọn tháng<input type="month" value={month} max={curMonth()} onChange={(e) => { setMonth(e.target.value); if (e.target.value) load(e.target.value); }} className="block mt-1 rounded-2xl border-2 border-[#235C4C] px-4 py-2.5 font-bold outline-none focus:border-g" /></label>
          <button className="btn-s" onClick={() => load()} disabled={busy}>{busy ? 'Đang tải…' : 'Tải lại'}</button>
          <p className="text-sm font-semibold text-gray-500 flex-1 min-w-[220px]">Mọi người cùng xem được bảng này để tự soát công của mình và nhắc nhau điểm danh đúng giờ.</p>
        </div>
        {err && <div className="card text-[#FF9E94] font-bold">{err}</div>}
        {rep && rep.provisional && <div className="rounded-2xl px-4 py-3 bg-[#4A3B22] border border-[#6B5528] font-bold text-[#F7C873]">Tháng này chưa kết thúc nên số liệu là TẠM TÍNH.</div>}
        {rep && <>
          <div className="card overflow-x-auto"><h3 className="font-black text-g-d text-xl mb-2">Chấm công theo ngày</h3>
            <table className="text-xs border-separate" style={{ borderSpacing: 2 }}><thead><tr><th className="text-left pr-3">Nhân viên</th>{Array.from({ length: rep.daysInMonth }, (_, i) => <th key={i} className="w-7 text-center text-gray-500">{i + 1}<br />{DOW[new Date(Y, M - 1, i + 1).getDay()]}</th>)}<th className="pl-2">Công</th></tr></thead>
              <tbody>{rows.map((x) => <tr key={x.code} className={x.code === myCode ? 'bg-[#143A31]' : ''}><td className="pr-3 font-bold whitespace-nowrap">{x.name}{x.code === myCode && <span className="ml-1 text-[10px] bg-g text-white rounded px-1 py-0.5">Bạn</span>}</td>{x.days.map((d) => <td key={d.d} title={d.at ? 'Điểm danh lúc ' + hhmm(d.at) : ''} className="w-7 h-7 text-center rounded font-black" style={{ background: (WEBC[d.st] || WEBC[''])[0], color: (WEBC[d.st] || WEBC[''])[1] }}>{(d.st === 'ok' || d.st === 'in') && d.ca ? (d.ca === 'sang' ? 'S' : 'C') : SYM[d.st]}</td>)}<td className="pl-2 font-black">{x.congThuc}</td></tr>)}
                {!rows.length && <tr><td className="py-3 text-gray-500 font-semibold">Chưa có dữ liệu.</td></tr>}</tbody></table>
            <p className="text-xs text-gray-500 font-semibold mt-2">S ca sáng · C ca chiều (vàng: chưa đủ 3 việc) · ! ĐỎ điểm danh ngoài giờ, không tính công · V vắng · P nghỉ phép · N nghỉ tuần · - chưa vào làm · ? hôm nay chưa điểm danh</p>
          </div>
          <div className="card overflow-x-auto"><h3 className="font-black text-g-d text-xl mb-2">Tổng hợp tháng</h3>
            <table className="w-full text-sm min-w-[720px]"><thead><tr className="text-left text-gray-500 font-extrabold">{['Họ tên', 'Ca', 'Công chuẩn', 'Công thực', 'Vắng', 'Ngoài giờ', 'Phép', 'Chưa đủ 3 việc'].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
              <tbody>{rows.map((x) => <tr key={x.code} className={`border-t border-[#235C4C] ${x.code === myCode ? 'bg-[#143A31]' : ''}`}><td className="py-2 pr-3 font-extrabold text-g-d">{x.name}</td><td className="pr-3 whitespace-nowrap">{CA_LABEL[x.ca] || 'Cả 2 ca'}</td><td className="pr-3">{x.congChuan}</td><td className="pr-3 font-black">{x.congThuc}</td><td className={`pr-3 font-black ${x.vang ? 'text-[#FF9E94]' : ''}`}>{x.vang}</td><td className={`pr-3 font-black ${x.ngoaiGio ? 'bg-[#FF0000] text-white text-center rounded' : ''}`}>{x.ngoaiGio}</td><td className="pr-3">{x.phep}</td><td className="pr-3">{x.chuaDu3Viec}</td></tr>)}</tbody></table>
          </div>
        </>}
      </main>
    </div>
  );
}
