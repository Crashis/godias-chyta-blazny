import { Rng } from './util.js';

let ctx = null, master = null, sfxBus = null, musicBus = null, noiseBuf = null;
const vol = { sfx: 0.7, music: 0.5 };
const last = {};
const GAP = { xp: 40, gold: 50, catch: 45, clang: 90, foeshot: 90, dig: 90, spray: 110, tape: 70, dart: 60, splat: 80, hurt: 200, crack: 60, swing: 90, throw: 90, zap: 120, bark: 180, bubble: 160, stampfall: 90, slam: 90 };

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createDynamicsCompressor();
  master.connect(ctx.destination);
  sfxBus = ctx.createGain(); musicBus = ctx.createGain();
  sfxBus.connect(master); musicBus.connect(master);
  setVolume(vol.sfx, vol.music);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export function setVolume(sfx, music) {
  vol.sfx = sfx; vol.music = music;
  if (!ctx) return;
  sfxBus.gain.value = sfx * 0.55;
  musicBus.gain.value = music * 0.32;
}
export function pauseAudio(on) { if (ctx) on ? ctx.suspend() : ctx.resume(); }

function tone(f, t, { type = 'square', to = f, v = 0.2, at = 0, bus = sfxBus, lp = 0, a = 0.004 } = {}) {
  const s = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(Math.max(20, f), s);
  if (to !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), s + t);
  g.gain.setValueAtTime(0.0001, s);
  g.gain.exponentialRampToValueAtTime(v, s + a);
  g.gain.exponentialRampToValueAtTime(0.0001, s + t);
  let out = o;
  if (lp) { const q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; o.connect(q); out = q; }
  out.connect(g); g.connect(bus);
  o.start(s); o.stop(s + t + 0.03);
}
function hiss(t, { f = 1200, to = f, q = 1, v = 0.25, at = 0, type = 'bandpass', bus = sfxBus } = {}) {
  const s = ctx.currentTime + at, n = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
  n.buffer = noiseBuf; n.loop = true; n.loopStart = Math.random();
  b.type = type; b.Q.value = q;
  b.frequency.setValueAtTime(f, s);
  if (to !== f) b.frequency.exponentialRampToValueAtTime(Math.max(30, to), s + t);
  g.gain.setValueAtTime(v, s);
  g.gain.exponentialRampToValueAtTime(0.0001, s + t);
  n.connect(b); b.connect(g); g.connect(bus);
  n.start(s); n.stop(s + t + 0.02);
}
const run = (notes, step, len, o) => notes.forEach((f, i) => tone(f, len, { ...o, at: (o.at || 0) + i * step }));

