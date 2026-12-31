import { TAU, angDiff, clamp, hypot } from '../core/util.js';
import { TILE } from './map.js';

const MAX_SHOTS = 420;
const aim = (run, range) => {
  const p = run.p, e = run.nearest(p.x, p.y, range);
  return e ? { e, a: Math.atan2(e.y - e.r * 0.5 - (p.y - 16), e.x - p.x) } : null;
};

function shot(run, w, kind, a, extra = {}) {
  if (run.shots.length >= MAX_SHOTS) return null;
  const s = w.s, p = run.p;
  const o = {
    kind, w, k: 1, x: p.x, y: p.y - 16, vx: Math.cos(a) * s.speed, vy: Math.sin(a) * s.speed, a, r: s.area, life: s.dur, age: 0,
    pierce: s.pierce, hits: new Set(), mode: 'line', spin: 0, ...extra
  };
  run.shots.push(o);
  return o;
}

/** Odpočet, výstřel, ozvěny. Když fire vrátí false (není na koho), zkusí to za chvilku. */
function every(run, w, dt, fire) {
  w.cd -= dt;
  for (let i = w.pend.length - 1; i >= 0; i--) {
    const q = w.pend[i];
    q.t -= dt;
    if (q.t <= 0) { w.pend.splice(i, 1); fire(q.k, q.n); }
  }
  if (w.cd > 0) return;
  if (fire(1, 0) === false) { w.cd = 0.12; return; }
  w.cd = Math.max(0.03, w.s.cd + Math.max(w.cd, -0.05));
  for (let i = 1; i <= (w.flags.echo || 0); i++) w.pend.push({ t: 0.2 * i, k: 0.75, n: i });
  if (run.has.wand && run.rng.chance(0.08)) w.pend.push({ t: 0.12, k: 1, n: 0 });
}

const fan = (n, i, gap) => (i - (n - 1) / 2) * gap;

function straight(kind, range, gap, sfx) {
  return (run, w, dt) => every(run, w, dt, (k) => {
    const t = aim(run, range);
    if (!t) return false;
    const n = w.s.count, g = Math.min(gap, 2.6 / n);
    for (let i = 0; i < n; i++) shot(run, w, kind, t.a + fan(n, i, g), { k, homing: w.flags.homing || 0 });
    run.fx.sfx(sfx);
    return true;
  });
}

function lob(run, w, kind, tx, ty, k, extra = {}) {
  const p = run.p, sx = extra.sx ?? p.x, sy = extra.sy ?? p.y - 10;
  const d = hypot(tx - sx, ty - sy);
  const T = clamp(d / w.s.speed, 0.22, 0.9);
  return shot(run, w, kind, 0, { mode: 'lob', x: sx, y: sy, sx, sy, tx, ty, life: T, T, k, z: 0, ...extra });
}

function burstHit(run, w, x, y, r, k, look) {
  run.fx.blast(x, y, r, look);
  run.near(x, y, r, (e, dx, dy) => { run.hit(e, w, k, Math.atan2(dy, dx)); });
}

