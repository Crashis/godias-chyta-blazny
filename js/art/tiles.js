import { TAU } from '../core/util.js';
import { TILE, WALL, PROP, EDGE, FLOOR, ORE } from '../game/map.js';
import { INK, ell, box, poly, path, line, shade } from './draw.js';
import { ITEMS } from './items.js';

export const CHUNK = 8;
const T = TILE;
const item = (c, id, x, y, k, r = 0) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); ITEMS[id](c, 0); c.restore(); };

/* ---------- podlahy ---------- */

function floor(c, biome, pal, x, y, tx, ty, h) {
  c.fillStyle = (tx + ty) % 2 ? pal.floorA : pal.floorB;
  c.fillRect(x, y, T + 0.5, T + 0.5);
  if (biome === 'vedeni') {
    c.fillStyle = 'rgba(240,200,110,.2)';
    c.beginPath(); c.moveTo(x + T / 2, y + 12); c.lineTo(x + T - 12, y + T / 2); c.lineTo(x + T / 2, y + T - 12); c.lineTo(x + 12, y + T / 2); c.fill();
  } else if (biome === 'zahrada') {
    c.strokeStyle = 'rgba(30,60,25,.35)'; c.lineWidth = 2; c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const gx = x + ((h * (i + 3) * 7) % 48) + 4, gy = y + ((h * (i + 5) * 11) % 44) + 8; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx - 2, gy - 6); c.moveTo(gx + 2, gy); c.lineTo(gx + 5, gy - 6); c.stroke(); }
    if (h % 23 === 0) { for (let i = 0; i < 5; i++) ell(c, x + 28 + Math.cos(i * 1.26) * 4.5, y + 28 + Math.sin(i * 1.26) * 4.5, 3, 3, h % 2 ? '#f6d3e0' : '#fbf6d8', 0); ell(c, x + 28, y + 28, 2.4, 2.4, '#f0b92b', 0); }
  } else if (biome === 'brod') {
    // kočičí hlavy
    c.fillStyle = pal.grout; c.fillRect(x, y, T + 0.5, T + 0.5);
    for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) {
      const k = (h * 7 + r * 31 + q * 17) % 9, ox = r % 2 ? -5 : 2;
      c.fillStyle = shade(k % 2 ? pal.floorA : pal.floorB, (k - 4) * 0.012);
      c.beginPath(); c.roundRect(x + ox + q * 14 + (r % 2 ? 6 : 0), y + 1 + r * 14, 12.4, 12, 4.5); c.fill();
    }
  } else if (biome === 'mars') {
    if (h % 9 === 0) ell(c, x + 28, y + 30, 13 + (h % 7), 8 + (h % 4), 'rgba(90,35,20,.22)', 0);
    if (ty % 13 === 6) { c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x, y + 25, T, 5); }
    if (tx % 17 === 8) { c.fillStyle = 'rgba(80,200,255,.22)'; c.fillRect(x + 25, y, 5, T); }
  } else {
    c.strokeStyle = pal.grout; c.lineWidth = 1.2;
    c.strokeRect(x + 0.5, y + 0.5, T - 1, T - 1);
    if (biome === 'sklep' && h % 5 === 0) line(c, [x + 8, y + 14, x + 20, y + 24, x + 17, y + 38], 1.4, 'rgba(20,12,24,.4)');
    if (biome === 'prijem' && ty % 19 === 9) { c.fillStyle = 'rgba(200,60,50,.38)'; c.fillRect(x, y + 24, T, 7); }
  }
}

