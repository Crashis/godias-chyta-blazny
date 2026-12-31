import { TAU } from '../core/util.js';
import { INK, ell, box, poly, path, line, limb, sprite, put } from './draw.js';

const text = (c, s, x, y, size, fill, weight = 800) => {
  c.font = `${weight} ${size}px Grandstander, sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = fill; c.fillText(s, x, y);
};
const candy = (c, col, hi) => { ell(c, 0, 0, 9, 7.5, col, 2.4); ell(c, -3, -2.6, 2.6, 1.6, hi, 0, -0.5); };

function dog(c, f = 0, big = false) {
  const s = Math.sin(f) * 4;
  limb(c, [-9, 4, -10 + s, 13], 4, '#b9793f'); limb(c, [8, 4, 9 - s, 13], 4, '#b9793f');
  path(c, 'M-15 -2 Q-21 -10 -18 -14', null, 6); path(c, 'M-15 -2 Q-21 -10 -18 -14', null, 3, '#b9793f');
  ell(c, -2, 1, 14, 8.5, '#d0904f'); ell(c, -4, 3.5, 7, 4.5, '#f2dcb6', 0);
  limb(c, [-5, 6, -5 - s, 14], 4, '#d0904f'); limb(c, [6, 6, 6 + s, 14], 4, '#d0904f');
  ell(c, 12, -7, 9, 8, '#d0904f'); ell(c, 18, -4, 5.5, 4, '#f2dcb6', 1.8); ell(c, 22, -5.6, 2.2, 1.8, INK, 0);
  ell(c, 6, -7, 4, 8, '#8a5528', 2, 0.35);
  ell(c, 13.5, -9.5, 2.3, 2.6, '#fff', 1.2); ell(c, 14.2, -9.2, 1, 1.2, INK, 0);
  path(c, 'M15 -0.5 q3 6 5 0', '#e8637a', 1.6);
  box(c, 3, -2, 8, 4, 1.5, big ? '#c4302b' : '#2f9e8f', 1.6);
  if (big) { box(c, 4, 1, 6, 6, 2, '#b98a3c', 1.6); line(c, [5.5, 4, 8.5, 4], 1.4, '#fff'); line(c, [7, 2.5, 7, 5.5], 1.4, '#fff'); }
}
function cat(c, f = 0, fur = '#d08a45', tie = false) {
  const s = Math.sin(f) * 3.5;
  path(c, `M-12 2 Q-23 ${-4 + s} -18 -14`, null, 6); path(c, `M-12 2 Q-23 ${-4 + s} -18 -14`, null, 3, fur);
  limb(c, [-8, 5, -9 + s, 12], 3.4, fur); limb(c, [6, 5, 7 - s, 12], 3.4, fur);
  ell(c, -2, 2, 12, 7, fur);
  poly(c, [4, -13, 6, -20, 11, -14], fur, 2); poly(c, [12, -14, 17, -20, 18, -12], fur, 2);
  ell(c, 11, -7, 9, 8, fur);
  ell(c, 8, -8, 2.6, 3, '#d8f06a', 1.2); ell(c, 14.5, -8, 2.6, 3, '#d8f06a', 1.2);
  line(c, [8, -10, 8, -6], 1.5); line(c, [14.5, -10, 14.5, -6], 1.5);
  path(c, 'M9.5 -3.5 q1.7 2 1.8 0 q.1 2 1.9 0', null, 1.3);
  if (tie) poly(c, [9, 0, 14, 0, 11.5, 10], '#c4302b', 1.6);
}
function jacket(c) {
  path(c, 'M-9 -14 L9 -14 L14 -8 L12 15 L-12 15 L-14 -8 Z', '#f6f3e8', 2.4);
  path(c, 'M-13 -7 Q-2 4 12 2', null, 7); path(c, 'M-13 -7 Q-2 4 12 2', null, 4, '#e4dfcf');
  path(c, 'M13 -7 Q3 6 -11 6', null, 7); path(c, 'M13 -7 Q3 6 -11 6', null, 4, '#f6f3e8');
  box(c, -5, -17, 10, 5, 2, '#e4dfcf', 2);
  box(c, -3, 9, 6, 4, 1, '#b98a3c', 1.6);
}
function slipper(c, col = '#c4302b') {
  path(c, 'M-18 2 Q-18 -7 -8 -6 L4 -3 Q18 -2 18 5 Q18 9 12 9 L-13 9 Q-18 9 -18 2 Z', '#e8d9b8', 2.4);
  path(c, 'M-2 -4 Q4 -13 13 -7 Q19 -3 18 4 Q8 7 -1 3 Z', col, 2.4);
  ell(c, 9, -9, 4.2, 4, '#f6f3e8', 2);
}
function pillow(c) {
  path(c, 'M-16 -11 Q0 -7 16 -11 Q12 0 16 11 Q0 7 -16 11 Q-12 0 -16 -11 Z', '#f4f6fb', 2.4);
  for (const x of [-7, 0, 7]) line(c, [x, -7, x, 7], 2, '#a9c3e6');
}
function dumpling(c) {
  ell(c, 0, 0, 13, 12, '#f1e3bd', 2.4); ell(c, -4, -4, 4.5, 3, '#fff8e0', 0, -0.5);
  ell(c, 4, 3, 1.4, 1.2, '#c9b382', 0); ell(c, -3, 5, 1.2, 1, '#c9b382', 0); ell(c, 6, -3, 1.1, 1, '#c9b382', 0);
}
function tray(c) {
  ell(c, 0, 0, 18, 13, '#c3ccd6', 2.4); ell(c, 0, -1, 13.5, 9, '#e3e9ef', 1.6);
  ell(c, -4, -2, 5, 3.6, '#8bb04a', 1.4); ell(c, 5, 1, 5, 3.4, '#b8703a', 1.4);
}
function plane(c) {
  poly(c, [18, 0, -14, -11, -7, 0], '#fbfaf2', 2); poly(c, [18, 0, -14, 11, -7, 0], '#dfe3ea', 2);
  poly(c, [18, 0, -7, 0, -10, 5], '#c4302b', 1.4);
}
function pot(c) {
  ell(c, -17, -2, 4, 4, null, 2.6); ell(c, 17, -2, 4, 4, null, 2.6);
  path(c, 'M-15 -7 L-13 12 Q0 17 13 12 L15 -7 Z', '#4b5563', 2.4);
  ell(c, 0, -7, 15, 6, '#b4441f', 2.4); ell(c, -5, -7, 3, 2, '#e8a04a', 1); ell(c, 5, -8, 3, 1.8, '#7a2c12', 1);
}
function cart(c) {
  box(c, -17, -12, 34, 5, 2, '#c3ccd6', 2.2); box(c, -17, 3, 34, 5, 2, '#c3ccd6', 2.2);
  line(c, [-15, -8, -15, 12], 3); line(c, [15, -8, 15, 12], 3);
  path(c, 'M16 -11 L20 -18', null, 3.4);
  ell(c, -13, 14, 3.6, 3.6, '#3a3f4a', 2); ell(c, 13, 14, 3.6, 3.6, '#3a3f4a', 2);
  path(c, 'M-12 -12 Q-7 -22 -1 -12 Z', '#e3e9ef', 2); ell(c, -6.5, -19, 1.6, 1.6, '#b98a3c', 1.4);
  box(c, 3, -18, 7, 6, 1, '#d98a2b', 1.8); box(c, -10, -3, 8, 6, 1, '#fff', 1.6); box(c, 1, -2, 9, 5, 1, '#8fb8dc', 1.6);
}
function stamp(c) {
  ell(c, 0, -14, 6, 5.5, '#a4552f', 2.2); path(c, 'M-4 -10 L4 -10 L6 3 L-6 3 Z', '#c06a3c', 2.2);
  box(c, -14, 3, 28, 7, 2, '#8a4526', 2.2); box(c, -13, 10, 26, 4, 1, '#c4302b', 2);
}
function pigeon(c, f = 0, stork = false) {
  const w = Math.sin(f) * 9;
  poly(c, [-10, 0, -20, -3, -20, 4], '#6b7684', 2);
  ell(c, 0, 0, 11, 7, stork ? '#fbfaf2' : '#93a0b0', 2.2);
  if (stork) { line(c, [8, -2, 16, -11], 6); line(c, [8, -2, 16, -11], 3.4, '#fbfaf2'); }
  const hx = stork ? 17 : 11, hy = stork ? -13 : -6;
  ell(c, hx, hy, 5.4, 5, stork ? '#fbfaf2' : '#5f7a6e', 2);
  poly(c, [hx + 4, hy - 2, hx + (stork ? 17 : 10), hy + 1, hx + 4, hy + 2], stork ? '#d9532b' : '#e0a23a', 1.6);
  ell(c, hx + 1.4, hy - 1, 1.6, 1.6, '#fff', 1); ell(c, hx + 1.8, hy - 1, 0.7, 0.7, INK, 0);
  poly(c, [-4, -2, 6, -2, -2, -6 - w * 1.4], stork ? '#2b2b36' : '#7b8898', 2);
}
const wall = (c, col) => box(c, -16, -16, 32, 32, 6, col, 2.2);

/** Všechny věci jsou kreslené do čtverce ±20. Druhý parametr je fáze animace. */
export const ITEMS = {
  /* zbraně */
  sitka: (c) => { line(c, [-16, 17, 2, -2], 6); line(c, [-16, 17, 2, -2], 3, '#b98a3c'); path(c, 'M-1 -3 Q-2 10 9 13 Q21 10 17 -9 Z', '#e9f3f7', 2); for (const k of [3, 8, 13]) line(c, [k - 2, -4 + (13 - k) * 0.3, k + 1, 10], 1, '#8fb0bf'); ell(c, 8, -7, 10.5, 6.5, 'rgba(255,255,255,.35)', 3, -0.42); },
  kazajka: jacket,
  foukacka: (c) => { line(c, [-17, 14, 10, -9], 8); line(c, [-17, 14, 10, -9], 5, '#6fae6a'); line(c, [-10, 8, -7, 5.5], 5, '#3f7a43'); poly(c, [10, -9, 18, -17, 14, -7], '#e6ecf0', 1.6); poly(c, [7, -9, 9, -15, 12, -10], '#e8637a', 1.6); },
  polstar: pillow,
  knedlik: (c) => { c.save(); c.translate(5, 4); c.scale(0.86, 0.86); dumpling(c); c.restore(); c.save(); c.translate(-6, -4); c.scale(0.86, 0.86); dumpling(c); c.restore(); },
  papuce: (c) => slipper(c),
  radio: (c) => { line(c, [8, -10, 16, -19], 2.4); box(c, -18, -10, 36, 24, 4, '#a4552f', 2.4); ell(c, -8, 2, 7.5, 7.5, '#3a2a22', 2); ell(c, -8, 2, 3, 3, '#e8d9b8', 1.4); box(c, 3, -5, 12, 6, 1.5, '#f0e7b0', 1.6); line(c, [8, -5, 8, 1], 1.4, '#c4302b'); ell(c, 5, 8, 2.2, 2.2, '#b98a3c', 1.4); ell(c, 12, 8, 2.2, 2.2, '#b98a3c', 1.4); },
  tacy: tray,
  formular: (c) => { box(c, -13, -17, 26, 34, 2, '#fbfaf2', 2.2); for (const y of [-10, -5, 0, 5]) line(c, [-8, y, y === 5 ? 1 : 8, y], 1.6, '#6a6f9a'); ell(c, 6, 10, 6, 6, null, 2, 0, '#c4302b'); line(c, [3, 11, 9, 9], 1.8, '#c4302b'); },
  gulas: pot,
  hasicak: (c) => { path(c, 'M3 -13 Q16 -16 14 0', null, 3.4); box(c, -9, -10, 16, 27, 6, '#d23b32', 2.4); box(c, -5, -16, 8, 6, 1.5, '#4b5563', 2); line(c, [-8, -18, 5, -17], 3); box(c, -6, 0, 10, 8, 1, '#fbfaf2', 1.6); poly(c, [11, -1, 17, -1, 18, 6, 10, 6], '#4b5563', 2); },
  mop: (c) => { line(c, [-10, -18, 2, 6], 6); line(c, [-10, -18, 2, 6], 3, '#b98a3c'); for (const x of [-5, 0, 5, 10]) line(c, [3, 6, x - 1, 16], 4.6, '#dfe7ec'); path(c, 'M-4 7 L9 7', null, 5); path(c, 'M6 -6 L18 -6 L16 6 L8 6 Z', '#4a90c4', 2); ell(c, 12, -6, 6, 2.4, '#bfe3f5', 1.6); },
  pes: (c) => dog(c, 0.8),
  megafon: (c) => { poly(c, [-13, -4, 9, -14, 9, 12, -13, 4], '#f0b93a', 2.4); ell(c, 10, -1, 4, 13, '#fbe3a0', 2.2); box(c, -18, -5, 6, 10, 2, '#4b5563', 2); path(c, 'M-7 5 L-5 15 L0 15 L-1 3', '#4b5563', 2); path(c, 'M17 -8 Q21 -1 17 6', null, 2.2); },
  bublifuk: (c) => { line(c, [-15, 17, -5, 5], 6); line(c, [-15, 17, -5, 5], 3, '#e8637a'); ell(c, 0, -1, 8, 8, 'rgba(160,220,245,.45)', 3.4, 0, '#e8637a'); ell(c, 13, -12, 6, 6, 'rgba(190,235,250,.7)', 1.8); ell(c, 14, 6, 4, 4, 'rgba(190,235,250,.7)', 1.6); ell(c, 11, -14, 1.6, 1.2, '#fff', 0); },
  vozik: cart,
  razitko: stamp,
  svetr: (c) => { path(c, 'M-8 -14 Q0 -9 8 -14 L18 -7 L15 9 L10 8 L10 15 L-10 15 L-10 8 L-15 9 L-18 -7 Z', '#7a4aa8', 2.4); path(c, 'M-10 1 l3.3 -3 3.3 3 3.4 -3 3.3 3 3.3 -3 3.4 3', null, 2, '#f0c93a'); path(c, 'M3 -20 L-1 -13 L3 -13 L-1 -6', null, 2.4, '#ffe14a'); path(c, 'M17 -18 l-3 5 3 0 -3 5', null, 2, '#ffe14a'); },
  paska: (c) => { ell(c, -2, 0, 15, 15, '#b98a3c', 2.4); ell(c, -2, 0, 7, 7, '#efe4c8', 2.4); ell(c, -2, 0, 11, 11, null, 1.2, 0, '#8f6a28'); path(c, 'M-2 15 L17 15 L17 9 L9 10', '#d1a453', 2.2); },
  holubi: (c) => pigeon(c, 1.4),

  /* střely a kusy */
  jacket, slipper: (c) => slipper(c), slipperBlue: (c) => slipper(c, '#5f7fd0'), pillow, dumpling, tray, plane, pot, cart, stampItem: stamp,
  dart: (c) => { line(c, [-13, 0, 9, 0], 5); line(c, [-13, 0, 9, 0], 2.6, '#6fae6a'); poly(c, [9, -3, 18, 0, 9, 3], '#e6ecf0', 1.6); poly(c, [-9, 0, -18, -7, -15, 0, -18, 7], '#e8637a', 1.8); },
  needle: (c) => { line(c, [-10, 0, 11, 0], 4); line(c, [-10, 0, 11, 0], 1.8, '#e6ecf0'); },
  tape: (c) => { box(c, -13, -5, 26, 10, 2, '#c9d1da', 2); line(c, [-9, 0, 9, 0], 1.4, '#95a0ad'); },
  bubble: (c) => { ell(c, 0, 0, 17, 17, 'rgba(170,225,250,.3)', 2, 0, 'rgba(235,250,255,.95)'); path(c, 'M-10 -6 Q-7 -12 -1 -12', null, 3, '#fff'); path(c, 'M8 10 Q12 6 12 1', null, 2, 'rgba(255,160,220,.8)'); },
  turret: (c) => { line(c, [-9, 17, 0, 4], 4.4); line(c, [9, 17, 0, 4], 4.4); box(c, -11, -9, 22, 15, 4, '#5d6b7a', 2.4); ell(c, -2, -2, 5.5, 5.5, '#c9d1da', 2); ell(c, -2, -2, 2, 2, INK, 0); ell(c, 7, -5, 1.8, 1.8, '#ff5a4a', 1.2); },
  toast: (c) => { path(c, 'M-12 13 L-12 -4 Q-17 -13 -6 -14 L6 -14 Q17 -13 12 -4 L12 13 Z', '#c8843f', 2.4); path(c, 'M-8 9 L-8 -4 Q-11 -9 -4 -10 L4 -10 Q11 -9 8 -4 L8 9 Z', '#f0c987', 0); },
  mushroom: (c) => { path(c, 'M-5 0 L-6 13 Q0 16 6 13 L5 0 Z', '#f3ead2', 2.2); path(c, 'M-16 2 Q-14 -15 0 -15 Q14 -15 16 2 Q0 7 -16 2 Z', '#d23b32', 2.4); ell(c, -6, -5, 3, 2.6, '#fff', 0); ell(c, 5, -8, 2.6, 2.2, '#fff', 0); ell(c, 8, -1, 2, 1.6, '#fff', 0); },
  paper: (c) => { box(c, -10, -13, 20, 26, 1.5, '#fbfaf2', 2.2); for (const y of [-7, -2, 3]) line(c, [-6, y, 6, y], 1.5, '#6a6f9a'); line(c, [1, 9, 7, 7], 2, '#c4302b'); },
  flash: (c) => { for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; poly(c, [Math.cos(a - 0.25) * 7, Math.sin(a - 0.25) * 7, Math.cos(a) * 17, Math.sin(a) * 17, Math.cos(a + 0.25) * 7, Math.sin(a + 0.25) * 7], '#ffe98a', 1.4); } ell(c, 0, 0, 8, 8, '#fff', 1.8); },
  zap: (c) => { ell(c, 0, 0, 12, 12, 'rgba(140,240,90,.35)', 0); poly(c, [-3, -14, 7, -4, 1, -2, 6, 13, -7, 1, 0, -1], '#a8f04a', 2); },
  card: (c) => { box(c, -9, -13, 18, 26, 3, '#fff', 2.2); path(c, 'M0 8 L-6 0 Q-6 -6 0 -3 Q6 -6 6 0 Z', '#d23b32', 0); },
  note: (c) => { ell(c, -6, 9, 5.5, 4.4, INK, 0, -0.3); ell(c, 9, 6, 5.5, 4.4, INK, 0, -0.3); line(c, [-1.4, 8, -1.4, -12, 13.6, -15, 13.6, 5], 3); line(c, [-1.4, -9, 13.6, -12], 5); },
  honk: (c) => { ell(c, 0, 0, 13, 13, '#f0b93a', 2.4); text(c, 'TÚ', 0, 1, 13, INK); },
  feather: (c) => { path(c, 'M-15 11 Q-8 -14 15 -13 Q12 9 -9 8 Z', '#f4f6fb', 2); line(c, [-15, 11, 9, -8], 1.6, '#a9b4c6'); },
  cannonball: (c) => { ell(c, 0, 0, 13, 13, '#3a3f4a', 2.4); ell(c, -4, -5, 3.6, 2.4, '#8a93a5', 0, -0.6); },
  seed: (c) => { path(c, 'M-13 0 Q0 -12 15 0 Q0 12 -13 0 Z', '#7a5a2a', 2.2); line(c, [-7, 0, 9, 0], 1.4, '#c9a566'); },
  ember: (c) => { path(c, 'M0 -17 Q13 -4 9 8 Q4 16 -3 14 Q-13 11 -10 -1 Q-8 -5 -5 -2 Q-6 -11 0 -17 Z', '#f0652b', 2.2); path(c, 'M0 -5 Q7 3 3 10 Q-5 12 -5 4 Q-3 1 0 -5 Z', '#ffd24a', 0); },
  egg: (c) => { ell(c, 0, 1, 11, 14, '#fbf3df', 2.4); ell(c, -4, -4, 3, 4, '#fff', 0, 0.4); },

  /* na zemi */
  xp0: (c) => candy(c, '#e8536a', '#ffc4cf'), xp1: (c) => candy(c, '#3f9ad0', '#bfe6ff'), xp2: (c) => candy(c, '#4fae4a', '#cdf5c0'), xp3: (c) => candy(c, '#f0a02b', '#ffe6b0'), xp4: (c) => candy(c, '#9a4fd0', '#ecc9ff'),
  gold: (c) => { path(c, 'M-17 -9 L17 -9 L17 -3 Q12 0 17 3 L17 9 L-17 9 L-17 3 Q-12 0 -17 -3 Z', '#f0cf5a', 2.3); line(c, [-7, -6, -7, 6], 1.5, '#a87f1a'); text(c, 'Kč', 4.5, 1, 11, '#7a5a10'); },
  stamp: stamp,
  slipperGold: (c) => slipper(c, '#f0b92b'),
  coffee: (c) => { path(c, 'M11 -4 Q21 -4 17 5 Q14 9 9 8', null, 3); path(c, 'M-12 -8 L12 -8 L9 13 L-9 13 Z', '#fbfaf2', 2.4); ell(c, 0, -8, 12, 3.6, '#6b3f1f', 2); path(c, 'M-4 -13 q-3 -3 0 -6 M4 -13 q-3 -3 0 -6', null, 2, '#b9c3cc'); path(c, 'M0 8 L-5 2 Q-5 -2 0 0 Q5 -2 5 2 Z', '#d23b32', 0); },
  vac: (c) => { path(c, 'M2 -3 Q-8 -20 -16 -8 L-16 12', null, 5); path(c, 'M2 -3 Q-8 -20 -16 -8 L-16 12', null, 2.4, '#8a93a5'); box(c, -20, 11, 10, 5, 1.5, '#4b5563', 1.8); path(c, 'M-4 12 Q-4 -5 8 -5 Q19 -5 19 12 Z', '#d23b32', 2.4); ell(c, 1, 13, 4, 4, '#3a3f4a', 2); ell(c, 14, 13, 4, 4, '#3a3f4a', 2); },
  clock: (c) => { ell(c, -9, -12, 5, 4.4, '#d23b32', 2, -0.6); ell(c, 9, -12, 5, 4.4, '#d23b32', 2, 0.6); line(c, [-8, 12, -12, 17], 3); line(c, [8, 12, 12, 17], 3); ell(c, 0, 1, 14, 14, '#fbfaf2', 3); line(c, [0, 1, 0, -8], 2.4); line(c, [0, 1, 6, 4], 2.4); },
  fuse: (c) => { wall(c, '#8a93a5'); path(c, 'M3 -11 L-6 2 L0 2 L-3 11 L7 -2 L1 -2 Z', '#ffe14a', 2); },
  plant: (c) => { for (const a of [-0.9, -0.4, 0.1, 0.6, 1.1]) { c.save(); c.translate(0, 3); c.rotate(a - 0.1); ell(c, 0, -11, 4.2, 10, '#4f9a5a', 2); c.restore(); } path(c, 'M-9 3 L9 3 L6 17 L-6 17 Z', '#c06a3c', 2.2); },
  file: (c) => { path(c, 'M-15 -11 L-5 -11 L-2 -7 L15 -7 L15 12 L-15 12 Z', '#d9b063', 2.3); box(c, -9, -2, 18, 8, 1, '#fbfaf2', 1.6); line(c, [-6, 2, 5, 2], 1.6, '#c4302b'); },
  cat: (c, f) => cat(c, f || 0, '#4a4a58', true),
  parcel: (c) => { box(c, -18, -13, 36, 28, 2, '#c99a5f', 2.4); box(c, -4, -13, 8, 28, 0, '#e8637a', 1.6); box(c, -18, -3, 36, 7, 0, '#e8637a', 1.6); path(c, 'M0 -13 Q-13 -25 -10 -13 M0 -13 Q13 -25 10 -13', null, 3, '#c4304a'); },
  heart: (c) => path(c, 'M0 15 L-14 0 Q-18 -13 -7 -13 Q-1 -13 0 -6 Q1 -13 7 -13 Q18 -13 14 0 Z', '#d23b32', 2.6),
  bone: (c) => { line(c, [-9, 0, 9, 0], 9); for (const x of [-10, 10]) for (const y of [-3.4, 3.4]) ell(c, x, y, 4.6, 4.2, '#f6f1df', 2.2); line(c, [-9, 0, 9, 0], 5, '#f6f1df'); },
  bell: (c) => { line(c, [0, -16, 0, -11], 4); path(c, 'M-13 9 Q-9 6 -9 -3 Q-9 -13 0 -13 Q9 -13 9 -3 Q9 6 13 9 Z', '#d9a63a', 2.6); ell(c, 0, 12, 3.6, 3.6, '#8a5a24', 2); path(c, 'M-5 -3 Q-5 -8 -1 -9', null, 2, '#fff0b8'); },
  dash: (c) => { slipper(c, '#5f7fd0'); line(c, [-20, 14, -8, 14], 2.4); },
  dogRun: (c, f) => dog(c, f), dogBig: (c, f) => dog(c, f, true),
  pigeonFly: (c, f) => pigeon(c, f), storkFly: (c, f) => pigeon(c, f, true),
  catRun: (c, f, fur) => cat(c, f, fur || '#d08a45')
};

/* výbava ve skříňce */
Object.assign(ITEMS, {
  g_plast: (c) => { path(c, 'M-7 -16 L7 -16 L17 -9 L14 5 L10 3 L11 17 L-11 17 L-10 3 L-14 5 L-17 -9 Z', '#f6f8f8', 2.4); path(c, 'M-7 -16 L0 -3 L7 -16', '#a9d0e0', 2); line(c, [0, -3, 0, 17], 1.6); box(c, 3, -1, 5, 5, 0.5, null, 1.4); },
  g_boty: (c) => { path(c, 'M-15 -9 L-3 -9 Q-1 1 11 3 Q18 5 17 11 L-15 11 Z', '#5f7fd0', 2.4); line(c, [-15, 12, 17, 12], 4, '#fff'); line(c, [-15, 14.5, 17, 14.5], 1.8); line(c, [-3, -3, 3, -6], 1.8, '#fff'); line(c, [0, 1, 6, -2], 1.8, '#fff'); },
  g_rukavice: (c) => { path(c, 'M-9 15 L-9 0 L-15 -5 Q-17 -10 -12 -10 L-7 -6 L-7 -14 Q-4 -18 -2 -14 L-1 -16 Q2 -19 4 -15 L5 -13 Q9 -16 10 -11 L10 2 L8 15 Z', '#e8637a', 2.4); line(c, [-9, 9, 9, 9], 2); },
  g_bryle: (c) => { ell(c, -9, 1, 8, 7.5, 'rgba(170,220,240,.75)', 3); ell(c, 9, 1, 8, 7.5, 'rgba(170,220,240,.75)', 3); path(c, 'M-2 0 Q0 -3 2 0', null, 2.8); line(c, [-17, -1, -20, -6], 2.8); line(c, [17, -1, 20, -6], 2.8); line(c, [-12, 0, -8, -4], 1.8, '#fff'); },
  g_opasek: (c) => { path(c, 'M-19 -5 Q0 3 19 -5 L19 5 Q0 13 -19 5 Z', '#8a5a34', 2.4); box(c, -6, -4, 12, 13, 2, '#e8c04a', 2.2); box(c, -2.5, -0.5, 5, 6, 1, '#8a5a34', 1.6); },
  g_pytel: (c) => { path(c, 'M-6 -9 Q-20 6 -13 14 Q0 20 13 14 Q20 6 6 -9 Z', '#b98a5a', 2.4); path(c, 'M-8 -16 Q0 -11 8 -16 L6 -9 L-6 -9 Z', '#d1a872', 2.2); line(c, [-7, -9, 7, -9], 3, '#c4302b'); text(c, 'Kč', 0, 5, 12, INK); },
  g_termoska: (c) => { box(c, -8, -10, 16, 27, 4, '#3f8f7a', 2.4); box(c, -6, -18, 12, 8, 2, '#dfe5e8', 2.2); path(c, 'M8 -4 Q17 -3 14 6 Q12 10 8 9', null, 2.8); box(c, -8, -2, 16, 5, 0, '#f0c93a', 1.6); },
  g_odznak: (c) => { box(c, -17, -9, 34, 22, 3, '#fbfaf2', 2.4); box(c, -17, -9, 34, 7, 3, '#c4302b', 2); ell(c, -9, 6, 4.4, 4.6, '#f0c9a0', 1.6); line(c, [0, 3, 12, 3], 2); line(c, [0, 8, 9, 8], 2); line(c, [0, -9, 0, -16], 2.6); }
});

export function drawItem(c, id, x, y, size = 40, rot = 0, phase = 0, res = 2, extra) {
  const f = phase ? Math.round((phase % TAU) / TAU * 8) : 0;
  const s = sprite(`i:${id}:${f}:${extra || ''}`, 52, 52, 26, 26, Math.max(0.5, Math.ceil((size / 40) * res * 2) / 2), (k) => ITEMS[id](k, (f / 8) * TAU, extra));
  const k = size / 40;
  if (rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.drawImage(s.cv, -26 * k, -26 * k, 52 * k, 52 * k);
    c.restore();
  } else c.drawImage(s.cv, x - 26 * k, y - 26 * k, 52 * k, 52 * k);
}

const urls = new Map();
/** Stejné kresby jako obrázky pro DOM. */
export function iconURL(id, size = 48) {
  const k = `${id}|${size}`;
  if (!urls.has(k)) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = size * 2;
    const c = cv.getContext('2d');
    c.scale((size * 2) / 46, (size * 2) / 46);
    c.translate(23, 23);
    c.lineJoin = c.lineCap = 'round';
    ITEMS[id](c, 0);
    urls.set(k, cv.toDataURL());
  }
  return urls.get(k);
}
export const icon = (id, size = 28, alt = '') => `<img class="ico" src="${iconURL(id, size)}" width="${size}" height="${size}" alt="${alt}">`;
export { put };