const ARMS = {
  sitka(run, w, dt) {
    every(run, w, dt, (k, n) => {
      const p = run.p, R = w.s.area;
      const t = aim(run, R * 1.5);
      if (!t && !w.flags.spin) return false;
      if (!t) return false;
      const a = t.a + (n % 2 === 1 && w.flags.echoFlip ? Math.PI : 0);
      const half = w.flags.spin ? Math.PI : 1.2;
      run.fx.swing(a, half, R, n);
      run.fx.sfx('swing');
      run.near(p.x, p.y - 10, R, (e, dx, dy) => {
        const b = Math.atan2(dy, dx);
        if (half < 3 && Math.abs(angDiff(b, a)) > half && hypot(dx, dy) > e.r + 14) return;
        run.hit(e, w, k, b);
      });
      return true;
    });
  },

  kazajka: straight('jacket', 640, 0.2, 'throw'),
  foukacka: straight('dart', 620, 0.13, 'dart'),

  formular(run, w, dt) {
    every(run, w, dt, (k) => {
      const t = aim(run, 700);
      if (!t) return false;
      const n = w.s.count;
      for (let i = 0; i < n; i++) shot(run, w, 'plane', t.a + fan(n, i, Math.min(0.55, 4 / n)), { k, homing: w.d.homing, seek: true });
      run.fx.sfx('paper');
      return true;
    });
  },

  bublifuk(run, w, dt) {
    every(run, w, dt, (k) => {
      const p = run.p, n = w.s.count, t = aim(run, 520);
      const a = t ? t.a : Math.atan2(p.fy, p.fx);
      for (let i = 0; i < n; i++) {
        const b = shot(run, w, 'bubble', a + fan(n, i, Math.min(0.5, 3 / n)) + run.rng.range(-0.18, 0.18), { k, mode: 'bubble', homing: w.flags.homing || 0, finale: w.flags.finale || 0 });
        if (b) { const v = run.rng.range(0.7, 1.25); b.vx *= v; b.vy *= v; }
      }
      run.fx.sfx('bubble');
      return true;
    });
  },

  polstar(run, w, dt) {
    every(run, w, dt, (k) => {
      const n = w.s.count;
      const first = aim(run, 520);
      if (!first) return false;
      for (let i = 0; i < n; i++) {
        const e = i === 0 && !w.flags.sloppy ? first.e : run.randomFoe(480) || first.e;
        const j = w.flags.sloppy ? 70 : 10;
        lob(run, w, 'pillow', e.x + run.rng.range(-j, j), e.y + run.rng.range(-j, j), k, { boomR: w.s.area, look: 'feather', cluster: w.flags.cluster || 0 });
      }
      run.fx.sfx('cannon');
      return true;
    });
  },

  gulas(run, w, dt) {
    every(run, w, dt, (k) => {
      const n = w.s.count, first = aim(run, 480);
      if (!first) return false;
      for (let i = 0; i < n; i++) {
        const e = i === 0 ? first.e : run.randomFoe(460) || first.e;
        lob(run, w, 'pot', e.x, e.y, k, { pool: 'goulash' });
      }
      run.fx.sfx('throw');
      return true;
    });
  },

  knedlik(run, w, dt) {
    every(run, w, dt, (k) => {
      const t = aim(run, 560);
      if (!t) return false;
      const n = w.s.count;
      for (let i = 0; i < n; i++) shot(run, w, 'dumpling', t.a + fan(n, i, Math.min(0.42, 3.4 / n)), { k, mode: 'bounce', left: w.s.bounces, last: 0, halve: w.flags.halve, finale: w.flags.finale || 0 });
      run.fx.sfx('cannon');
      return true;
    });
  },

  papuce(run, w, dt) {
    every(run, w, dt, (k) => {
      const t = aim(run, 520);
      if (!t) return false;
      const n = w.s.count;
      for (let i = 0; i < n; i++) shot(run, w, 'slipper', t.a + fan(n, i, Math.min(0.5, TAU / n)), { k, mode: 'boomerang', phase: 0, pierce: 999, orbit: w.flags.orbitBack ? 2 : 0 });
      run.fx.sfx('throw');
      return true;
    });
  },

  vozik(run, w, dt) {
    every(run, w, dt, (k) => {
      const p = run.p, t = aim(run, 640);
      if (!t) return false;
      const n = w.s.count;
      for (let i = 0; i < n; i++) {
        const a = w.flags.train ? t.a : t.a + (i === 0 ? 0 : (i / n) * TAU);
        const back = 40 + (w.flags.train ? i * w.s.area * 2.3 : 0);
        shot(run, w, 'cart', a, { k, mode: 'cart', x: p.x - Math.cos(a) * back, y: p.y - 6 - Math.sin(a) * back, pierce: 999, returns: w.flags.returns ? 1 : 0, trail: 0 });
      }
      run.fx.sfx('cart');
      return true;
    });
  },

  razitko(run, w, dt) {
    every(run, w, dt, (k) => {
      const n = w.s.count;
      let any = false;
      for (let i = 0; i < n; i++) {
        const e = run.randomFoe(540);
        if (!e) break;
        any = true;
        run.zones.push({ own: 'me', kind: 'stampme', x: e.x + run.rng.range(-8, 8), y: e.y + run.rng.range(-8, 8), r: w.s.area, delay: 0.32 + i * 0.07, max: 0.32, strike: true, life: 0.5, tick: 9, t: 0, age: 0, w, k });
      }
      return any;
    });
  },

  megafon(run, w, dt) {
    every(run, w, dt, (k) => {
      const p = run.p;
      if (!run.nearest(p.x, p.y, w.s.area + 40)) return false;
      run.fx.ring(p.x, p.y - 10, w.s.area, w.flags.pull ? '#8fd0ff' : '#ffe08a');
      run.fx.sfx('megaphone');
      run.near(p.x, p.y, w.s.area, (e, dx, dy) => { run.hit(e, w, k, Math.atan2(dy, dx)); });
      return true;
    });
  },

  svetr(run, w, dt) {
    every(run, w, dt, (k) => {
      const p = run.p, first = run.nearest(p.x, p.y, 330);
      if (!first) return false;
      const seen = new Set(), path = [[p.x, p.y - 22]];
      let e = first, power = k;
      for (let i = 0; i <= w.s.chains && e; i++) {
        seen.add(e.id);
        path.push([e.x, e.y - e.r]);
        const x = e.x, y = e.y;
        run.hit(e, w, power);
        power *= 0.93;
        e = run.nearest(x, y, w.s.area, seen);
      }
      run.fx.bolt(path);
      run.fx.sfx('zap');
      return true;
    });
  },

  radio(run, w, dt) {
    every(run, w, dt, (k) => {
      const p = run.p, f = w.flags;
      w.n++;
      const solo = f.solo && w.n % f.solo === 0;
      let mult = k * (solo ? 4 : 1), list = [];
      run.near(p.x, p.y, w.s.area, (e, dx, dy) => { list.push([e, Math.atan2(dy, dx)]); });
      if (f.crowd) mult *= 1 + Math.min(f.crowd, list.length * 0.06);
      for (const [e, a] of list) {
        run.hit(e, w, mult, a);
        if (solo) run.shove(e, a, 260);
      }
      w.pulse = 1;
      if (solo) { run.fx.ring(p.x, p.y, w.s.area * 1.15, '#ffd24a'); run.fx.sfx('tuba'); }
      return true;
    });
    if (w.pulse > 0) w.pulse -= dt * 3;
  },

  tacy(run, w, dt) {
    const p = run.p, s = w.s;
    w.a = (w.a + s.speed * dt) % TAU;
    w.cd -= dt;
    if (!w.seen) w.seen = new Set();
    if (w.cd <= 0) { w.cd = s.cd; w.seen.clear(); }
    w.orb = [];
    const rings = w.flags.ring2 ? [1, 2] : [1];
    for (const q of rings) for (let i = 0; i < s.count; i++) {
      const a = (q === 2 ? -w.a : w.a) + (i / s.count) * TAU, R = s.area * q;
      const x = p.x + Math.cos(a) * R, y = p.y - 12 + Math.sin(a) * R * 0.92;
      w.orb.push([x, y, a]);
      run.near(x, y, 17, (e) => {
        if (w.seen.has(e.id)) return;
        w.seen.add(e.id);
        run.hit(e, w, 1, Math.atan2(e.y - p.y, e.x - p.x));
        if (run.rng.chance(0.25)) run.fx.sfx('clang');
      });
    }
  },

  hasicak(run, w, dt) {
    const p = run.p, s = w.s, f = w.flags;
    if (w.spray === undefined) { w.spray = s.dur; w.rest = 0; w.aim = 0; }
    if (w.rest > 0 && !f.nonstop) { w.rest -= dt; if (w.rest <= 0) w.spray = s.dur; return; }
    const t = aim(run, s.area * 1.25);
    if (!t) { w.on = false; return; }
    w.on = true;
    w.aim += clamp(angDiff(t.a, w.aim), -7 * dt, 7 * dt);
    w.spray -= dt;
    if (w.spray <= 0) { w.rest = w.d.pause; w.on = false; }
    w.cd -= dt;
    run.fx.spray(p.x, p.y - 16, w.aim, s.area, dt);
    if (f.rear) run.fx.spray(p.x, p.y - 16, w.aim + Math.PI, s.area, dt);
    if (w.cd > 0) return;
    w.cd = s.cd;
    run.fx.sfx('spray');
    run.near(p.x, p.y - 10, s.area, (e, dx, dy) => {
      const b = Math.atan2(dy, dx);
      if (Math.abs(angDiff(b, w.aim)) < 0.46 || (f.rear && Math.abs(angDiff(b, w.aim + Math.PI)) < 0.46)) run.hit(e, w, 1, b);
    });
  },

  mop(run, w, dt) {
    w.cd -= dt;
    const p = run.p;
    if (w.cd > 0) return;
    if (w.lx !== undefined && hypot(p.x - w.lx, p.y - w.ly) < 22 && w.t - w.lt < 1.6) { w.cd = 0.1; return; }
    w.cd = w.s.cd; w.lx = p.x; w.ly = p.y; w.lt = w.t;
    run.zones.push({ own: 'me', kind: 'wet', x: p.x, y: p.y, r: w.s.area, delay: 0, life: w.s.dur, tick: w.d.tick, t: 0, age: 0, w, k: 1, slip: w.d.slip + (w.flags.slip || 0), grow: w.flags.growZone || 0 });
  },

  pes(run, w) {
    const mine = run.pets.filter((d) => d.w === w);
    for (let i = mine.length; i < w.s.count; i++) run.pets.push({ w, x: run.p.x + run.rng.range(-30, 30), y: run.p.y + 20, vx: 0, vy: 0, cd: 0, face: 1, ph: run.rng.range(0, 6), slot: i, target: null });
  },

  paska(run, w, dt) {
    every(run, w, dt, (k) => {
      const p = run.p;
      for (let i = 0; i < w.s.count; i++) {
        let x = p.x + (i ? fan(w.s.count, i, 60) : 0), y = p.y + (i % 2 ? 26 : 0);
        if (run.map.solidAt(x, y)) { x = p.x; y = p.y; }
        run.turrets.push({ w, x, y, k, life: w.s.dur, age: 0, cd: 0.3, a: 0, slot: i });
      }
      run.fx.sfx('build');
      return true;
    });
  },

  holubi(run, w, dt) {
    every(run, w, dt, (k) => {
      const e = run.randomFoe(420);
      if (!e) return false;
      const a = run.rng.range(-0.5, 0.5) + (run.rng.chance(0.5) ? 0 : Math.PI);
      const n = w.s.count;
      for (let i = 0; i < n; i++) {
        const side = fan(n, i, 46), back = 560 + Math.abs(fan(n, i, 34));
        shot(run, w, w.flags.solo ? 'stork' : 'pigeon', a, {
          k, mode: 'pigeon', x: e.x - Math.cos(a) * back - Math.sin(a) * side, y: e.y - Math.sin(a) * back + Math.cos(a) * side, life: 1120 / w.s.speed, bomb: run.rng.range(0, 0.25)
        });
      }
      run.fx.sfx('pigeon');
      return true;
    });
  }
};

