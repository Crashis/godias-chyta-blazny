import { TAU, hypot, angDiff, clamp } from '../core/util.js';
import { FOES } from '../data/foes.js';
import { TILE } from './map.js';

const REGROUP = 1350;

function scaleOf(run) {
  const k = clamp(run.t / run.sd.dur, 0, 1.4);
  return {
    hp: run.sd.hp * (1 + 0.65 * k) * run.biome.power * run.hz.hp * (run.env.foeHp || 1),
    dmg: run.sd.dmg * run.hz.dmg * (1 + (run.biome.power - 1) * 0.16)
  };
}

export function spawnFoe(run, type, x, y, { elite = false } = {}) {
  const d = FOES[type];
  const s = scaleOf(run);
  const big = elite ? 1.45 : 1;
  const hp = d.hp * s.hp * (elite ? 9 : 1);
  const e = {
    id: run.uid++, t: type, d, x, y, r: d.r * big, hp, max: hp, spd: d.spd * run.rng.range(0.9, 1.1) * (elite ? 1.1 : 1),
    dmg: d.dmg * s.dmg * (elite ? 1.4 : 1), xp: d.xp, elite, scale: big,
    kx: 0, ky: 0, flash: 0, stun: 0, asleep: 0, sleep: 0, wet: 0, sticky: 0, tickle: 0, hot: 0, hotDps: 0, photo: 0, buff: 0,
    face: 1, ph: run.rng.range(0, TAU), cd: run.rng.range(0.6, 1.4) * 2, st: 0, tx: 0, ty: 0, dead: false, hidden: false, slip: 0, touch: 0
  };
  run.foes.push(e);
  return e;
}

export function spawnBoss(run, id, def, boss) {
  const s = run.map.spot(run.rng, run.p.x, run.p.y, 420, 620) || { x: run.p.x + 300, y: run.p.y };
  run.map.clear(s.x, s.y, def.r + 20);
  const sc = scaleOf(run);
  const hp = def.hp * sc.hp * (boss ? 1.15 : 0.9);
  const e = {
    id: run.uid++, t: id, d: { ...def, heavy: true }, x: s.x, y: s.y, r: def.r, hp, max: hp, spd: def.spd, dmg: def.dmg * sc.dmg, xp: 40,
    boss, mini: !boss, scale: def.scale, kx: 0, ky: 0, flash: 0, stun: 0, asleep: 0, sleep: 0, wet: 0, sticky: 0, tickle: 0, hot: 0, hotDps: 0,
    photo: 0, buff: 0, face: 1, ph: 0, cd: 2, st: 0, tx: 0, ty: 0, dead: false, hidden: false, slip: 0, touch: 0,
    ai: { step: 0, act: null, t: 0, n: 0, wait: 2, phase: 1, talk: 4 }
  };
  run.foes.push(e);
  return e;
}

/** Krok k hráči: na dálku podle mapy cest, zblízka přímo. */
function seek(run, e, dt, dx, dy, d, speed) {
  let ux = dx / d, uy = dy / d;
  if (!e.boss && !e.mini && d > 60) {
    const m = run.map, tx = Math.floor(e.x / TILE), ty = Math.floor(e.y / TILE);
    const i = ty * m.w + tx;
    if (m.dist[i] > 1 && (m.dirX[i] || m.dirY[i])) {
      const cx = (tx + 0.5) * TILE, cy = (ty + 0.5) * TILE;
      ux = m.dirX[i] + (cx - e.x) / TILE * 0.35;
      uy = m.dirY[i] + (cy - e.y) / TILE * 0.35;
      const l = hypot(ux, uy) || 1;
      ux /= l; uy /= l;
    }
  }
  go(run, e, ux * speed * dt, uy * speed * dt);
  if (Math.abs(dx) > 6) e.face = dx > 0 ? 1 : -1;
}