function decal(c, biome, x, y, h) {
  const k = h % 61;
  c.save(); c.globalAlpha = 0.7;
  if (k === 3) item(c, 'slipper', x + 28, y + 30, 0.6, h);
  else if (k === 45 && biome === 'brod') item(c, 'bone', x + 27, y + 30, 0.6, h);
  else if (k === 9 && biome !== 'zahrada') item(c, 'paper', x + 26, y + 28, 0.7, h * 0.7);
  else if (k === 15 && biome === 'jidelna') item(c, 'dumpling', x + 26, y + 30, 0.55);
  else if (k === 21) ell(c, x + 28, y + 28, 17, 10, biome === 'jidelna' ? 'rgba(150,60,20,.35)' : 'rgba(40,50,60,.14)', 0);
  else if (k === 27 && biome === 'prijem') { poly(c, [x + 28, y + 8, x + 41, y + 44, x + 15, y + 44], '#f6d84a', 2); c.fillStyle = INK; c.font = '800 20px Grandstander'; c.textAlign = 'center'; c.fillText('!', x + 28, y + 40); }
  else if (k === 33 && (biome === 'prijem' || biome === 'mars')) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; for (let i = 0; i < 2; i++) c.strokeRect(x + 14, y + 4 + i * 24, 26, 22); }
  c.restore();
}

/* ---------- zdi ---------- */