export function updateWeapons(run, dt) {
  for (const w of run.weapons) { w.t += dt; ARMS[w.id](run, w, dt); }

  let j = 0;
  const p = run.p;
  for (const t of run.turrets) {
    t.life -= dt; t.age += dt; t.cd -= dt;
    if (t.w.flags.ride) { t.x = p.x + (t.slot % 2 ? 20 : -20); t.y = p.y - 30 - Math.floor(t.slot / 2) * 14; }
    if (t.cd <= 0) {
      const e = run.nearest(t.x, t.y, 430);
      if (e) {
        t.a = Math.atan2(e.y - 10 - t.y, e.x - t.x);
        t.cd = t.w.d.fire / (1 + (t.w.flags.turretRate || 0)) / run.st.rate;
        shot(run, t.w, 'tape', t.a, { x: t.x, y: t.y - 14, life: 0.8, k: t.k });
        run.fx.sfx('tape');
      } else t.cd = 0.15;
    }
    if (t.life > 0) run.turrets[j++] = t;
  }
  run.turrets.length = j;
}

function steer(run, o, dt, strength, range) {
  if (!o.target || o.target.dead || o.target.hidden || o.hits.has(o.target.id)) o.target = run.nearest(o.x, o.y, range, o.hits);
  if (!o.target) return;
  const v = hypot(o.vx, o.vy) || 1, a = Math.atan2(o.vy, o.vx);
  const want = Math.atan2(o.target.y - o.target.r * 0.5 - o.y, o.target.x - o.x);
  const b = a + clamp(angDiff(want, a), -strength * dt, strength * dt);
  o.vx = Math.cos(b) * v; o.vy = Math.sin(b) * v; o.a = b;
}

