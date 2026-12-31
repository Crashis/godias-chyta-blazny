import { INK, ell, box, poly, path, line, limb } from './draw.js';

/** Podoba pláště podle úrovně výbavy; 0 = ještě žádný. */
export const COATS = [
  { c: '#6f9bb5', d: '#5a849d', none: true },
  { c: '#e3edf2', d: '#c3d5de', print: 'VEČERKA', bag: true },
  { c: '#c9ccc4', d: '#aeb2a8', saggy: true },
  { c: '#f7faf9', d: '#d5e0e0' },
  { c: '#f7faf9', d: '#d5e0e0', pen: true },
  { c: '#f6dcdc', d: '#d86a6a', check: true },
  { c: '#f1ecd9', d: '#cfc6a6', straps: true },
  { c: '#74808f', d: '#5b6674', rivets: true },
  { c: '#f7faf9', d: '#d5e0e0', pads: '#d23b32', pen: true },
  { c: '#a9b6c4', d: '#7d8b9b', armor: true },
  { c: '#f5c93f', d: '#cf9420', gold: true }
];
const SHOES = ['#f0c9a0', '#d8cfc0', '#8a6a45', '#f0f2ee', '#3f9a6b', '#d23b32', '#5f7fd0', '#e08a2b', '#8a3fae', '#4b5563', '#f5c93f'];
const GLOVES = [null, '#d98a9a', '#d9b063', '#f06a9a', '#5f9a4a', '#8a5a34', '#c98a3a', '#3f8f9a', '#c4302b', '#8a93a5', '#f5c93f'];

function hair(c) {
  path(c, 'M-17 -52 Q-21 -66 -11 -69 Q-9 -76 0 -73 Q6 -78 12 -72 Q21 -71 18 -60 Q20 -55 16.5 -50 Q14 -58 9 -60 Q3 -57 -3 -61 Q-9 -58 -12 -60 Q-15 -57 -17 -52 Z', '#2e2220', 2.4);
  path(c, 'M-7 -67 Q-3 -72 3 -69 M6 -69 Q11 -70 13 -65', null, 1.6, '#5a4640');
}

function glasses(c, tier) {
  if (!tier) return;
  const lens = ['', '#ff9a9a', 'rgba(210,235,245,.55)', 'rgba(90,190,230,.6)', 'rgba(210,235,245,.55)', '#23232e', '#3a5a3a', 'rgba(250,240,180,.6)', '#7aff8a', '#c08aff', 'rgba(250,230,140,.7)'][tier];
  if (tier === 10) { ell(c, 7, -49, 6.4, 6.4, lens, 2.4, 0, '#cf9420'); line(c, [12, -45, 15, -34], 1.4, '#cf9420'); return; }
  if (tier === 8 || tier === 3) { box(c, -14, -55, 28, 11, 5, lens, 2.4); line(c, [-17, -50, -14, -50], 3); line(c, [14, -50, 17, -50], 3); return; }
  ell(c, -6.5, -49, 6, 5.6, lens, 2.2); ell(c, 7, -49, 6, 5.6, lens, 2.2); line(c, [-1, -50, 1.4, -50], 2);
}

function coatDetails(c, k) {
  if (k.check) { c.save(); c.clip(); c.strokeStyle = 'rgba(210,59,50,.55)'; c.lineWidth = 3; for (let x = -18; x < 20; x += 8) { c.beginPath(); c.moveTo(x, -36); c.lineTo(x, -4); c.stroke(); } for (let y = -34; y < -4; y += 8) { c.beginPath(); c.moveTo(-20, y); c.lineTo(20, y); c.stroke(); } c.restore(); }
}