function wallTile(c, biome, pal, x, y, open, h, edge) {
  const front = open.d ? 20 : 0;
  if (biome === 'zahrada') {
    c.fillStyle = pal.wallFront; c.fillRect(x, y, T + 0.5, T + 0.5);
    for (let i = 0; i < 7; i++) { const a = h + i * 2.4; ell(c, x + 28 + Math.cos(a) * 17, y + 26 + Math.sin(a * 1.3) * 16, 11, 10, i % 2 ? pal.wallTop : shade(pal.wallTop, 0.13), 0); }
    for (let i = 0; i < 6; i++) { const a = h * 1.7 + i; path(c, `M${x + 12 + ((h * (i + 1)) % 34)} ${y + 12 + ((h * (i + 3)) % 34)} q4 -4 7 0`, null, 1.6, 'rgba(20,50,25,.5)'); if (i === 5 && a % 5 < 1) ell(c, x + 30, y + 24, 3.4, 3.4, '#f08aa8', 1.4); }
  } else if (biome === 'brod') {
    // střechy s taškami
    c.fillStyle = shade(pal.wallTop, (h % 5 - 2) * 0.035); c.fillRect(x, y, T + 0.5, T + 0.5);
    c.strokeStyle = 'rgba(80,26,18,.42)'; c.lineWidth = 1.5;
    for (let r = 0; r < 4; r++) { c.beginPath(); for (let q = -1; q < 4; q++) { const bx = x + q * 14 + (r % 2) * 7 + 7; c.moveTo(Math.max(x, bx - 7), y + r * 14 + 3); c.quadraticCurveTo(Math.max(x, bx), y + r * 14 + 13, Math.min(x + T, bx + 7), y + r * 14 + 3); } c.stroke(); }
    if (h % 7 === 0) { box(c, x + 18, y + 6, 17, 20, 2, '#8a4a3a', 2.4); box(c, x + 15, y + 3, 23, 7, 2, '#d9cdb8', 2.2); }
    else if (h % 11 === 1) { poly(c, [x + 12, y + 30, x + 27, y + 12, x + 42, y + 30], '#8f3f2e', 2.4); box(c, x + 19, y + 24, 16, 13, 1, '#f7dc7a', 2.2); line(c, [x + 27, y + 24, x + 27, y + 37], 1.6); }
  } else if (biome === 'mars') {
    c.fillStyle = pal.wallTop; c.fillRect(x, y, T + 0.5, T + 0.5);
    poly(c, [x, y + 18, x + 20, y + 8, x + 34, y + 22, x + T, y + 12, x + T, y + T, x, y + T], shade(pal.wallTop, -0.1), 0);
    c.strokeStyle = 'rgba(84,53,29,.4)'; c.lineWidth = 1.3;
    for (let i = 6; i < T; i += 7) { c.beginPath(); c.moveTo(x + i, y); c.lineTo(x + i, y + T); c.stroke(); }
    if (h % 7 === 0) { c.fillStyle = 'rgba(84,53,29,.75)'; c.font = '800 9px Grandstander'; c.textAlign = 'center'; c.fillText(h % 2 ? 'KŘEHKÉ' : 'SKÁLA', x + 28, y + 26); }
    if (h % 6 === 1) { c.fillStyle = 'rgba(225,215,190,.7)'; c.fillRect(x + 6, y + 20, 42, 7); }
  } else {
    c.fillStyle = edge ? shade(pal.wallTop, -0.12) : pal.wallTop;
    c.fillRect(x, y, T + 0.5, T + 0.5);
    if (biome === 'sklep') {
      c.strokeStyle = 'rgba(60,24,20,.55)'; c.lineWidth = 1.6;
      for (let r = 0; r < 4; r++) { c.beginPath(); c.moveTo(x, y + r * 14); c.lineTo(x + T, y + r * 14); for (let q = 0; q < 2; q++) { const bx = x + ((r % 2) * 14 + q * 28) + 7; c.moveTo(bx, y + r * 14); c.lineTo(bx, y + r * 14 + 14); } c.stroke(); }
    } else if (biome === 'vedeni') {
      c.strokeStyle = 'rgba(90,55,25,.4)'; c.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x, y + 8 + i * 13); c.quadraticCurveTo(x + 28, y + 3 + i * 13 + (h % 5), x + T, y + 8 + i * 13); c.stroke(); }
    } else if (h % 5 === 0) line(c, [x + 10, y + 10, x + 19, y + 17, x + 16, y + 26], 1.2, 'rgba(90,100,90,.35)');
  }
  if (front) {
    c.fillStyle = pal.wallFront; c.fillRect(x, y + T - front, T + 0.5, front);
    if (biome === 'prijem' || biome === 'vedeni') { c.fillStyle = pal.wallEdge; c.fillRect(x, y + T - front, T + 0.5, 3.4); c.fillRect(x, y + T - 4, T + 0.5, 4); }
    else if (biome === 'jidelna') { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.4; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(x + i * 14, y + T - front); c.lineTo(x + i * 14, y + T); c.stroke(); } c.beginPath(); c.moveTo(x, y + T - 10); c.lineTo(x + T, y + T - 10); c.stroke(); }
    else if (biome === 'brod') {
      const fy = y + T - front;
      c.fillStyle = ['#ecd6a4', '#e6b9a2', '#c3d3b4', '#b9cbdc', '#f0e6d2'][h % 5]; c.fillRect(x, fy, T + 0.5, front);
      c.fillStyle = 'rgba(60,40,40,.28)'; c.fillRect(x, y + T - 4, T + 0.5, 4);
      for (const wx of [7, 39]) box(c, x + wx, fy + 4, 10, 9, 1, (h + wx) % 3 ? '#f7dc7a' : '#37405e', 1.6);
      if (h % 3 === 0) box(c, x + 22, fy + 3, 12, 17, 1, '#7a4a30', 1.8); else box(c, x + 23, fy + 4, 10, 9, 1, '#37405e', 1.6);
      line(c, [x, fy, x + T, fy], 2.4);
    }
    else if (biome === 'zahrada') { c.fillStyle = 'rgba(12,30,16,.35)'; c.fillRect(x, y + T - 9, T + 0.5, 9); }
    else if (biome === 'sklep') { line(c, [x, y + T - 12, x + T, y + T - 12], 6, '#3f1f1c'); line(c, [x, y + T - 13, x + T, y + T - 13], 3, '#c98a4a'); }
  }
  c.strokeStyle = pal.wallEdge; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath();
  if (open.u) { c.moveTo(x, y + 1); c.lineTo(x + T, y + 1); }
  if (open.d) { c.moveTo(x, y + T - 1); c.lineTo(x + T, y + T - 1); }
  if (open.l) { c.moveTo(x + 1, y); c.lineTo(x + 1, y + T); }
  if (open.r) { c.moveTo(x + T - 1, y); c.lineTo(x + T - 1, y + T); }
  c.stroke();
}

