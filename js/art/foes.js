import { TAU } from '../core/util.js';
import { FOES, BOSS_LOOKS, MINIBOSSES, BOSSES } from '../data/foes.js';
import { INK, ell, box, poly, path, line, limb, shade, sprite } from './draw.js';
import { drawGodias } from './godias.js';
import { ITEMS } from './items.js';

export const FRAMES = 6;
const SKINS = ['#f2c9a2', '#e9b98d', '#f6d6b8', '#cf9a6e'];

const HAIR = {
  tuft: (c, h) => { path(c, 'M-4 -62 Q-7 -72 -1 -70 Q0 -76 4 -70 Q9 -73 6 -62', h, 2.2); },
  comb: (c) => { path(c, 'M-7 -60 Q-9 -70 -3 -67 Q-1 -75 3 -67 Q9 -72 8 -60 Z', '#d23b32', 2.2); path(c, 'M-3 -36 q3 8 6 0', '#d23b32', 1.8); },
  toaster: (c) => { box(c, -17, -74, 34, 21, 5, '#c3ccd6', 2.4); box(c, -11, -78, 9, 7, 1, '#c8843f', 1.8); box(c, 2, -80, 9, 9, 1, '#c8843f', 1.8); line(c, [-13, -74, 13, -74], 3); ell(c, 11, -62, 2.6, 2.6, '#d23b32', 1.6); line(c, [17, -66, 21, -66], 3.4); },
  nightcap: (c) => { path(c, 'M-15 -57 Q-13 -76 3 -75 Q22 -74 23 -56 Q17 -64 14 -57 Z', '#6f63b5', 2.3); ell(c, 23, -53, 4.4, 4.4, '#fff', 2); path(c, 'M-15 -57 Q0 -62 14 -57', null, 5.4); path(c, 'M-15 -57 Q0 -62 14 -57', null, 2.8, '#fff'); },
  helmet: (c) => { path(c, 'M-16 -53 Q-17 -73 0 -73 Q17 -73 16 -53 Z', '#d23b32', 2.4); path(c, 'M-3 -73 L3 -73 L4 -56 L-4 -56 Z', '#fff', 1.4); path(c, 'M-15 -56 L15 -56 L14 -50 L-14 -50 Z', 'rgba(130,190,220,.5)', 2); },
  foil: (c) => { poly(c, [-15, -56, -11, -68, -4, -66, 1, -82, 6, -67, 12, -69, 15, -56], '#d3dbe3', 2.4); line(c, [-8, -58, -5, -66], 1.4, '#8f9cab'); line(c, [2, -58, 2, -73], 1.4, '#fff'); line(c, [8, -58, 9, -66], 1.4, '#8f9cab'); },
  bun: (c, h) => { ell(c, 0, -70, 7, 6, h, 2.2); path(c, 'M-15 -48 Q-17 -66 0 -66 Q17 -66 15 -48 Q11 -59 0 -59 Q-11 -59 -15 -48 Z', h, 2.2); },
  bicorne: (c) => { path(c, 'M-24 -57 Q-15 -60 -12 -70 Q0 -83 12 -70 Q15 -60 24 -57 Q0 -64 -24 -57 Z', '#23232e', 2.4); path(c, 'M-21 -58.5 Q0 -66 21 -58.5', null, 2, '#f0cf5a'); ell(c, 0, -69, 4, 4, '#d23b32', 1.8); ell(c, 0, -69, 1.8, 1.8, '#fff', 0); },
  bald: (c) => { path(c, 'M-14 -50 q-3 -3 -1 -7 M14 -50 q3 -3 1 -7', null, 3, '#7a5a3a'); path(c, 'M-6 -61 q3 -2 6 -1.4', null, 2, '#fff'); },
  mask: (c) => { path(c, 'M-4 -64 Q0 -73 9 -69 Q5 -67 6 -62', '#3a2a22', 2.2); path(c, 'M-15 -54 Q0 -58 15 -54 L14 -46 Q7 -43 0 -47 Q-7 -43 -14 -46 Z', '#d23b32', 2.2); },
  ninja: (c) => { path(c, 'M-15.5 -46 Q-18 -67 0 -67 Q18 -67 15.5 -46 L15 -53 L-15 -53 Z', '#2c2c3a', 2.4); path(c, 'M-15 -44 L15 -44 Q13 -33 0 -33 Q-13 -33 -15 -44 Z', '#2c2c3a', 2.4); path(c, 'M15 -55 L25 -60 L22 -53 L26 -49 Z', '#d23b32', 2); line(c, [-15, -56, 15, -56], 3.4, '#d23b32'); },
  mushroom: (c) => { path(c, 'M-22 -55 Q-19 -77 0 -77 Q19 -77 22 -55 Q0 -49 -22 -55 Z', '#b5622f', 2.4); ell(c, -8, -65, 3.6, 3, '#f3e3c6', 0); ell(c, 6, -69, 3, 2.4, '#f3e3c6', 0); ell(c, 12, -61, 2.6, 2, '#f3e3c6', 0); },
  gnome: (c) => { path(c, 'M-16 -54 Q-7 -62 3 -92 Q10 -66 16 -54 Q0 -60 -16 -54 Z', '#d23b32', 2.4); },
  weed: (c, h) => { path(c, 'M-15 -50 Q-20 -66 -8 -66 Q-4 -74 4 -67 Q18 -68 15 -50 Q18 -40 14 -34 Q13 -48 8 -57 Q0 -53 -8 -57 Q-13 -48 -14 -34 Q-19 -40 -15 -50 Z', h, 2.3); path(c, 'M7 -66 q6 -10 12 -6 q-2 7 -9 8', '#6fb87a', 1.8); },
  long: (c, h) => { path(c, 'M-15 -48 Q-19 -69 0 -69 Q19 -69 16 -48 L19 -24 L11 -28 L11 -54 Q0 -62 -10 -55 L-11 -27 L-19 -24 Z', h, 2.3); },
  side: (c, h) => { path(c, 'M-15 -51 Q-17 -67 0 -67 Q17 -67 15 -51 Q14 -58 9 -60 L-9 -57 Q-14 -56 -15 -51 Z', h, 2.2); },
  tophat: (c) => { box(c, -11, -83, 22, 23, 2, '#23232e', 2.4); path(c, 'M-20 -60 Q0 -54 20 -60', null, 6); line(c, [-10, -66, 10, -66], 4, '#c9a83a'); },
  viking: (c, h) => { path(c, 'M-14 -46 Q-20 -36 -17 -20 M14 -46 Q20 -36 17 -20', null, 7); path(c, 'M-14 -46 Q-20 -36 -17 -20 M14 -46 Q20 -36 17 -20', null, 4, h); path(c, 'M-15 -56 Q-13 -72 0 -72 Q13 -72 15 -56 Z', '#a9b6c4', 2.4); path(c, 'M-14 -62 Q-26 -63 -24 -78 Q-19 -69 -11 -68 Z', '#f6f3e8', 2.1); path(c, 'M14 -62 Q26 -63 24 -78 Q19 -69 11 -68 Z', '#f6f3e8', 2.1); },
  fishbowl: (c) => { ell(c, 0, -51, 22, 22, 'rgba(180,225,245,.35)', 2.4); path(c, 'M-15 -61 Q-9 -69 0 -69', null, 3, '#fff'); poly(c, [9, -64, 14, -67, 14, -61], '#f0862b', 1.4); ell(c, 7, -64, 3.4, 2.4, '#f0862b', 1.4); },
  antenna: (c) => { for (const s of [-1, 1]) { path(c, `M${s * 6} -65 Q${s * 9} -76 ${s * 14} -78`, null, 2.6); ell(c, s * 14, -79, 3.4, 3.4, '#ffe14a', 1.8); } },
  burglar: (c) => { path(c, 'M-15 -55 Q-14 -71 0 -71 Q14 -71 15 -55 Z', '#23232e', 2.3); box(c, -15, -54, 30, 9, 3, '#23232e', 1.6); },
  horse: (c) => { path(c, 'M-12 -58 Q-14 -72 -8 -76 L-4 -67 Q0 -70 4 -67 L8 -76 Q14 -72 12 -58 Q0 -66 -12 -58 Z', '#a87345', 2.3); path(c, 'M-3 -68 Q0 -60 4 -57 L-2 -57 Z', '#5a3a20', 1.6); },
  chefhat: (c) => { path(c, 'M-13 -58 L-15 -71 Q-25 -80 -11 -85 Q0 -95 11 -85 Q25 -80 15 -71 L13 -58 Z', '#fbfaf2', 2.4); line(c, [-13, -62, 13, -62], 2, '#c9c4b4'); ell(c, 5, -76, 3, 2, '#c8843f', 0); },
  straw: (c) => { ell(c, 0, -60, 26, 7, '#e0bd62', 2.4); path(c, 'M-13 -61 Q-11 -78 0 -78 Q11 -78 13 -61 Z', '#e0bd62', 2.3); line(c, [-12, -64, 12, -64], 4, '#c4302b'); },
  horns: (c) => { path(c, 'M-12 -60 Q-22 -66 -17 -80 Q-13 -70 -5 -66 Z', '#3a2220', 2.2); path(c, 'M12 -60 Q22 -66 17 -80 Q13 -70 5 -66 Z', '#3a2220', 2.2); path(c, 'M-10 -60 Q0 -72 10 -60 Q0 -65 -10 -60 Z', '#2a1614', 2); },
  sprout: (c) => { for (const [x, y, a] of [[-6, -60, -0.5], [2, -63, 0.1], [8, -58, 0.7]]) { c.save(); c.translate(x, y); c.rotate(a); line(c, [0, 0, 0, -9], 3.6); line(c, [0, 0, 0, -9], 1.8, '#9fc46a'); ell(c, 2.4, -11, 4, 2.6, '#6fa84a', 1.6, -0.5); c.restore(); } },
  skull: (c) => { line(c, [-15, -53, 15, -53], 2, '#d23b32'); path(c, 'M-13 -52 Q-14 -69 0 -69 Q14 -69 13 -52 Q13 -45 8 -43 L8 -35 L-8 -35 L-8 -43 Q-13 -45 -13 -52 Z', '#f8f4e6', 2.4); ell(c, -5.6, -52, 4.4, 5, INK, 0); ell(c, 5.8, -52, 4.4, 5, INK, 0); ell(c, -5, -51.4, 1.7, 1.9, '#fff', 0); ell(c, 6.6, -51.4, 1.7, 1.9, '#fff', 0); poly(c, [0, -47, 2.2, -43.6, -2.2, -43.6], INK, 0); line(c, [-7, -39.4, 7, -39.4], 1.6); for (const x of [-4, 0, 4]) line(c, [x, -42, x, -36.4], 1.4); },
  nurse: (c) => { ell(c, -14, -58, 7, 7, '#b5402a', 2.2); ell(c, 14, -58, 7, 7, '#b5402a', 2.2); path(c, 'M-15 -48 Q-18 -67 0 -67 Q18 -67 15 -48 Q10 -60 0 -60 Q-10 -60 -15 -48 Z', '#b5402a', 2.3); path(c, 'M-12 -63 L-15 -77 Q0 -83 15 -77 L12 -63 Q0 -67 -12 -63 Z', '#fbfcfa', 2.3); path(c, 'M-2 -77 h4 v3.4 h3.4 v4 h-3.4 v3.4 h-4 v-3.4 h-3.4 v-4 h3.4 Z', '#d23b32', 0); },
  comboverr: (c) => { path(c, 'M-15 -52 Q-16 -62 -10 -62 Q2 -71 13 -60 Q4 -62 -9 -58 Z', '#5a4a3a', 2); path(c, 'M14 -50 q3 -4 0 -8', null, 3, '#5a4a3a'); }
};