const HATS = {
  kuchar: (c) => { path(c, 'M-12 -66 L-13 -76 Q-21 -84 -10 -88 Q0 -95 9 -88 Q21 -85 13 -76 L12 -66 Z', '#fbfaf2', 2.3); line(c, [-12, -69, 12, -69], 1.8, '#c9c4b4'); },
  udrzbar: (c) => { path(c, 'M-15 -64 Q-14 -80 1 -80 Q15 -80 15 -64 Z', '#f0b92b', 2.3); path(c, 'M-17 -64 L22 -64', null, 4.6); path(c, 'M-17 -64 L22 -64', null, 2, '#f0b92b'); },
  vratny: (c) => { path(c, 'M-15 -65 L-17 -76 Q0 -84 18 -76 L15 -65 Z', '#2f3f63', 2.3); path(c, 'M-15 -65 Q2 -59 19 -63', null, 4.4); ell(c, 0, -72, 3.4, 3.4, '#f0cf5a', 1.6); },
  psovod: (c) => { path(c, 'M-16 -63 Q-12 -80 3 -79 Q15 -79 16 -65 Z', '#5a7a3a', 2.3); path(c, 'M8 -66 L24 -62 L15 -60 Z', '#4a6630', 2.2); },
  primar: (c) => { line(c, [-16, -61, 16, -63], 3.4); ell(c, 4, -65, 6, 6, '#e6ecf0', 2.3); ell(c, 4, -65, 2, 2, INK, 0); },
  pacient: (c) => { path(c, 'M-16 -61 Q-8 -83 12 -79 Q27 -76 25 -60 L20 -63 Q16 -68 15 -62 Z', '#8fb8dc', 2.3); ell(c, 25, -58, 4.4, 4.4, '#fff', 2); line(c, [-14, -64, 14, -65], 4, '#fff'); }
};

