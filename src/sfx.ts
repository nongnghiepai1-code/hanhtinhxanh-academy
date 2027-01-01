// Âm thanh cảm xúc: tổng hợp trực tiếp bằng WebAudio, không cần file âm thanh.
import type { Mood } from './avatar';
let ctx: AudioContext | null = null; let last = 0;
export const soundOn = () => localStorage.getItem('htx-sound') !== '0';
export const setSound = (v: boolean) => localStorage.setItem('htx-sound', v ? '1' : '0');
const AC = () => { if (!ctx) { const C = (window as any).AudioContext || (window as any).webkitAudioContext; if (!C) return null; ctx = new C(); } if (ctx!.state === 'suspended') ctx!.resume().catch(() => {}); return ctx; };

function tone(c: AudioContext, o: { f: number; f2?: number; t?: number; d: number; type?: OscillatorType; v?: number; vib?: number; vibHz?: number }) {
  const t0 = c.currentTime + (o.t || 0); const osc = c.createOscillator(); const g = c.createGain();
  osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(o.f, t0);
  if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t0 + o.d);
  if (o.vib) { const l = c.createOscillator(); const lg = c.createGain(); l.frequency.value = o.vibHz || 7; lg.gain.value = o.vib; l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + o.d + 0.05); }
  const v = o.v ?? 0.18; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.d);
  osc.connect(g); g.connect(c.destination); osc.start(t0); osc.stop(t0 + o.d + 0.05);
}
function noise(c: AudioContext, o: { t?: number; d: number; f: number; f2?: number; v?: number; q?: number }) {
  const t0 = c.currentTime + (o.t || 0); const n = Math.floor(c.sampleRate * o.d); const buf = c.createBuffer(1, n, c.sampleRate); const ch = buf.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = buf; const fl = c.createBiquadFilter(); fl.type = 'bandpass'; fl.Q.value = o.q ?? 1.2;
  fl.frequency.setValueAtTime(o.f, t0); if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2, t0 + o.d);
  const g = c.createGain(); const v = o.v ?? 0.3; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + o.d * 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.d);
  s.connect(fl); fl.connect(g); g.connect(c.destination); s.start(t0);
}

export function playMood(m: Mood) {
  if (!soundOn() || m === 'neutral') return;
  const now = Date.now(); if (now - last < 500) return; last = now;
  const c = AC(); if (!c) return;
  switch (m) {
    case 'happy': tone(c, { f: 660, d: .12, type: 'triangle' }); tone(c, { f: 880, t: .11, d: .2, type: 'triangle' }); break;
    case 'laugh': for (let i = 0; i < 6; i++) tone(c, { f: i % 2 ? 330 : 420, f2: i % 2 ? 300 : 380, t: i * .15, d: .1, type: 'square', v: .09 }); noise(c, { d: .9, f: 1800, v: .04 }); break;
    case 'sad': tone(c, { f: 392, f2: 370, d: .45, type: 'sawtooth', v: .08, vib: 5, vibHz: 6 }); tone(c, { f: 349, f2: 262, t: .5, d: .8, type: 'sawtooth', v: .08, vib: 6, vibHz: 6 }); break;
    case 'cry': for (let i = 0; i < 4; i++) tone(c, { f: 520 - i * 30, f2: 380 - i * 30, t: i * .28, d: .24, type: 'sine', v: .14, vib: 18, vibHz: 14 }); noise(c, { t: .1, d: 1, f: 700, v: .03 }); break;
    case 'wow': tone(c, { f: 300, f2: 900, d: .35, type: 'sine', v: .16 }); tone(c, { f: 1200, t: .36, d: .25, type: 'triangle', v: .1 }); break;
    case 'think': tone(c, { f: 280, f2: 340, d: .35, type: 'sine', v: .13, vib: 8, vibHz: 5 }); tone(c, { f: 340, f2: 300, t: .4, d: .35, type: 'sine', v: .12, vib: 8, vibHz: 5 }); break;
    case 'love': [523, 659, 784, 1047].forEach((f, i) => tone(c, { f, t: i * .09, d: .5, type: 'sine', v: .11 })); break;
    case 'sleepy': tone(c, { f: 330, f2: 150, d: 1.1, type: 'sine', v: .12 }); noise(c, { t: 1.2, d: .8, f: 160, v: .22, q: .6 }); break;
    case 'cool': tone(c, { f: 110, d: .5, type: 'sawtooth', v: .1 }); noise(c, { d: .3, f: 800, f2: 4000, v: .08 }); tone(c, { f: 1568, t: .25, d: .5, type: 'sine', v: .09 }); break;
    case 'worry': for (let i = 0; i < 6; i++) tone(c, { f: 880, t: i * .09, d: .07, type: 'sine', v: .1 }); tone(c, { f: 330, f2: 300, t: .6, d: .4, type: 'triangle', v: .08, vib: 10, vibHz: 12 }); break;
    case 'effort': noise(c, { d: .35, f: 220, f2: 140, v: .5, q: .8 }); tone(c, { f: 120, f2: 90, d: .35, type: 'sawtooth', v: .1 }); break;
    case 'proud': [523, 659, 784, 1047].forEach((f, i) => tone(c, { f, t: i * .13, d: i === 3 ? .7 : .2, type: 'square', v: .09 })); noise(c, { t: .5, d: .5, f: 5000, v: .05 }); break;
    case 'silly': tone(c, { f: 200, f2: 700, d: .3, type: 'sine', v: .2, vib: 40, vibHz: 18 }); noise(c, { t: .35, d: .5, f: 300, v: .35, q: .5 }); break;
    case 'dizzy': tone(c, { f: 500, d: 1.2, type: 'sine', v: .14, vib: 200, vibHz: 4 }); break;
    case 'relief': noise(c, { d: 1, f: 900, f2: 300, v: .5, q: .4 }); tone(c, { f: 400, f2: 300, t: .6, d: .5, type: 'sine', v: .06 }); break;
    case 'shock': tone(c, { f: 900, f2: 120, d: .45, type: 'sawtooth', v: .14 }); noise(c, { d: .25, f: 3000, v: .3 }); tone(c, { f: 80, t: .1, d: .5, type: 'sine', v: .2 }); break;
  }
}

