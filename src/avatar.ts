export type Avatar = [skin: number, hair: number, hairColor: number, hat: number, shirt: number, acc: number];
export const SKINS = ['#FFE0C2', '#F5C9A0', '#E3A877', '#C58A5C', '#8D5A3B'];
export const HAIRS = ['Tóc ngắn', 'Tóc mái lệch', 'Tóc dài', 'Búi tóc', 'Tóc xoăn', 'Cắt cua'];
export const HAIR_COLORS = ['#2B1B12', '#5A3A22', '#8A5A2B', '#D6A64A', '#B5412E', '#6B6F78'];
export const HATS = ['Không mũ', 'Nón lá', 'Mũ lưỡi trai', 'Mũ tai bèo'];
export const SHIRTS = ['#2E7D32', '#1E7FA8', '#E8A317', '#D9534F', '#7E57C2', '#37474F'];
export const ACCS = ['Không', 'Kính', 'Khăn quàng', 'Hoa cài tóc'];
export const DEFAULT_AVATAR: Avatar = [1, 0, 0, 1, 0, 0];
export const isAvatar = (a: unknown): a is Avatar => Array.isArray(a) && a.length === 6 && a.every((x) => Number.isInteger(x) && x >= 0 && x < 10);
export const clampA = (a: Avatar): Avatar => [a[0] % SKINS.length, a[1] % HAIRS.length, a[2] % HAIR_COLORS.length, a[3] % HATS.length, a[4] % SHIRTS.length, a[5] % ACCS.length];