const PROPS = {
  beak: (c) => { poly(c, [-5, -47, 5, -47, 0, -39], '#f0a02b', 2); },
  wheel: (c, s) => { c.save(); c.translate(0, -23); c.rotate(s * 0.4); ell(c, 0, 0, 10.5, 9, null, 5.4); ell(c, 0, 0, 10.5, 9, null, 2.4, 0, '#6b7684'); line(c, [-9, 0, 9, 0], 2.4); c.restore(); },
  cape: () => {},
  basket: (c) => { path(c, 'M12 -24 Q19 -37 27 -24', null, 2.6, '#7a4a20'); path(c, 'M10 -24 L29 -24 L26 -11 L13 -11 Z', '#c98a3a', 2.2); ell(c, 16, -26, 4, 3, '#d23b32', 1.6); ell(c, 23, -26, 4, 3, '#b5622f', 1.6); },
  phone: (c) => { box(c, 15, -46, 9, 15, 2, '#23232e', 2); box(c, 16.8, -43.6, 5.4, 9.6, 1, '#8fe0ff', 0); },
  wand: (c) => { line(c, [18, -34, 28, -51], 4); line(c, [18, -34, 28, -51], 1.8, '#fff'); poly(c, [28, -60, 30, -54, 36, -53, 31, -49, 32, -43, 28, -47, 23, -44, 25, -50, 21, -54, 26, -54], '#ffe14a', 1.5); },
  sack: (c) => { path(c, 'M-28 -28 Q-34 -10 -22 -8 Q-9 -8 -13 -25 Q-16 -36 -28 -28 Z', '#b98a5a', 2.3); line(c, [-26, -33, -22, -45], 2.4, '#b9c3cc'); ell(c, -21.4, -48, 3, 4, '#dfe5e8', 1.6); },
  ladle: (c) => { line(c, [17, -30, 25, -54], 5); line(c, [17, -30, 25, -54], 2.4, '#c3ccd6'); ell(c, 27, -59, 7, 5.5, '#c3ccd6', 2.2, -0.3); ell(c, 27, -60, 4.6, 3, '#b4441f', 0, -0.3); },
  rake: (c) => { line(c, [19, -8, 25, -62], 5); line(c, [19, -8, 25, -62], 2.6, '#b98a3c'); line(c, [16, -64, 34, -62], 4); for (const x of [16, 22, 28, 34]) line(c, [x, -64, x - 0.6, -72], 2.6); },
  fork: (c) => { line(c, [19, -6, 24, -58], 5); line(c, [19, -6, 24, -58], 2.4, '#5b6674'); path(c, 'M16 -72 L17 -60 Q24 -54 31 -60 L33 -72 M24.4 -58 L25 -76', null, 3.4); },
  quill: (c) => { path(c, 'M19 -44 Q20 -62 33 -68 Q33 -54 21 -43 Z', '#fbfaf2', 2); line(c, [18, -40, 28, -60], 1.6); },
  lantern: (c) => { line(c, [16, -16, 24, -34], 4); line(c, [16, -16, 24, -34], 2, '#8a5a34'); line(c, [24, -34, 30, -32], 2.4); ell(c, 30, -21, 13, 13, 'rgba(255,225,110,.3)', 0); box(c, 25, -30, 10, 14, 2, '#ffe14a', 2.2); line(c, [24, -31, 36, -31], 2.6); line(c, [24, -15, 36, -15], 2.6); },
  scythe: (c) => { line(c, [20, 0, 24, -76], 5.4); line(c, [20, 0, 24, -76], 2.8, '#a87345'); path(c, 'M24 -76 Q2 -92 -24 -74 Q-2 -82 23 -68 Z', '#d3dbe3', 2.4); line(c, [18, -30, 25, -30], 3); },
  stamp: (c) => { c.save(); c.translate(20, -26); c.scale(0.62, 0.62); ITEMS.stampItem(c); c.restore(); }
};