/** Zásahy podél letu. Vrací true, když střela skončila. */
function pierceHit(run, o) {
  let gone = false;
  run.near(o.x, o.y, o.r, (e) => {
    if (o.hits.has(e.id)) return false;
    o.hits.add(e.id);
    const f = o.w.flags;
    run.hit(e, o.w, o.k, Math.atan2(o.vy, o.vx));
    if (f.boom && !o.shard) burstHit(run, o.w, o.x, o.y, f.boom, o.k * 0.6, 'puff');
    if (f.split && !o.shard) for (let i = 0; i < f.split; i++) {
      const c = shot(run, o.w, 'needle', o.a + fan(f.split, i, 0.5), { x: o.x, y: o.y, k: o.k * 0.45, shard: true, pierce: 1, life: 0.45 });
      if (c) c.hits.add(e.id);
    }
    if (--o.pierce <= 0) { gone = true; return true; }
    return false;
  });
  return gone;
}

const MOVE = {
  line(run, o, dt) {
    if (o.homing) steer(run, o, dt, o.homing, 460);
    o.x += o.vx * dt; o.y += o.vy * dt;
    return pierceHit(run, o);
  },
  bubble(run, o, dt) {
    if (o.homing) steer(run, o, dt, o.homing, 300);
    o.x += o.vx * dt; o.y += o.vy * dt + Math.sin(o.age * 3 + o.a * 5) * 14 * dt;
    o.vx *= 1 - 0.25 * dt; o.vy *= 1 - 0.25 * dt;
    if (pierceHit(run, o)) o.life = 0; // konec i s případným prasknutím řeší updateShots
    return false;
  },
  lob(run, o) {
    const k = clamp(o.age / o.T, 0, 1);
    o.x = o.sx + (o.tx - o.sx) * k; o.y = o.sy + (o.ty - o.sy) * k;
    o.z = Math.sin(k * Math.PI) * 70;
    if (k < 1) return false;
    if (o.pool) {
      run.zones.push({ own: 'me', kind: o.pool, x: o.tx, y: o.ty, r: o.w.s.area, delay: 0, life: o.w.s.dur, tick: o.w.d.tick, t: 0, age: 0, w: o.w, k: o.k, healIn: o.w.flags.healIn || 0 });
      run.fx.burst('soup', o.tx, o.ty, 6);
      run.fx.sfx('splat');
    } else {
      burstHit(run, o.w, o.tx, o.ty, o.boomR, o.k, o.look);
      run.fx.sfx('poof');
      if (o.cluster) for (let i = 0; i < o.cluster; i++) {
        const a = (i / o.cluster) * TAU + run.rng.range(0, 0.6), d = run.rng.range(70, 120);
        lob(run, o.w, 'pillow', o.tx + Math.cos(a) * d, o.ty + Math.sin(a) * d, o.k * 0.45, { sx: o.tx, sy: o.ty, boomR: o.boomR * 0.62, look: 'feather' });
      }
    }
    return true;
  },
  bounce(run, o, dt) {
    const nx = o.x + o.vx * dt, ny = o.y + o.vy * dt;
    let wall = false;
    if (run.map.solidAt(nx, o.y)) { o.vx = -o.vx; wall = true; } else o.x = nx;
    if (run.map.solidAt(o.x, ny)) { o.vy = -o.vy; wall = true; } else o.y = ny;
    if (wall) { o.left--; o.last = 0; }
    run.near(o.x, o.y, o.r, (e, dx, dy) => {
      if (e.id === o.last) return false;
      o.last = e.id;
      run.hit(e, o.w, o.k, Math.atan2(o.vy, o.vx));
      const v = hypot(o.vx, o.vy), next = run.nearest(o.x, o.y, 260, new Set([e.id]));
      const a = next && run.rng.chance(0.7) ? Math.atan2(next.y - o.y, next.x - o.x) : Math.atan2(-dy, -dx) + run.rng.range(-0.8, 0.8);
      o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v;
      o.left--;
      if (o.halve) {
        o.halve = false;
        shot(run, o.w, 'dumpling', a + 1.2, { x: o.x, y: o.y, k: o.k * 0.7, mode: 'bounce', left: Math.max(2, o.left), last: e.id, r: o.r * 0.8 });
      }
      return true;
    });
    if (o.left < 0) { if (o.finale) burstHit(run, o.w, o.x, o.y, o.finale, o.k * 1.3, 'soup'); return true; }
    return false;
  },
  boomerang(run, o, dt) {
    const p = run.p;
    o.spin += dt * 16;
    if (o.phase === 0) {
      o.x += o.vx * dt; o.y += o.vy * dt;
      if (o.age > o.w.s.dur) { o.phase = o.orbit ? 1 : 2; o.hits.clear(); o.oa = Math.atan2(o.y - p.y, o.x - p.x); o.turn = 0; }
    } else if (o.phase === 1) {
      const R = 135, step = 5.4 * dt;
      o.oa += step; o.turn += step;
      o.x += (p.x + Math.cos(o.oa) * R - o.x) * Math.min(1, dt * 10);
      o.y += (p.y - 12 + Math.sin(o.oa) * R - o.y) * Math.min(1, dt * 10);
      if (o.turn > Math.PI && o.half !== Math.floor(o.turn / Math.PI)) { o.half = Math.floor(o.turn / Math.PI); o.hits.clear(); }
      if (o.turn > o.orbit * TAU) { o.phase = 2; o.hits.clear(); }
    } else {
      const dx = p.x - o.x, dy = p.y - 14 - o.y, d = hypot(dx, dy) || 1, v = o.w.s.speed * 1.15;
      o.vx = (dx / d) * v; o.vy = (dy / d) * v;
      o.x += o.vx * dt; o.y += o.vy * dt;
      if (d < 22) return true;
    }
    o.life = 1;
    pierceHit(run, o);
    return o.age > 9;
  },
  cart(run, o, dt) {
    o.x += o.vx * dt; o.y += o.vy * dt;
    const m = run.map, tx = Math.floor(o.x / TILE), ty = Math.floor(o.y / TILE);
    if (m.at(tx, ty) === 2) return true;
    if (m.solidAt(o.x, o.y)) run.dig(tx, ty, 9);
    if (o.w.flags.trail && (o.trail -= dt) <= 0) {
      o.trail = 0.09;
      run.zones.push({ own: 'me', kind: 'goulash', x: o.x, y: o.y + 8, r: 34, delay: 0, life: 2.6, tick: 0.45, t: 0, age: 0, w: o.w, k: 0.13 });
    }
    pierceHit(run, o);
    if (o.returns && o.life < 0.06) { o.returns = 0; o.vx = -o.vx; o.vy = -o.vy; o.life = o.w.s.dur; o.hits.clear(); }
    return false;
  },
  pigeon(run, o, dt) {
    o.x += o.vx * dt; o.y += o.vy * dt;
    o.bomb -= dt;
    if (o.bomb > 0) return false;
    o.bomb = 0.1;
    let any = false;
    run.near(o.x, o.y, o.r * 0.6, () => (any = true));
    if (any) { o.bomb = 0.34; burstHit(run, o.w, o.x, o.y, o.r, o.k, 'splat'); run.fx.sfx('splat'); }
    return false;
  }
};