export type Ui = 'tap' | 'ok' | 'bad' | 'coin' | 'level' | 'badge' | 'checkin' | 'remind' | 'whoosh' | 'unlock';
let lastUi = 0;
export function playUi(k: Ui) {
  if (!soundOn()) return;
  const now = Date.now(); if (k === 'tap' && now - lastUi < 60) return; lastUi = now;
  const c = AC(); if (!c) return;
  switch (k) {
    case 'tap': tone(c, { f: 520, f2: 760, d: .07, type: 'triangle', v: .07 }); break;
    case 'ok': tone(c, { f: 784, d: .1, type: 'triangle', v: .15 }); tone(c, { f: 1175, t: .09, d: .26, type: 'triangle', v: .15 }); noise(c, { t: .09, d: .2, f: 6000, v: .04 }); break;
    case 'bad': tone(c, { f: 220, f2: 140, d: .32, type: 'sawtooth', v: .1 }); tone(c, { f: 200, f2: 120, t: .12, d: .3, type: 'square', v: .05 }); break;
    case 'coin': tone(c, { f: 988, d: .08, type: 'square', v: .08 }); tone(c, { f: 1319, t: .08, d: .38, type: 'square', v: .08 }); break;
    case 'level': [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(c, { f, t: i * .09, d: .3, type: 'triangle', v: .13 })); noise(c, { t: .5, d: .8, f: 5000, v: .06 }); break;
    case 'badge': [659, 880, 1319].forEach((f, i) => tone(c, { f, t: i * .12, d: .5, type: 'sine', v: .14 })); tone(c, { f: 2093, t: .4, d: .6, type: 'sine', v: .06 }); break;
    case 'checkin': tone(c, { f: 523, d: .12, type: 'triangle', v: .14 }); tone(c, { f: 659, t: .1, d: .12, type: 'triangle', v: .14 }); tone(c, { f: 784, t: .2, d: .35, type: 'triangle', v: .14 }); break;
    case 'remind': tone(c, { f: 880, d: .14, type: 'sine', v: .13 }); tone(c, { f: 880, t: .2, d: .14, type: 'sine', v: .13 }); tone(c, { f: 1109, t: .4, d: .3, type: 'sine', v: .12 }); break;
    case 'whoosh': noise(c, { d: .3, f: 400, f2: 3500, v: .12, q: .5 }); break;
    case 'unlock': tone(c, { f: 400, f2: 1200, d: .25, type: 'sine', v: .12 }); tone(c, { f: 1568, t: .25, d: .4, type: 'triangle', v: .1 }); break;
  }
}