function face(c, L, seedy) {
  if (L.hair === 'skull') return;
  if (L.hair === 'mask' || L.hair === 'burglar') { ell(c, -6, -50, 3.6, 3.4, '#fff', 0); ell(c, 6.5, -50, 3.6, 3.4, '#fff', 0); ell(c, -5.4, -50, 1.4, 1.5, INK, 0); ell(c, 7, -50, 1.4, 1.5, INK, 0); }
  else if (L.eyes === 'closed') path(c, 'M-10 -50 q3.6 3 7 0 M3.4 -50 q3.6 3 7 0', null, 2.2);
  else {
    const a = 4.2 + (seedy % 3) * 0.7, b = 5.8 - (seedy % 2) * 1.4;
    ell(c, -6, -50.5, a, a + 0.5, '#fff', 1.9); ell(c, 7, -51, b, b + 0.4, '#fff', 1.9);
    ell(c, -5.2 + (seedy % 4) * 0.4, -50, 1.6, 1.8, INK, 0); ell(c, 6 + (seedy % 5) * 0.4, -50.6, 1.6, 1.8, INK, 0);
  }
  if (L.glasses) { ell(c, -6, -50.5, 6.6, 6.4, null, 1.9); ell(c, 7, -50.5, 6.6, 6.4, null, 1.9); line(c, [0, -51, 1, -51], 1.9); }
  if (L.hair === 'ninja' || L.prop === 'beak') return;
  if (L.mouth === 'open') { ell(c, 0.6, -39.5, 5.4, 5, '#7a2230', 2.1); ell(c, 0.6, -37, 3.4, 2, '#e8637a', 0); return; }
  if (L.beard) {
    if (L.beard === 'goatee') poly(c, [-4, -37, 5, -37, 1, -27], '#2a1614', 1.8);
    else path(c, 'M-14 -46 Q-13 -27 0 -24 Q13 -27 14 -46 Q8 -40 0 -42 Q-8 -40 -14 -46 Z', L.beard === true && L.hair === 'gnome' ? '#fbfaf2' : '#8a5a34', 2.2);
  }
  const v = seedy % 3;
  if (v === 0) { path(c, 'M-6.4 -41.4 Q1 -38 7.6 -42 Q6 -34 0.4 -34.4 Q-5.6 -34.8 -6.4 -41.4 Z', '#7a2230', 2); path(c, 'M-1 -36.4 q2.6 5.4 5 0', '#e8637a', 1.6); }
  else if (v === 1) { path(c, 'M-7 -41 Q1 -34 8 -42', null, 2.2); box(c, -1.6, -39.6, 3.6, 3.4, 0.6, '#fff', 1.3); }
  else path(c, 'M-6 -39 q2 -3 4 0 t4 0 t4 0', null, 2.1);
}