function oreTile(c, ore, x, y, h) {
  const cx = x + 28, cy = y + 24;
  if (ore === ORE.GOLD) { for (let i = 0; i < 3; i++) item(c, 'gold', cx - 13 + i * 12, cy - 5 + ((h + i * 5) % 3) * 6, 0.62, -0.5 + i * 0.45); }
  else if (ore === ORE.STAMP) { ell(c, cx, cy, 18, 17, 'rgba(255,250,235,.75)', 2); item(c, 'stamp', cx, cy, 0.86); }
  else if (ore === ORE.COFFEE) { box(c, x + 9, y + 3, 38, 44, 5, '#c4302b', 2.6); box(c, x + 14, y + 8, 28, 11, 2, '#fbe3a0', 2); c.fillStyle = INK; c.font = '800 9px Grandstander'; c.textAlign = 'center'; c.fillText('KAFE', cx, y + 17); box(c, x + 17, y + 23, 22, 18, 2, '#3a2222', 2); item(c, 'coffee', cx - 1, y + 33, 0.42); }
  else { ell(c, cx, cy, 19, 17, 'rgba(255,250,235,.6)', 2); ['xp0', 'xp1', 'xp2', 'xp3'].forEach((k, i) => item(c, k, cx - 8 + (i % 2) * 16, cy - 6 + Math.floor(i / 2) * 13, 0.75)); }
}

/* ---------- nábytek ---------- */

