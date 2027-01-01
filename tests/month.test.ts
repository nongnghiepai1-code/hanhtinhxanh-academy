// Sang tháng mới: XP về 0, lưu XP tháng cũ; hạt và chuỗi ngày được giữ.
import assert from 'node:assert/strict';
const mem = new Map<string, string>();
(globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
(globalThis as any).window = globalThis; (globalThis as any).document = { addEventListener() {}, hidden: false, createElement: () => ({ style: {}, classList: { add() {}, remove() {} }, appendChild() {}, remove() {}, setAttribute() {} }), body: { appendChild() {} } };
const { useStore } = await import('../src/store');
const S = () => useStore.getState();
useStore.setState({ xp: 1200, weekXp: 300, coins: 77, xpMonth: '2000-01', xpHist: {} } as any);
S().rollover();
assert.equal(S().xp, 0); assert.equal(S().weekXp, 0); assert.equal(S().coins, 77);
assert.equal(S().xpHist['2000-01'], 1200);
useStore.setState({ xp: 50 } as any); S().rollover();
assert.equal(S().xp, 50, 'cùng tháng thì không reset');
const tm = (await import('../src/game')).monthKey();
useStore.setState({ xp: 900, xpMonth: '', xpHist: {}, dayLog: { [tm + '-01']: { xp: 120 }, '2020-12-30': { xp: 400 } } } as any); S().rollover();
assert.equal(S().xp, 120, 'dữ liệu cũ chưa có tháng: chỉ giữ XP đã kiếm trong tháng này');
// Hoàn thành bài rồi rời trang trước khi chấm xong vẫn được cộng XP đúng mục
(globalThis as any).location = { hash: '#/' };
useStore.setState({ xp: 0, daily: { date: (await import('../src/game')).today(), quiz: false, module: false, care: 0, claimed: [], xpBy: {} } } as any);
S().markModule('tf'); S().award({ xp: 12, coins: 1 });
assert.equal(S().xp, 12, 'rời trang giữa chừng vẫn được XP');
// Chọn câu hỏi: ưu tiên câu mới hôm nay, không cùng khuôn trong một lượt, không lặp câu đã gặp
const { pickFresh, today: td } = await import('../src/game');
const pool = [
  ...Array.from({ length: 6 }, (_, i) => ({ id: 'bg' + i, stem: `Giá lẻ tham khảo của SP${i} là bao nhiêu?` })),
  { id: 'x1', stem: 'Cà phê thiếu đạm có dấu hiệu nào?' }, { id: 'x2', stem: 'Mùa khô tưới mấy đợt?' }, { id: 'x3', stem: 'Bón lân giai đoạn nào?' },
  { id: 'L-' + td() + '-1', stem: 'Tin hôm nay về giá hồ tiêu?' },
];
const got = pickFresh(pool, 4, {}); assert.equal(got.length, 4);
assert.ok(got.some((q) => q.id.startsWith('L-')), 'có câu mới của hôm nay');
assert.ok(got.filter((q) => q.id.startsWith('bg')).length <= 1, 'cùng khuôn tối đa 1 câu');
const seen: Record<string, number> = { x1: 1, x2: 2 }; assert.ok(!pickFresh(pool, 3, seen).some((q) => seen[q.id]), 'ưu tiên câu chưa gặp');
console.log('month.test: tất cả đạt');