function go(run, e, mx, my) {
  if (e.d.ai === 'ghost') { e.x += mx; e.y += my; return; }
  const b = run.map.move(e, mx, my, Math.min(e.r, 15));
  if (!b) return;
  if (e.boss || e.mini) { crush(run, b); return; }
  if (run.map.reach(e.x, e.y) < 0) {
    const w = run.map.damage(b.tx, b.ty, 0.004);
    if (w) run.fx.burst('wall', w.x, w.y, 6);
  }
}

function crush(run, b) {
  const w = run.map.damage(b.tx, b.ty, 0.09);
  if (w) { run.fx.burst('wall', w.x, w.y, 8); run.fx.sfx('crack'); }
}

function shoot(run, e, kind, a, speed, extra = {}) {
  run.foeShots.push({
    kind, x: e.x, y: e.y - e.r * 0.6, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, r: extra.r || 9, dmg: (extra.dmg || 1) * e.dmg,
    life: extra.life || 3.4, slow: extra.slow || 0, cloud: extra.cloud || 0, spin: 0, src: e
  });
}

const AI = {
  walk(run, e, dt, dx, dy, d, sp) { seek(run, e, dt, dx, dy, d, sp); },
  ghost(run, e, dt, dx, dy, d, sp) { seek(run, e, dt, dx, dy, d, sp); },

  zigzag(run, e, dt, dx, dy, d, sp) {
    e.ph += dt * 5;
    const k = Math.sin(e.ph) * 0.75;
    seek(run, e, dt, dx, dy, d, sp * 0.85);
    go(run, e, (-dy / d) * k * sp * dt, (dx / d) * k * sp * dt);
  },

  shoot(run, e, dt, dx, dy, d, sp) {
    const s = e.d.shot;
    e.cd -= dt;
    if (d < s.range && run.map.sight(e.x, e.y, run.p.x, run.p.y)) {
      if (d < s.range * 0.5) go(run, e, (-dx / d) * sp * 0.5 * dt, (-dy / d) * sp * 0.5 * dt);
      else if (d > s.range * 0.8) seek(run, e, dt, dx, dy, d, sp * 0.6);
      e.face = dx > 0 ? 1 : -1;
      if (e.cd <= 0) {
        e.cd = s.cd * run.rng.range(0.85, 1.2);
        const a = Math.atan2(dy, dx), n = s.n || 1;
        for (let i = 0; i < n; i++) shoot(run, e, s.kind, a + (i - (n - 1) / 2) * 0.22, s.speed, { slow: s.slow, cloud: s.cloud });
        run.fx.sfx('foeshot');
      }
    } else seek(run, e, dt, dx, dy, d, sp);
  },

  charge(run, e, dt, dx, dy, d, sp) {
    e.cd -= dt;
    if (e.st === 1) {
      e.tx -= dt;
      if (e.tx <= 0) { e.st = 2; e.ty = 0.75; run.fx.sfx('rev'); }
      return;
    }
    if (e.st === 2) {
      e.ty -= dt;
      const b = run.map.move(e, Math.cos(e.ang) * 390 * dt, Math.sin(e.ang) * 390 * dt, 14);
      if (b) { crush(run, b); e.ty = 0; run.stun(e, 0.7); }
      if (e.ty <= 0) { e.st = 0; e.cd = run.rng.range(2.4, 3.6); }
      return;
    }
    if (e.cd <= 0 && d < 300 && run.map.sight(e.x, e.y, run.p.x, run.p.y)) { e.st = 1; e.tx = 0.55; e.ang = Math.atan2(dy, dx); e.face = dx > 0 ? 1 : -1; return; }
    seek(run, e, dt, dx, dy, d, sp);
  },

  leap(run, e, dt, dx, dy, d, sp) {
    e.cd -= dt;
    if (e.st === 1) {
      e.tx += dt;
      const k = Math.min(1, e.tx / e.dur);
      const nx = e.sx + (e.gx - e.sx) * k, ny = e.sy + (e.gy - e.sy) * k;
      if (!run.map.solidAt(nx, ny)) { e.x = nx; e.y = ny; }
      e.lift = Math.sin(k * Math.PI) * (e.d.floaty ? 95 : 65);
      if (k >= 1) { e.st = 0; e.lift = 0; e.cd = run.rng.range(2.2, 3.8); run.fx.burst('dust', e.x, e.y, 5); }
      return;
    }
    if (e.cd <= 0 && d < 330 && d > 70) {
      e.st = 1; e.tx = 0; e.sx = e.x; e.sy = e.y; e.gx = run.p.x; e.gy = run.p.y; e.dur = e.d.floaty ? 1.15 : 0.7;
      e.face = dx > 0 ? 1 : -1;
      return;
    }
    seek(run, e, dt, dx, dy, d, sp);
  },

  blink(run, e, dt, dx, dy, d, sp) {
    e.cd -= dt;
    if (e.cd <= 0 && d < 460) {
      e.cd = run.rng.range(3, 4.6);
      const s = run.map.spot(run.rng, run.p.x, run.p.y, 105, 190, 10);
      if (s) {
        run.fx.burst('smoke', e.x, e.y, 6);
        e.x = s.x; e.y = s.y;
        run.fx.burst('smoke', e.x, e.y, 6);
        run.stun(e, 0.45);
        const b = e.d.shotOnBlink;
        if (b) for (let i = 0; i < b.n; i++) shoot(run, e, b.kind, (i / b.n) * TAU, b.speed);
      }
    }
    seek(run, e, dt, dx, dy, d, sp);
  },

  buff(run, e, dt, dx, dy, d, sp) {
    e.cd -= dt;
    if (e.cd <= 0) {
      e.cd = 0.5;
      run.near(e.x, e.y, e.d.buff.r, (o) => { if (o !== e) o.buff = 0.8; });
    }
    seek(run, e, dt, dx, dy, d, d < 210 ? sp * 0.45 : sp);
  },

  spawn(run, e, dt, dx, dy, d, sp) {
    e.cd -= dt;
    if (e.cd <= 0 && d < 620 && run.foes.length < 290) {
      e.cd = e.d.spawn.cd;
      for (let i = 0; i < e.d.spawn.n; i++) spawnFoe(run, e.d.spawn.type, e.x + (i ? 18 : -18), e.y + 6);
      run.fx.sfx('meow');
    }
    seek(run, e, dt, dx, dy, d, d < 260 ? sp * 0.35 : sp);
  },

  statue(run, e, dt, dx, dy, d, sp) {
    const seen = d < 560 && Math.abs(angDiff(Math.atan2(-dy, -dx), Math.atan2(run.p.fy, run.p.fx))) < 1.05;
    e.still = seen;
    if (!seen) seek(run, e, dt, dx, dy, d, sp);
  },

  egg(run, e, dt, dx, dy, d, sp) {
    e.cd -= dt;
    const g = e.d.egg;
    if (e.cd <= 0 && d < 520) {
      e.cd = g.cd * run.rng.range(0.9, 1.3);
      run.zones.push({ own: 'foe', kind: g.kind, x: e.x, y: e.y, r: g.r, delay: 0, life: g.life, tick: 0.5, t: 0, age: 0, dmg: g.dmg * (e.dmg / e.d.dmg), mine: g.kind === 'egg', slow: g.kind === 'puddle' });
    }
    seek(run, e, dt, dx, dy, d, sp);
  },

  split(run, e, dt, dx, dy, d, sp) { seek(run, e, dt, dx, dy, d, sp); },

  sing(run, e, dt, dx, dy, d, sp) {
    e.cd -= dt;
    if (e.cd <= 0 && d < 380) {
      e.cd = e.d.sing.cd;
      run.rings.push({ x: e.x, y: e.y - 14, r: 16, v: 170, max: e.d.sing.r + 60, dmg: e.dmg, hit: false, src: e });
      run.fx.sfx('sing');
    }
    seek(run, e, dt, dx, dy, d, d < 150 ? sp * 0.3 : sp);
  },

  roll(run, e, dt, dx, dy, d, sp) {
    if (e.ang === undefined) e.ang = Math.atan2(dy, dx);
    if (d > 520) { seek(run, e, dt, dx, dy, d, sp); e.ang = Math.atan2(dy, dx); return; }
    e.ang += clamp(angDiff(Math.atan2(dy, dx), e.ang), -1.1 * dt, 1.1 * dt);
    e.ph += dt * 9;
    const vx = Math.cos(e.ang) * sp * 1.9, vy = Math.sin(e.ang) * sp * 1.9;
    const x = e.x, y = e.y;
    const b = run.map.move(e, vx * dt, vy * dt, 15);
    if (b) {
      const hx = Math.abs(e.x - x) < Math.abs(vx * dt) * 0.5, hy = Math.abs(e.y - y) < Math.abs(vy * dt) * 0.5;
      e.ang = Math.atan2(hy ? -vy : vy, hx ? -vx : vx);
    }
    e.face = vx > 0 ? 1 : -1;
  },

  thief(run, e, dt, dx, dy, d, sp) {
    e.st += dt;
    e.cd -= dt;
    if (e.cd <= 0) { e.cd = run.rng.range(0.5, 1.1); e.ang = Math.atan2(-dy, -dx) + run.rng.range(-0.9, 0.9); }
    if (d < 420 || e.st < 3) {
      const b = run.map.move(e, Math.cos(e.ang) * sp * 1.25 * dt, Math.sin(e.ang) * sp * 1.25 * dt, 14);
      if (b) e.ang += run.rng.range(1.2, 2.6);
      e.face = Math.cos(e.ang) > 0 ? 1 : -1;
    }
    if (e.st > 26) { e.dead = true; run.fx.toast('Zloděj lžiček utekl oknem. I s lžičkami.'); run.fx.burst('smoke', e.x, e.y, 8); }
  }
};