let xpPitch = 0, xpAt = 0;
const SFX = {
  xp() { const n = performance.now(); xpPitch = n - xpAt < 500 ? Math.min(14, xpPitch + 1) : 0; xpAt = n; tone(520 * Math.pow(1.06, xpPitch), 0.07, { type: 'triangle', v: 0.13 }); },
  gold() { tone(988, 0.06, { v: 0.09 }); tone(1319, 0.12, { v: 0.09, at: 0.05 }); },
  stamp() { hiss(0.08, { f: 300, v: 0.5 }); tone(150, 0.12, { type: 'sine', to: 70, v: 0.4 }); tone(784, 0.16, { type: 'triangle', v: 0.14, at: 0.08 }); },
  heal() { run([392, 494, 587, 784], 0.06, 0.14, { type: 'triangle', v: 0.15 }); },
  catch() { const p = 0.9 + Math.random() * 0.35; tone(260 * p, 0.1, { type: 'triangle', to: 620 * p, v: 0.13 }); hiss(0.05, { f: 2400, v: 0.08 }); },
  bosscatch() { hiss(0.5, { f: 500, to: 80, v: 0.6 }); run([523, 659, 784, 1047, 1319], 0.09, 0.28, { type: 'square', v: 0.13, lp: 2600 }); },
  hurt() { tone(330, 0.2, { type: 'sawtooth', to: 110, v: 0.28, lp: 1500 }); hiss(0.09, { f: 700, v: 0.3 }); },
  swing() { hiss(0.13, { f: 700, to: 2200, q: 1.6, v: 0.16 }); },
  throw() { hiss(0.1, { f: 1500, to: 500, q: 1.3, v: 0.13 }); },
  dart() { hiss(0.05, { f: 3200, to: 1600, q: 2, v: 0.1 }); },
  paper() { hiss(0.09, { f: 4200, to: 2600, v: 0.08 }); },
  cannon() { tone(180, 0.14, { type: 'sine', to: 60, v: 0.4 }); hiss(0.07, { f: 900, v: 0.16 }); },
  poof() { hiss(0.18, { f: 700, to: 200, q: 0.6, v: 0.26 }); },
  splat() { hiss(0.1, { f: 420, to: 160, q: 1.2, v: 0.28 }); tone(210, 0.08, { type: 'sine', to: 90, v: 0.2 }); },
  clang() { tone(1480, 0.13, { type: 'triangle', v: 0.09 }); tone(2210, 0.1, { type: 'sine', v: 0.06 }); },
  spray() { hiss(0.14, { f: 3400, q: 0.5, v: 0.08 }); },
  bubble() { for (let i = 0; i < 3; i++) tone(420 + i * 130, 0.06, { type: 'sine', to: 900 + i * 120, v: 0.09, at: i * 0.05 }); },
  zap() { tone(1800, 0.12, { type: 'sawtooth', to: 200, v: 0.1, lp: 5000 }); hiss(0.1, { f: 5000, v: 0.1 }); },
  megaphone() { tone(370, 0.16, { type: 'sawtooth', v: 0.2, lp: 1700 }); tone(277, 0.3, { type: 'sawtooth', to: 260, v: 0.22, lp: 1500, at: 0.15 }); },
  tuba() { tone(87, 0.32, { type: 'sawtooth', v: 0.4, lp: 520 }); tone(65, 0.4, { type: 'sawtooth', v: 0.4, lp: 460, at: 0.18 }); },
  cart() { for (let i = 0; i < 6; i++) hiss(0.04, { f: 2600 + (i % 2) * 900, q: 5, v: 0.17, at: i * 0.055 }); },
  build() { tone(300, 0.05, { v: 0.1 }); tone(450, 0.05, { v: 0.1, at: 0.07 }); },
  tape() { hiss(0.06, { f: 2100, to: 3600, q: 3, v: 0.08 }); },
  bark() { tone(420, 0.07, { type: 'sawtooth', to: 260, v: 0.14, lp: 1700 }); tone(460, 0.08, { type: 'sawtooth', to: 240, v: 0.14, lp: 1700, at: 0.11 }); },
  pigeon() { for (let i = 0; i < 4; i++) tone(480, 0.07, { type: 'sine', to: 420, v: 0.1, at: i * 0.09 }); },
  meow() { tone(620, 0.16, { type: 'sawtooth', to: 880, v: 0.07, lp: 2200 }); tone(880, 0.22, { type: 'sawtooth', to: 480, v: 0.07, lp: 2000, at: 0.15 }); },
  dash() { hiss(0.2, { f: 500, to: 2600, q: 0.9, v: 0.2 }); },
  dig() { hiss(0.05, { f: 260 + Math.random() * 200, q: 1.4, v: 0.22 }); },
  crack() { hiss(0.13, { f: 900, to: 200, q: 0.7, v: 0.3 }); tone(120, 0.09, { type: 'sine', to: 60, v: 0.25 }); },
  foeshot() { tone(520, 0.08, { type: 'triangle', to: 320, v: 0.08 }); },
  rev() { tone(80, 0.45, { type: 'sawtooth', to: 260, v: 0.18, lp: 900 }); },
  sing() { tone(880, 0.5, { type: 'sine', to: 1175, v: 0.12, a: 0.06 }); tone(1108, 0.5, { type: 'sine', to: 1480, v: 0.07, a: 0.06 }); },
  roar() { tone(140, 0.6, { type: 'sawtooth', to: 60, v: 0.35, lp: 700 }); hiss(0.5, { f: 300, v: 0.25 }); },
  slam() { tone(110, 0.25, { type: 'sine', to: 38, v: 0.45 }); hiss(0.12, { f: 500, to: 120, v: 0.25 }); },
  stampfall() { tone(140, 0.14, { type: 'sine', to: 55, v: 0.35 }); hiss(0.05, { f: 900, v: 0.18 }); },
  blink() { tone(900, 0.16, { type: 'sine', to: 1900, v: 0.12 }); },
  horde() { run([392, 392, 523], 0.13, 0.14, { type: 'sawtooth', v: 0.13, lp: 1700 }); },
  thief() { for (let i = 0; i < 5; i++) tone(2000 + Math.random() * 1400, 0.06, { type: 'triangle', v: 0.09, at: i * 0.07 }); },
  supply() { tone(1200, 0.5, { type: 'sine', to: 300, v: 0.12 }); run([523, 659, 784], 0.1, 0.2, { type: 'triangle', v: 0.14, at: 0.5 }); },
  objective() { run([659, 880], 0.08, 0.14, { type: 'triangle', v: 0.17 }); },
  ambulance() { for (let i = 0; i < 6; i++) tone(i % 2 ? 660 : 880, 0.2, { type: 'triangle', v: 0.15, at: i * 0.2 }); },
  alarm() { for (let i = 0; i < 8; i++) tone(i % 2 ? 1760 : 2090, 0.045, { v: 0.1, at: i * 0.05 }); },
  vac() { hiss(0.7, { f: 300, to: 1900, q: 2, v: 0.2 }); },
  revive() { run([196, 262, 330, 392, 523, 659], 0.07, 0.25, { type: 'triangle', v: 0.2 }); },
  ult() { run([262, 330, 392, 523, 659, 784], 0.05, 0.3, { type: 'sawtooth', v: 0.12, lp: 2400 }); hiss(0.5, { f: 200, to: 3000, v: 0.2 }); },
  levelup() { run([523, 659, 784, 1047], 0.07, 0.2, { type: 'square', v: 0.1, lp: 3000 }); },
  card() { hiss(0.05, { f: 2400, v: 0.12 }); tone(587, 0.08, { type: 'triangle', v: 0.14 }); },
  rare() { run([784, 988, 1175, 1568, 1976], 0.06, 0.3, { type: 'triangle', v: 0.14 }); },
  click() { tone(640, 0.035, { type: 'triangle', v: 0.12 }); },
  buy() { hiss(0.06, { f: 500, v: 0.35 }); tone(170, 0.1, { type: 'sine', to: 80, v: 0.35 }); run([784, 1047], 0.07, 0.14, { type: 'triangle', v: 0.13, at: 0.07 }); },
  nope() { tone(180, 0.12, { v: 0.12, lp: 900 }); tone(140, 0.16, { v: 0.12, lp: 900, at: 0.1 }); },
  boss() { run([131, 139, 131, 117, 131], 0.16, 0.3, { type: 'sawtooth', v: 0.25, lp: 800 }); },
  win() { run([523, 523, 523, 698, 880, 784, 698, 880, 1047], 0.13, 0.32, { type: 'square', v: 0.1, lp: 2600 }); },
  lose() { run([392, 370, 349, 330], 0.24, 0.4, { type: 'sawtooth', v: 0.15, lp: 1200 }); }
};
export function sfx(name) {
  if (!ctx || ctx.state !== 'running' || vol.sfx <= 0 || !SFX[name]) return;
  const n = performance.now();
  if (n - (last[name] || 0) < (GAP[name] || 30)) return;
  last[name] = n;
  SFX[name]();
}