export function updateShots(run, dt) {
  const list = run.shots;
  let j = 0;
  const n = list.length;
  for (let i = 0; i < n; i++) {
    const o = list[i];
    o.age += dt; o.life -= dt; o.spin += dt * 6;
    let gone = MOVE[o.mode](run, o, dt);
    if (!gone && o.mode !== 'lob' && o.life <= 0) {
      gone = true;
      if (o.finale) burstHit(run, o.w, o.x, o.y, o.finale, o.k * 0.9, 'puff');
    }
    if (!gone) list[j++] = o;
  }
  for (let i = n; i < list.length; i++) list[j++] = list[i];
  list.length = j;
}

export function updateZones(run, dt) {
  const p = run.p, list = run.zones;
  let j = 0;
  const n = list.length;
  for (let i = 0; i < n; i++) {
    const z = list[i];
    if (z.own === 'foe' && run.freeze > 0) { list[j++] = z; continue; }
    z.age += dt;
    if (z.delay > 0) {
      z.delay -= dt;
      if (z.delay <= 0 && z.strike) strike(run, z);
      list[j++] = z;
      continue;
    }
    z.life -= dt;
    if (z.grow) z.r += z.r * z.grow * dt * 0.35;
    z.t -= dt;
    if (z.own === 'me') {
      if (z.t <= 0 && !z.strike) {
        z.t = z.tick;
        run.near(z.x, z.y, z.r, (e) => {
          run.hit(e, z.w, z.k);
          if (z.slip && !e.dead && run.rng.chance(z.slip) && e.slip <= 0) { e.slip = 1.4; run.stun(e, 0.7); }
        });
      }
      if (z.healIn && hypot(p.x - z.x, p.y - z.y) < z.r) p.hp = Math.min(run.st.maxHp, p.hp + z.healIn * dt * run.st.heal);
    } else if (!z.strike) {
      const inside = hypot(p.x - z.x, p.y - z.y) < z.r * (z.mine ? 0.62 : 0.92);
      if (z.mine && inside && !z.lit) { z.lit = true; z.life = 0.42; }
      if (inside && z.slow) p.slow = Math.max(p.slow, 0.15);
      if (z.mine) {
        if (z.life <= 0) {
          run.fx.blast(z.x, z.y, z.r, 'egg');
          run.fx.sfx('splat');
          if (hypot(p.x - z.x, p.y - z.y) < z.r + 6) run.hurt(z.dmg, null);
        }
      } else if (inside && z.t <= 0) { z.t = z.tick; run.hurt(z.dmg, null); }
    }
    if (z.life > 0) list[j++] = z;
  }
  for (let i = n; i < list.length; i++) list[j++] = list[i];
  list.length = j;
}