const seedOf = (s) => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };

/** Pacient v pyžamu; `a` je fáze kroku. */
function patient(c, L, a, seed) {
  const s = Math.sin(a), skin = L.skin || SKINS[seed % SKINS.length];
  if (L.potato) {
    // brambora se při chůzi kolébá, obličej kouká z díry v kostýmu
    const tilt = s * 0.13;
    for (const k of [-1, 1]) { const f = s * k * 5; limb(c, [k * 6, -12, k * 6 + f, -3], 5.4, '#e9d9b0'); ell(c, k * 6 + f + 1.6, -1.8, 5.8, 3.5, k > 0 ? '#5f9a8a' : '#d9845a', 1.9); }
    c.save(); c.translate(0, -8); c.rotate(tilt); c.translate(0, 8);
    limb(c, [-17, -30, -25, -24 + s * 3], 5.4, L.pj); limb(c, [17, -30, 25, -24 - s * 3], 5.4, L.pj);
    path(c, 'M-20 -30 Q-24 -58 -4 -62 Q18 -65 21 -40 Q24 -10 4 -7 Q-17 -5 -20 -30 Z', L.pj, 2.5);
    for (const [x, y, r] of [[-13, -20, 2.6], [12, -17, 3], [-9, -55, 2], [15, -50, 2.2], [0, -13, 2]]) ell(c, x, y, r + 0.8, r, L.stripe, 0);
    c.save(); c.translate(0, 13); ell(c, 0, -50, 13, 13, skin, 2.2); c.scale(0.86, 0.86); c.translate(0, -8); face(c, L, seed); c.restore();
    HAIR.sprout(c);
    c.restore();
    return;
  }
  if (L.roll) {
    c.save(); c.translate(0, -19); c.rotate(a);
    ell(c, 0, 0, 20, 20, L.pj, 2.5);
    c.save(); c.beginPath(); c.arc(0, 0, 18.6, 0, TAU); c.clip(); for (let x = -18; x < 20; x += 9) line(c, [x, -20, x, 20], 3.4, L.stripe); c.restore();
    ell(c, 0, -5, 11, 10, skin, 2.2); ell(c, -4, -7, 3, 3.2, '#fff', 1.7); ell(c, 4.4, -7, 3.6, 3.8, '#fff', 1.7); ell(c, -4, -6.6, 1.2, 1.3, INK, 0); ell(c, 4.4, -6.6, 1.2, 1.3, INK, 0);
    path(c, 'M-4 0 Q1 4 5 -0.6', null, 2); ell(c, -13, 10, 5, 3.6, '#c9845a', 2, 0.7); ell(c, 12, 11, 5, 3.6, '#c9845a', 2, -0.7);
    c.restore();
    return;
  }
  if (L.prop === 'cape') path(c, `M-10 -34 Q-28 ${-24 + s * 3} -25 ${-4 + s * 3} L-7 -8 Z M10 -34 Q22 -22 18 -6 L6 -8 Z`, '#d23b32', 2.3);
  for (const k of [-1, 1]) {
    const f = s * k * 6, up = Math.max(0, -f) * 0.4;
    limb(c, [k * 5, -14, k * 5 + f, -3 - up], 5.4, L.barrel ? skin : shade(L.pj, -0.08));
    ell(c, k * 5 + f + 1.6, -1.8 - up, 5.8, 3.5, L.barrel ? skin : ['#d9845a', '#8a6fc0', '#5f9a8a', '#c95a6a'][seed % 4], 1.9);
  }
  const b = Math.abs(Math.cos(a)) * 2.6;
  c.save(); c.translate(0, -b);
  const arm = (k) => {
    const col = L.barrel ? skin : L.pj;
    let p;
    if (L.arms === 'front') p = [k * 10, -30, k * 13 + 4, -29 + s * k * 1.4, k * 9 + 15, -31 + s * k * 2];
    else if (L.arms === 'up') p = [k * 10, -31, k * 18, -36, k * 19, -47 + s * k * 3];
    else if (L.arms === 'wings') p = [k * 10, -30, k * 20, -25 + s * 5, k * 15, -19 + s * 5];
    else if (L.arms === 'wheel') p = [k * 10, -30, k * 14, -22, k * 8, -23];
    else if (L.arms === 'phone') p = k > 0 ? [10, -30, 17, -28, 19, -36] : [-10, -30, -16, -22, -14, -16];
    else if (L.arms === 'vest') p = k > 0 ? [10, -30, 14, -21, 2, -22] : [-10, -30, -17, -22, -15, -15];
    else p = [k * 10, -30, k * 15, -22, k * 15 - s * k * 3, -15];
    limb(c, p, 5.6, col);
    ell(c, p[4], p[5], 3.6, 3.6, skin, 1.8);
  };
  arm(-1);
  if (L.barrel) {
    path(c, 'M-15 -35 Q-21 -21 -15 -7 L15 -7 Q21 -21 15 -35 Z', '#a4713a', 2.5);
    for (const x of [-8, 0, 8]) path(c, `M${x} -35 Q${x * 1.3} -21 ${x} -7`, null, 1.4, '#7a5024');
    for (const y of [-31, -11]) path(c, `M-17 ${y} Q0 ${y + 4} 17 ${y}`, null, 3.4, '#5b6674');
    line(c, [-10, -35, -7, -42], 3, '#5b4a3a'); line(c, [10, -35, 7, -42], 3, '#5b4a3a');
  } else {
    const w = L.belly ? 17 : 12.5;
    const body = `M-9 -36 L9 -36 Q${w + 3} -22 ${w} -9 Q0 -5 ${-w} -9 Q${-w - 3} -22 -9 -36 Z`;
    path(c, body, L.pj, 0);
    c.save(); c.clip(new Path2D(body));
    for (let x = -18; x <= 18; x += 7) line(c, [x, -38, x * 1.12, -4], 2.6, L.stripe);
    c.restore();
    path(c, body, null, 2.4);
    if (!L.tie && !L.ribs) for (const y of [-28, -21, -14]) ell(c, 0, y, 1.5, 1.5, '#fff', 1.1);
    if (L.tie) { poly(c, [-5, -37, 0, -32, 5, -37, 0, -34], '#fff', 1.6); poly(c, [-2.4, -33, 2.4, -33, 4, -17, 0, -13, -4, -17], '#c4302b', 1.8); }
    if (L.ribs) { line(c, [0, -34, 0, -12], 2.6, '#f2eddc'); for (const [y, w] of [[-31, 7], [-26, 8.5], [-21, 8]]) path(c, `M${-w} ${y + 1.5} Q0 ${y - 2} ${w} ${y + 1.5}`, null, 2.4, '#f2eddc'); }
    if (L.hair === 'bicorne') { line(c, [-9, -34, 9, -13], 4.4, '#d23b32'); }
  }
  if (L.arms !== 'wheel') arm(1);
  ell(c, -15, -49, 3.2, 4.4, skin, 1.9); ell(c, 15, -49, 3.2, 4.4, skin, 1.9);
  ell(c, 0, -50, 15, 15.6, skin, 2.4);
  if (L.hair === 'ninja' || L.hair === 'mask' || L.hair === 'burglar') { HAIR[L.hair](c, L.hairC); face(c, L, seed); }
  else if (L.hair === 'fishbowl') { face(c, L, seed); HAIR.fishbowl(c); }
  else { face(c, L, seed); (HAIR[L.hair] || HAIR.tuft)(c, L.hairC || '#4a3428'); }
  if (L.prop && PROPS[L.prop]) PROPS[L.prop](c, s);
  if (L.arms === 'wheel') arm(1);
  c.restore();
}

