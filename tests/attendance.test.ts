import assert from 'node:assert/strict';
import { judge, vnMinutes, WINDOWS, caFromMinutes } from '../worker/attendance';
const at = (h: number, m: number) => h * 60 + m;
// Ca sáng 06:00–08:00 (cả hai đầu mút)
assert.equal(judge('sang', at(5, 59)).ok, false);
assert.equal(judge('sang', at(6, 0)).ok, true);
assert.equal(judge('sang', at(7, 30)).ok, true);
assert.equal(judge('sang', at(8, 0)).ok, true);
assert.equal(judge('sang', at(8, 1)).ok, false);
// Ca chiều 14:00–16:00
assert.equal(judge('chieu', at(13, 59)).ok, false);
assert.equal(judge('chieu', at(14, 0)).ok, true);
assert.equal(judge('chieu', at(16, 0)).ok, true);
assert.equal(judge('chieu', at(16, 1)).ok, false);
// Ca sáng điểm danh giờ chiều là không hợp lệ, và ngược lại
assert.equal(judge('sang', at(14, 30)).ok, false);
assert.equal(judge('chieu', at(7, 0)).ok, false);
// Chưa phân ca: được cả hai khung, và tự nhận ca theo giờ
assert.deepEqual([judge(undefined, at(7, 0)).ok, judge(undefined, at(7, 0)).ca], [true, 'sang']);
assert.deepEqual([judge(undefined, at(15, 0)).ok, judge(undefined, at(15, 0)).ca], [true, 'chieu']);
assert.equal(judge(undefined, at(11, 0)).ok, false);
assert.equal(judge(undefined, at(0, 0)).ok, false);
assert.match(judge('sang', at(9, 5)).reason, /09:05/);
// Múi giờ: 01:30 UTC = 08:30 giờ Việt Nam; 23:30 UTC = 06:30 hôm sau
assert.equal(vnMinutes(Date.UTC(2026, 11, 22, 1, 30)), at(8, 30));
assert.equal(vnMinutes(Date.UTC(2026, 11, 21, 23, 30)), at(6, 30));
assert.equal(caFromMinutes(at(7, 0)), 'sang'); assert.equal(caFromMinutes(at(15, 0)), 'chieu');
assert.equal(WINDOWS.sang[0], 360);
console.log('attendance.test: tất cả đạt');