export function updateFoes(run, dt) {
  const p = run.p, foes = run.foes;
  if (run.freeze > 0) {
    for (const e of foes) if (e.flash > 0) e.flash -= dt;
    return;
  }
  const envSpd = run.env.foeSpd || 1;
  for (let i = 0; i < run.gridLen; i++) {
    const e = foes[i];
    if (e.dead) continue;
    if (e.flash > 0) e.flash -= dt;
    if (e.wet > 0) e.wet -= dt;
    if (e.sticky > 0) e.sticky -= dt;
    if (e.tickle > 0) e.tickle -= dt;
    if (e.photo > 0) e.photo -= dt;
    if (e.buff > 0) e.buff -= dt;
    if (e.touch > 0) e.touch -= dt;
    if (e.slip > 0) e.slip -= dt;
    if (e.asleep > 0) e.asleep -= dt;
    if (e.hot > 0) {
      e.hot -= dt;
      e.hotT = (e.hotT || 0) + dt;
      if (e.hotT > 0.5) { e.hotT = 0; if (run.harm(e, e.hotDps * 0.5, { quiet: true })) continue; if (e.hot <= 0) e.hotDps = 0; }
    }
    if (e.kx || e.ky) {
      go(run, e, e.kx * dt, e.ky * dt);
      const k = Math.max(0, 1 - 7 * dt);
      e.kx *= k; e.ky *= k;
      if (Math.abs(e.kx) + Math.abs(e.ky) < 6) e.kx = e.ky = 0;
    }
    const dx = p.x - e.x, dy = p.y - e.y, d = hypot(dx, dy) || 1;
    if (e.stun > 0) { e.stun -= dt; if (!e.boss && !e.mini) continue; }

    if (e.ai) bossThink(run, e, dt, dx, dy, d);
    else {
      if (d > REGROUP && e.t !== 'zlodej') {
        const s = run.map.spot(run.rng, p.x, p.y, 700, 900, 6);
        if (s) { e.x = s.x; e.y = s.y; }
        continue;
      }
      let sp = e.spd * envSpd;
      if (e.sticky > 0) sp *= 0.55;
      if (e.wet > 0) sp *= 0.85;
      if (e.photo > 0) sp *= 0.9;
      if (e.buff > 0) sp *= 1.4;
      e.ph += dt * 3;
      AI[e.d.ai](run, e, dt, dx, dy, d, sp);
      separate(run, e, dt);
    }

    if (!e.dead && !e.hidden && e.dmg > 0 && !(e.lift > 26) && d < e.r + p.r - 3 && e.touch <= 0 && !(e.asleep > 0)) {
      e.touch = 0.5;
      run.hurt(e.dmg, e);
    }
  }
}