function horse(c, a) {
  const s = Math.sin(a);
  for (const [x, k] of [[-20, 1], [-11, -1], [11, 1], [20, -1]]) { limb(c, [x, -16, x + s * k * 5, -3], 5.4, '#8f5f36'); ell(c, x + s * k * 5 + 1, -1.8, 5, 3.2, ['#d9845a', '#d9845a', '#5f9a8a', '#5f9a8a'][[-20, -11, 11, 20].indexOf(x)], 1.8); }
  path(c, `M-28 -30 Q-38 ${-24 + s * 3} -34 -10`, null, 7); path(c, `M-28 -30 Q-38 ${-24 + s * 3} -34 -10`, null, 4, '#5a3a20');
  path(c, 'M-29 -34 Q-31 -12 -20 -12 L20 -12 Q30 -13 28 -34 Q0 -42 -29 -34 Z', '#a87345', 2.5);
  line(c, [0, -38, 0, -13], 1.8, '#5a3a20'); for (const y of [-33, -26, -19]) line(c, [-3, y, 3, y + 2], 1.6, '#e8d9b8');
  ell(c, -17, -25, 5, 4, '#8f5f36', 0); ell(c, 13, -20, 4, 3, '#8f5f36', 0);
  ell(c, -21, -28, 4.4, 4.6, '#f2c9a2', 1.8); ell(c, -22, -29, 1, 1.2, INK, 0); ell(c, -19, -29, 1, 1.2, INK, 0); line(c, [-22, -25.6, -19, -25.6], 1.2);
  path(c, 'M17 -36 Q18 -60 31 -62 L47 -48 Q49 -40 41 -40 L33 -42 Q31 -32 27 -28 Z', '#a87345', 2.5);
  path(c, 'M19 -44 Q15 -62 27 -68 Q29 -61 31 -61', '#5a3a20', 2.1); poly(c, [27, -61, 28, -71, 34, -62], '#a87345', 2);
  ell(c, 33, -54, 3.4, 3.8, '#fff', 1.7); ell(c, 34, -53.4, 1.4, 1.5, INK, 0); ell(c, 43, -46, 1.2, 1, INK, 0); path(c, 'M36 -42 q5 2 9 -1', null, 1.7);
}

