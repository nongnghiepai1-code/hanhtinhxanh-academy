# Hành Tinh Xanh Academy – "Vườn Học Vui"

Ứng dụng học tập game hóa cho nhân viên Hành Tinh Xanh: mỗi ngày 10 phút quiz, chăm khu vườn ảo (sầu riêng, cà phê, hồ tiêu), thi đua theo đội.

**Bản demo này chạy hoàn toàn trên trình duyệt, không cần đăng nhập.** Dữ liệu tiến độ lưu trong `localStorage`.

## Tính năng đã có
- Khu vườn 6 ô, tài nguyên nước/phân/nắng, 6 giai đoạn cây, cây khát khi bỏ học và "cứu cây", thu hoạch, cửa hàng vật phẩm
- Quiz 5 phút (40 câu, chọn câu theo mức thành thạo), XP/level, streak + khiên nước, hạt (coin), huy hiệu, nhiệm vụ ngày
- Module: Ghép đôi, Bác sĩ cây trồng (4 ca), Tiểu phẩm Cấm kỵ + bộ lọc từ cấm, Lịch mùa vụ, Thử thách báo giá, Tin nông sản, Đại lý ảo (NPC, chấm 6 tiêu chí), Lộ trình 30 ngày
- Xếp hạng đội/giải đấu tháng, đổi quà (có duyệt), mini-game Hái trái và Bắt sâu
- Dashboard quản lý (bản đồ nhiệt, xuất CSV) và Admin/CMS (câu hỏi, bộ lọc cấm kỵ, quy tắc giá, duyệt quà)
- PWA cơ bản (manifest), giao diện mobile-first

## Chạy cục bộ
```bash
npm install
npm run dev
npm run build
```

## Triển khai Cloudflare (Workers Static Assets)
```bash
npm run deploy   # build rồi wrangler deploy
```

## Khác biệt giữa demo và bản đầy đủ (theo file đặc tả)
| Hạng mục | Demo | Bản đầy đủ |
|---|---|---|
| Đăng nhập, phân quyền | Chuyển vai trò trong Hồ sơ | Supabase Auth + RLS (xem `supabase/schema.sql`) |
| Chấm đáp án, điểm, streak | Trên trình duyệt | Trên server/RPC |
| Đại lý ảo | Quy tắc cục bộ | Claude API (claude-sonnet-5-5) + rubric |
| AI sinh câu hỏi | Tách ý bằng quy tắc | Claude API, luôn là nháp chờ duyệt |
| Bảng xếp hạng | Đội mẫu + điểm của bạn | Realtime từ DB |
| Thông báo | Trong app | Web Push, Zalo OA |

## Lưu ý nội dung
Sản phẩm là phân bón/chế phẩm dinh dưỡng, không dùng từ "trị dứt điểm", "đặc trị", "cam kết", không so sánh đối thủ. Giá combo lấy từ hồ sơ công ty và quy tắc chiết khấu/ship trong demo chỉ là ví dụ, cần nhập đúng chính sách thật. Bản tin trong demo là nội dung minh hoạ.