function separate(run, e, dt) {
  let px = 0, py = 0, n = 0;
  const r = e.r;
  run.near(e.x, e.y, r * 0.7, (o, dx, dy) => {
    if (o === e) return false;
    const d = hypot(dx, dy) || 1;
    px -= dx / d; py -= dy / d;
    return ++n >= 5;
  });
  if (n) go(run, e, px * 58 * dt, py * 58 * dt);
}

/* ---------- bossové ---------- */

const windup = { charge: 0.7, radial: 0.45, spread: 0.45, rain: 0.35, ring: 0.5, summon: 0.6, spiral: 0.4, jump: 0.35, burrow: 0.4, blink: 0.25, stampline: 0.4 };

function bossThink(run, e, dt, dx, dy, d) {
  const a = e.ai, p = run.p;
  a.talk -= dt;
  if (a.talk <= 0) { a.talk = run.rng.range(7, 11); run.fx.speech(e, run.rng.pick(e.d.lines)); }
  const hard = 1 + (run.hazard >= 3 ? 0.15 : 0) + (a.phase === 2 ? 0.25 : 0);
  if (e.boss && a.phase === 1 && e.hp < e.max * 0.5) {
    a.phase = 2;
    run.fx.banner(e.d.name, 'přitvrdil. Pravděpodobně kvůli kafi.');
    run.fx.ring(e.x, e.y, 300, '#ff6a4a');
    if (d < 300) run.p.vx += (dx / d) * 500;
    run.fx.sfx('roar');
  }
  if (!a.act) {
    seek(run, e, dt, dx, dy, d, e.spd * hard * (e.sticky > 0 ? 0.75 : 1) * (d > 520 ? 2.1 : 1));
    a.wait -= dt;
    if (a.wait <= 0) {
      const list = a.phase === 2 && e.d.phase2 ? e.d.attacks.concat(e.d.phase2) : e.d.attacks;
      a.act = list[a.step++ % list.length];
      a.t = -windup[a.act.do];
      a.n = 0; a.tick = 0;
      a.ang = Math.atan2(dy, dx);
    }
    return;
  }
  a.t += dt;
  if (Math.abs(dx) > 8) e.face = dx > 0 ? 1 : -1;
  if (a.t < 0) return;
  const done = ACT[a.act.do](run, e, dt, a, a.act, dx, dy, d, hard, p);
  if (done) { a.act = null; e.lift = 0; e.hidden = false; a.wait = (e.boss ? 1.25 : 1.6) / hard; }
}

