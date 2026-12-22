import type { Row } from './util';
// Giá lẻ công bố, chỉ lấy các sản phẩm mà web và bảng báo giá nội bộ trùng khớp.
const P: [string, number, string][] = [
  ['Magie Bo Kẽm', 80000, 'gói 1kg'], ['Kalibo', 130000, 'chai 500ml'], ['Canxibo', 130000, 'chai 500ml'], ['Trichoderma Bột', 80000, 'gói 1kg'],
  ['NPK 30-10-10', 160000, 'hũ 1kg'], ['NPK 10-60-10+TE', 160000, 'gói 1kg'], ['MKP 0-52-34', 150000, 'gói 1kg'], ['Đạm Cá', 360000, 'can 5 lít'],
  ['Rooting Extra', 110000, 'chai 500ml'], ['Combimix', 25000, 'gói 250g'], ['Lân 86', 160000, 'gói 1kg'], ['Amino Rong Biển', 100000, 'chai 500ml'],
  ['NPK 20-20-20 (Siêu Lớn Trái)', 160000, 'hũ 1kg'], ['Trichoderma Nước', 150000, 'chai 1 lít'], ['Nano Đồng', 130000, 'chai 500ml'],
];
const vnd = (n: number) => n.toLocaleString('vi-VN').replace(/,/g, '.') + 'đ';
const near = (n: number): string[] => { const s = new Set<string>(); for (const k of [0.5, 2, 1.25, 0.75, 1.5, 0.9, 1.1]) { const v = Math.round((n * k) / 5000) * 5000; if (v !== n && v > 0) s.add(vnd(v)); if (s.size === 3) break; } return [...s]; };
const rows: Row[] = [];

// 1) Giá lẻ từng sản phẩm
for (const [n, p, u] of P) { const w = near(p); rows.push(['pricing', 'all', 1, `Giá lẻ tham khảo của ${n} (${u}) là bao nhiêu?`, vnd(p), w[0], w[1], w[2], `${n} ${u} giá lẻ tham khảo ${vnd(p)}.`]); }

// 2) Tính tiền nhiều gói
const QTY: [number, number][] = [[0, 3], [1, 2], [2, 4], [3, 5], [4, 2], [5, 3], [6, 4], [7, 2], [8, 3], [9, 10], [10, 2], [11, 6], [12, 3], [13, 2], [14, 5]];
for (const [i, q] of QTY) { const [n, p, u] = P[i]; const t = p * q; const w = near(t); rows.push(['pricing', 'all', 2, `Khách mua ${q} ${u} ${n}. Tạm tính (chưa chiết khấu, chưa ship)?`, vnd(t), w[0], w[1], w[2], `${q} × ${vnd(p)} = ${vnd(t)}.`]); }

// 3) Quy cách thùng
const PACK: [string, string][] = [['Kalibo', '40 chai'], ['Canxibo', '40 chai'], ['Rooting Extra', '40 chai'], ['Amino Rong Biển', '40 chai'], ['Nano Đồng', '40 chai'], ['Combimix', '80 gói'], ['Đạm Cá', '4 can'], ['Trichoderma Nước', '20 chai'], ['NPK 20-20-20 (Siêu Lớn Trái)', '20 hũ']];
const PACKWRONG = ['10 chai', '25 chai', '60 chai', '100 gói', '2 can', '8 can', '50 hũ', '30 chai', '12 hũ', '40 gói'];
PACK.forEach(([n, a], i) => { const w = PACKWRONG.filter((x) => x !== a && x.split(' ')[1] === a.split(' ')[1]).slice(0, 3); while (w.length < 3) w.push(PACKWRONG[(i + w.length * 3) % PACKWRONG.length] === a ? '15 chai' : PACKWRONG[(i + w.length * 3) % PACKWRONG.length]); rows.push(['pricing', 'all', 2, `Một thùng ${n} đóng theo quy cách nào?`, a, w[0], w[1], w[2], `Quy cách đóng thùng ${n}: ${a}.`]); });

