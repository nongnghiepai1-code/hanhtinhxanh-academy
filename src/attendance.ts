export type Day = { d: number; st: string; at?: string };
export type Row = { code: string; name: string; team: string; shift: number; off: number[]; from: string; days: Day[]; congChuan: number; congThuc: number; vang: number; chuaDu3Viec: number; phep: number; nghiTuan: number; okDays: number; score: number; eligible: boolean; rank: number; prize: number };
export type Report = { month: string; daysInMonth: number; provisional: boolean; generatedAt: string; prizes: number[]; rows: Row[]; totalPrize: number };

export const vnd = (n: number) => (n ? n.toLocaleString('vi-VN') + 'đ' : '');
export const DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
export const SYM: Record<string, string> = { ok: 'X', in: 'X', miss: 'V', leave: 'P', off: 'N', pre: '-', todo: '?', '': '' };
export const COLOR: Record<string, string> = { ok: '#DDEFD3', in: '#FFF0CC', miss: '#F6E4DF', leave: '#E1F2FA', off: '#EEEEEE', pre: '#FAFAFA', todo: '#FFFFFF', '': '#FFFFFF' };
export const hhmm = (iso?: string) => { if (!iso) return ''; const d = new Date(new Date(iso).getTime() + 7 * 3600e3); return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`; };
export const curMonth = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 7);

export async function exportXlsx(r: Report) {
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
  const FULL = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  const log: (string | number)[][] = [[title.replace('BẢNG CHẤM CÔNG', 'NHẬT KÝ ĐIỂM DANH')], ['Mỗi dòng là một lần điểm danh. Giờ theo giờ Việt Nam do máy chủ ghi nhận; ngày cũ chưa có giờ ghi "chưa ghi giờ".'], [], ['Ngày', 'Thứ', 'Giờ điểm danh', 'Mã NV', 'Họ tên', 'Nhóm', 'Tình trạng trong ngày']];
  r.rows.flatMap((x) => x.days.filter((d) => d.st === 'ok' || d.st === 'in').map((d) => ({ x, d }))).sort((p, q) => p.d.d - q.d.d || (p.d.at || '').localeCompare(q.d.at || '') || p.x.name.localeCompare(q.x.name, 'vi'))
    .forEach(({ x, d }) => log.push([`${String(d.d).padStart(2, '0')}/${String(M).padStart(2, '0')}/${Y}`, FULL[new Date(Y, M - 1, d.d).getDay()], hhmm(d.at) || 'chưa ghi giờ', x.code, x.name, x.team, d.st === 'ok' ? 'Đủ 3 việc' : 'Chưa đủ 3 việc']));
  r.rows.flatMap((x) => x.days.filter((d) => d.st === 'miss').map((d) => ({ x, d }))).forEach(({ x, d }) => log.push([`${String(d.d).padStart(2, '0')}/${String(M).padStart(2, '0')}/${Y}`, FULL[new Date(Y, M - 1, d.d).getDay()], 'VẮNG', x.code, x.name, x.team, 'Không điểm danh']));
  const s5 = XLSX.utils.aoa_to_sheet(log); s5['!cols'] = [12, 11, 16, 10, 24, 18, 22].map((w) => ({ wch: w })); XLSX.utils.book_append_sheet(wb, s5, 'Nhật ký điểm danh');
  XLSX.writeFile(wb, `Cham-cong-${r.month}.xlsx`);
}


// Tải báo cáo tháng (chỉ tài khoản Giám đốc) rồi xuất Excel.
export async function downloadAttendance(token: string, month = curMonth()): Promise<string> {
  const r = await fetch('/api/director/attendance?month=' + month, { headers: { authorization: 'Bearer ' + token } }); const d = await r.json();
  if (!r.ok) return d.error || 'Không tải được bảng chấm công.'; await exportXlsx(d as Report); return '';
}