function zoneAt(run, e, x, y, r, delay, kind, leave) {
  run.zones.push({ own: 'foe', kind, x, y, r, delay, max: delay, life: 0.05, tick: 9, t: 0, age: 0, dmg: e.dmg, strike: true, leave });
}

const ACT = {
  charge(run, e, dt, a, act, dx, dy, d, hard) {
    const len = 0.62;
    if (a.tick === 0) { a.tick = 1; a.sub = 0; run.fx.sfx('rev'); }
    a.sub += dt;
    if (a.sub < len) {
      const b = run.map.move(e, Math.cos(a.ang) * 560 * hard * dt, Math.sin(a.ang) * 560 * hard * dt, 18);
      if (b) run.map.clear(e.x + Math.cos(a.ang) * 46, e.y + Math.sin(a.ang) * 46, 24);
      return false;
    }
    if (a.sub < len + 0.42) { a.ang = Math.atan2(dy, dx); return false; }
    a.sub = 0;
    return ++a.n >= act.n;
  },
  radial(run, e, dt, a, act) {
    const off = run.rng.range(0, TAU);
    for (let i = 0; i < act.n; i++) shoot(run, e, act.kind, off + (i / act.n) * TAU, act.speed, { dmg: 0.7, r: 11, life: 4 });
    run.fx.sfx('foeshot');
    return true;
  },
  spread(run, e, dt, a, act, dx, dy, d, hard) {
    a.tick -= dt;
    if (a.tick > 0) return false;
    a.tick = 0.5 / hard;
    const c = Math.atan2(dy, dx);
    for (let i = 0; i < act.n; i++) shoot(run, e, act.kind, c + (i / (act.n - 1) - 0.5) * act.arc, act.speed, { dmg: 0.7, r: 11, life: 4 });
    run.fx.sfx('foeshot');
    return ++a.n >= 2;
  },
  spiral(run, e, dt, a, act, dx, dy, d, hard) {
    a.tick -= dt;
    while (a.tick <= 0) {
      a.tick += 0.085 / hard;
      const g = a.ang + a.n * 0.42;
      shoot(run, e, act.kind, g, act.speed, { dmg: 0.65, r: 10, life: 4 });
      if (a.n % 2 === 0) shoot(run, e, act.kind, g + Math.PI, act.speed, { dmg: 0.65, r: 10, life: 4 });
      if (++a.n >= act.n) return true;
    }
    return false;
  },
  rain(run, e, dt, a, act, dx, dy, d, hard, p) {
    a.tick -= dt;
    if (a.tick > 0) return false;
    a.tick = 0.17 / hard;
    const near = a.n % 3 === 0;
    const g = run.rng.range(0, TAU), q = near ? 0 : run.rng.range(50, 230);
    const lead = near ? 0.45 : 0.2;
    zoneAt(run, e, p.x + p.vx * lead + Math.cos(g) * q, p.y + p.vy * lead + Math.sin(g) * q, act.r, 1.05, act.kind, act.leave);
    return ++a.n >= act.n;
  },
  stampline(run, e, dt, a, act, dx, dy, d, hard) {
    a.tick -= dt;
    if (a.tick > 0) return false;
    a.tick = 0.1 / hard;
    const q = 70 + a.n * act.r * 1.7;
    for (const s of [-0.42, 0, 0.42]) zoneAt(run, e, e.x + Math.cos(a.ang + s) * q, e.y + Math.sin(a.ang + s) * q, act.r, 0.85, 'stamp');
    return ++a.n >= act.n;
  },
  ring(run, e, dt, a, act) {
    a.tick -= dt;
    if (a.tick > 0) return false;
    a.tick = 0.75;
    run.rings.push({ x: e.x, y: e.y - 10, r: 24, v: 225, max: 430, dmg: e.dmg * 0.85, hit: false, src: e });
    run.fx.sfx('sing');
    return ++a.n >= act.n;
  },
  summon(run, e, dt, a, act) {
    const n = run.foes.length > 280 ? 2 : act.n;
    for (let i = 0; i < n; i++) {
      const g = (i / n) * TAU;
      const x = e.x + Math.cos(g) * (e.r + 44), y = e.y + Math.sin(g) * (e.r + 44);
      if (run.map.reach(x, y) >= 0) { spawnFoe(run, act.type, x, y); run.fx.burst('smoke', x, y, 3); }
    }
    run.fx.sfx('horde');
    return true;
  },
  jump(run, e, dt, a, act, dx, dy, d, hard, p) {
    if (a.tick === 0) { a.tick = 1; a.sub = 0; a.sx = e.x; a.sy = e.y; a.gx = p.x + p.vx * 0.3; a.gy = p.y + p.vy * 0.3; zoneAt(run, e, a.gx, a.gy, e.r + 46, 0.85 / hard, 'slam'); }
    a.sub += dt;
    const k = Math.min(1, a.sub / (0.85 / hard));
    e.x = clamp(a.sx + (a.gx - a.sx) * k, TILE * 1.6, run.map.px - TILE * 1.6);
    e.y = clamp(a.sy + (a.gy - a.sy) * k, TILE * 1.6, run.map.px - TILE * 1.6);
    e.lift = Math.sin(k * Math.PI) * 150;
    if (k < 1) return false;
    e.lift = 0;
    run.map.clear(e.x, e.y, e.r);
    run.fx.shake(9); run.fx.burst('dust', e.x, e.y, 12); run.fx.sfx('slam');
    a.tick = 0;
    return ++a.n >= act.n;
  },
  burrow(run, e, dt, a, act, dx, dy, d, hard, p) {
    if (a.tick === 0) { a.tick = 1; a.sub = 0; e.hidden = true; run.fx.burst('dirt', e.x, e.y, 14); run.fx.sfx('dig'); }
    a.sub += dt;
    if (a.tick === 1 && a.sub > 0.55) { a.tick = 2; a.gx = p.x + p.vx * 0.35; a.gy = p.y + p.vy * 0.35; zoneAt(run, e, a.gx, a.gy, e.r + 40, 0.8 / hard, 'burrow'); }
    if (a.sub < 0.55 + 0.8 / hard) return false;
    e.x = clamp(a.gx, TILE * 1.6, run.map.px - TILE * 1.6); e.y = clamp(a.gy, TILE * 1.6, run.map.px - TILE * 1.6);
    run.map.clear(e.x, e.y, e.r);
    e.hidden = false;
    run.fx.burst('dirt', e.x, e.y, 16); run.fx.shake(8); run.fx.sfx('slam');
    if (a.sub < 1.1 + 0.8 / hard) return false;
    a.tick = 0;
    return ++a.n >= act.n;
  },
  blink(run, e, dt, a, act, dx, dy, d, hard, p) {
    const s = run.map.spot(run.rng, p.x, p.y, 170, 290);
    run.fx.burst('smoke', e.x, e.y, 10);
    if (s) { e.x = s.x; e.y = s.y; run.map.clear(s.x, s.y, e.r); }
    run.fx.burst('smoke', e.x, e.y, 10);
    run.fx.sfx('blink');
    return true;
  }
};

