export type Day = { d: number; st: string; at?: string; ca?: string };
export type Row = { code: string; name: string; team: string; ca: string; congSang: number; congChieu: number; ngoaiGio: number; off: number[]; from: string; days: Day[]; congChuan: number; congThuc: number; vang: number; chuaDu3Viec: number; phep: number; nghiTuan: number; okDays: number; score: number; eligible: boolean; rank: number; prize: number };
export type Report = { windows?: { sang: string[]; chieu: string[] }; month: string; daysInMonth: number; provisional: boolean; generatedAt: string; prizes: number[]; rows: Row[]; totalPrize: number };

export const vnd = (n: number) => (n ? n.toLocaleString('vi-VN') + 'đ' : '');
export const DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
export const SYM: Record<string, string> = { ok: 'X', in: 'X', out: '!', miss: 'V', leave: 'P', off: 'N', pre: '-', todo: '?', '': '' };
/** Màu ô chấm công trên giao diện tối (nền, chữ). Đỏ #FF0000 cho điểm danh ngoài giờ giữ nguyên. */
export const WEBC: Record<string, [string, string]> = { ok: ['#2A8F6E', '#FFFFFF'], in: ['#E8C14B', '#3A2A06'], miss: ['#8A4B3F', '#FFFFFF'], out: ['#FF0000', '#FFFFFF'], leave: ['#2C7FA6', '#FFFFFF'], off: ['#1B3B33', '#93B0A5'], pre: ['#12302A', '#4E6F64'], todo: ['#0F2B25', '#7E9A90'], '': ['#0F2B25', '#7E9A90'] };
export const COLOR: Record<string, string> = { ok: '#DDEFD3', in: '#FFF0CC', miss: '#F6E4DF', out: '#FF0000', leave: '#E1F2FA', off: '#EEEEEE', pre: '#FAFAFA', todo: '#FFFFFF', '': '#FFFFFF' };
export const hhmm = (iso?: string) => { if (!iso) return ''; const d = new Date(new Date(iso).getTime() + 7 * 3600e3); return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`; };
export const curMonth = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 7);

export const CA_LABEL: Record<string, string> = { sang: 'Ca sáng', chieu: 'Ca chiều', '': 'Cả 2 ca' };
const FULL = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const dmy = (Y: number, M: number, d: number) => `${String(d).padStart(2, '0')}/${String(M).padStart(2, '0')}/${Y}`;

// Dựng sổ Excel (xlsx-js-style để có màu). Tách riêng khỏi việc ghi file để kiểm thử được.
export function buildWorkbook(XLSX: any, r: Report) {
  const [Y, M] = r.month.split('-').map(Number); const wb = XLSX.utils.book_new();
  const W = r.windows || { sang: ['06:00', '08:00'], chieu: ['14:00', '16:00'] };
  const title = `BẢNG CHẤM CÔNG THÁNG ${String(M).padStart(2, '0')}/${Y} - CÔNG TY TNHH PHÁT TRIỂN HÀNH TINH XANH`;
  const note = r.provisional ? 'Số liệu TẠM TÍNH (tháng chưa kết thúc). Xuất lại sau ngày cuối tháng để có số chính thức.' : 'Số liệu chính thức cuối tháng.';
  const rule = `Quy định: ca sáng điểm danh ${W.sang[0]}–${W.sang[1]}, ca chiều ${W.chieu[0]}–${W.chieu[1]} (giờ Việt Nam, giờ do máy chủ ghi). Điểm danh ngoài giờ KHÔNG được tính công ngày đó (tô ĐỎ).`;
  const bd = { top: { style: 'thin', color: { rgb: 'BFBFBF' } }, bottom: { style: 'thin', color: { rgb: 'BFBFBF' } }, left: { style: 'thin', color: { rgb: 'BFBFBF' } }, right: { style: 'thin', color: { rgb: 'BFBFBF' } } };
  const ST = {
    title: { font: { bold: true, sz: 14, color: { rgb: '1B5E20' } } }, note: { font: { italic: true, color: { rgb: '555555' } } }, rule: { font: { bold: true, color: { rgb: '9C0006' } } },
    head: { font: { bold: true, color: { rgb: 'FFFFFF' } }, fill: { patternType: 'solid', fgColor: { rgb: '2E7D32' } }, alignment: { horizontal: 'center', vertical: 'center', wrapText: true }, border: bd },
    cell: { border: bd, alignment: { vertical: 'center' } }, num: { border: bd, alignment: { horizontal: 'center', vertical: 'center' } },
    red: { font: { bold: true, color: { rgb: 'FFFFFF' } }, fill: { patternType: 'solid', fgColor: { rgb: 'FF0000' } }, border: bd, alignment: { horizontal: 'center', vertical: 'center', wrapText: true } },
    pink: { font: { bold: true, color: { rgb: '9C0006' } }, fill: { patternType: 'solid', fgColor: { rgb: 'FFC7CE' } }, border: bd, alignment: { horizontal: 'center', vertical: 'center', wrapText: true } },
    ok: { fill: { patternType: 'solid', fgColor: { rgb: 'DDEFD3' } }, border: bd, alignment: { horizontal: 'center' } }, part: { fill: { patternType: 'solid', fgColor: { rgb: 'FFF0CC' } }, border: bd, alignment: { horizontal: 'center' } },
    leave: { fill: { patternType: 'solid', fgColor: { rgb: 'E1F2FA' } }, border: bd, alignment: { horizontal: 'center' } }, off: { fill: { patternType: 'solid', fgColor: { rgb: 'EEEEEE' } }, border: bd, alignment: { horizontal: 'center' } },
    total: { font: { bold: true }, fill: { patternType: 'solid', fgColor: { rgb: 'FFF8E1' } }, border: bd, alignment: { horizontal: 'center' } },
  } as Record<string, any>;
  type C = { v: string | number; s?: string };
  const sheet = (name: string, rows: (C | string | number | undefined)[][], cols: number[], opts: { freeze?: [number, number]; merge?: number } = {}) => {
    const ws: any = {}; let maxC = 0;
    rows.forEach((row, ri) => row.forEach((c, ci) => { if (c === undefined || c === '') return; const cell: C = typeof c === 'object' ? c : { v: c }; const t: any = { v: cell.v, t: typeof cell.v === 'number' ? 'n' : 's' }; if (cell.s) t.s = ST[cell.s]; ws[XLSX.utils.encode_cell({ r: ri, c: ci })] = t; maxC = Math.max(maxC, ci); }));
    ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: rows.length - 1, c: Math.max(maxC, cols.length - 1) } }); ws['!cols'] = cols.map((w) => ({ wch: w }));
    ws['!merges'] = [0, 1, 2].filter((i) => rows[i]?.length === 1 || (opts.merge && i < 3)).map((i) => ({ s: { r: i, c: 0 }, e: { r: i, c: Math.max(5, opts.merge || 5) } }));
    if (opts.freeze) ws['!views'] = [{ state: 'frozen', xSplit: opts.freeze[0], ySplit: opts.freeze[1] }];
    XLSX.utils.book_append_sheet(wb, ws, name); return ws;
  };
  const H = (a: string[]): C[] => a.map((v) => ({ v, s: 'head' }));
  const top = (t = title): C[][] => [[{ v: t, s: 'title' }], [{ v: note, s: 'note' }], [{ v: rule, s: 'rule' }], []];
  const sum = (k: (x: Row) => number) => r.rows.reduce((t, x) => t + k(x), 0);

  // 1. TỔNG HỢP CÔNG THÁNG (trang kế toán xem đầu tiên)
  const a1: (C | string | number)[][] = [...top(), [{ v: `Xuất lúc: ${new Date(r.generatedAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`, s: 'note' }], [],
    H(['STT', 'Mã NV', 'Họ tên', 'Nhóm', 'Ca', 'Công chuẩn\n(ngày phải đi làm)', 'Công thực tế\n(hợp lệ)', 'Công\nca sáng', 'Công\nca chiều', 'Vắng', 'Điểm danh\nNGOÀI GIỜ', 'Nghỉ phép', 'Nghỉ tuần', 'Tỷ lệ công', 'Ghi chú cho kế toán'])];
  r.rows.forEach((x, i) => {
    const rate = x.congChuan ? Math.round((x.congThuc / x.congChuan) * 100) : 100; const flag = x.ngoaiGio > 0 || x.vang > 0;
    const gc = [x.vang ? `Vắng ${x.vang} ngày` : '', x.ngoaiGio ? `Điểm danh ngoài giờ ${x.ngoaiGio} ngày (không tính công)` : ''].filter(Boolean).join('; ');
    a1.push([{ v: i + 1, s: 'num' }, { v: x.code, s: 'cell' }, { v: x.name, s: 'cell' }, { v: x.team, s: 'cell' }, { v: CA_LABEL[x.ca] || 'Cả 2 ca', s: 'num' }, { v: x.congChuan, s: 'num' }, { v: x.congThuc, s: 'num' }, { v: x.congSang, s: 'num' }, { v: x.congChieu, s: 'num' },
      { v: x.vang, s: x.vang ? 'red' : 'num' }, { v: x.ngoaiGio, s: x.ngoaiGio ? 'red' : 'num' }, { v: x.phep, s: 'num' }, { v: x.nghiTuan, s: 'num' }, { v: `${rate}%`, s: rate < 100 ? 'pink' : 'num' }, { v: gc, s: flag ? 'pink' : 'cell' }]);
  });
  a1.push([{ v: '', s: 'total' }, { v: '', s: 'total' }, { v: 'TỔNG CỘNG', s: 'total' }, { v: '', s: 'total' }, { v: '', s: 'total' }, { v: sum((x) => x.congChuan), s: 'total' }, { v: sum((x) => x.congThuc), s: 'total' }, { v: sum((x) => x.congSang), s: 'total' }, { v: sum((x) => x.congChieu), s: 'total' }, { v: sum((x) => x.vang), s: 'total' }, { v: sum((x) => x.ngoaiGio), s: 'total' }, { v: sum((x) => x.phep), s: 'total' }, { v: sum((x) => x.nghiTuan), s: 'total' }, { v: '', s: 'total' }, { v: '', s: 'total' }]);
  a1.push([], [{ v: 'Cách đọc: "Công thực tế" là số ngày điểm danh ĐÚNG khung giờ ca. Công chuẩn = số ngày phải đi làm tính đến hôm nay (đã trừ nghỉ tuần và nghỉ phép). Ô tô đỏ = cần kế toán lưu ý khi tính lương.', s: 'note' }]);
  const ws1 = sheet('Tổng hợp công', a1, [6, 10, 24, 16, 11, 16, 14, 10, 10, 8, 14, 11, 11, 11, 44], { freeze: [3, 7] }); ws1['!rows'] = [{}, {}, {}, {}, {}, {}, { hpt: 44 }];

  // 2. CHẤM CÔNG THEO NGÀY
  const dayHead = Array.from({ length: r.daysInMonth }, (_, i) => `${i + 1}\n${DOW[new Date(Y, M - 1, i + 1).getDay()]}`);
  const a2: (C | string | number)[][] = [...top(), [{ v: 'Ký hiệu: S = công ca sáng · C = công ca chiều · X = có công · ! (ĐỎ) = điểm danh ngoài giờ, không tính công · V = vắng · P = nghỉ phép · N = nghỉ tuần · - = chưa vào làm · ? = hôm nay chưa điểm danh', s: 'note' }], [], H(['STT', 'Mã NV', 'Họ tên', ...dayHead, 'Công thực', 'Vắng', 'Ngoài giờ'])];
  const symOf = (d: Day) => (d.st === 'ok' || d.st === 'in' ? (d.ca === 'sang' ? 'S' : d.ca === 'chieu' ? 'C' : 'X') : SYM[d.st] ?? '');
  const sty = (d: Day) => (d.st === 'out' ? 'red' : d.st === 'miss' ? 'pink' : d.st === 'ok' ? 'ok' : d.st === 'in' ? 'part' : d.st === 'leave' ? 'leave' : d.st === 'off' || d.st === 'pre' ? 'off' : 'num');
  r.rows.forEach((x, i) => a2.push([{ v: i + 1, s: 'num' }, { v: x.code, s: 'cell' }, { v: x.name, s: 'cell' }, ...x.days.map((d) => ({ v: symOf(d), s: sty(d) })), { v: x.congThuc, s: 'total' }, { v: x.vang, s: x.vang ? 'red' : 'num' }, { v: x.ngoaiGio, s: x.ngoaiGio ? 'red' : 'num' }]));
  sheet('Chấm công theo ngày', a2, [6, 10, 22, ...Array.from({ length: r.daysInMonth }, () => 4.5), 10, 8, 10], { freeze: [3, 7], merge: 12 });

  // 3. GIỜ ĐIỂM DANH
  const a3: (C | string | number)[][] = [...top(), [{ v: 'Giờ điểm danh theo giờ Việt Nam. Ô đỏ = ngoài khung giờ ca (không tính công). Ngày cũ chưa có giờ để trống.', s: 'note' }], [], H(['STT', 'Mã NV', 'Họ tên', ...Array.from({ length: r.daysInMonth }, (_, i) => String(i + 1))])];
  r.rows.forEach((x, i) => a3.push([{ v: i + 1, s: 'num' }, { v: x.code, s: 'cell' }, { v: x.name, s: 'cell' }, ...x.days.map((d) => ({ v: hhmm(d.at), s: d.st === 'out' ? 'red' : d.at ? 'ok' : 'num' }))]));
  sheet('Giờ điểm danh', a3, [6, 10, 22, ...Array.from({ length: r.daysInMonth }, () => 6.5)], { freeze: [3, 7], merge: 12 });

  // 4. CẦN LƯU Ý (chỉ liệt kê ngoại lệ: ngoài giờ và vắng)
  const exc: { x: Row; d: Day }[] = r.rows.flatMap((x) => x.days.filter((d) => d.st === 'out' || d.st === 'miss').map((d) => ({ x, d }))).sort((p, q) => p.d.d - q.d.d || p.x.name.localeCompare(q.x.name, 'vi'));
  const a4: (C | string | number)[][] = [...top(title.replace('BẢNG CHẤM CÔNG', 'DANH SÁCH CẦN LƯU Ý')), H(['Ngày', 'Thứ', 'Giờ điểm danh', 'Mã NV', 'Họ tên', 'Nhóm', 'Ca', 'Tình trạng', 'Xử lý công'])];
  exc.forEach(({ x, d }) => a4.push([{ v: dmy(Y, M, d.d), s: 'cell' }, { v: FULL[new Date(Y, M - 1, d.d).getDay()], s: 'cell' }, { v: d.st === 'out' ? hhmm(d.at) : '—', s: d.st === 'out' ? 'red' : 'num' }, { v: x.code, s: 'cell' }, { v: x.name, s: 'cell' }, { v: x.team, s: 'cell' }, { v: CA_LABEL[x.ca] || 'Cả 2 ca', s: 'num' }, { v: d.st === 'out' ? 'ĐIỂM DANH NGOÀI GIỜ' : 'VẮNG (không điểm danh)', s: 'red' }, { v: 'Không tính công ngày này', s: 'pink' }]));
  if (!exc.length) a4.push([{ v: 'Không có trường hợp ngoài giờ hay vắng nào trong tháng.', s: 'ok' }]);
  sheet('Cần lưu ý', a4, [12, 11, 15, 10, 24, 16, 11, 26, 26], { freeze: [0, 5] });

  // 5. NHẬT KÝ ĐIỂM DANH
  const a5: (C | string | number)[][] = [...top(title.replace('BẢNG CHẤM CÔNG', 'NHẬT KÝ ĐIỂM DANH')), H(['Ngày', 'Thứ', 'Giờ điểm danh', 'Mã NV', 'Họ tên', 'Nhóm', 'Ca', 'Kết quả', 'Học tập trong ngày'])];
  r.rows.flatMap((x) => x.days.filter((d) => d.st === 'ok' || d.st === 'in' || d.st === 'out').map((d) => ({ x, d }))).sort((p, q) => p.d.d - q.d.d || (p.d.at || '').localeCompare(q.d.at || '') || p.x.name.localeCompare(q.x.name, 'vi'))
    .forEach(({ x, d }) => a5.push([{ v: dmy(Y, M, d.d), s: 'cell' }, { v: FULL[new Date(Y, M - 1, d.d).getDay()], s: 'cell' }, { v: hhmm(d.at) || 'chưa ghi giờ', s: d.st === 'out' ? 'red' : 'num' }, { v: x.code, s: 'cell' }, { v: x.name, s: 'cell' }, { v: x.team, s: 'cell' }, { v: d.st === 'out' ? '—' : d.ca === 'sang' ? 'Ca sáng' : d.ca === 'chieu' ? 'Ca chiều' : '—', s: 'num' }, d.st === 'out' ? { v: 'NGOÀI GIỜ - không tính công', s: 'red' } : { v: 'Hợp lệ - có công', s: 'ok' }, { v: d.st === 'ok' ? 'Đủ 3 việc' : d.st === 'in' ? 'Chưa đủ 3 việc' : '—', s: d.st === 'in' ? 'part' : 'cell' }]));
  sheet('Nhật ký điểm danh', a5, [12, 11, 15, 10, 24, 16, 11, 28, 20], { freeze: [0, 5] });

  // 6. XẾP HẠNG & THƯỞNG
  const a6: (C | string | number)[][] = [...top(title.replace('BẢNG CHẤM CÔNG', 'XẾP HẠNG & THƯỞNG')), H(['Thứ hạng', 'Mã NV', 'Họ tên', 'Nhóm', 'Điểm', 'Ngày đủ 3 việc', 'Đủ điều kiện', 'Thưởng (đ)'])];
  r.rows.forEach((x) => a6.push([{ v: x.rank, s: 'num' }, { v: x.code, s: 'cell' }, { v: x.name, s: 'cell' }, { v: x.team, s: 'cell' }, { v: x.score, s: 'num' }, { v: x.okDays, s: 'num' }, { v: x.eligible ? 'Có' : 'Không (có ngày vắng/ngoài giờ/chưa đủ 3 việc)', s: x.eligible ? 'ok' : 'pink' }, { v: x.prize, s: x.prize ? 'total' : 'num' }]));
  a6.push([], [{ v: '', s: 'total' }, { v: '', s: 'total' }, { v: 'Tổng thưởng', s: 'total' }, { v: '', s: 'total' }, { v: '', s: 'total' }, { v: '', s: 'total' }, { v: '', s: 'total' }, { v: r.totalPrize, s: 'total' }], [], [{ v: 'Thưởng cuối tháng 500.000đ / 300.000đ / 200.000đ cho 3 người điểm cao nhất, chỉ tính người không có ngày vắng, ngoài giờ hay chưa đủ 3 việc.', s: 'note' }]);
  sheet('Xếp hạng & thưởng', a6, [10, 10, 24, 16, 9, 14, 40, 14]);
  return wb;
}

export async function exportXlsx(r: Report) {
  const XLSX: any = await import('xlsx-js-style'); const lib = XLSX.default?.utils ? XLSX.default : XLSX;
  lib.writeFile(buildWorkbook(lib, r), `Cham-cong-${r.month}.xlsx`);
}

// Tải báo cáo tháng (chỉ tài khoản Giám đốc) rồi xuất Excel.
export async function downloadAttendance(token: string, month = curMonth()): Promise<string> {
  const r = await fetch('/api/director/attendance?month=' + month, { headers: { authorization: 'Bearer ' + token } }); const d = await r.json();
  if (!r.ok) return d.error || 'Không tải được bảng chấm công.'; await exportXlsx(d as Report); return '';
}
