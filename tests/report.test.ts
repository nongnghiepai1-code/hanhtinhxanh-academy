// Kiểm tra file Excel: có đủ trang, số liệu đúng, ô ngoài giờ/vắng tô ĐỎ.
import assert from 'node:assert/strict';
import * as X from 'xlsx-js-style';
import { buildWorkbook, type Report } from '../src/attendance';
const XLSX: any = (X as any).default?.utils ? (X as any).default : X;
const days = (spec: Record<number, [string, string?, string?]>, n = 31) => Array.from({ length: n }, (_, i) => { const s = spec[i + 1]; return s ? { d: i + 1, st: s[0], at: s[1], ca: s[2] } : { d: i + 1, st: i + 1 > 5 ? '' : 'off' }; });
const row = (o: any) => ({ code: 'nv', name: 'A', team: 'KD', ca: 'sang', congSang: 0, congChieu: 0, ngoaiGio: 0, vang: 0, chuaDu3Viec: 0, phep: 0, nghiTuan: 0, okDays: 0, score: 0, eligible: true, rank: 1, prize: 0, congChuan: 0, congThuc: 0, ...o });
const rep: Report = { month: '2026-12', daysInMonth: 31, provisional: false, generatedAt: new Date().toISOString(), prizes: [5e5, 3e5, 2e5], totalPrize: 5e5,
  rows: [
    row({ code: 'nv001', name: 'Lan', ca: 'sang', congChuan: 3, congThuc: 2, congSang: 2, ngoaiGio: 1, days: days({ 1: ['ok', '2026-11-30T23:30:00Z', 'sang'], 2: ['out', '2026-12-02T02:10:00Z'], 3: ['ok', '2026-12-02T23:45:00Z', 'sang'] }), rank: 1, prize: 5e5 }),
    row({ code: 'nv002', name: 'Hùng', ca: 'chieu', congChuan: 2, congThuc: 1, congChieu: 1, vang: 1, days: days({ 1: ['ok', '2026-12-01T07:30:00Z', 'chieu'], 2: ['miss'] }), rank: 2, eligible: false }),
  ] as any };
const wb = XLSX.utils.book_append_sheet ? buildWorkbook(XLSX, rep) : null as any;
assert.deepEqual(wb.SheetNames, ['Tổng hợp công', 'Chấm công theo ngày', 'Giờ điểm danh', 'Cần lưu ý', 'Nhật ký điểm danh', 'Xếp hạng & thưởng']);
const at = (sh: string, a: string) => wb.Sheets[sh][a];
const find = (sh: string, text: string) => Object.entries<any>(wb.Sheets[sh]).find(([k, c]) => k[0] !== '!' && c.v === text);
const red = (c: any) => c?.s?.fill?.fgColor?.rgb === 'FF0000' || c?.s?.fill?.fgColor?.rgb === 'FFC7CE';
// Tổng hợp: dòng của Lan có ngoài giờ = 1 và tô đỏ; tổng cộng đúng
const hdr = find('Tổng hợp công', 'STT')![0]; const r0 = Number(hdr.slice(1));
const lan = (col: string) => at('Tổng hợp công', col + (r0 + 1)); const hung = (col: string) => at('Tổng hợp công', col + (r0 + 2));
assert.equal(lan('C').v, 'Lan'); assert.equal(lan('G').v, 2); assert.equal(lan('K').v, 1); assert.ok(red(lan('K')), 'ô ngoài giờ của Lan phải đỏ');
assert.equal(lan('J').v, 0); assert.ok(!red(lan('J')), 'không vắng thì không đỏ');
assert.equal(hung('J').v, 1); assert.ok(red(hung('J')), 'ô vắng của Hùng phải đỏ');
assert.equal(lan('N').v, '67%'); assert.equal(hung('N').v, '50%');
assert.equal(at('Tổng hợp công', 'G' + (r0 + 3)).v, 3); assert.equal(at('Tổng hợp công', 'K' + (r0 + 3)).v, 1);
// Cần lưu ý: có 2 dòng (1 ngoài giờ + 1 vắng) và tô đỏ
const hx = Number(find('Cần lưu ý', 'Ngày')![0].slice(1));
const excRows = [1, 2].map((k) => ({ st: at('Cần lưu ý', 'H' + (hx + k)), time: at('Cần lưu ý', 'C' + (hx + k)) }));
const outRow = excRows.find((e) => e.st.v === 'ĐIỂM DANH NGOÀI GIỜ')!; const missRow = excRows.find((e) => /VẮNG/.test(e.st.v))!;
assert.ok(outRow && missRow, 'phải có 1 dòng ngoài giờ và 1 dòng vắng'); assert.ok(red(outRow.st) && red(missRow.st));
assert.equal(outRow.time.v, '09:10'); // 02:10Z = 09:10 giờ VN
assert.equal(at('Cần lưu ý', 'H' + (hx + 3)), undefined, 'không có dòng thừa');
// Chấm công theo ngày: S/C/!/V
const hd = Number(find('Chấm công theo ngày', 'STT')![0].slice(1));
assert.equal(at('Chấm công theo ngày', 'D' + (hd + 1)).v, 'S'); assert.equal(at('Chấm công theo ngày', 'E' + (hd + 1)).v, '!'); assert.ok(red(at('Chấm công theo ngày', 'E' + (hd + 1))));
assert.equal(at('Chấm công theo ngày', 'D' + (hd + 2)).v, 'C'); assert.equal(at('Chấm công theo ngày', 'E' + (hd + 2)).v, 'V');
// Giờ điểm danh: 23:30Z = 06:30 giờ VN
assert.equal(at('Giờ điểm danh', 'D' + (Number(find('Giờ điểm danh', 'STT')![0].slice(1)) + 1)).v, '06:30');
// Nhật ký: 3 dòng điểm danh của Lan + 1 của Hùng, dòng ngoài giờ ghi rõ
const nk = Object.values<any>(wb.Sheets['Nhật ký điểm danh']).map((c) => c.v);
assert.ok(nk.includes('NGOÀI GIỜ - không tính công')); assert.equal(nk.filter((v) => v === 'Hợp lệ - có công').length, 3);
// Ghi và đọc lại được file .xlsx thật
const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }); assert.ok(buf.length > 4000);
const back = XLSX.read(buf, { type: 'buffer' }); assert.equal(back.SheetNames.length, 6);
console.log('report.test: tất cả đạt');
