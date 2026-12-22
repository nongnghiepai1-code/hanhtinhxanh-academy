import { BANK } from './bank';
export type Crop = 'durian' | 'coffee' | 'pepper';
export const CROPS: Record<Crop, { name: string; fruit: string }> = {
  durian: { name: 'Sầu riêng', fruit: '#8BC34A' },
  coffee: { name: 'Cà phê', fruit: '#D32F2F' },
  pepper: { name: 'Hồ tiêu', fruit: '#E64A19' },
};
export const STAGES = ['Hạt giống', 'Nảy mầm', 'Cây non', 'Trưởng thành', 'Ra hoa', 'Ra trái'];
export const STAGE_AT = [0, 50, 200, 500, 900, 1400];

export interface Product { code: string; name: string; group: string; benefit: string; stage: string }
export const PRODUCTS: Product[] = [
  { code: 'npk301010', name: 'NPK 30-10-10+TE', group: 'Phục hồi & phát triển', benefit: 'Hỗ trợ mập chồi, bung đọt, xanh dày lá', stage: 'Kéo đọt, phục hồi sau thu hoạch' },
  { code: 'humic', name: 'Humic Acid / HumicK', group: 'Cải tạo đất', benefit: 'Hỗ trợ hạ phèn, giải độc hữu cơ, cải thiện đất', stage: 'Bón lót, cải tạo đất' },
  { code: 'rooting', name: 'Rooting Extra', group: 'Kích rễ', benefit: 'Hỗ trợ ra rễ mạnh, tiết kiệm phân bón', stage: 'Cây con mới trồng, phục hồi rễ' },
  { code: 'amino', name: 'Amino Rong Biển', group: 'Nuôi cây', benefit: 'Hỗ trợ cây phát triển, nuôi trái', stage: 'Nuôi trái' },
  { code: 'lan86', name: 'Lân 86', group: 'Kích ra hoa', benefit: 'Hỗ trợ phân hóa mầm hoa, ra hoa đồng loạt', stage: 'Làm bông, tạo mầm hoa' },
  { code: 'npk106010', name: 'NPK 10-60-10+TE', group: 'Kích ra hoa', benefit: 'Hỗ trợ ra hoa, hạn chế rụng hoa/trái non', stage: 'Làm bông, tạo mầm hoa' },
  { code: 'npk202020', name: 'NPK 20-20-20 (Siêu Lớn Trái)', group: 'Nuôi trái', benefit: 'Hỗ trợ lớn trái nhanh', stage: 'Nuôi trái, lớn trái' },
  { code: 'canxibo', name: 'Canxi Bo', group: 'Nuôi trái', benefit: 'Hỗ trợ giảm nứt, rụng trái; xanh quả, dai cuống', stage: 'Nuôi trái, lớn trái' },
  { code: 'damca', name: 'Đạm Cá', group: 'Phục hồi rễ', benefit: 'Hỗ trợ kích rễ, bật chồi, phục hồi sau hạn/ngập/thu hoạch', stage: 'Kiến thiết, nuôi cây tơ' },
  { code: 'combimix', name: 'Combi Mix', group: 'Vi lượng', benefit: 'Hỗ trợ bổ sung vi lượng, cải thiện vàng lá do thiếu vi lượng', stage: 'Kéo đọt, mập cành' },
  { code: 'magiebokem', name: 'Magie Bo Kẽm', group: 'Vi lượng', benefit: 'Hỗ trợ bổ sung vi lượng, hạn chế cháy lá', stage: 'Kéo đọt, mập cành' },
  { code: 'tricho', name: 'Trichoderma', group: 'Sinh học', benefit: 'Hỗ trợ phòng ngừa nấm hại rễ, phân giải hữu cơ', stage: 'Mọi giai đoạn, nền tảng' },
  { code: 'tham', name: 'Siêu Thấm Sâu Loang Trải 30SL', group: 'Phụ trợ', benefit: 'Tăng bám dính, giúp thấm sâu, hạn chế rửa trôi', stage: 'Mùa mưa, rửa vườn' },
  { code: 'mkp', name: 'MKP 0-52-34', group: 'Kích ra hoa', benefit: 'Hỗ trợ ra hoa đồng loạt', stage: 'Làm bông, tạo mầm hoa' },
];

export interface Combo { id: string; name: string; items: string[]; price: number }
export const COMBOS: Combo[] = [
  { id: 'c1', name: 'Mọi Giai Đoạn, Nền Tảng', items: ['HumicK', 'Rooting Extra', 'Trichoderma'], price: 305000 },
  { id: 'c2', name: 'Bón Lót, Cải Tạo Đất', items: ['Humic Acid Viên', 'Trichoderma Bột'], price: 430000 },
  { id: 'c3', name: 'Cây Con Mới Trồng', items: ['HumicK', 'Rooting Extra', 'Trichoderma Nước'], price: 375000 },
  { id: 'c4', name: 'Kiến Thiết, Nuôi Cây Tơ', items: ['HumicK', 'Đạm Cá', 'Rooting Extra'], price: 585000 },
  { id: 'c5', name: 'Kéo Đọt, Mập Cành', items: ['NPK 30-10-10', 'Magie Bo Kẽm', 'Combimix'], price: 265000 },
  { id: 'c6', name: 'Làm Bông, Tạo Mầm Hoa', items: ['NPK 10-60-10+TE', 'MKP 0-52-34'], price: 310000 },
  { id: 'c7', name: 'Nuôi Trái, Lớn Trái', items: ['Canxibo', 'Amino Rong Biển'], price: 230000 },
  { id: 'c8', name: 'Mùa Mưa, Rửa Vườn, Kháng Nấm', items: ['Nano Đồng', 'Thấm Sâu Loang Trải'], price: 185000 },
];