// ===== Âm thanh vui nhộn cho vườn, học, giải trí =====
export type Fx2 = 'water' | 'fert' | 'sun' | 'plant' | 'dig' | 'harvest' | 'pop' | 'combo' | 'fanfare' | 'spin' | 'chest' | 'streak' | 'page' | 'flip' | 'match' | 'tick' | 'chirp' | 'cricket' | 'cow' | 'pig' | 'rooster' | 'frog' | 'elephant' | 'turtle' | 'clap' | 'cheer' | 'whistle' | 'drum' | 'aww' | 'wow' | 'horn' | 'bell' | 'sparkle' | 'jingle' | 'crowd' | 'wind' | 'drip' | 'gong' | 'harp' | 'swoosh' | 'hello' | 'check';
let lastFx = 0;
export function playFx(k: Fx2) {
  if (!soundOn()) return;
  const now = Date.now(); if ((k === 'page' || k === 'flip' || k === 'tick') && now - lastFx < 90) return; lastFx = now;
  const c = AC(); if (!c) return;
  switch (k) {
    case 'water': noise(c, { d: .7, f: 2500, f2: 900, v: .18, q: .7 }); for (let i = 0; i < 5; i++) tone(c, { f: 700 + i * 90, f2: 400, t: .1 + i * .09, d: .09, type: 'sine', v: .07 }); break; // nước chảy, giọt tí tách
    case 'fert': for (let i = 0; i < 7; i++) noise(c, { t: i * .06, d: .08, f: 3200 + (i % 3) * 600, v: .12, q: 2 }); tone(c, { f: 523, t: .4, d: .25, type: 'triangle', v: .08 }); break; // rắc phân
    case 'sun': [784, 988, 1175, 1568].forEach((f, i) => tone(c, { f, t: i * .07, d: .5, type: 'sine', v: .07 })); noise(c, { t: .1, d: .6, f: 7000, v: .03 }); break; // lấp lánh nắng
    case 'plant': noise(c, { d: .18, f: 200, f2: 120, v: .35, q: .8 }); tone(c, { f: 180, f2: 90, d: .2, type: 'sine', v: .16 }); tone(c, { f: 659, t: .2, d: .15, type: 'triangle', v: .1 }); break; // xúc đất, gieo hạt
    case 'dig': noise(c, { d: .16, f: 260, f2: 120, v: .4, q: .7 }); noise(c, { t: .22, d: .16, f: 240, f2: 110, v: .4, q: .7 }); break;
    case 'harvest': tone(c, { f: 300, f2: 900, d: .12, type: 'sine', v: .16 }); [784, 988, 1175, 1568].forEach((f, i) => tone(c, { f, t: .12 + i * .08, d: .35, type: 'triangle', v: .12 })); for (let i = 0; i < 4; i++) tone(c, { f: 1319, t: .5 + i * .07, d: .08, type: 'square', v: .05 }); break; // bật ra, leng keng hạt vàng
    case 'pop': tone(c, { f: 300, f2: 1000, d: .08, type: 'sine', v: .18 }); break;
    case 'combo': [523, 659, 784, 1047, 1319].forEach((f, i) => tone(c, { f, t: i * .06, d: .16, type: 'square', v: .06 })); break;
    case 'fanfare': [392, 392, 392, 523, 659, 523, 659, 784].forEach((f, i) => tone(c, { f, t: i * .11, d: i > 5 ? .5 : .12, type: 'square', v: .08 })); [523, 659, 784].forEach((f) => tone(c, { f, t: .95, d: .9, type: 'triangle', v: .1 })); noise(c, { t: .9, d: 1, f: 6000, v: .07 }); for (let i = 0; i < 8; i++) noise(c, { t: 1 + i * .1, d: .06, f: 4000, v: .1, q: 2 }); break; // kèn mừng + pháo giấy
    case 'spin': for (let i = 0; i < 14; i++) tone(c, { f: 900 + (i % 2) * 120, t: i * (.05 + i * .008), d: .04, type: 'square', v: .06 }); break; // vòng quay tích tắc chậm dần
    case 'chest': tone(c, { f: 120, f2: 80, d: .25, type: 'sawtooth', v: .12 }); noise(c, { t: .15, d: .4, f: 600, f2: 3000, v: .1 }); [659, 880, 1175, 1568].forEach((f, i) => tone(c, { f, t: .35 + i * .08, d: .4, type: 'triangle', v: .11 })); break;
    case 'streak': [440, 554, 659, 880, 1109].forEach((f, i) => tone(c, { f, t: i * .08, d: .3, type: 'sawtooth', v: .06 })); tone(c, { f: 1760, t: .45, d: .6, type: 'sine', v: .08 }); break;
    case 'page': noise(c, { d: .14, f: 800, f2: 2800, v: .07, q: .5 }); break;
    case 'flip': tone(c, { f: 500, f2: 900, d: .06, type: 'triangle', v: .09 }); break;
    case 'match': tone(c, { f: 880, d: .08, type: 'triangle', v: .12 }); tone(c, { f: 1319, t: .08, d: .2, type: 'triangle', v: .12 }); tone(c, { f: 1760, t: .16, d: .25, type: 'sine', v: .07 }); break;
    case 'tick': tone(c, { f: 1000, d: .03, type: 'square', v: .05 }); break;
    case 'chirp': for (let i = 0; i < 3; i++) tone(c, { f: 2600 + i * 200, f2: 3600, t: i * .13, d: .07, type: 'sine', v: .05 }); break; // chim hót
    case 'cricket': for (let i = 0; i < 6; i++) tone(c, { f: 4300, t: i * .05, d: .03, type: 'square', v: .02 }); break; // dế
    case 'cow': tone(c, { f: 130, f2: 95, d: .9, type: 'sawtooth', v: .12, vib: 6, vibHz: 5 }); tone(c, { f: 260, f2: 190, d: .9, type: 'triangle', v: .06 }); break; // trâu ò
    case 'pig': for (let i = 0; i < 3; i++) { tone(c, { f: 380, f2: 240, t: i * .16, d: .12, type: 'sawtooth', v: .1 }); noise(c, { t: i * .16, d: .1, f: 900, v: .1 }); } break; // ụt ịt
    case 'rooster': [600, 800, 700, 1000].forEach((f, i) => tone(c, { f, f2: f * 1.25, t: i * .13, d: i === 3 ? .6 : .12, type: 'sawtooth', v: .09, vib: i === 3 ? 25 : 0, vibHz: 18 })); break; // ò ó o o
    case 'frog': for (let i = 0; i < 2; i++) tone(c, { f: 200, f2: 120, t: i * .2, d: .18, type: 'square', v: .09, vib: 30, vibHz: 28 }); break; // ộp ộp
    case 'elephant': tone(c, { f: 400, f2: 1100, d: .7, type: 'sawtooth', v: .12, vib: 12, vibHz: 14 }); noise(c, { d: .6, f: 1200, v: .08 }); break; // voi rống
    case 'clap': for (let i = 0; i < 14; i++) noise(c, { t: i * .055 + Math.random() * .03, d: .05, f: 1800 + Math.random() * 2200, v: .16, q: .8 }); break; // vỗ tay rào rào
    case 'cheer': for (let i = 0; i < 22; i++) noise(c, { t: i * .045 + Math.random() * .03, d: .07, f: 1500 + Math.random() * 2500, v: .14, q: .7 }); [520, 660, 784, 1047].forEach((f, i) => tone(c, { f, f2: f * 1.4, t: .05 + i * .09, d: .5, type: 'sawtooth', v: .05, vib: 14, vibHz: 9 })); noise(c, { t: .25, d: 1.1, f: 2200, f2: 3600, v: .12, q: .5 }); break; // đám đông reo hò "yeahhh" + vỗ tay
    case 'whistle': tone(c, { f: 1500, f2: 2600, d: .28, type: 'sine', v: .12, vib: 60, vibHz: 22 }); tone(c, { f: 2600, f2: 2000, t: .3, d: .35, type: 'sine', v: .1 }); break; // huýt sáo cổ vũ
    case 'drum': for (let i = 0; i < 10; i++) { tone(c, { f: 150, f2: 70, t: i * .07, d: .08, type: 'sine', v: .2 }); noise(c, { t: i * .07, d: .04, f: 900, v: .08, q: 1 }); } tone(c, { f: 110, f2: 55, t: .8, d: .3, type: 'sine', v: .3 }); noise(c, { t: .8, d: .4, f: 5000, v: .12, q: .5 }); break; // trống dồn
    case 'aww': tone(c, { f: 440, f2: 330, d: .3, type: 'triangle', v: .1 }); tone(c, { f: 392, f2: 260, t: .3, d: .45, type: 'triangle', v: .1, vib: 6, vibHz: 6 }); break; // "ồ…" tiếc nuối nhẹ nhàng
    case 'wow': tone(c, { f: 330, f2: 880, d: .35, type: 'triangle', v: .12, vib: 8, vibHz: 10 }); tone(c, { f: 880, f2: 990, t: .35, d: .35, type: 'sine', v: .1 }); break;
    case 'horn': [0, .16].forEach((t0) => { tone(c, { f: 466, t: t0, d: .14, type: 'sawtooth', v: .1 }); tone(c, { f: 587, t: t0, d: .14, type: 'sawtooth', v: .08 }); }); tone(c, { f: 466, t: .34, d: .5, type: 'sawtooth', v: .1 }); tone(c, { f: 698, t: .34, d: .5, type: 'sawtooth', v: .08 }); break; // kèn mừng
    case 'bell': [1319, 1760, 2093].forEach((f, i) => tone(c, { f, t: i * .09, d: .6, type: 'sine', v: .08 })); break; // chuông ting ting
    case 'sparkle': for (let i = 0; i < 6; i++) tone(c, { f: 1800 + Math.random() * 2400, t: i * .06 + Math.random() * .03, d: .25, type: 'sine', v: .05 }); break; // lấp lánh
    case 'jingle': [1568, 1976, 2349, 2637].forEach((f, i) => tone(c, { f, t: i * .055, d: .22, type: 'triangle', v: .08 })); tone(c, { f: 3136, t: .25, d: .4, type: 'sine', v: .05 }); break; // đồng xu leng keng
    case 'crowd': noise(c, { d: 1.3, f: 1200, f2: 2400, v: .07, q: .4 }); for (let i = 0; i < 8; i++) noise(c, { t: .4 + i * .07, d: .05, f: 2000 + Math.random() * 2000, v: .08, q: .8 }); break; // khán đài xôn xao
    case 'wind': noise(c, { d: 1.6, f: 400, f2: 900, v: .05, q: .3 }); break; // gió nhẹ
    case 'drip': tone(c, { f: 1400, f2: 700, d: .12, type: 'sine', v: .09 }); tone(c, { f: 1100, f2: 600, t: .35, d: .1, type: 'sine', v: .05 }); break; // giọt nước
    case 'gong': tone(c, { f: 196, d: 1.4, type: 'sine', v: .16, vib: 2, vibHz: 3 }); tone(c, { f: 392, d: 1, type: 'triangle', v: .07 }); noise(c, { d: .5, f: 900, v: .05, q: .5 }); break; // cồng khai cuộc
    case 'harp': [392, 494, 587, 784, 988].forEach((f, i) => tone(c, { f, t: i * .07, d: .6, type: 'triangle', v: .07 })); break; // đàn hạc lướt
    case 'swoosh': noise(c, { d: .28, f: 500, f2: 3200, v: .09, q: .5 }); break; // vụt chuyển cảnh
    case 'hello': [523, 659, 784].forEach((f, i) => tone(c, { f, t: i * .1, d: .3, type: 'sine', v: .08 })); break; // chào
    case 'check': tone(c, { f: 660, d: .09, type: 'triangle', v: .1 }); tone(c, { f: 990, t: .09, d: .22, type: 'triangle', v: .1 }); break; // "ting" đã xong
    case 'turtle': tone(c, { f: 330, f2: 300, d: .35, type: 'triangle', v: .08, vib: 4, vibHz: 4 }); tone(c, { f: 310, f2: 270, t: .45, d: .4, type: 'triangle', v: .08 }); break; // rùa khò khè
  }
}
const ANIMALS: Fx2[] = ['cow', 'pig', 'rooster', 'frog', 'elephant', 'turtle'];
/** Tiếng kêu của con vật đang cưỡi: vehicle 5=Trâu, 6=Heo, 7=Gà, 8=Ếch, 9=Voi, 10=Rùa */
export const animalSound = (veh: number) => { if (veh >= 5 && veh <= 10) playFx(ANIMALS[veh - 5]); };