const PROPS = {
  bed: (c) => { box(c, 5, 8, 46, 36, 4, '#dfe5e8', 2.6); box(c, 9, 12, 14, 28, 4, '#fff', 2); box(c, 25, 11, 23, 30, 3, '#8fb8dc', 2); line(c, [31, 12, 31, 40], 2, '#fff'); line(c, [38, 12, 38, 40], 2, '#fff'); line(c, [7, 46, 7, 50], 4); line(c, [49, 46, 49, 50], 4); },
  locker: (c) => { box(c, 9, 0, 38, 52, 3, '#7f98a8', 2.6); line(c, [28, 1, 28, 51], 2.2); for (const x of [14, 33]) for (const y of [8, 12, 16]) line(c, [x, y, x + 9, y], 1.8); ell(c, 24, 28, 1.8, 1.8, INK, 0); ell(c, 32, 28, 1.8, 1.8, INK, 0); },
  plant: (c) => { c.save(); c.translate(28, 28); c.scale(1.35, 1.35); ITEMS.plant(c); c.restore(); },
  table: (c) => { line(c, [12, 30, 12, 50], 4.4); line(c, [44, 30, 44, 50], 4.4); ell(c, 28, 26, 24, 14, '#e0c08a', 2.6); ell(c, 21, 24, 7, 4.6, '#fff', 1.8); ell(c, 36, 28, 6, 4, '#8bb04a', 1.8); },
  crate: (c) => { box(c, 6, 8, 44, 42, 2, '#b98a5a', 2.6); line(c, [8, 10, 48, 48], 4, '#8a6238'); line(c, [48, 10, 8, 48], 4, '#8a6238'); box(c, 6, 8, 44, 42, 2, null, 2.6); },
  barrel: (c) => { path(c, 'M10 8 Q4 28 10 48 L46 48 Q52 28 46 8 Z', '#5f7f9a', 2.6); line(c, [8, 19, 48, 19], 2.4); line(c, [8, 37, 48, 37], 2.4); path(c, 'M28 22 q8 9 0 12 q-8 -3 0 -12', '#f0b92b', 1.6); },
  cabinet: (c) => { box(c, 8, 2, 40, 49, 2, '#8a94a0', 2.6); for (const y of [6, 21, 36]) { box(c, 12, y, 32, 12, 1, '#a9b3bf', 2); line(c, [24, y + 6, 32, y + 6], 2.6); } box(c, 15, -5, 14, 8, 1, '#fbfaf2', 1.6); },
  armchair: (c) => { box(c, 8, 6, 40, 34, 9, '#7a2f36', 2.6); box(c, 14, 22, 28, 18, 4, '#a3444d', 2.2); box(c, 4, 20, 11, 26, 5, '#7a2f36', 2.4); box(c, 41, 20, 11, 26, 5, '#7a2f36', 2.4); },
  bush: (c) => { for (const [x, y, r] of [[17, 32, 14], [38, 33, 14], [28, 20, 15]]) ell(c, x, y, r, r - 1, '#4f8f4a', 2.4); ell(c, 28, 32, 15, 12, '#4f8f4a', 0); for (const [x, y] of [[20, 24], [35, 26], [28, 36]]) ell(c, x, y, 3, 3, '#e8536a', 1.4); },
  barrow: (c) => { path(c, 'M6 18 L44 18 L36 38 L14 38 Z', '#5f9a5a', 2.6); ell(c, 14, 44, 6, 6, '#3a3f4a', 2.4); line(c, [38, 34, 52, 30], 3.6); path(c, 'M10 18 Q24 2 40 18 Z', '#6b4a2a', 2.2); },
  vault: (c) => { path(c, 'M10 12 L46 12 L52 50 L4 50 Z', '#d1a872', 2.6); box(c, 9, 5, 38, 10, 4, '#8a5a34', 2.4); line(c, [8, 26, 48, 26], 2); line(c, [6, 38, 50, 38], 2); },
  cone: (c) => { poly(c, [28, 4, 40, 44, 16, 44], '#f0702b', 2.6); path(c, 'M22 24 L34 24 L36.5 32 L19.5 32 Z', '#fff', 0); box(c, 9, 43, 38, 8, 3, '#f0702b', 2.4); },
  bench: (c) => { for (const x of [11, 45]) line(c, [x, 22, x, 48], 4.6); for (const y of [12, 20]) box(c, 4, y, 48, 6, 2, '#b98a5a', 2.2); box(c, 3, 31, 50, 8, 2, '#c99a66', 2.4); },
  sack: (c) => { path(c, 'M12 18 Q2 36 10 49 L46 49 Q54 36 44 18 Z', '#c9a86a', 2.6); for (const [x, y] of [[18, 15], [28, 11], [38, 15], [27, 18]]) ell(c, x, y, 7, 5.6, '#d8b066', 2.2); line(c, [11, 20, 45, 20], 2); c.fillStyle = '#7a5a2a'; c.font = '800 9px Grandstander'; c.textAlign = 'center'; c.fillText('BROD', 28, 39); },
  lamp: (c) => { ell(c, 28, 12, 24, 22, 'rgba(255,230,130,.35)', 0); line(c, [28, 20, 28, 50], 5); box(c, 20, 46, 16, 6, 2, '#3f4654', 2.2); poly(c, [18, 6, 38, 6, 34, 22, 22, 22], '#ffe89a', 2.4); poly(c, [15, 7, 28, -5, 41, 7], '#3f4654', 2.4); },
  stall: (c) => { line(c, [8, 14, 8, 50], 3.6); line(c, [48, 14, 48, 50], 3.6); box(c, 6, 30, 44, 18, 2, '#c99a66', 2.4); ['#d9845a', '#8bb04a', '#c4302b'].forEach((k, i) => ell(c, 15 + i * 13, 29, 6, 4.6, k, 1.8)); for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#fbfaf2' : '#c4302b'; c.fillRect(3 + i * 10, 1, 10, 13); } box(c, 3, 1, 50, 13, 2, null, 2.4); },
  ball: (c) => { ell(c, 28, 32, 18, 18, '#e8e4da', 2.6); path(c, 'M12 26 Q28 36 45 26 M28 14 Q20 32 28 50', null, 2); }
};
const PROP_SETS = {
  prijem: ['bed', 'locker', 'plant', 'bed', 'crate'], jidelna: ['table', 'crate', 'table', 'barrel', 'plant'], zahrada: ['bush', 'barrow', 'bush', 'crate', 'plant'],
  brod: ['bench', 'sack', 'lamp', 'stall', 'sack'],
  sklep: ['barrel', 'crate', 'barrel', 'locker', 'crate'], vedeni: ['cabinet', 'armchair', 'plant', 'cabinet', 'table'], mars: ['vault', 'cone', 'ball', 'cone', 'vault']
};

/** Překreslí jeden díl mapy. */
export function paintChunk(c, run, cx, cy) {
  const m = run.map, id = run.biomeId, pal = run.biome.pal;
  const at = (x, y) => m.at(x, y), solid = (x, y) => { const t = at(x, y); return t === WALL || t === EDGE; };
  for (let j = 0; j < CHUNK; j++) for (let i = 0; i < CHUNK; i++) {
    const tx = cx * CHUNK + i, ty = cy * CHUNK + j;
    if (tx >= m.w || ty >= m.h) { c.fillStyle = pal.dark; c.fillRect(i * T, j * T, T + 1, T + 1); continue; }
    const h = m.look[m.idx(tx, ty)] + tx * 3 + ty * 5;
    const t = at(tx, ty);
    if (t === WALL || t === EDGE) continue;
    floor(c, id, pal, i * T, j * T, tx, ty, h);
    if (t === FLOOR) decal(c, id, i * T, j * T, h);
    if (solid(tx, ty - 1)) { c.fillStyle = 'rgba(18,14,34,.24)'; c.fillRect(i * T, j * T, T + 0.5, 11); }
    if (solid(tx - 1, ty)) { c.fillStyle = 'rgba(18,14,34,.12)'; c.fillRect(i * T, j * T, 7, T); }
  }
  for (let j = 0; j < CHUNK; j++) for (let i = 0; i < CHUNK; i++) {
    const tx = cx * CHUNK + i, ty = cy * CHUNK + j, t = at(tx, ty);
    if (tx >= m.w || ty >= m.h) continue;
    const x = i * T, y = j * T, k = m.idx(tx, ty), h = m.look[k];
    if (t === WALL || t === EDGE) {
      wallTile(c, id, pal, x, y, { u: !solid(tx, ty - 1), d: !solid(tx, ty + 1), l: !solid(tx - 1, ty), r: !solid(tx + 1, ty) }, h, t === EDGE);
      if (m.ore[k]) oreTile(c, m.ore[k], x, y, h);
    } else if (t === PROP) {
      ell(c, x + 28, y + 49, 24, 7, 'rgba(18,14,34,.25)', 0);
      c.save(); c.translate(x, y); PROPS[PROP_SETS[id][h % 5]](c); c.restore();
    }
  }
}

export function paintAmbulance(c, light) {
  box(c, -62, -50, 92, 44, 7, '#fbfcfa', 3); path(c, 'M30 -44 L48 -44 Q58 -28 64 -24 L64 -6 L30 -6 Z', '#fbfcfa', 3); path(c, 'M35 -39 L46 -39 L54 -25 L35 -25 Z', '#8fd0ee', 2.4);
  c.fillStyle = '#d23b32'; c.fillRect(-60.5, -26, 89, 8); c.fillRect(31, -21, 31.5, 6);
  box(c, -46, -45, 16, 15, 2, '#8fd0ee', 2.2); path(c, 'M-4 -44 h8 v5 h5 v8 h-5 v5 h-8 v-5 h-5 v-8 h5 Z', '#d23b32', 2);
  c.fillStyle = INK; c.font = '800 8.5px Grandstander'; c.textAlign = 'center'; c.fillText('SANITKA', -14, -9);
  box(c, 4, -58, 18, 8, 3, light ? '#4ab8ff' : '#2a5fa8', 2.2);
  for (const x of [-40, 42]) { ell(c, x, -5, 10, 10, '#2b2b36', 2.6); ell(c, x, -5, 4, 4, '#c3ccd6', 1.8); }
  ell(c, 62, -14, 3, 3.6, '#ffe98a', 1.6);
}
export { TAU };