export interface Question { id: string; topic: string; crop: Crop | 'all'; d: number; stem: string; options: string[]; a: number; exp: string; custom?: boolean; status?: 'draft' | 'review' | 'published' }
export const TOPICS: Record<string, string> = { product: 'Sản phẩm', stage: 'Giai đoạn', sales: 'Tư vấn', taboo: 'Cấm kỵ', season: 'Mùa vụ', pricing: 'Báo giá', company: 'DNA công ty' };
const q = (id: string, topic: string, crop: Question['crop'], d: number, stem: string, options: string[], a: number, exp: string): Question => ({ id, topic, crop, d, stem, options, a, exp, status: 'published' });
export const QUESTIONS: Question[] = [
  q('q1', 'product', 'coffee', 1, 'Giai đoạn nào bà con nên ưu tiên Lân 86 hoặc NPK 10-60-10+TE cho cà phê?', ['Sau thu hoạch, cây còn yếu', 'Giai đoạn phân hóa mầm hoa', 'Lúc trái đã chín đỏ', 'Giữa mùa mưa bão'], 1, 'Nhóm lân cao hỗ trợ phân hóa mầm hoa và ra hoa đồng loạt, nên dùng trước khi ra hoa.'),
  q('q2', 'product', 'all', 1, 'Canxi Bo thuộc nhóm công dụng nào?', ['Kích ra hoa', 'Nuôi trái, lớn trái', 'Hạ phèn', 'Sinh học'], 1, 'Canxi Bo hỗ trợ giảm nứt, rụng trái, xanh quả và dai cuống nên thuộc nhóm nuôi trái.'),
  q('q3', 'product', 'all', 1, 'Trichoderma thuộc nhóm nào?', ['Phân bón lá vi lượng', 'Sinh học, hỗ trợ phòng nấm hại rễ', 'Kích ra hoa', 'Chất bám dính'], 1, 'Trichoderma là chế phẩm sinh học, hỗ trợ phòng ngừa nấm hại rễ và phân giải hữu cơ.'),
  q('q4', 'product', 'all', 2, 'Siêu Thấm Sâu Loang Trải 30SL có vai trò chính là gì?', ['Cung cấp đạm', 'Tăng bám dính, giúp thấm sâu, hạn chế rửa trôi', 'Kích ra hoa', 'Hạ phèn đất'], 1, 'Đây là chế phẩm phụ trợ, giúp thuốc/phân bám dính và thấm sâu, hạn chế rửa trôi.'),
  q('q5', 'product', 'all', 2, 'NPK 30-10-10+TE phù hợp nhất khi bà con muốn gì?', ['Phân hóa mầm hoa', 'Mập chồi, bung đọt, xanh dày lá', 'Chống nứt trái', 'Hạ phèn'], 1, 'Đạm cao hỗ trợ ra đọt, mập chồi và xanh lá, thường dùng sau thu hoạch.'),
  q('q6', 'product', 'all', 2, 'Combi Mix và Magie Bo Kẽm giống nhau ở điểm nào?', ['Đều là chế phẩm sinh học', 'Đều hỗ trợ bổ sung vi lượng', 'Đều là phân lân cao', 'Đều là chất bám dính'], 1, 'Cả hai thuộc nhóm vi lượng, hỗ trợ cải thiện vàng lá do thiếu vi lượng.'),
  q('q7', 'product', 'all', 3, 'Đạm Cá thường được nhắc đến để hỗ trợ điều gì?', ['Kích rễ, bật chồi, phục hồi sau hạn/ngập/thu hoạch', 'Phân hóa mầm hoa', 'Hạn chế rửa trôi', 'Kháng nấm'], 0, 'Đạm Cá hỗ trợ phục hồi rễ và bật chồi, hợp sau giai đoạn cây bị stress hoặc sau thu hoạch.'),
  q('q8', 'product', 'all', 1, 'Humic Acid / HumicK chủ yếu hỗ trợ điều gì?', ['Cải thiện đất, hạ phèn, giải độc hữu cơ', 'Ra hoa đồng loạt', 'Lớn trái', 'Vi lượng'], 0, 'Humic thuộc nhóm cải tạo đất, hỗ trợ hạ phèn và giải độc hữu cơ.'),
  q('q9', 'product', 'all', 3, 'MKP 0-52-34 thường nằm trong combo nào?', ['Làm Bông, Tạo Mầm Hoa', 'Nuôi Trái, Lớn Trái', 'Cây Con Mới Trồng', 'Kéo Đọt, Mập Cành'], 0, 'MKP hỗ trợ ra hoa đồng loạt, đi cùng NPK 10-60-10+TE trong combo Làm Bông.'),
  q('q10', 'stage', 'all', 1, 'Cây con mới trồng, chậm bén rễ. Combo nào hợp để tư vấn?', ['Làm Bông, Tạo Mầm Hoa', 'Cây Con Mới Trồng', 'Nuôi Trái, Lớn Trái', 'Mùa Mưa, Rửa Vườn'], 1, 'Combo Cây Con Mới Trồng gồm HumicK, Rooting Extra, Trichoderma Nước: hỗ trợ rễ và phòng nấm hại rễ.'),
  q('q11', 'stage', 'coffee', 2, 'Sau thu hoạch cà phê, bà con thường làm gì trước để cây phục hồi?', ['Rửa vườn, phục hồi, kéo đọt', 'Nuôi trái ngay', 'Kích ra hoa ngay', 'Không chăm gì'], 0, 'Sau thu hoạch cây hao sức, cần phục hồi và kéo đọt trước khi sang giai đoạn làm bông.'),
  q('q12', 'stage', 'all', 2, 'Combo "Nuôi Trái, Lớn Trái" gồm những gì?', ['Canxibo + Amino Rong Biển', 'NPK 30-10-10 + Combimix', 'HumicK + Đạm Cá', 'Nano Đồng + Thấm Sâu'], 0, 'Canxibo và Amino Rong Biển hỗ trợ nuôi trái, giảm nứt, rụng.'),
  q('q13', 'stage', 'all', 2, 'Combo "Kéo Đọt, Mập Cành" gồm sản phẩm nào?', ['NPK 30-10-10 + Magie Bo Kẽm + Combimix', 'Canxibo + Amino', 'HumicK + Trichoderma', 'MKP + NPK 10-60-10'], 0, 'Đạm cao kết hợp vi lượng hỗ trợ đọt mập, cành khỏe.'),
  q('q14', 'stage', 'durian', 3, 'Mùa mưa, bà con muốn rửa vườn, hạn chế rửa trôi. Combo hợp là?', ['Mùa Mưa, Rửa Vườn, Kháng Nấm', 'Làm Bông', 'Kiến Thiết', 'Cây Con Mới Trồng'], 0, 'Nano Đồng đi cùng Thấm Sâu Loang Trải. Lưu ý không xịt Nano Đồng khi cà phê đang nở bông.'),
  q('q15', 'stage', 'all', 3, 'Bón lót cải tạo đất, đất chai nhiễm phèn, nên nghĩ đến combo nào?', ['Bón Lót, Cải Tạo Đất', 'Làm Bông', 'Nuôi Trái', 'Kéo Đọt'], 0, 'Humic Acid Viên và Trichoderma Bột hỗ trợ cải tạo đất từ nền.'),
  q('q16', 'taboo', 'all', 1, 'Câu nào KHÔNG nên viết khi tư vấn khách?', ['Sản phẩm hỗ trợ cây phục hồi sau thu hoạch', 'Dùng là trị dứt điểm xì mủ', 'Bà con bón đúng giai đoạn sẽ tiết kiệm tiền phân', 'Em tư vấn theo giai đoạn của vườn'], 1, 'Đây là phân bón, không phải thuốc đặc trị. Nói "hỗ trợ", "cải thiện", "phòng ngừa".'),
  q('q17', 'taboo', 'all', 1, 'Khách hỏi "cam kết tăng năng suất 200% không?". Cách trả lời đúng?', ['Dạ cam kết 200%', 'Dạ sản phẩm hỗ trợ cây phát triển, kết quả còn tuỳ đất, nước và chăm sóc; em tư vấn theo giai đoạn vườn của bà con ạ', 'Bên em hơn hẳn mọi hãng khác', 'Không biết'], 1, 'Không cam kết % năng suất, không so sánh đối thủ. Trả lời thật thà, lễ phép.'),
  q('q18', 'taboo', 'all', 2, 'Từ nào dưới đây thuộc nhóm nên tránh trong content bán hàng?', ['hỗ trợ', 'phòng ngừa', 'đặc trị', 'phục hồi'], 2, '"Đặc trị" ngụ ý thuốc chữa bệnh, không đúng bản chất phân bón.'),
  q('q19', 'taboo', 'all', 2, 'Caption "COMBO ĐẲNG CẤP NHẤT" có vấn đề gì?', ['Không vấn đề', 'Dùng từ "nhất" là tuyên bố tuyệt đối, nên đổi sang mô tả cụ thể', 'Quá dài', 'Thiếu hashtag'], 1, 'Tránh so sánh tuyệt đối; dùng "combo bà con chọn nhiều mùa khô".'),
  q('q20', 'taboo', 'all', 3, 'Có nên so sánh trực tiếp với tên hãng phân bón khác không?', ['Nên, để khách thấy rõ', 'Không, không nêu tên hay so sánh trực tiếp đối thủ', 'Chỉ khi khách hỏi', 'Chỉ trên TikTok'], 1, 'Quy tắc thương hiệu: không nêu tên và không so sánh trực tiếp đối thủ.'),
  q('q21', 'sales', 'all', 1, 'Khách mới nhắn "phân nào tốt cho cà phê?". Việc nên làm đầu tiên?', ['Báo giá ngay', 'Hỏi cây đang ở giai đoạn nào, tình trạng ra sao', 'Gửi catalogue dài', 'Hẹn mai trả lời'], 1, 'Tư vấn theo loại cây và giai đoạn nên hỏi hiện trạng vườn trước.'),
  q('q22', 'sales', 'all', 1, 'Cách xưng hô đúng giọng thương hiệu khi nhắn khách?', ['Tôi - anh/chị', 'Em - bà con', 'Mình - bạn', 'Tao - mày'], 1, 'Giọng thương hiệu: gọi "bà con", xưng "em", dạ/vâng lễ phép.'),
  q('q23', 'sales', 'all', 2, 'Khách lo ngại "lỡ mua về không hợp thì sao?". Chính sách nào có thể nhắc?', ['Đổi trả trong 7 ngày nếu lỗi nhà sản xuất, COD kiểm tra hàng', 'Không hỗ trợ gì', 'Cam kết 100% hiệu quả', 'Hoàn tiền gấp đôi'], 0, 'Có thể nhắc COD, kiểm tra hàng và đổi trả 7 ngày nếu lỗi nhà sản xuất.'),
  q('q24', 'sales', 'all', 2, 'Khách vườn lớn, mua nhiều. Nên tư vấn thế nào?', ['Từ chối', 'Báo có giá sỉ cho đại lý và nhà vườn diện tích lớn, mời liên hệ Zalo/hotline', 'Bắt mua lẻ', 'Giảm giá tuỳ ý'], 1, 'Công ty có giá sỉ cho đại lý và nhà vườn diện tích lớn.'),
  q('q25', 'sales', 'all', 3, 'Khách hỏi "cây tôi bị bệnh nặng, bón phân này khỏi hẳn không?". Cách nói an toàn?', ['Khỏi hẳn 100%', 'Phân bón hỗ trợ dinh dưỡng, cây bệnh nặng cần kỹ sư xem trực tiếp, em chuyển kỹ sư tư vấn thêm cho bà con', 'Bón gấp đôi liều', 'Đổi sang hãng khác'], 1, 'Không hứa khỏi bệnh. Nếu cần xử lý bệnh, chuyển kỹ sư hoặc đơn vị có giấy phép tư vấn.'),
  q('q26', 'season', 'coffee', 1, 'Thứ tự đúng chu kỳ cà phê: sau thu hoạch → ? → ra hoa → nuôi trái', ['Phân hóa mầm hoa', 'Nuôi trái', 'Thu hoạch', 'Rửa vườn mùa mưa'], 0, 'Sau khi phục hồi cây, đến giai đoạn phân hóa mầm hoa rồi ra hoa, nuôi trái.'),
  q('q27', 'season', 'coffee', 2, 'Mùa khô, trọng tâm chăm cà phê là gì?', ['Giữ ẩm, dưỡng rễ', 'Cắt hết cành', 'Bón đạm thật nhiều', 'Ngừng chăm'], 0, 'Mùa khô cần giữ ẩm và dưỡng rễ để cây qua mùa nắng.'),
  q('q28', 'season', 'coffee', 3, 'Khi cà phê đang nở bông, lưu ý nào đúng với Nano Đồng?', ['Nên xịt đẫm', 'Không xịt khi cà phê đang nở bông', 'Xịt mỗi ngày', 'Chỉ xịt ban đêm'], 1, 'Khuyến cáo của kênh: không xịt Nano Đồng khi cà phê đang nở bông.'),
  q('q29', 'pricing', 'all', 2, 'Combo "Làm Bông, Tạo Mầm Hoa" giá tham khảo bao nhiêu?', ['265.000đ', '310.000đ', '230.000đ', '585.000đ'], 1, 'Giá tham khảo 310.000đ (gồm NPK 10-60-10+TE và MKP 0-52-34).'),
  q('q30', 'pricing', 'all', 2, 'Combo nào có giá tham khảo cao nhất trong 8 combo?', ['Kiến Thiết, Nuôi Cây Tơ', 'Bón Lót, Cải Tạo Đất', 'Mùa Mưa, Rửa Vườn', 'Nuôi Trái'], 0, 'Kiến Thiết, Nuôi Cây Tơ: 585.000đ.'),
  q('q31', 'pricing', 'all', 3, 'Khách mua 2 combo Kéo Đọt (265.000đ) và 1 combo Nuôi Trái (230.000đ). Tạm tính?', ['760.000đ', '495.000đ', '530.000đ', '795.000đ'], 0, '2 × 265.000 + 230.000 = 760.000đ.'),
  q('q32', 'company', 'all', 1, 'Câu tâm niệm của Hành Tinh Xanh là gì?', ['Đất khoẻ, cây sung, mùa nào cũng trúng', 'Rẻ nhất thị trường', 'Một liều khỏi hẳn', 'Bón nhiều hơn, thu nhiều hơn'], 0, 'Đất khoẻ thì cây sung, mùa nào cũng trúng: tinh thần "bón đúng giai đoạn".'),
  q('q33', 'company', 'all', 1, 'Thương hiệu trên mạng xã hội là?', ['Phân hữu cơ 5.0', 'Nông dân 4.0', 'Xanh Việt', 'Vườn Vàng'], 0, 'Kênh ký tên "Phân hữu cơ 5.0 – Hành Tinh Xanh".'),
  q('q34', 'company', 'all', 2, 'Ba cây chủ lực của công ty là?', ['Lúa, bắp, khoai', 'Sầu riêng, cà phê, hồ tiêu', 'Cam, quýt, bưởi', 'Rau, hoa, nấm'], 1, 'Sầu riêng, cà phê, hồ tiêu xuất hiện trong hầu hết bao bì sản phẩm.'),
  q('q35', 'company', 'all', 2, 'Sản phẩm của công ty là loại nào?', ['Thuốc đặc trị bệnh cây', 'Phân bón và chế phẩm dinh dưỡng', 'Thuốc trừ cỏ', 'Máy móc nông nghiệp'], 1, 'Đây là phân bón/chế phẩm dinh dưỡng, không phải thuốc đặc trị.'),
  q('q36', 'company', 'all', 3, 'Trục thông điệp lặp lại của thương hiệu là?', ['Giá rẻ nhất', 'Bón đúng, tiết kiệm tiền phân; chăm từ bộ rễ; đúng giai đoạn', 'Một lần dùng khỏi hẳn', 'Hàng ngoại hơn hàng nội'], 1, 'Thông điệp: bón đúng, tiết kiệm tiền phân, chăm từ bộ rễ, đúng giai đoạn.'),
  q('q37', 'stage', 'pepper', 2, 'Hồ tiêu phục hồi sau thu hoạch, ưu tiên nhóm nào?', ['Phục hồi rễ, kéo đọt', 'Kích ra hoa ngay', 'Chống nứt trái', 'Không cần chăm'], 0, 'Sau thu hoạch cần phục hồi rễ và kéo đọt trước khi làm bông.'),
  q('q38', 'stage', 'durian', 2, 'Sầu riêng nuôi trái, mối quan tâm thường gặp là?', ['Rụng trái non, nứt trái', 'Cần thêm cây che', 'Thiếu ánh sáng đèn', 'Thiếu nhân công'], 0, 'Canxi Bo, NPK 20-20-20 hỗ trợ nuôi trái, hạn chế rụng và nứt.'),
  q('q39', 'sales', 'all', 3, 'Khi chốt đơn, cách mời khách hợp giọng thương hiệu là?', ['Mua ngay kẻo hết!', 'Bà con inbox hoặc nhắn Zalo, em tư vấn và báo giá theo vườn mình ạ', 'Chuyển khoản trước mới tư vấn', 'Không cần tư vấn'], 1, 'CTA nhẹ nhàng, mời inbox/Zalo, tư vấn theo vườn khách.'),
  q('q40', 'product', 'all', 3, 'Kalibo thường được nhắc để hỗ trợ điều gì?', ['Hạn chế rụng trái non', 'Hạ phèn', 'Kích rễ', 'Phân giải hữu cơ'], 0, 'Kalibo (NPK 4-3-15 + vi lượng) hỗ trợ hạn chế rụng trái non.'),
];
QUESTIONS.push(...BANK); // kho mở rộng, xem src/bank/

