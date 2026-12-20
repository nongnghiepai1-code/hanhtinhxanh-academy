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
