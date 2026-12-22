// Quy tắc giờ điểm danh theo ca. Giờ tính theo múi giờ Việt Nam (UTC+7).
export type Ca = 'sang' | 'chieu';
export const WINDOWS: Record<Ca, [number, number]> = { sang: [6 * 60, 8 * 60], chieu: [14 * 60, 16 * 60] }; // phút trong ngày, gồm cả hai đầu mút
export const CA_NAME: Record<Ca, string> = { sang: 'Ca sáng 06:00–08:00', chieu: 'Ca chiều 14:00–16:00' };

// Số phút kể từ 0 giờ (giờ Việt Nam) của một thời điểm.
export const vnMinutes = (t: Date | number) => { const d = new Date((typeof t === 'number' ? t : t.getTime()) + 7 * 3600e3); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
export const hhmmOf = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

// Phán định một lần điểm danh. `ca` là ca được phân cho nhân viên; để trống nghĩa là được vào cả hai ca.
export function judge(ca: Ca | undefined, min: number): { ok: boolean; ca?: Ca; reason: string } {
  const allowed: Ca[] = ca ? [ca] : ['sang', 'chieu'];
  for (const c of allowed) { const [a, b] = WINDOWS[c]; if (min >= a && min <= b) return { ok: true, ca: c, reason: '' }; }
  const names = allowed.map((c) => CA_NAME[c]).join(' hoặc ');
  return { ok: false, reason: `Điểm danh lúc ${hhmmOf(min)} là ngoài giờ (${names}) nên không được tính công hôm nay.` };
}
// Suy ra ca từ giờ điểm danh cũ (bản ghi chưa lưu ca).
export const caFromMinutes = (min: number): Ca => (min < 12 * 60 ? 'sang' : 'chieu');
