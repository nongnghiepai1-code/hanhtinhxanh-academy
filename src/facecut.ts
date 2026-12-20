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

export type Cut = { url: string; skin: string; hair: string };
const hex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
function sample(src: HTMLCanvasElement, pts: [number, number][], rad: number): [number, number, number] | null {
  const g = src.getContext('2d')!; let r = 0, gg = 0, b = 0, n = 0;
  for (const [x, y] of pts) { if (x < rad || y < rad || x > src.width - rad || y > src.height - rad) continue; const d = g.getImageData(x - rad, y - rad, rad * 2, rad * 2).data; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; } }
  return n ? [r / n, gg / n, b / n] : null;
}
export async function cutFace(src: HTMLCanvasElement): Promise<Cut> {
  const W = src.width, H = src.height; let poly: [number, number][]; let skinPts: [number, number][]; let hairPt: [number, number];
  try {
    const l = await timeout(load(), 25000); const res = l.detect(src); const p = res.faceLandmarks?.[0]; if (!p) throw new Error('noface');
    poly = OVAL.map((i) => [p[i].x * W, p[i].y * H] as [number, number]);
    const pt = (i: number): [number, number] => [p[i].x * W, p[i].y * H]; skinPts = [pt(50), pt(280), pt(4)];
    const top = pt(10); hairPt = [top[0], top[1] - H * 0.05];
  } catch {
    poly = Array.from({ length: 48 }, (_, i) => { const t = (i / 48) * Math.PI * 2; return [W / 2 + Math.cos(t) * W * 0.33, H * 0.52 + Math.sin(t) * H * 0.43] as [number, number]; });
    skinPts = [[W * 0.38, H * 0.56], [W * 0.62, H * 0.56]]; hairPt = [W / 2, H * 0.08];
  }
  const xs = poly.map((q) => q[0]), ys = poly.map((q) => q[1]); const pad = 2;
  const bx = Math.max(0, Math.min(...xs) - pad), by = Math.max(0, Math.min(...ys) - pad), bw = Math.min(W, Math.max(...xs) + pad) - bx, bh = Math.min(H, Math.max(...ys) + pad) - by;
  const sc = 128 / bh; const ow = Math.max(8, Math.round(bw * sc)), oh = 128;
  const mask = document.createElement('canvas'); mask.width = ow; mask.height = oh; const mg = mask.getContext('2d')!;
  mg.filter = 'blur(1.2px)'; mg.fillStyle = '#000'; mg.beginPath(); poly.forEach(([x, y], i) => (i ? mg.lineTo((x - bx) * sc, (y - by) * sc) : mg.moveTo((x - bx) * sc, (y - by) * sc))); mg.closePath(); mg.fill();
  const out = document.createElement('canvas'); out.width = ow; out.height = oh; const og = out.getContext('2d')!;
  og.drawImage(src, bx, by, bw, bh, 0, 0, ow, oh); og.globalCompositeOperation = 'destination-in'; og.drawImage(mask, 0, 0);
  const sk = sample(src, skinPts, 4) || [240, 200, 160]; let hc = sample(src, [hairPt], 4);
  const lum = hc ? 0.3 * hc[0] + 0.59 * hc[1] + 0.11 * hc[2] : 255; if (!hc || lum > 110) hc = [43, 27, 18];
  let url = out.toDataURL('image/webp', 0.82); if (!url.startsWith('data:image/webp')) url = out.toDataURL('image/png');
  return { url, skin: hex(...sk), hair: hex(...hc) };
}