export function drawFoe(c, type, a, look) {
  const def = FOES[type] || MINIBOSSES[type] || BOSSES[type];
  const L = look || def.look || BOSS_LOOKS[def.base] || FOES[def.base].look;
  const seed = seedOf(type);
  if (L.cat) { c.save(); c.translate(0, -12); ITEMS.catRun(c, a, ['#d08a45', '#8a8f9a', '#3a3a46', '#e8d9b8'][seed % 4]); c.restore(); return; }
  if (L.horse) return horse(c, a);
  if (L.godias) return drawGodias(c, { coat: 3, boots: 4, gloves: 0, walk: a, moving: true, evil: true, shadow: false });
  patient(c, L, a, seed);
}

/** Snímek blázna z mezipaměti. scale = velikost postavy × rozlišení obrazovky. */
export function foeSprite(type, frame, scale, flash) {
  const q = Math.max(1, Math.round(scale * 4) / 4);
  return sprite(`f:${type}:${frame}`, 118, 112, 56, 102, q, (c) => drawFoe(c, type, (frame / FRAMES) * TAU), flash);
}

/** Blázen zabalený v kazajce, když ho Godias chytí. */
export function bundleSprite(type, scale) {
  const q = Math.max(1, Math.round(scale * 4) / 4);
  return sprite(`b:${type}`, 118, 112, 56, 102, q, (c) => {
    const def = FOES[type];
    if (!def || def.look.cat || def.look.horse) { drawFoe(c, type, 0); return; }
    drawFoe(c, type, 0, { ...def.look, arms: 'down', eyes: 'closed', roll: false, barrel: false, potato: false, pj: '#f6f3e8', stripe: '#e4dfcf', prop: null });
    path(c, 'M-13 -30 Q0 -20 14 -24', null, 7); path(c, 'M-13 -30 Q0 -20 14 -24', null, 4, '#e4dfcf');
    path(c, 'M13 -31 Q0 -18 -14 -18', null, 7); path(c, 'M13 -31 Q0 -18 -14 -18', null, 4, '#f6f3e8');
    box(c, -4, -16, 8, 5, 1, '#b98a3c', 1.6);
  });
}

export const NURSE_LOOK = { pj: '#fbfcfa', stripe: '#dfeaea', hair: 'nurse', arms: 'phone', skin: '#f2c9a2', glasses: true };

export function foePortrait(cv, type, known = true) {
  const d = 2, w = cv.width = 88 * d, h = cv.height = 88 * d;
  const c = cv.getContext('2d');
  c.clearRect(0, 0, w, h);
  c.lineJoin = c.lineCap = 'round';
  const L = (FOES[type] || {}).look || {};
  const k = (L.horse ? 0.86 : L.cat ? 1.5 : 0.92) * d;
  c.setTransform(k, 0, 0, k, w / 2 - (L.horse ? 6 * d : 0), h - (L.cat ? 18 : 6) * d);
  drawFoe(c, type, 0.8);
  if (!known) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#8a9a90'; c.fillRect(0, 0, w, h); }
}
