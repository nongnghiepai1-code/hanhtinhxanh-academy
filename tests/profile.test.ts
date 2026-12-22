// Kiểm tra: đăng nhập lại khôi phục nhân vật + ảnh từ máy chủ; không lẫn ảnh giữa hai tài khoản.
import assert from 'node:assert/strict';
const mem = new Map<string, string>();
(globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
(globalThis as any).window = globalThis; (globalThis as any).document = { addEventListener() {}, hidden: false };
const { useStore } = await import('../src/store');
const S = () => useStore.getState(); const PH = 'data:image/jpeg;base64,AAAA'; const AV = [1, 3, 0, 0, 2, 0, 0, 3, 2, 0, 1, 0];
const emp = (code: string, o: any = {}) => ({ code, name: code, team: 'KD', ...o });
// 1. Máy mới/xóa dữ liệu: đăng nhập lấy lại ảnh + nhân vật từ máy chủ
S().setSession('t1', emp('nv1', { photo: PH, meta: '#aaaaaa|#111111|1', avatar: AV }));
assert.equal(S().facePhoto, PH); assert.equal(S().faceThumb, PH); assert.equal(S().faceMeta, '#aaaaaa|#111111|1'); assert.deepEqual([...S().avatar], AV); assert.equal(S().faceOwner, 'nv1');
// 2. Đăng xuất rồi đăng nhập lại cùng tài khoản: giữ nguyên
S().logout(); S().setSession('t2', emp('nv1', { photo: PH, meta: '#aaaaaa|#111111|1', avatar: AV })); assert.equal(S().facePhoto, PH);
// 3. Máy chủ chưa có ảnh nhưng máy này có ảnh của chính người đó (ảnh cũ): giữ để đẩy lên
S().logout(); S().setSession('t3', emp('nv1', {})); assert.equal(S().facePhoto, PH, 'không được xóa ảnh của chính mình');
// 4. Người khác đăng nhập trên cùng máy, chưa có ảnh: không được thấy ảnh của nv1
S().logout(); S().setSession('t4', emp('nv2', {})); assert.equal(S().facePhoto, ''); assert.equal(S().faceThumb, ''); assert.equal(S().faceOwner, 'nv2');
// 5. Người khác có ảnh riêng: dùng ảnh của họ
S().logout(); S().setSession('t5', emp('nv3', { photo: 'data:image/jpeg;base64,BBBB', avatar: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] })); assert.equal(S().facePhoto, 'data:image/jpeg;base64,BBBB');
console.log('profile.test: tất cả đạt');
