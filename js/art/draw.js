import { TAU } from '../core/util.js';

export const INK = '#1f1a2e';

export function ell(c, x, y, rx, ry, fill, lw = 2.2, rot = 0, col = INK) {
  c.beginPath();
  c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = col; c.stroke(); }
}
export function box(c, x, y, w, h, r, fill, lw = 2.2, col = INK) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = col; c.stroke(); }
}
export function poly(c, pts, fill, lw = 2.2, close = true, col = INK) {
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  if (close) c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = col; c.lineJoin = 'round'; c.stroke(); }
}
export function path(c, d, fill, lw = 2.2, col = INK) {
  const p = new Path2D(d);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(p); }
}
export function line(c, pts, lw = 2.2, col = INK) {
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.lineWidth = lw; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
  c.stroke();
}
/** Končetina: tlustá barevná čára s obrysem. */
export function limb(c, pts, w, col) {
  line(c, pts, w + 3.6);
  line(c, pts, w, col);
}
export function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

const cache = new Map();
/** Vykreslí `paint` jednou do pomocného plátna. (ax, ay) je kotva uvnitř obrázku. */
export function sprite(key, w, h, ax, ay, scale, paint, flash) {
  const k = `${key}|${scale}|${flash ? 1 : 0}`;
  let s = cache.get(k);
  if (s) return s;
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(w * scale);
  cv.height = Math.ceil(h * scale);
  const c = cv.getContext('2d');
  c.scale(scale, scale);
  c.translate(ax, ay);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  paint(c);
  if (flash) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = 'rgba(255,255,255,.82)';
    c.fillRect(0, 0, cv.width, cv.height);
  }
  s = { cv, w, h, ax, ay };
  cache.set(k, s);
  return s;
}
export const clearSprites = () => cache.clear();
export const put = (c, s, x, y) => c.drawImage(s.cv, x - s.ax, y - s.ay, s.w, s.h);