/* ---------- hudba: malá ústavní dechovka ---------- */

const TUNES = [
  { bpm: 132, root: 48, minor: false, beat: 4, chords: [0, 5, 0, 7, 0, 5, 7, 0] },
  { bpm: 168, root: 50, minor: false, beat: 3, chords: [0, 0, 7, 7, 5, 0, 7, 0] },
  { bpm: 118, root: 45, minor: true, beat: 4, chords: [0, 0, 5, 0, 8, 7, 0, 7] },
  { bpm: 104, root: 40, minor: true, beat: 4, chords: [0, 1, 0, 7, 0, 5, 1, 7] },
  { bpm: 150, root: 47, minor: false, beat: 3, chords: [0, 9, 5, 7, 0, 9, 2, 7] },
  { bpm: 124, root: 43, minor: true, beat: 4, chords: [0, 3, 8, 7, 0, 3, 5, 7] },
  { bpm: 112, root: 48, minor: false, beat: 3, chords: [0, 7, 5, 0, 5, 0, 7, 0] },
  { bpm: 178, root: 45, minor: true, beat: 4, chords: [0, 0, 1, 0, 8, 7, 6, 7] },
  { bpm: 140, root: 46, minor: false, beat: 4, chords: [0, 0, 7, 0, 5, 0, 7, 0] }
];
export const TUNE = { hub: 6, boss: 7 };
let song = null;