function strike(run, z) {
  if (z.own === 'me') {
    run.fx.strike(z);
    run.fx.sfx(z.kind === 'stampme' ? 'stampfall' : 'splat');
    run.near(z.x, z.y, z.r, (e, dx, dy) => {
      const a = Math.atan2(dy, dx);
      if (z.w) run.hit(e, z.w, z.k, a); else run.harm(e, z.raw, { a, kb: 120 });
    });
    return;
  }
  const p = run.p;
  run.fx.strike(z);
  run.fx.sfx('slam');
  if (hypot(p.x - z.x, p.y - z.y) < z.r + 4) run.hurt(z.dmg, null);
  if (z.leave) run.zones.push({ own: 'foe', kind: z.leave, x: z.x, y: z.y, r: z.r * 0.8, delay: 0, life: 3.2, tick: 0.5, t: 0, age: 0, dmg: z.dmg * 0.4 });
}

export function updatePets(run, dt) {
  const p = run.p;
  let j = 0;
  for (const g of run.pets) {
    if (g.life !== undefined && (g.life -= dt) <= 0) { run.fx.burst('smoke', g.x, g.y, 3); continue; }
    const s = g.w ? g.w.s : { speed: 400, cd: 0.4 };
    const f = g.w ? g.w.flags : {};
    g.cd -= dt; g.ph += dt * 12;
    if (!g.target || g.target.dead || g.target.hidden || hypot(g.target.x - p.x, g.target.y - p.y) > 520) {
      g.target = null;
      let bd = 1e9;
      for (let k = 0; k < 7; k++) {
        const e = run.foes[run.rng.int(0, run.foes.length - 1)];
        if (!e || e.dead || e.hidden || hypot(e.x - p.x, e.y - p.y) > 440) continue;
        const d = hypot(e.x - g.x, e.y - g.y) + run.rng.range(0, 90);
        if (d < bd) { bd = d; g.target = e; }
      }
    }
    const home = !g.target;
    const a = run.time * 0.7 + g.slot * 2.1;
    const tx = home ? p.x + Math.cos(a) * 58 : g.target.x, ty = home ? p.y + Math.sin(a) * 44 : g.target.y;
    const dx = tx - g.x, dy = ty - g.y, d = hypot(dx, dy) || 1;
    if (d > 900) { g.x = p.x; g.y = p.y; }
    const v = Math.min(s.speed, d * 6);
    g.x += (dx / d) * v * dt; g.y += (dy / d) * v * dt;
    if (Math.abs(dx) > 3) g.face = dx > 0 ? 1 : -1;
    g.run = v > 40;
    if (!home && d < g.target.r + 20 && g.cd <= 0) {
      g.cd = s.cd;
      const ang = Math.atan2(dy, dx);
      if (!g.w) { run.near(g.x, g.y, 34, (e) => { run.harm(e, g.raw, { a: ang, kb: 60 }); }); }
      else if (f.bigDog) run.near(g.x, g.y, 62, (e, ex, ey) => { run.hit(e, g.w, 1, Math.atan2(ey, ex)); });
      else run.hit(g.target, g.w, 1, ang);
      if (run.rng.chance(0.3)) run.fx.sfx('bark');
      if (run.rng.chance(0.4)) g.target = null;
    }
    if (f.fetch) for (const o of run.pickups) if (!o.pull && hypot(o.x - g.x, o.y - g.y) < 70) o.pull = true;
    run.pets[j++] = g;
  }
  run.pets.length = j;
}

