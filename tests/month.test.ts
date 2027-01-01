// Sang tháng mới: XP về 0, lưu XP tháng cũ; hạt và chuỗi ngày được giữ.
import assert from 'node:assert/strict';
const mem = new Map<string, string>();
(globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
(globalThis as any).window = globalThis; (globalThis as any).document = { addEventListener() {}, hidden: false };
const { useStore } = await import('../src/store');
const S = () => useStore.getState();
useStore.setState({ xp: 1200, weekXp: 300, coins: 77, xpMonth: '2000-01', xpHist: {} } as any);
S().rollover();
assert.equal(S().xp, 0); assert.equal(S().weekXp, 0); assert.equal(S().coins, 77);
assert.equal(S().xpHist['2000-01'], 1200);
useStore.setState({ xp: 50 } as any); S().rollover();
assert.equal(S().xp, 50, 'cùng tháng thì không reset');
useStore.setState({ xp: 900, xpMonth: '' } as any); S().rollover();
assert.equal(S().xp, 900, 'dữ liệu cũ chưa có tháng thì giữ nguyên');
console.log('month.test: tất cả đạt');
