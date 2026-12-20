// Cắt đúng khuôn mặt (bỏ nền) bằng nhận diện điểm mốc khuôn mặt chạy ngay trên máy người dùng.
// Ảnh KHÔNG bị gửi đi đâu; chỉ tải thư viện + mô hình nhận diện từ CDN. Không tải được thì cắt hình oval.
const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
let lm: Promise<any> | null = null;
const load = () => (lm ||= (async () => {
  const mod: any = await import(/* @vite-ignore */ BASE + '/vision_bundle.mjs');
  const fs = await mod.FilesetResolver.forVisionTasks(BASE + '/wasm');
  return mod.FaceLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: MODEL, delegate: 'CPU' }, runningMode: 'IMAGE', numFaces: 1 });
})().catch((e) => { lm = null; throw e; }));
const timeout = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<T>((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);

let sg: Promise<any> | null = null;
const loadSeg = () => (sg ||= (async () => {
  const mod: any = await import(/* @vite-ignore */ BASE + '/vision_bundle.mjs');
  const fs = await mod.FilesetResolver.forVisionTasks(BASE + '/wasm');
  return mod.ImageSegmenter.createFromOptions(fs, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite', delegate: 'CPU' }, runningMode: 'IMAGE', outputCategoryMask: true, outputConfidenceMasks: false });
})().catch((e) => { sg = null; throw e; }));

export type Cut = { url: string; thumb: string; skin: string; hair: string; full: boolean };
const enc = (c: HTMLCanvasElement, q: number) => { const u = c.toDataURL('image/webp', q); return u.startsWith('data:image/webp') ? u : c.toDataURL('image/png'); };
function pack(out: HTMLCanvasElement) {
  const th = document.createElement('canvas'); th.height = 128; th.width = Math.max(8, Math.round((out.width * 128) / out.height)); const g = th.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(out, 0, 0, th.width, th.height);
  return { url: enc(out, 0.92), thumb: enc(th, 0.85) };
}
const hex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
function sample(src: HTMLCanvasElement, pts: [number, number][], rad: number): [number, number, number] | null {
  const g = src.getContext('2d')!; let r = 0, gg = 0, b = 0, n = 0;
  for (const [x, y] of pts) { if (x < rad || y < rad || x > src.width - rad || y > src.height - rad) continue; const d = g.getImageData(x - rad, y - rad, rad * 2, rad * 2).data; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; } }
  return n ? [r / n, gg / n, b / n] : null;
}
export async function cutFace(src: HTMLCanvasElement): Promise<Cut> {
  const W = src.width, H = src.height; let landmarked = false; let poly: [number, number][]; let skinPts: [number, number][]; let hairPt: [number, number];
  try {
    const l = await timeout(load(), 25000); const res = l.detect(src); const p = res.faceLandmarks?.[0]; if (!p) throw new Error('noface');
    poly = OVAL.map((i) => [p[i].x * W, p[i].y * H] as [number, number]);
    landmarked = true; const pt = (i: number): [number, number] => [p[i].x * W, p[i].y * H]; skinPts = [pt(50), pt(280), pt(4)];
    const top = pt(10); hairPt = [top[0], top[1] - H * 0.05];
  } catch {
    poly = Array.from({ length: 48 }, (_, i) => { const t = (i / 48) * Math.PI * 2; return [W / 2 + Math.cos(t) * W * 0.33, H * 0.52 + Math.sin(t) * H * 0.43] as [number, number]; });
    skinPts = [[W * 0.38, H * 0.56], [W * 0.62, H * 0.56]]; hairPt = [W / 2, H * 0.08];
  }
  const xs = poly.map((q) => q[0]), ys = poly.map((q) => q[1]);
  const rad = Math.max(3, Math.round(W / 100)); const sk = sample(src, skinPts, rad) || [240, 200, 160];
  if (landmarked) {
    try {
      const sgm = await timeout(loadSeg(), 25000); const r = sgm.segment(src); const cm = r.categoryMask; const d: Uint8Array = cm.getAsUint8Array(); const mw = cm.width, mh = cm.height; cm.close?.();
      const small = document.createElement('canvas'); small.width = mw; small.height = mh; const sgx = small.getContext('2d')!; const id = sgx.createImageData(mw, mh);
      const ymid = Math.min(...ys) + 0.58 * (Math.max(...ys) - Math.min(...ys)); for (let i = 0; i < d.length; i++) { const c = d[i]; const yy = Math.floor(i / mw) * (H / mh); const on = c === 1 || c === 3 || (c === 2 && yy < ymid); id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = 0; id.data[i * 4 + 3] = on ? 255 : 0; }
      sgx.putImageData(id, 0, 0);
      const fw = Math.max(...xs) - Math.min(...xs); const chin = Math.max(...ys) + H * 0.005; const x0 = Math.min(...xs) - fw * 0.55, x1 = Math.max(...xs) + fw * 0.55;
      const full = document.createElement('canvas'); full.width = W; full.height = H; const fg = full.getContext('2d')!;
      fg.save(); fg.beginPath(); fg.rect(x0, 0, x1 - x0, chin); fg.clip(); fg.filter = `blur(${(W * 0.0032).toFixed(1)}px)`; fg.imageSmoothingQuality = 'high'; fg.drawImage(small, 0, 0, W, H); fg.restore();
      fg.filter = `blur(${(W * 0.0024).toFixed(1)}px)`; fg.fillStyle = '#000'; fg.beginPath(); poly.forEach(([x, y], i) => (i ? fg.lineTo(x, y) : fg.moveTo(x, y))); fg.closePath(); fg.fill(); fg.filter = 'none';
      const a = fg.getImageData(0, 0, W, H).data; let mnx = W, mny = H, mxx = 0, mxy = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (a[(y * W + x) * 4 + 3] > 100) { if (x < mnx) mnx = x; if (x > mxx) mxx = x; if (y < mny) mny = y; if (y > mxy) mxy = y; }
      const bw = mxx - mnx + 1, bh = mxy - mny + 1;
      if (bw > fw * 0.9 && bh > (Math.max(...ys) - Math.min(...ys)) * 0.9) {
        const oh = Math.min(380, bh); const sc2 = oh / bh; const ow = Math.round(bw * sc2); const out = document.createElement('canvas'); out.width = ow; out.height = oh; const og = out.getContext('2d')!;
        og.imageSmoothingQuality = 'high'; og.drawImage(src, mnx, mny, bw, bh, 0, 0, ow, oh); og.globalCompositeOperation = 'destination-in'; og.drawImage(full, mnx, mny, bw, bh, 0, 0, ow, oh);
        return { ...pack(out), skin: hex(...sk), hair: '#2b1b12', full: true };
      }
    } catch { /* quay về cắt oval */ }
  }
  const pad = 2;
  const bx = Math.max(0, Math.min(...xs) - pad), by = Math.max(0, Math.min(...ys) - pad), bw = Math.min(W, Math.max(...xs) + pad) - bx, bh = Math.min(H, Math.max(...ys) + pad) - by;
  const oh = Math.min(300, Math.round(bh)); const sc = oh / bh; const ow = Math.max(8, Math.round(bw * sc));
  const mask = document.createElement('canvas'); mask.width = ow; mask.height = oh; const mg = mask.getContext('2d')!;
  mg.filter = `blur(${Math.max(1, oh * 0.006).toFixed(1)}px)`; mg.fillStyle = '#000'; mg.beginPath(); poly.forEach(([x, y], i) => (i ? mg.lineTo((x - bx) * sc, (y - by) * sc) : mg.moveTo((x - bx) * sc, (y - by) * sc))); mg.closePath(); mg.fill();
  const out = document.createElement('canvas'); out.width = ow; out.height = oh; const og = out.getContext('2d')!;
  og.drawImage(src, bx, by, bw, bh, 0, 0, ow, oh); og.globalCompositeOperation = 'destination-in'; og.drawImage(mask, 0, 0);
  let hc = sample(src, [hairPt], rad);
  const lum = hc ? 0.3 * hc[0] + 0.59 * hc[1] + 0.11 * hc[2] : 255; if (!hc || lum > 110) hc = [43, 27, 18];
  return { ...pack(out), skin: hex(...sk), hair: hex(...hc), full: false };
}
