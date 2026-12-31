import { clamp } from '../core/util.js';

export const TILE = 56;
export const FLOOR = 0;
export const WALL = 1;
export const EDGE = 2;
export const PROP = 3;
export const ORE = { NONE: 0, GOLD: 1, STAMP: 2, COFFEE: 3, CANDY: 4 };
const HP = { [WALL]: 0.75, [PROP]: 0.4 };
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

export class GameMap {
  constructor(layout, rng, size = 52) {
    this.w = size;
    this.h = size;
    this.px = size * TILE;
    const n = size * size;
    this.tile = new Uint8Array(n);
    this.ore = new Uint8Array(n);
    this.look = new Uint8Array(n);
    this.hp = new Float32Array(n);
    this.dist = new Int16Array(n).fill(-1);
    this.dirX = new Float32Array(n);
    this.dirY = new Float32Array(n);
    this.queue = new Int32Array(n);
    this.dirty = [];
    this.cx = this.cy = size >> 1;
    this.generate(layout, rng);
  }

  idx(tx, ty) { return ty * this.w + tx; }
  at(tx, ty) { return tx < 0 || ty < 0 || tx >= this.w || ty >= this.h ? EDGE : this.tile[ty * this.w + tx]; }
  solidAt(x, y) { return this.at(Math.floor(x / TILE), Math.floor(y / TILE)) !== FLOOR; }

  put(tx, ty, type) {
    if (tx < 1 || ty < 1 || tx >= this.w - 1 || ty >= this.h - 1) return;
    const i = this.idx(tx, ty);
    this.tile[i] = type;
    this.hp[i] = HP[type] || 0;
  }

  generate(layout, rng) {
    const { w, h } = this;
    for (let i = 0; i < w * h; i++) this.look[i] = rng.int(0, 255);
    if (layout === 'rooms') this.rooms(rng, 1, 1, w - 2, h - 2, 0);
    else if (layout === 'caves') this.caves(rng);
    else this.blobs(rng, 46, 2, 5);

    for (let k = 0; k < (layout === 'rooms' ? 95 : 60); k++) {
      const x = rng.int(2, w - 3), y = rng.int(2, h - 3);
      if (this.at(x, y) !== FLOOR) continue;
      this.put(x, y, PROP);
      if (rng.chance(0.45)) this.put(x + 1, y, PROP);
    }
    for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y < 12) this.put(this.cx + x, this.cy + y, FLOOR);