/* ---------- velké akce ---------- */

const ULTS = {
  kazajky(run) {
    const p = run.p;
    run.near(p.x, p.y, 820, (e) => { run.stun(e, 2.6); run.fx.burst('cloth', e.x, e.y - 14, 1); run.harm(e, run.relicDmg(11), {}); });
    run.fx.ring(p.x, p.y, 820, '#ffffff');
  },
  obed(run) {
    run.heal(run.st.maxHp * 0.3);
    for (let i = 0; i < 34; i++) {
      const e = run.randomFoe(620);
      const x = e ? e.x : run.p.x + run.rng.range(-400, 400), y = e ? e.y : run.p.y + run.rng.range(-300, 300);
      run.zones.push({ own: 'me', kind: 'dumplingfall', x, y, r: 74, delay: 0.3 + i * 0.07, max: 0.4, strike: true, life: 0.35, tick: 9, t: 0, age: 0, raw: run.relicDmg(7) });
    }
  },
  pojistky(run) {
    const p = run.p, seen = new Set();
    for (let i = 0; i < 7; i++) run.spark(p.x, p.y - 20, 9, 330, run.relicDmg(9), seen, null);
    run.near(p.x, p.y, 760, (e) => { run.stun(e, 4); run.harm(e, run.relicDmg(4), {}); });
    run.fx.ring(p.x, p.y, 760, '#9fe0ff');
  },
  zaviracka(run) {
    run.freeze = 5;
    run.near(run.p.x, run.p.y, 760, (e) => { run.harm(e, run.relicDmg(4), {}); });
    run.fx.ring(run.p.x, run.p.y, 900, '#c9b8ff');
  },
  smecka(run) {
    for (let i = 0; i < 8; i++) run.pets.push({ w: null, raw: run.relicDmg(4.4), x: run.p.x + run.rng.range(-60, 60), y: run.p.y + run.rng.range(-40, 40), cd: 0, face: 1, ph: i, slot: i + 3, target: null, life: 9 });
  },
  vizita(run) {
    const p = run.p;
    run.hazeT = 6;
    run.near(p.x, p.y, 820, (e) => { run.stun(e, 6, true); run.harm(e, run.relicDmg(3), {}); });
    run.fx.ring(p.x, p.y, 820, '#9ff0dc');
  }
};
export const ULT_IDS = Object.keys(ULTS);

export function castUlt(run) {
  let id = run.cls.ult.id;
  run.fx.ult(run.cls.ult.name);
  if (id === 'zachvat') id = run.rng.pick(ULT_IDS);
  ULTS[id](run);
  run.fx.shake(10);
  run.fx.sfx('ult');
}