/** Střely, prstence a léčky, které míří na Godiase. */
export function updateFoeStuff(run, dt) {
  const p = run.p;
  if (run.freeze > 0) return;
  const block = run.weapons.find((w) => w.id === 'tacy' && w.flags.block);
  // zásah může přes nálezy dorazit bosse a ten seznamy vymění, proto se dojíždí na původních
  const { foeShots, rings } = run;
  let j = 0;
  for (const s of foeShots) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; s.spin += dt * 7;
    let gone = s.life <= 0;
    if (!gone && run.map.solidAt(s.x, s.y)) { gone = true; run.fx.burst('crumb', s.x, s.y, 2); }
    const d = hypot(s.x - p.x, s.y - (p.y - 14));
    if (!gone && block && d < block.s.area + 26 && d > 34) { gone = true; run.fx.burst('spark', s.x, s.y, 2); }
    if (!gone && d < s.r + p.r) {
      gone = true;
      if (p.dash <= 0) { run.hurt(s.dmg, null); if (s.slow) p.slow = Math.max(p.slow, s.slow); }
    }
    if (gone) {
      if (s.cloud) run.zones.push({ own: 'foe', kind: 'spores', x: s.x, y: s.y, r: s.cloud, delay: 0, life: 3, tick: 0.5, t: 0, age: 0, dmg: s.dmg * 0.6 });
    } else foeShots[j++] = s;
  }
  foeShots.length = j;

  j = 0;
  for (const g of rings) {
    g.r += g.v * dt;
    if (!g.hit && Math.abs(hypot(p.x - g.x, p.y - 10 - g.y) - g.r) < 13) {
      if (p.dash > 0) g.hit = true;
      else if (p.inv <= 0) { g.hit = true; run.hurt(g.dmg, null); }
    }
    if (g.r < g.max) rings[j++] = g;
  }
  rings.length = j;
}