export interface DoctorCase { id: string; title: string; crop: Crop; emoji: string; intro: string; rounds: { q: string; opts: { t: string; pts: number; fb: string }[] }[] }
export const DOCTORS: DoctorCase[] = [
  { id: 'd1', title: 'Cà phê vàng lá sau thu hoạch', crop: 'coffee', emoji: '🍂', intro: 'Bà con báo vườn cà phê sau thu hoạch, lá vàng dần, đọt chậm ra.', rounds: [
    { q: 'Vòng 1: Quan sát. Em nên hỏi gì trước?', opts: [{ t: 'Vườn bao nhiêu tuổi, đã bón gì, tưới thế nào, lá vàng từ đâu?', pts: 10, fb: 'Đúng. Hỏi hiện trạng giúp tư vấn đúng giai đoạn.' }, { t: 'Báo giá combo ngay', pts: 0, fb: 'Chưa nên. Cần hiểu vườn trước.' }, { t: 'Bảo bón thật nhiều phân', pts: 0, fb: 'Bón nhiều chưa chắc đúng, còn tốn tiền phân.' }] },
    { q: 'Vòng 2: Chẩn đoán. Hướng nào hợp lý?', opts: [{ t: 'Cây hao sức sau thu hoạch, có thể thiếu vi lượng và bộ rễ yếu', pts: 10, fb: 'Hợp lý, cần kiểm tra rễ và đất.' }, { t: 'Chắc chắn là bệnh nặng, cần thuốc đặc trị', pts: 0, fb: 'Không kết luận vội và không nói "đặc trị".' }, { t: 'Không sao, để tự hồi', pts: 0, fb: 'Bỏ mặc làm cây chậm phục hồi.' }] },
    { q: 'Vòng 3: Hướng hỗ trợ dinh dưỡng?', opts: [{ t: 'Gợi ý combo Kéo Đọt, Mập Cành và chăm bộ rễ (Rooting/Humic) theo giai đoạn', pts: 10, fb: 'Đúng. Dùng đúng giai đoạn: kéo đọt, vi lượng, kích rễ.' }, { t: 'Combo Làm Bông ngay', pts: 0, fb: 'Chưa phải giai đoạn làm bông.' }, { t: 'Cam kết hết vàng lá trong 7 ngày', pts: -5, fb: 'Không được cam kết thời gian hay kết quả.' }] },
    { q: 'Vòng 4: Dặn bà con điều gì?', opts: [{ t: 'Dinh dưỡng chỉ hỗ trợ, sức cây và chế độ nước mới quyết định; theo dõi và nhắn em nếu cần', pts: 10, fb: 'Chuẩn giọng thương hiệu, thật thà.' }, { t: 'Dùng xong là chắc chắn xanh', pts: -5, fb: 'Tuyên bố tuyệt đối, tránh.' }, { t: 'Không cần theo dõi', pts: 0, fb: 'Nên dặn theo dõi.' }] },
  ] },
  { id: 'd2', title: 'Sầu riêng xì mủ', crop: 'durian', emoji: '💧', intro: 'Vườn sầu riêng có gốc xì mủ, bà con lo lắng.', rounds: [
    { q: 'Vòng 1: Em ứng xử đầu tiên thế nào?', opts: [{ t: 'Trấn an, hỏi vị trí xì mủ, tuổi cây, thời tiết, nước tưới', pts: 10, fb: 'Đúng, hỏi kỹ trước khi gợi ý.' }, { t: 'Nói là bệnh nặng, dùng thuốc ngay', pts: 0, fb: 'Không kết luận bệnh khi chưa kiểm tra.' }, { t: 'Gửi báo giá', pts: 0, fb: 'Quá sớm.' }] },
    { q: 'Vòng 2: Xì mủ có thể liên quan đến yếu tố nào?', opts: [{ t: 'Đất, nước, bộ rễ yếu và vết thương; cần kỹ sư kiểm tra thực tế', pts: 10, fb: 'Đúng, đa yếu tố, cần đánh giá thực địa.' }, { t: 'Chỉ do thiếu phân', pts: 0, fb: 'Quá đơn giản.' }, { t: 'Không liên quan gì', pts: 0, fb: 'Sai.' }] },
    { q: 'Vòng 3: Nếu cần xử lý bệnh, em làm gì?', opts: [{ t: 'Chuyển kỹ sư/đơn vị có giấy phép tư vấn thuốc BVTV, không tự kê', pts: 10, fb: 'Đúng quy tắc: phân bón không phải thuốc đặc trị.' }, { t: 'Nói sản phẩm của mình trị dứt điểm xì mủ', pts: -10, fb: 'Vi phạm quy tắc cấm kỵ.' }, { t: 'Bảo bà con tự mua thuốc bất kỳ', pts: 0, fb: 'Không nên.' }] },
  ] },
  { id: 'd3', title: 'Cây con chậm bén rễ', crop: 'pepper', emoji: '🌱', intro: 'Hồ tiêu mới trồng, sau 3 tuần cây vẫn chưa bung đọt.', rounds: [
    { q: 'Vòng 1: Cần hỏi gì?', opts: [{ t: 'Ngày trồng, loại đất, cách tưới, có ngập úng không', pts: 10, fb: 'Đúng.' }, { t: 'Không cần hỏi', pts: 0, fb: 'Cần hỏi.' }, { t: 'Hỏi giá khách chịu chi', pts: 0, fb: 'Chưa phải lúc.' }] },
    { q: 'Vòng 2: Combo gợi ý?', opts: [{ t: 'Cây Con Mới Trồng (HumicK, Rooting Extra, Trichoderma Nước)', pts: 10, fb: 'Đúng, hỗ trợ rễ và phòng nấm hại rễ.' }, { t: 'Nuôi Trái, Lớn Trái', pts: 0, fb: 'Sai giai đoạn.' }, { t: 'Làm Bông', pts: 0, fb: 'Sai giai đoạn.' }] },
    { q: 'Vòng 3: Lời dặn?', opts: [{ t: 'Giữ ẩm vừa phải, tránh úng, theo dõi 2 tuần, nhắn em nếu cần', pts: 10, fb: 'Tốt.' }, { t: 'Tưới thật nhiều', pts: 0, fb: 'Dễ úng rễ.' }, { t: 'Cam kết bén rễ 100%', pts: -10, fb: 'Cấm cam kết tuyệt đối.' }] },
  ] },
  { id: 'd4', title: 'Đất chai, nhiễm phèn', crop: 'coffee', emoji: '🪨', intro: 'Vườn cà phê lâu năm, đất cứng, nước đọng sau mưa.', rounds: [
    { q: 'Vòng 1: Điều cần nắm?', opts: [{ t: 'Tuổi vườn, lượng phân hóa học đã dùng, độ thoát nước, màu nước đọng', pts: 10, fb: 'Đúng.' }, { t: 'Chỉ cần biết diện tích', pts: 0, fb: 'Chưa đủ.' }, { t: 'Hứa cải tạo trong 1 tuần', pts: -5, fb: 'Không hứa thời gian.' }] },
    { q: 'Vòng 2: Hướng hỗ trợ?', opts: [{ t: 'Combo Bón Lót, Cải Tạo Đất (Humic Acid Viên, Trichoderma Bột), kết hợp thoát nước', pts: 10, fb: 'Đúng, cải tạo từ nền.' }, { t: 'Combo Làm Bông', pts: 0, fb: 'Sai trọng tâm.' }, { t: 'Chỉ tưới thêm', pts: 0, fb: 'Chưa giải quyết đất.' }] },
    { q: 'Vòng 3: Kỳ vọng?', opts: [{ t: 'Cải tạo đất cần thời gian, cải thiện dần theo từng mùa', pts: 10, fb: 'Thật thà, đúng.' }, { t: 'Một lần là xong', pts: -5, fb: 'Không đúng thực tế.' }, { t: 'Không cần theo dõi', pts: 0, fb: 'Nên theo dõi.' }] },
  ] },
];