// ===== Giọng đọc chúc mừng bằng tên nhân vật (trình duyệt đọc tiếng Việt, nếu máy có giọng) =====
export const voiceOn = () => localStorage.getItem('htx-voice') !== '0';
export const setVoice = (v: boolean) => localStorage.setItem('htx-voice', v ? '1' : '0');
let lastSay = 0;
export function say(text: string, force = false) {
  try {
    if (!voiceOn() || !soundOn() || typeof speechSynthesis === 'undefined') return;
    const now = Date.now(); if (!force && now - lastSay < 3500) return; lastSay = now;
    const clean = text.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/gu, '').replace(/\s+/g, ' ').trim(); if (!clean) return;
    const u = new SpeechSynthesisUtterance(clean); u.lang = 'vi-VN'; u.rate = 1.02; u.pitch = 1.15;
    const v = speechSynthesis.getVoices().find((x) => /^vi/i.test(x.lang)); if (v) u.voice = v;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch { /* máy không hỗ trợ giọng đọc thì bỏ qua */ }
}
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
export type SayKind = 'win' | 'perfect' | 'try' | 'checkin' | 'level' | 'full' | 'harvest' | 'streak' | 'hello';
export const congrats = (kind: SayKind, name: string, n?: number | string) => {
  const nm = (name || 'bạn').trim().slice(0, 20);
  const L: Record<SayKind, string[]> = {
    win: [`Giỏi lắm ${nm}!`, `${nm} làm tốt lắm!`, `Hoan hô ${nm}!`, `${nm} đỉnh quá!`],
    perfect: [`Tuyệt đối ${nm}! Điểm mười luôn!`, `Quá xuất sắc ${nm}! Không sai câu nào!`, `${nm} ơi, bạn là cao thủ!`],
    try: [`Không sao ${nm} ơi, thử lại nào!`, `Cố lên ${nm}, lần sau sẽ tốt hơn!`, `${nm} đừng buồn, ôn lại một chút là được!`],
    checkin: [`Chào ${nm}! Điểm danh thành công, chúc một ngày làm việc vui vẻ!`, `Xin chào ${nm}, đã tính công hôm nay!`],
    level: [`Chúc mừng ${nm} lên cấp ${n}!`, `${nm} lên cấp ${n} rồi, giỏi quá!`],
    full: [`Chúc mừng ${nm}! Hôm nay bạn đã đạt tối đa điểm kinh nghiệm!`, `${nm} hoàn thành toàn bộ nhiệm vụ hôm nay!`],
    harvest: [`${nm} thu hoạch được rồi, bội thu!`, `Trúng mùa rồi ${nm} ơi!`],
    streak: [`${nm} giữ chuỗi ${n} ngày liên tiếp, tuyệt vời!`],
    hello: [`Chào ${nm}, hôm nay mình học gì nào?`],
  };
  say(pick(L[kind]));
};

