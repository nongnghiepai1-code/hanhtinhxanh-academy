import assert from 'node:assert/strict';
import { XP_CAPS, DAY_XP_MAX, capXp, srcFromHash } from '../src/game';
let n = 0; const t = (name: string, f: () => void) => { f(); n++; console.log('  ✓', name); };
t('tổng hạn mức ngày đúng 100', () => assert.equal(DAY_XP_MAX, 100));
t('nguồn lạ không được cộng XP', () => { assert.equal(capXp(undefined, {}, 50), 0); assert.equal(capXp('xyz', {}, 50), 0); });
t('cộng đến hạn mức rồi dừng', () => { assert.equal(capXp('news', {}, 20), 6); assert.equal(capXp('news', { news: 6 }, 20), 0); assert.equal(capXp('news', { news: 4 }, 20), 2); });
t('làm lại 1000 lần vẫn tối đa 100 XP/ngày', () => {
  const by: Record<string, number> = {}; let tot = 0;
  for (let i = 0; i < 1000; i++) for (const s of [...Object.keys(XP_CAPS), 'khong-co']) { const g = capXp(s, by, 50); by[s] = (by[s] || 0) + g; tot += g; }
  assert.equal(tot, 100);
});
t('suy nguồn từ đường dẫn', () => { assert.equal(srcFromHash('#/learn/roleplay'), 'role'); assert.equal(srcFromHash('#/learn/match'), 'match'); assert.equal(srcFromHash('#/quiz?path=1'), 'quiz'); assert.equal(srcFromHash('#/garden'), 'garden'); assert.equal(srcFromHash('#/rank'), undefined); });
console.log(`xp: ${n} phép thử đạt`);