function compose(i) {
  const t = TUNES[i], rng = new Rng(77 + i * 131);
  const scale = t.minor ? [0, 2, 3, 5, 7, 8, 11] : [0, 2, 4, 5, 7, 9, 11];
  const phrase = () => {
    const bars = [];
    let deg = 7 + rng.int(0, 3);
    for (let b = 0; b < 4; b++) {
      const bar = [];
      for (let s = 0; s < t.beat * 2; s++) {
        const strong = s % 2 === 0;
        if (rng.chance(strong ? 0.82 : i === 7 ? 0.75 : 0.42)) { deg = Math.max(4, Math.min(14, deg + rng.pick([-2, -1, -1, 0, 1, 1, 2, i === 7 ? -1 : 3]))); bar.push(deg); } else bar.push(null);
      }
      bars.push(bar);
    }
    return bars;
  };
  const A = phrase(), B = phrase();
  return { ...t, scale, bars: [...A, ...A.slice(0, 3), B[3], ...B, ...A] };
}

export function playMusic(i) {
  if (song && song.i === i) return;
  stopMusic();
  if (!ctx) return;
  song = { i, ...compose(i), step: 0, at: ctx.currentTime + 0.1 };
  song.timer = setInterval(tick, 60);
}
export function stopMusic() { if (song) clearInterval(song.timer); song = null; }

const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
function tick() {
  if (!song || !ctx || ctx.state !== 'running') return;
  if (song.at < ctx.currentTime - 0.3) song.at = ctx.currentTime + 0.05;
  const eighth = 30 / song.bpm;
  while (song.at < ctx.currentTime + 0.22) {
    const per = song.beat * 2, bar = Math.floor(song.step / per) % song.bars.length, s = song.step % per;
    const at = song.at - ctx.currentTime, ch = song.root + song.chords[bar % song.chords.length];
    if (vol.music > 0) {
      const third = song.minor ? 3 : 4;
      if (s === 0 || (song.beat === 4 && s === 4)) tone(hz(ch - 12 + (s ? 7 : 0)), eighth * 1.7, { type: 'sawtooth', v: 0.5, lp: 420, at, bus: musicBus, a: 0.02 });
      else if (s % 2 === 0) for (const n of [0, third, 7]) tone(hz(ch + 12 + n), eighth * 0.7, { type: 'square', v: 0.07, lp: 1500, at, bus: musicBus });
      if (s % 2 === 0) hiss(0.035, { f: 7000, v: s === 0 ? 0.05 : 0.09, at, bus: musicBus });
      const d = song.bars[bar][s];
      if (d !== null) tone(hz(song.root + 12 + song.scale[d % 7] + 12 * Math.floor(d / 7)), eighth * 0.95, { type: 'square', v: 0.15, lp: 1900, at, bus: musicBus, a: 0.012 });
    }
    song.step++;
    song.at += eighth;
  }
}