// ===== Âm thanh nền vườn: chim hót ban ngày, dế ban đêm =====
let amb: number | undefined;
export function stopAmbient() { if (amb) { clearInterval(amb); amb = undefined; } }
export function startAmbient() {
  stopAmbient();
  amb = window.setInterval(() => { if (document.hidden || !soundOn()) return; const h = new Date().getHours(); if (Math.random() < 0.5) playFx(h >= 6 && h < 18 ? 'chirp' : 'cricket'); }, 7000);
}

// ===== Cổ vũ: vỗ tay, reo hò, lời khen theo kết quả làm bài =====
let okRun = 0; let lastCheerSay = 0;
const CHEER = ['Chính xác!', 'Đúng rồi, giỏi quá!', 'Tuyệt vời!', 'Quá đỉnh!', 'Hoan hô!', 'Cố lên, sắp tới đích rồi!'];
const SOFT = ['Không sao, cố lên!', 'Gần đúng rồi, thử lại nhé!', 'Bình tĩnh, bạn làm được!'];
/** Gọi sau mỗi câu trả lời: đúng thì vỗ tay (đúng liên tiếp thì reo hò to hơn), sai thì động viên nhẹ nhàng. */
export function cheerAnswer(ok: boolean) {
  if (!soundOn()) return;
  if (ok) {
    okRun++;
    if (okRun >= 3 && okRun % 3 === 0) { playFx('cheer'); setTimeout(() => playFx('whistle'), 500); say(`${okRun} câu đúng liên tiếp! Tuyệt vời!`, true); }
    else { playFx('clap'); if (Date.now() - lastCheerSay > 6000 && Math.random() < 0.5) { lastCheerSay = Date.now(); say(pick(CHEER)); } }
  } else { okRun = 0; playFx('aww'); if (Date.now() - lastCheerSay > 6000 && Math.random() < 0.5) { lastCheerSay = Date.now(); say(pick(SOFT)); } }
}
/** Gọi khi kết thúc một bài: điểm cao thì reo hò, vừa thì vỗ tay, thấp thì động viên. ratio từ 0 đến 1. */
export function cheerResult(ratio: number, name: string) {
  okRun = 0; if (!soundOn()) return;
  if (ratio >= 0.9) { playFx('drum'); setTimeout(() => { playFx('cheer'); playFx('horn'); }, 800); setTimeout(() => playFx('clap'), 1800); congrats('perfect', name); }
  else if (ratio >= 0.6) { playFx('clap'); setTimeout(() => playFx('whistle'), 500); congrats('win', name); }
  else { playFx('aww'); congrats('try', name); }
}

