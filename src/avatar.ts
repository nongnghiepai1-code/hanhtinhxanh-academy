// Cấu hình nhân vật: 10 chỉ số (mỗi chỉ số là vị trí trong danh sách tương ứng).
export type Avatar = number[];
export const SKINS = ['#FFE0C2', '#F5C9A0', '#E3A877', '#C58A5C', '#8D5A3B'];
export const HAIRS = ['Tóc ngắn', 'Tóc mái lệch', 'Tóc dài', 'Búi tóc', 'Tóc xoăn', 'Cắt cua'];
export const HAIR_COLORS = ['#2B1B12', '#5A3A22', '#8A5A2B', '#D6A64A', '#B5412E', '#6B6F78'];
export const HATS = ['Không mũ', 'Nón lá', 'Mũ lưỡi trai', 'Mũ tai bèo', 'Khăn rằn', 'Mũ bảo hộ'];
export const SHIRTS = ['#2E7D32', '#1E7FA8', '#E8A317', '#D9534F', '#7E57C2', '#37474F'];
export const ACCS = ['Không', 'Kính', 'Khăn quàng', 'Hoa cài tóc', 'Khẩu trang', 'Đeo ba lô'];
export const OUTFITS = ['Áo thun', 'Áo bà ba', 'Đồng phục Hành Tinh Xanh', 'Áo phản quang', 'Quần yếm'];
export const PANTS = ['#4E5D3A', '#37474F', '#8D6E63', '#3F51B5', '#212121'];
export const SHOES = ['Ủng cao su', 'Dép tổ ong', 'Giày thể thao', 'Dép lê'];
export const TOOLS = ['Tay không', 'Cuốc', 'Xẻng', 'Bình xịt', 'Giỏ thu hoạch', 'Kéo tỉa cành'];
export const LEN = [SKINS, HAIRS, HAIR_COLORS, HATS, SHIRTS, ACCS, OUTFITS, PANTS, SHOES, TOOLS].map((l) => l.length);
export const DEFAULT_AVATAR: Avatar = [1, 0, 0, 1, 0, 0, 2, 0, 0, 0];
export const isAvatar = (a: unknown): a is Avatar => Array.isArray(a) && a.length >= 6 && a.length <= 10 && a.every((x) => Number.isInteger(x) && x >= 0 && x < 10);
export const clampA = (a: Avatar): Avatar => LEN.map((n, i) => ((a[i] ?? (i === 6 ? 2 : 0)) as number) % n);
export const randomAvatar = (): Avatar => LEN.map((n) => Math.floor(Math.random() * n));
export type Act = 'walk' | 'water' | 'fert' | 'sun' | 'cheer' | 'idle' | 'dig' | 'harvest';