export const TABOO_SETS: { id: string; title: string; lines: { t: string; bad: boolean; why: string }[] }[] = [
  { id: 't1', title: 'Caption bán combo Cà phê', lines: [
    { t: 'Sau thu hoạch, bà con nhớ phục hồi bộ rễ trước.', bad: false, why: 'Câu kiến thức đúng giọng thương hiệu.' },
    { t: 'Combo này trị dứt điểm vàng lá.', bad: true, why: 'Phân bón không phải thuốc đặc trị, không dùng "trị dứt điểm".' },
    { t: 'Bà con inbox em tư vấn theo vườn mình ạ.', bad: false, why: 'CTA nhẹ nhàng.' },
    { t: 'Cam kết tăng năng suất 200%.', bad: true, why: 'Không cam kết % năng suất.' },
  ] },
  { id: 't2', title: 'Tin nhắn trả lời khách Zalo', lines: [
    { t: 'Dạ em chào bà con, vườn mình đang giai đoạn nào ạ?', bad: false, why: 'Lễ phép, hỏi hiện trạng.' },
    { t: 'Bên em tốt hơn hẳn mọi hãng khác.', bad: true, why: 'Không so sánh trực tiếp với đối thủ.' },
    { t: 'Bảo hành hiệu quả 100%, không hiệu quả hoàn tiền.', bad: true, why: 'Tuyên bố tuyệt đối và cam kết.' },
    { t: 'Đơn hàng có COD, bà con kiểm tra hàng rồi mới thanh toán.', bad: false, why: 'Đúng chính sách.' },
  ] },
  { id: 't3', title: 'Bài đăng Facebook mùa khô', lines: [
    { t: 'COMBO SIÊU ĐẲNG CẤP NHẤT mùa khô!', bad: true, why: 'Từ "nhất" là so sánh tuyệt đối.' },
    { t: 'Mùa khô: giữ ẩm, dưỡng rễ, bón đúng giai đoạn để tiết kiệm tiền phân.', bad: false, why: 'Đúng trục thông điệp.' },
    { t: 'Sản phẩm đặc trị tuyến trùng, diệt sạch.', bad: true, why: 'Không "đặc trị", "diệt". Nói "hỗ trợ phòng ngừa".' },
    { t: 'Dinh dưỡng chỉ hỗ trợ, sức cây và chế độ nước mới quyết định.', bad: false, why: 'Thật thà, đúng tinh thần.' },
  ] },
];