    this.scatterOre(rng, ORE.GOLD, 13, 3);
    this.scatterOre(rng, ORE.CANDY, 9, 3);
    this.scatterOre(rng, ORE.STAMP, 3, 1);
    this.scatterOre(rng, ORE.COFFEE, 5, 1);
    for (let i = 0; i < w; i++) {
      for (const [x, y] of [[i, 0], [i, h - 1], [0, i], [w - 1, i]]) this.tile[this.idx(x, y)] = EDGE;
    }
  }

  rooms(rng, x, y, w, h, depth) {
    const min = 7;
    const vertical = w === h ? rng.chance(0.5) : w > h;
    const span = vertical ? w : h;
    if (span < min * 2 + 1 || (depth > 2 && rng.chance(0.16))) return;
    const cut = rng.int(min, span - min - 1);
    const doors = [];
    const len = vertical ? h : w;
    for (let d = 0; d < Math.max(2, Math.round(len / 9)); d++) doors.push(rng.int(1, Math.max(1, len - 4)));
    if (!rng.chance(0.08)) {
      for (let i = 0; i < len; i++) {
        if (doors.some((d) => i >= d && i < d + 3)) continue;
        if (vertical) this.put(x + cut, y + i, WALL);
        else this.put(x + i, y + cut, WALL);
      }
    }
    if (vertical) {
      this.rooms(rng, x, y, cut, h, depth + 1);
      this.rooms(rng, x + cut + 1, y, w - cut - 1, h, depth + 1);
    } else {
      this.rooms(rng, x, y, w, cut, depth + 1);
      this.rooms(rng, x, y + cut + 1, w, h - cut - 1, depth + 1);
    }
  }

  blobs(rng, count, min, max) {
    for (let k = 0; k < count; k++) {
      let x = rng.int(3, this.w - 4), y = rng.int(3, this.h - 4);
      const steps = rng.int(min * 3, max * 4);
      for (let s = 0; s < steps; s++) {
        this.put(x, y, WALL);
        if (rng.chance(0.6)) this.put(x + 1, y, WALL);
        const [dx, dy] = rng.pick(DIRS);
        x = clamp(x + dx, 2, this.w - 3);
        y = clamp(y + dy, 2, this.h - 3);
      }
    }
  }

  caves(rng) {
    const { w, h } = this;
    let g = new Uint8Array(w * h);
    for (let i = 0; i < g.length; i++) g[i] = rng.chance(0.42) ? 1 : 0;
    for (let pass = 0; pass < 4; pass++) {
      const o = new Uint8Array(w * h);
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) n += g[(y + dy) * w + x + dx];
        o[y * w + x] = n >= 5 ? 1 : 0;
      }
      g = o;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (g[y * w + x]) this.put(x, y, WALL);
  }

  scatterOre(rng, ore, veins, size) {
    const walls = [];
    for (let i = 0; i < this.tile.length; i++) if (this.tile[i] === WALL && !this.ore[i]) walls.push(i);
    for (let v = 0; v < veins && walls.length; v++) {
      const start = rng.pick(walls);
      let x = start % this.w, y = Math.floor(start / this.w);
      for (let s = 0; s < size; s++) {
        const i = this.idx(x, y);
        if (this.at(x, y) === WALL) { this.ore[i] = ore; this.hp[i] = 1.15; }
        const next = DIRS.slice(0, 4).filter(([dx, dy]) => this.at(x + dx, y + dy) === WALL);
        if (!next.length) break;
        const [dx, dy] = rng.pick(next);
        x += dx; y += dy;
      }
    }
  }

  /** Poškodí dlaždici; vrátí { ore, x, y, prop } když se rozpadla. */
  damage(tx, ty, amount) {
    const t = this.at(tx, ty);
    if (t !== WALL && t !== PROP) return null;
    const i = this.idx(tx, ty);
    this.hp[i] -= amount;
    if (this.hp[i] > 0) return null;
    const ore = this.ore[i];
    this.tile[i] = FLOOR;
    this.ore[i] = 0;
    this.dirty.push(i);
    return { ore, x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE, prop: t === PROP };
  }

  /** Vyčistí kruh pro přistání sanitky nebo zásilky. */
  clear(x, y, r) {
    const a = Math.floor((x - r) / TILE), b = Math.floor((x + r) / TILE);
    const c = Math.floor((y - r) / TILE), d = Math.floor((y + r) / TILE);
    for (let ty = c; ty <= d; ty++) for (let tx = a; tx <= b; tx++) if (this.at(tx, ty) !== EDGE) this.damage(tx, ty, 99);
  }

  /** Posune kruh a vrátí dlaždici, o kterou se zastavil. */
  move(o, dx, dy, r) {
    let hit = null;
    if (dx) {
      const nx = o.x + dx;
      const t = this.blocked(nx + Math.sign(dx) * r, o.y, 0, r * 0.7);
      if (t) hit = t; else o.x = nx;
    }
    if (dy) {
      const ny = o.y + dy;
      const t = this.blocked(o.x, ny + Math.sign(dy) * r, r * 0.7, 0);
      if (t) hit = hit || t; else o.y = ny;
    }
    return hit;
  }

  blocked(x, y, ex, ey) {
    for (const s of [0, -1, 1]) {
      const tx = Math.floor((x + ex * s) / TILE), ty = Math.floor((y + ey * s) / TILE);
      if (this.at(tx, ty) !== FLOOR) return { tx, ty };
    }
    return null;
  }

  /** Vlna od hráče: každá volná dlaždice ví, kudy k němu. */
  flow(px, py) {
    const { w, h, dist, queue, tile } = this;
    dist.fill(-1);
    const sx = clamp(Math.floor(px / TILE), 1, w - 2), sy = clamp(Math.floor(py / TILE), 1, h - 2);
    let head = 0, tail = 0;
    queue[tail++] = sy * w + sx;
    dist[sy * w + sx] = 0;
    while (head < tail) {
      const i = queue[head++], d = dist[i] + 1;
      const n = [i + 1, i - 1, i + w, i - w];
      for (let k = 0; k < 4; k++) {
        const j = n[k];
        if (dist[j] === -1 && tile[j] === FLOOR) { dist[j] = d; queue[tail++] = j; }
      }
    }
    for (let q = 1; q < tail; q++) {
      const i = queue[q];
      let best = dist[i], bx = 0, by = 0;
      for (let k = 0; k < 8; k++) {
        const [dx, dy] = DIRS[k];
        const j = i + dx + dy * w;
        if (dist[j] < 0) continue;
        if (k >= 4 && (dist[i + dx] < 0 || dist[i + dy * w] < 0)) continue;
        const c = dist[j] - (k >= 4 ? 0.4 : 0);
        if (c < best) { best = c; bx = dx; by = dy; }
      }
      const l = Math.sqrt(bx * bx + by * by) || 1;
      this.dirX[i] = bx / l;
      this.dirY[i] = by / l;
    }
  }

  reach(x, y) {
    const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
    return tx < 0 || ty < 0 || tx >= this.w || ty >= this.h ? -1 : this.dist[ty * this.w + tx];
  }

  /** Volné a dosažitelné místo v daném mezikruží, nebo null. */
  spot(rng, x, y, min, max, tries = 24) {
    for (let k = 0; k < tries; k++) {
      const a = rng.range(0, Math.PI * 2), d = rng.range(min, max);
      const sx = x + Math.cos(a) * d, sy = y + Math.sin(a) * d;
      if (this.reach(sx, sy) >= 0) return { x: sx, y: sy };
    }
    return null;
  }

  /** Je mezi body volno? Vzorkuje po půl dlaždici. */
  sight(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const n = Math.ceil(Math.sqrt(dx * dx + dy * dy) / (TILE * 0.5));
    for (let i = 1; i < n; i++) if (this.solidAt(x0 + (dx * i) / n, y0 + (dy * i) / n)) return false;
    return true;
  }
}