// 4) Combo
const COMBO: [string, number][] = [['Mọi Giai Đoạn, Nền Tảng', 305000], ['Bón Lót, Cải Tạo Đất', 430000], ['Cây Con Mới Trồng', 375000], ['Kiến Thiết, Nuôi Cây Tơ', 585000], ['Kéo Đọt, Mập Cành', 265000], ['Làm Bông, Tạo Mầm Hoa', 310000], ['Nuôi Trái, Lớn Trái', 230000], ['Mùa Mưa, Rửa Vườn, Kháng Nấm', 185000]];
for (const [n, p] of COMBO) { if (['Làm Bông, Tạo Mầm Hoa'].includes(n)) continue; const w = near(p); rows.push(['pricing', 'all', 1, `Giá tham khảo của combo "${n}" là bao nhiêu?`, vnd(p), w[0], w[1], w[2], `Combo "${n}": ${vnd(p)}.`]); }
rows.push(['pricing', 'all', 2, 'Combo nào có giá tham khảo thấp nhất trong 8 combo?', 'Mùa Mưa, Rửa Vườn, Kháng Nấm', 'Nuôi Trái, Lớn Trái', 'Kéo Đọt, Mập Cành', 'Mọi Giai Đoạn, Nền Tảng', 'Combo Mùa Mưa 185.000đ là thấp nhất.']);
rows.push(['pricing', 'all', 3, 'Khách mua combo "Mọi Giai Đoạn" (305.000đ) và combo "Nuôi Trái" (230.000đ). Tạm tính?', '535.000đ', '505.000đ', '575.000đ', '615.000đ', '305.000 + 230.000 = 535.000đ.']);
rows.push(['pricing', 'all', 3, 'Khách mua 2 combo "Cây Con Mới Trồng" (375.000đ). Tạm tính?', '750.000đ', '375.000đ', '700.000đ', '850.000đ', '2 × 375.000 = 750.000đ.']);
rows.push(['pricing', 'all', 3, 'Combo "Kéo Đọt" (265.000đ) cộng "Mùa Mưa" (185.000đ) là bao nhiêu?', '450.000đ', '420.000đ', '480.000đ', '400.000đ', '265.000 + 185.000 = 450.000đ.']);

// 5) Chiết khấu và vận chuyển
rows.push(['pricing', 'all', 2, 'Đơn hàng dưới 5.000.000đ được chiết khấu bao nhiêu?', '0%', '2%', '4%', '7%', 'Dưới 5 triệu: 0%.']);
rows.push(['pricing', 'all', 2, 'Đơn từ 5.000.000đ đến dưới 15.000.000đ được chiết khấu?', '2%', '0%', '4%', '7%', 'Mốc 5–15 triệu: 2%.']);
rows.push(['pricing', 'all', 2, 'Đơn từ 15.000.000đ đến dưới 30.000.000đ được chiết khấu?', '4%', '2%', '5%', '0%', 'Mốc 15–30 triệu: 4%.']);
rows.push(['pricing', 'all', 3, 'Đơn từ 30.000.000đ hoặc khách đại lý, chiết khấu vượt 5% cần?', 'Có xác nhận của sale trưởng', 'Tự quyết ngay', 'Không được giảm', 'Hỏi khách quyết', 'Vượt 5% phải được sale trưởng xác nhận.']);
rows.push(['pricing', 'all', 3, 'Đơn 6.000.000đ, chiết khấu 2% là bao nhiêu tiền?', '120.000đ', '60.000đ', '240.000đ', '12.000đ', '6.000.000 × 2% = 120.000đ.']);
rows.push(['pricing', 'all', 3, 'Đơn 20.000.000đ, chiết khấu 4% thì còn phải trả (chưa ship)?', '19.200.000đ', '19.600.000đ', '18.000.000đ', '19.000.000đ', '20.000.000 − 800.000 = 19.200.000đ.']);
rows.push(['pricing', 'all', 2, 'Đơn từ 10.000.000đ giao nội tỉnh được ưu đãi gì về vận chuyển?', 'Miễn phí vận chuyển', 'Giảm 50% ship', 'Phải trả gấp đôi', 'Không đổi', 'Đơn ≥ 10 triệu nội tỉnh miễn phí ship.']);
rows.push(['pricing', 'all', 2, 'Đơn dưới 10.000.000đ giao nội tỉnh, phí ship báo thế nào?', 'Báo riêng khi chốt đơn', 'Luôn 30.000đ', 'Luôn miễn phí', 'Không báo', 'Không bịa số ship, báo riêng khi chốt đơn.']);
rows.push(['pricing', 'all', 2, 'Giao ngoại tỉnh, cước vận chuyển tính thế nào?', 'Theo thực tế, báo riêng từng đơn', 'Cố định 100.000đ', 'Luôn miễn phí', 'Gấp đôi nội tỉnh', 'Ngoại tỉnh tính theo thực tế.']);
rows.push(['pricing', 'all', 3, 'Chiết khấu được tính trên cơ sở nào?', 'Tổng tiền hàng của cả đơn, không tính từng dòng riêng', 'Từng sản phẩm riêng lẻ', 'Tiền ship', 'Tiền thuế', 'Tính trên tổng tiền hàng.']);
rows.push(['pricing', 'all', 2, 'Nếu khách hỏi sản phẩm không có trong bảng giá, nhân viên nên?', 'Hỏi lại, không tự chế số liệu giá', 'Tự đặt giá', 'Báo giá thấp', 'Từ chối', 'Không bịa giá.']);
rows.push(['pricing', 'all', 3, 'Trong báo giá, đơn giá lấy từ đâu?', 'Bảng giá chính thức của công ty', 'Trí nhớ cá nhân', 'Giá của hãng khác', 'Giá khách đưa', 'Chỉ dùng bảng giá chính thức.']);
rows.push(['pricing', 'all', 3, 'Khi bảng giá mới được cung cấp, báo giá cần?', 'Thay thế hoàn toàn bảng giá cũ', 'Cộng dồn giá cũ và mới', 'Chỉ dùng giá cũ', 'Dùng trung bình', 'Không cộng dồn giá cũ.']);

export const PRICING: Row[] = rows;