export const SEASON_COFFEE = ['Sau thu hoạch: rửa vườn, phục hồi', 'Kéo đọt, mập cành', 'Phân hóa mầm hoa', 'Ra hoa', 'Nuôi trái, lớn trái', 'Mùa khô: giữ ẩm, dưỡng rễ'];
export const SEASON_COMBO = ['Mọi Giai Đoạn, Nền Tảng', 'Kéo Đọt, Mập Cành', 'Làm Bông, Tạo Mầm Hoa', 'Làm Bông, Tạo Mầm Hoa', 'Nuôi Trái, Lớn Trái', 'Mùa Mưa, Rửa Vườn, Kháng Nấm'];

export const NEWS = [
  { id: 'n1', title: 'Bản tin mẫu: Đọc thị trường cà phê thế nào cho đúng?', src: 'Nội dung minh hoạ (demo)', body: ['Giá nông sản dao động theo cung cầu, thời tiết và tỷ giá, nên nhân viên cần nhìn xu hướng thay vì một con số.', 'Khi tư vấn, chỉ nói số liệu có nguồn và ghi rõ ngày; không dự báo giá chắc chắn.', 'Bản tin thật sẽ do người phụ trách nội dung soạn và duyệt trước khi xuất bản.'], qs: [{ s: 'Khi nhắc đến giá nông sản với khách, nên làm gì?', o: ['Dự báo chắc chắn sẽ tăng', 'Chỉ nêu số liệu có nguồn và ngày', 'Đoán theo cảm tính', 'Không bao giờ nhắc'], a: 1 }, { s: 'Ai duyệt bản tin trước khi xuất bản?', o: ['Không ai', 'Người phụ trách nội dung', 'Khách hàng', 'Tự động'], a: 1 }] },
  { id: 'n2', title: 'Bản tin mẫu: Thời tiết mùa vụ Tây Nguyên và chăm vườn', src: 'Nội dung minh hoạ (demo)', body: ['Mùa khô cần giữ ẩm và dưỡng rễ; mùa mưa cần chú ý thoát nước và hạn chế rửa trôi.', 'Bón đúng giai đoạn giúp tiết kiệm tiền phân hơn bón theo thói quen.', 'Nhân viên nên cập nhật lịch mùa vụ để tư vấn sát vườn bà con.'], qs: [{ s: 'Mùa khô trọng tâm là gì?', o: ['Giữ ẩm, dưỡng rễ', 'Cắt tỉa mạnh', 'Bón đạm liên tục', 'Ngừng tưới'], a: 0 }, { s: 'Bón đúng giai đoạn mang lại lợi ích gì?', o: ['Tốn thêm phân', 'Tiết kiệm tiền phân', 'Không thay đổi', 'Chỉ đẹp mắt'], a: 1 }] },
  { id: 'n3', title: 'Bản tin mẫu: Xuất khẩu và yêu cầu chất lượng', src: 'Nội dung minh hoạ (demo)', body: ['Thị trường xuất khẩu quan tâm chất lượng nông sản và quy trình canh tác.', 'Chăm đất khoẻ là nền tảng cho nông sản ổn định.', 'Tư vấn phân bón nên gắn với mục tiêu nông sản bán được giá của bà con.'], qs: [{ s: 'Nền tảng của nông sản ổn định là gì?', o: ['Đất khoẻ', 'Quảng cáo', 'May mắn', 'Giá rẻ'], a: 0 }, { s: 'Mong muốn cốt lõi của bà con?', o: ['Nông sản bán được giá, cây khoẻ', 'Mua nhiều phân', 'Đổi cây', 'Nghỉ làm'], a: 0 }] },
];