/** Godias stojí patami v bodě [0, 0], měří asi 78 jednotek. */
export function drawGodias(c, o = {}) {
  const { coat = 0, boots = 0, gloves = 0, specs = 0, belt = 0, cls = '', walk = 0, moving = false, mood = 'grin', t = 0, evil = false, shadow = true } = o;
  const k = COATS[coat], sw = moving ? Math.sin(walk) : 0;
  const bob = moving ? Math.abs(Math.cos(walk)) * 3 : Math.sin(t * 2.4) * 0.7;
  if (shadow) ell(c, 0, 1, 17, 5.5, 'rgba(20,16,36,.28)', 0);
  const skin = '#f2c9a2', shoe = SHOES[boots];
  for (const s of [-1, 1]) {
    const f = sw * s * 6;
    limb(c, [s * 5.5, -14, s * 5.5 + f, -3 - Math.max(0, -f) * 0.35], 5.5, coat ? '#4a5a78' : '#7a6a50');
    ell(c, s * 5.5 + f + 1.6, -1.6 - Math.max(0, -f) * 0.35, 6, 3.7, shoe, 2);
    if (boots === 1 && s > 0) ell(c, s * 5.5 + f + 6, -2, 2, 1.8, skin, 1);
  }
  c.save();
  c.translate(0, -bob);
  const hand = GLOVES[gloves] || skin, hr = gloves ? 4.4 + gloves * 0.12 : 3.8;
  const armA = sw * 7;
  const sleeve = k.none ? skin : k.pads || k.c;
  limb(c, [-11, -31, -17 - armA * 0.4, -20 + armA * 0.6], 6, k.none ? skin : k.c);
  ell(c, -17.6 - armA * 0.4, -18 + armA * 0.6, hr, hr, hand, 2);
  if (k.none) {
    path(c, 'M-10 -36 L10 -36 L11.5 -11 L-11.5 -11 Z', k.c, 2.4);
    line(c, [-6, -35, -6, -13], 2.4, '#c4302b'); line(c, [6, -35, 6, -13], 2.4, '#c4302b');
  } else {
    path(c, 'M-9 -37 L9 -37 L14 -29 L17 -7 Q0 -2 -17 -7 L-14 -29 Z', k.c, 2.4);
    c.beginPath(); c.moveTo(-9, -37); c.lineTo(9, -37); c.lineTo(14, -29); c.lineTo(17, -7); c.quadraticCurveTo(0, -2, -17, -7); c.lineTo(-14, -29); c.closePath();
    coatDetails(c, k);
    path(c, 'M-6 -37 L0 -25 L6 -37 Z', coat === 10 ? '#c4302b' : '#7fb0c9', 2);
    if (!k.bag) line(c, [0, -25, 0, -5], 1.8, k.gold ? '#a86f10' : INK);
    if (k.print) { c.font = '800 6.4px Grandstander, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#c4302b'; c.fillText(k.print, 0, -15); }
    if (k.pen) { box(c, 4, -26, 7, 6, 1, k.d, 1.4); line(c, [6, -30, 6, -24], 1.8, '#c4302b'); line(c, [9, -29, 9, -24], 1.8, '#2f62b5'); }
    if (k.straps) for (const y of [-26, -18, -11]) { line(c, [-13, y, 13, y], 2.6, '#8a5a34'); box(c, -2.5, y - 2.5, 5, 5, 1, '#e8c04a', 1.4); }
    if (k.rivets) for (const [x, y] of [[-10, -28], [10, -28], [-12, -12], [12, -12], [-6, -9], [6, -9]]) ell(c, x, y, 1.3, 1.3, '#c9d1da', 0);
    if (k.armor) { path(c, 'M-12 -33 L12 -33 L10 -18 L0 -14 L-10 -18 Z', '#c9d4df', 2); line(c, [0, -33, 0, -14], 1.6); ell(c, -13, -32, 5, 4, '#7d8b9b', 2); ell(c, 13, -32, 5, 4, '#7d8b9b', 2); }
    if (k.gold) { for (const y of [-20, -14, -9]) ell(c, 3.5, y, 1.5, 1.5, '#fff3b0', 1.2); path(c, 'M9 -34 l2 -4 2 4 4 1 -3 3 1 4 -4 -2', '#fff3b0', 1.2); }
  }
  if (belt) { path(c, 'M-15.5 -16 Q0 -11 15.5 -16', null, 5.4); path(c, 'M-15.5 -16 Q0 -11 15.5 -16', null, 2.8, belt === 10 ? '#8a3fae' : '#8a5a34'); box(c, -3, -17, 6, 5.4, 1, '#e8c04a', 1.5); }
  limb(c, [11, -31, 17 - armA * 0.4, -21 - armA * 0.6], 6, k.none ? skin : k.c);
  if (k.pads) { ell(c, 14.6, -27, 3.6, 3.6, sleeve, 1.6); }
  ell(c, 17.6 - armA * 0.4, -19 - armA * 0.6, hr, hr, hand, 2);

  /* hlava */
  ell(c, -16.5, -49, 3.6, 5, skin, 2); ell(c, 16.5, -49, 3.6, 5, skin, 2);
  ell(c, 0, -51, 16.5, 17, skin, 2.4);
  path(c, 'M-13 -43 Q-9 -33.6 0 -33.4 Q9 -33.6 13 -43 Q12 -37 0 -36 Q-12 -37 -13 -43 Z', 'rgba(70,50,50,.24)', 0);
  hair(c);
  if (HATS[cls]) HATS[cls](c);

  if (mood === 'sleep') { path(c, 'M-10 -49 q3.5 3 7 0 M3 -49 q3.5 3 7 0', null, 2.2); }
  else if (mood === 'ouch') { path(c, 'M-11 -53 l6 4 -6 4 M11 -53 l-6 4 6 4', null, 2.4); }
  else {
    const look = moving ? 1.4 : Math.sin(t * 0.9) * 1.6;
    ell(c, -6.5, -49.5, 5, 5.6, '#fff', 2); ell(c, 7, -50, 5.6, 6.2, '#fff', 2);
    ell(c, -6 + look, -49, 2, 2.3, evil ? '#d23b32' : '#4a2f1c', 0); ell(c, 7.6 + look, -49.6, 2, 2.3, evil ? '#d23b32' : '#4a2f1c', 0);
    if (evil) { line(c, [-12, -58, -2, -54], 2.8); line(c, [13, -58, 3, -54], 2.8); }
    else { line(c, [-11, -57, -3, -58.6], 2.6, '#2e2220'); line(c, [3, -60, 12, -58], 2.6, '#2e2220'); }
  }
  glasses(c, specs);
  path(c, 'M0.5 -47 q3 3.4 -0.6 4', null, 1.8, '#c08a62');
  if (mood === 'ouch') ell(c, 0, -39, 4.4, 3.6, '#7a2230', 2);
  else if (mood === 'sleep') ell(c, 1, -39.5, 2.4, 2, '#7a2230', 1.6);
  else {
    path(c, 'M-9.5 -42 Q0 -39.6 10.5 -42.4 Q9.5 -34.6 0 -34.4 Q-8.5 -34.8 -9.5 -42 Z', '#fff', 2.2);
    for (const x of [-5.4, -1.8, 1.8, 5.6]) line(c, [x, -40.6, x * 0.92, -35.4], 1.1);
  }
  c.restore();
}

/** Nakreslí Godiase do plátna v DOM. */
export function portrait(cv, o, zoom = 1) {
  const d = Math.min(2, window.devicePixelRatio || 1);
  const w = cv.clientWidth || cv.width, h = cv.clientHeight || cv.height;
  if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  const c = cv.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, cv.width, cv.height);
  const s = (h / 100) * zoom * d;
  c.setTransform(s, 0, 0, s, cv.width / 2, cv.height - 7 * s);
  c.lineJoin = c.lineCap = 'round';
  drawGodias(c, o);
}