// ===== Âm thanh theo từng menu: vào trang có tiếng riêng, trong trang có âm nền sinh động =====
const ROUTE_ENTER: [RegExp, Fx2[]][] = [
  [/^\/$/, ['chirp', 'harp']], [/^\/garden/, ['drip', 'chirp']], [/^\/learn$/, ['page', 'bell']], [/^\/quiz/, ['gong']],
  [/^\/rank/, ['drum', 'crowd']], [/^\/rewards/, ['sparkle', 'jingle']], [/^\/profile/, ['hello']], [/^\/checkin/, ['bell', 'sparkle']],
  [/^\/leave/, ['page']], [/^\/avatar/, ['sparkle']], [/^\/arcade/, ['combo']], [/^\/path/, ['harp']], [/^\/learn\/(doctor|season)/, ['chirp', 'wind']], [/^\/learn\//, ['swoosh']],
];
export function enterRoute(path: string) {
  if (!soundOn()) return; const hit = ROUTE_ENTER.find(([re]) => re.test(path)); if (!hit) { playFx('swoosh'); return; }
  hit[1].forEach((k, i) => setTimeout(() => playFx(k), i * 220));
}
const AMB: [RegExp, Fx2[]][] = [
  [/^\/$|^\/garden/, ['chirp', 'cricket', 'drip', 'wind', 'chirp']], [/^\/learn/, ['tick', 'page']], [/^\/rank/, ['crowd', 'clap']],
  [/^\/rewards/, ['sparkle', 'jingle']], [/^\/checkin/, ['sparkle', 'bell']],
];
let rAmb: number | undefined;
/** Âm nền theo trang đang mở (chim, gió, giọt nước ở vườn; khán đài ở thi đấu; lấp lánh ở quà). */
export function startRouteAmbient() {
  if (rAmb) return; rAmb = window.setInterval(() => {
    if (document.hidden || !soundOn()) return; const path = (location.hash || '#/').slice(1).split('?')[0] || '/';
    const hit = AMB.find(([re]) => re.test(path)); if (!hit || Math.random() < 0.45) return;
    const h = new Date().getHours(); let k = hit[1][Math.floor(Math.random() * hit[1].length)];
    if ((k === 'chirp') && (h < 6 || h >= 18)) k = 'cricket'; playFx(k);
  }, 9000);
}
/** Tiếng bấm nhẹ cho mọi nút, tiếng "ting" cho nút chính. Gọi một lần khi mở ứng dụng. */
export function installClickSounds() {
  if ((window as any).__clickSnd) return; (window as any).__clickSnd = true; let last = 0;
  document.addEventListener('click', (e) => {
    if (!soundOn()) return; const el = (e.target as HTMLElement)?.closest?.('button, a, label, [role=button]') as HTMLElement | null; if (!el) return;
    if ((el as HTMLButtonElement).disabled) return; const now = Date.now(); if (now - last < 120) return; last = now;
    const cl = el.className?.toString() || '';
    if (/btn-p|btn-a/.test(cl)) playFx('check'); else if (el.closest('nav')) playFx('pop'); else playUi('tap');
  }, true);
}