export const NPCS = [
  { id: 'np1', name: 'Chú Ba', emoji: '👨‍🌾', desc: '3 ha cà phê ở Buôn Ma Thuột, lá vàng sau thu hoạch, hay nghi ngờ', level: 'Vừa', opening: 'Chào em, vườn cà phê nhà chú lá vàng hết rồi. Mấy cái phân này có trị dứt điểm được không em?' },
  { id: 'np2', name: 'Cô Lan', emoji: '👩‍🌾', desc: '1,5 ha sầu riêng, cây nuôi trái hay rụng trái non, cẩn thận chi tiêu', level: 'Dễ', opening: 'Em ơi cô có vườn sầu riêng đang nuôi trái, hay rụng trái non. Em tư vấn giúp cô với.' },
  { id: 'np3', name: 'Anh Hùng', emoji: '🧑‍🌾', desc: 'Đại lý vật tư, hỏi giá sỉ và so sánh hãng khác, đòi cam kết', level: 'Khó', opening: 'Em báo anh giá sỉ combo Làm Bông đi. Hãng bên kia họ cam kết tăng năng suất 30%, bên em dám không?' },
];

export const ITEMS = [
  { id: 'fence', name: 'Hàng rào gỗ', emoji: '🪵', price: 40, lv: 1 },
  { id: 'hut', name: 'Chòi nghỉ', emoji: '🛖', price: 120, lv: 3 },
  { id: 'sign', name: 'Bảng tên vườn', emoji: '🪧', price: 30, lv: 1 },
  { id: 'hat', name: 'Nón lá', emoji: '👒', price: 50, lv: 2 },
  { id: 'bee', name: 'Ong chăm hoa', emoji: '🐝', price: 80, lv: 4 },
  { id: 'freeze', name: 'Khiên nước (giữ streak)', emoji: '🛡️', price: 60, lv: 1 },
];
export const REWARDS = [
  { id: 'r1', name: 'Voucher cà phê', emoji: '☕', cost: 300 },
  { id: 'r2', name: 'Bữa ăn đội', emoji: '🍜', cost: 800 },
  { id: 'r3', name: 'Nửa ngày nghỉ', emoji: '🌴', cost: 1500 },
  { id: 'r4', name: 'Quà lưu niệm Hành Tinh Xanh', emoji: '🎁', cost: 500 },
];
export const BADGES = [
  { id: 'b1', name: 'Hạt giống đầu tiên', emoji: '🌱', desc: 'Hoàn thành quiz đầu tiên' },
  { id: 'b2', name: 'Chăm chỉ 7 ngày', emoji: '🔥', desc: 'Streak 7 ngày' },
  { id: 'b3', name: 'Kỹ sư vườn', emoji: '👷', desc: 'Mastery ≥ 80 ở chủ đề Sản phẩm' },
  { id: 'b4', name: 'Cao thủ báo giá', emoji: '🧮', desc: '5 bài báo giá đúng' },
  { id: 'b5', name: 'Lá chắn pháp lý', emoji: '🛡️', desc: 'Tiểu phẩm Cấm kỵ đúng hết 3 lần' },
  { id: 'b6', name: 'Miệng lưỡi lễ phép', emoji: '🙏', desc: 'Nhập vai đạt từ 80 điểm' },
  { id: 'b7', name: 'Thợ gặt vàng', emoji: '🧺', desc: 'Thu hoạch 3 lần' },
  { id: 'b8', name: 'Người ghép đôi', emoji: '🧩', desc: 'Hoàn thành 3 lượt ghép đôi' },
  { id: 'b9', name: 'Bác sĩ cây trồng', emoji: '🩺', desc: 'Hoàn thành 3 ca' },
  { id: 'b10', name: 'Ong chăm vườn', emoji: '🐝', desc: 'Chăm 30 lần' },
];
export const TEAMS = ['Kinh doanh', 'Chăm sóc khách hàng', 'Kỹ thuật', 'Kho vận', 'Hành chính'];
