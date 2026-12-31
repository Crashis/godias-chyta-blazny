export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const hypot = (x, y) => Math.sqrt(x * x + y * y);
export const angDiff = (a, b) => {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};

/** Seedovatelný generátor (mulberry32), aby šla směna přehrát v testech. */
export class Rng {
  constructor(seed = Date.now()) { this.s = (seed >>> 0) || 1; }
  next() {
    let t = (this.s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(a, b) { return a + (b - a) * this.next(); }
  int(a, b) { return Math.floor(this.range(a, b + 1)); }
  chance(p) { return this.next() < p; }
  pick(list) { return list[Math.floor(this.next() * list.length)]; }
  shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  weighted(list, weight) {
    let sum = 0;
    for (const it of list) sum += weight(it);
    let r = this.next() * sum;
    for (const it of list) { r -= weight(it); if (r <= 0) return it; }
    return list[list.length - 1];
  }
}

export const plural = (n, one, few, many) => (n === 1 ? one : n >= 2 && n <= 4 ? few : many);
export const fmt = (n) => Math.round(n).toLocaleString('cs-CZ');
export const fmtTime = (s) => {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};
export const pct = (v) => `${v > 0 ? '+' : ''}${(Math.round(v * 1000) / 10).toLocaleString('cs-CZ')} %`;

export function addMods(target, mods, k = 1) {
  if (!mods) return target;
  for (const key in mods) target[key] = (target[key] || 0) + mods[key] * k;
  return target;
}
