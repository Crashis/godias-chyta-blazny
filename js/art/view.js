import { TAU, clamp, hypot, lerp } from '../core/util.js';
import { TILE } from '../game/map.js';
import { INK, sprite, ell, box, path, poly, line } from './draw.js';
import { drawItem } from './items.js';
import { drawGodias } from './godias.js';
import { foeSprite, bundleSprite, FRAMES } from './foes.js';
import { paintChunk, paintAmbulance, CHUNK } from './tiles.js';

const CS = CHUNK * TILE;
const VIEW_AREA = 1250 * 800;
const xpKey = (v) => (v < 2 ? 'xp0' : v < 6 ? 'xp1' : v < 14 ? 'xp2' : v < 30 ? 'xp3' : 'xp4');
const SHOT_ITEM = { jacket: 'jacket', dart: 'dart', needle: 'needle', plane: 'plane', bubble: 'bubble', pillow: 'pillow', pot: 'pot', dumpling: 'dumpling', slipper: 'slipper', cart: 'cart', tape: 'tape' };
const RAIN = { cannon: 'cannonball', egg: 'egg', soup: 'pot', root: 'seed', fire: 'ember', stamp: 'stampItem', pillow: 'pillow', bell: 'bell' };
const DUST = { wall: ['#f0efe2', '#c9cdbd'], wood: ['#b98a5a', '#8a6238'], dust: ['#e8e4d6'], smoke: ['#6a5f8a', '#8a80aa'], dirt: ['#6b4a2a', '#8a6238'], crumb: ['#c8843f'], spark: ['#ffe98a', '#fff'], soup: ['#b4441f', '#e8a04a'], cloth: ['#fff', '#e4dfcf'], feather: ['#fff', '#dfe7f5'], puff: ['#fff', '#ffe98a'], paper: ['#fbfaf2', '#c4302b', '#6a9fe0', '#f0cf5a'], stamp: ['#c4302b'], steam: ['#fff', '#d9c0a0'], egg: ['#fbf3df', '#f0b92b'], splat: ['#fff', '#d9e0d0'], claw: ['#fff'], catch: ['#ffe98a', '#fff', '#9ff0dc'] };

/** Kreslí směnu a drží krátkodobé efekty. Herní stav jen čte. */
export class View {
  constructor(canvas, settings, hooks) {
    this.cv = canvas;
    this.c = canvas.getContext('2d', { alpha: false });
    this.set = settings;
    this.hooks = hooks;
    this.quality = 1;
    this.slow = 0;
    this.reset();
    this.resize();
    this.fx = this.makeFx();
  }

  reset() {
    this.parts = []; this.nums = []; this.waves = []; this.bolts = []; this.blasts = []; this.swings = []; this.bundles = []; this.texts = []; this.talk = [];
    this.chunks = new Map();
    this.shakeV = 0; this.hurtT = 0; this.talkT = 3; this.t = 0; this.ouch = 0; this.nearNum = 0;
  }

  resize() {
    this.dpr = Math.min(2, window.devicePixelRatio || 1) * this.quality;
    this.w = window.innerWidth; this.h = window.innerHeight;
    this.cv.width = Math.round(this.w * this.dpr); this.cv.height = Math.round(this.h * this.dpr);
    this.zoom = clamp(Math.sqrt((this.w * this.h) / VIEW_AREA), 0.5, 2.6);
    this.res = this.zoom * this.dpr;
    this.vw = this.w / this.zoom; this.vh = this.h / this.zoom;
    this.chunks = new Map();
  }

  attach(run) { this.run = run; this.reset(); this.x = run.p.x; this.y = run.p.y; }

  makeFx() {
    const v = this, H = this.hooks;
    const add = (list, o, max) => { if (list.length < max) list.push(o); };
    return {
      ...H,
      burst(kind, x, y, n) {
        const cols = DUST[kind] || DUST.dust;
        for (let i = 0; i < n; i++) {
          const a = Math.random() * TAU, s = 40 + Math.random() * 150;
          add(v.parts, { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 50, r: 2 + Math.random() * 4, col: cols[i % cols.length], life: 0.5 + Math.random() * 0.4, age: 0, g: kind === 'smoke' || kind === 'steam' ? -60 : 320 }, 260);
        }
      },
      wall(b) { v.markDirty(b.x, b.y); },
      num(e, d, crit) {
        if (!v.set.numbers) return;
        if (e.numT > v.t - 0.12 && e.num && !crit) { e.num.v += d; e.num.age = Math.min(e.num.age, 0.1); return; }
        const n = { x: e.x + (Math.random() - 0.5) * 16, y: e.y - e.r * 2.4 - 14, v: d, crit, age: 0 };
        e.num = n; e.numT = v.t;
        add(v.nums, n, 70);
      },
      capture(e) {
        add(v.bundles, { t: e.t, x: e.x, y: e.y, s: e.scale, face: e.face, age: 0, big: e.boss || e.mini, vx: (Math.random() - 0.5) * 60 }, 70);
        H.sfx(e.boss || e.mini ? 'bosscatch' : 'catch');
      },
      healed(n) { add(v.nums, { x: v.run.p.x, y: v.run.p.y - 76, v: n, heal: true, age: 0 }, 80); },
      shake(p) { if (v.set.shake) v.shakeV = Math.min(16, v.shakeV + p); },
      ring(x, y, r, col) { add(v.waves, { x, y, r, col, age: 0, dur: 0.45 }, 24); },
      blast(x, y, r, look) { add(v.blasts, { x, y, r, look, age: 0 }, 40); this.burst(look, x, y, Math.min(9, 3 + r / 22)); },
      bolt(pts) { add(v.bolts, { pts, age: 0 }, 16); },
      swing(a, half, r, n) { v.swings.push({ a, half, r, n, age: 0 }); if (v.swings.length > 5) v.swings.shift(); },
      spray(x, y, a, range, dt) {
        const n = Math.random() < dt * 90 ? 2 : 1;
        for (let i = 0; i < n; i++) { const b = a + (Math.random() - 0.5) * 0.8, s = range * (1.6 + Math.random()); add(v.parts, { x: x + Math.cos(b) * 18, y: y + Math.sin(b) * 18, vx: Math.cos(b) * s, vy: Math.sin(b) * s, r: 4 + Math.random() * 7, col: Math.random() < 0.4 ? '#cfeefa' : '#fff', life: 0.42, age: 0, g: 0, foam: true }, 320); }
      },
      strike(z) {
        if (z.kind === 'stampme') v.texts.push({ x: z.x, y: z.y, s: 'ZAMÍTNUTO', age: 0, stamp: true, size: clamp(z.r * 0.42, 15, 44) });
        this.burst(z.kind === 'stampme' || z.kind === 'stamp' ? 'dust' : z.kind === 'pillow' ? 'feather' : 'dirt', z.x, z.y, 7);
        if (z.own === 'foe') this.shake(3); else this.shake(1);
      },
      text(x, y, s) { add(v.texts, { x, y, s, age: 0 }, 24); },
      hurt(d) { v.hurtT = 0.4; v.ouch = 0.35; this.shake(5); H.sfx('hurt'); add(v.nums, { x: v.run.p.x, y: v.run.p.y - 76, v: d, hurt: true, age: 0 }, 80); },
      say(s) { if (s) { v.talk = v.talk.filter((q) => q.e); v.talk.push({ s, age: 0, dur: 2.4 + s.length * 0.035 }); } },
      speech(e, s) { v.talk = v.talk.filter((q) => q.e !== e); v.talk.push({ e, s, age: 0, dur: 2 + s.length * 0.04 }); }
    };
  }

  markDirty(x, y) {
    const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const k = this.chunks.get(`${Math.floor((tx + dx) / CHUNK)},${Math.floor((ty + dy) / CHUNK)}`);
      if (k) k.dirty = true;
    }
  }

  chunk(cx, cy) {
    const key = `${cx},${cy}`;
    let k = this.chunks.get(key);
    if (!k) {
      const res = Math.min(1.75, this.res);
      const cv = document.createElement('canvas');
      cv.width = cv.height = Math.ceil(CS * res);
      k = { cv, c: cv.getContext('2d'), res, dirty: true };
      this.chunks.set(key, k);
      if (this.chunks.size > 30) { const old = this.chunks.keys().next().value; if (old !== key) this.chunks.delete(old); }
    }
    if (k.dirty) {
      k.dirty = false;
      k.c.setTransform(k.res, 0, 0, k.res, 0, 0);
      k.c.clearRect(0, 0, CS, CS);
      paintChunk(k.c, this.run, cx, cy);
    }
    return k.cv;
  }

  /** Obrazovka → svět, pro šipky na okraji. */
  seen(x, y, pad = 60) { return Math.abs(x - this.x) < this.vw / 2 + pad && Math.abs(y - this.y) < this.vh / 2 + pad; }

  tune(frame) {
    this.slow = lerp(this.slow, frame, 0.03);
    if (this.slow > 1 / 38 && this.quality > 0.55 && this.t > 4) { this.quality -= 0.2; this.slow = 1 / 60; this.resize(); }
  }

  draw(dt, frozen) {
    const run = this.run, c = this.c;
    if (!run) return;
    if (!frozen) this.t += dt;
    if (run.map !== this.map) { this.map = run.map; this.chunks = new Map(); this.x = run.p.x; this.y = run.p.y; this.bundles.length = this.parts.length = 0; }
    for (const i of run.map.dirty) this.markDirty((i % run.map.w) * TILE + 1, Math.floor(i / run.map.w) * TILE + 1);
    run.map.dirty.length = 0;

    const p = run.p, k = 1 - Math.pow(0.0008, dt);
    this.x = lerp(this.x, p.x + p.vx * 0.12, k); this.y = lerp(this.y, p.y - 14 + p.vy * 0.12, k);
    let ox = 0, oy = 0;
    if (this.shakeV > 0.2) { ox = (Math.random() - 0.5) * this.shakeV; oy = (Math.random() - 0.5) * this.shakeV; this.shakeV *= Math.pow(0.002, dt); }
    const s = this.res;
    // kamera se drží u mapy, za okraj ukáže jen kousek tmy
    const m = 90, edge = (v, size) => (size >= run.map.px + 2 * m ? run.map.px / 2 : clamp(v, size / 2 - m, run.map.px + m - size / 2));
    this.x = edge(this.x, this.vw); this.y = edge(this.y, this.vh);
    this.left = this.x - this.vw / 2 + ox; this.top = this.y - this.vh / 2 + oy;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = run.biome.pal.dark;
    c.fillRect(0, 0, this.cv.width, this.cv.height);
    c.setTransform(s, 0, 0, s, -this.left * s, -this.top * s);
    c.lineJoin = c.lineCap = 'round';

    const c0 = Math.max(0, Math.floor(this.left / CS)), c1 = Math.min(Math.ceil(run.map.w / CHUNK) - 1, Math.floor((this.left + this.vw) / CS));
    const r0 = Math.max(0, Math.floor(this.top / CS)), r1 = Math.min(Math.ceil(run.map.h / CHUNK) - 1, Math.floor((this.top + this.vh) / CS));
    for (let y = r0; y <= r1; y++) for (let x = c0; x <= c1; x++) c.drawImage(this.chunk(x, y), x * CS, y * CS, CS + 0.6, CS + 0.6);

    this.zones(c, run, false);
    this.aura(c, run);
    this.events(c, run);
    this.pickups(c, run);
    this.actors(c, run, dt);
    this.zones(c, run, true);
    this.shots(c, run);
    this.effects(c, dt);
    if (run.env.dark) this.darkness(c, p);
    this.bubbles(c, run, dt, frozen);
    this.arrows(c, run);
    this.overlay(c, run, dt);
  }

  /* ---------- na zemi ---------- */

  zones(c, run, above) {
    for (const z of run.zones) {
      if (!this.seen(z.x, z.y, z.r + 60)) continue;
      const pend = z.delay > 0 && z.strike;
      if (above !== !!pend) continue;
      if (pend) {
        const k = 1 - z.delay / (z.max || 1), mine = z.own === 'me';
        c.globalAlpha = 0.9;
        ell(c, z.x, z.y, z.r, z.r * 0.94, mine ? 'rgba(60,120,190,.16)' : 'rgba(210,40,30,.2)', 2.4, 0, mine ? 'rgba(60,120,190,.7)' : 'rgba(200,30,25,.9)');
        ell(c, z.x, z.y, z.r * clamp(k, 0, 1), z.r * 0.94 * clamp(k, 0, 1), mine ? 'rgba(60,120,190,.2)' : 'rgba(210,40,30,.32)', 0);
        c.globalAlpha = 1;
        const it = mine ? (z.kind === 'stampme' ? 'stampItem' : 'dumpling') : RAIN[z.kind];
        if (it && k > 0.1) drawItem(c, it, z.x, z.y - (1 - k) * 420 - 14, clamp(z.r * 1.25, 40, 130), 0, 0, this.res);
        continue;
      }
      const fade = clamp(z.life * 2, 0, 1) * clamp(z.age * 6, 0.2, 1);
      c.globalAlpha = fade;
      if (z.kind === 'wet') { ell(c, z.x, z.y, z.r, z.r * 0.82, 'rgba(110,190,235,.42)', 1.8, 0, 'rgba(235,250,255,.8)'); path(c, `M${z.x - z.r * 0.5} ${z.y - z.r * 0.3} q${z.r * 0.3} -${z.r * 0.25} ${z.r * 0.6} -4`, null, 3, 'rgba(255,255,255,.8)'); }
      else if (z.kind === 'glue') ell(c, z.x, z.y, z.r, z.r * 0.8, 'rgba(245,245,235,.7)', 1.6, 0, 'rgba(120,120,110,.6)');
      else if (z.kind === 'goulash') { ell(c, z.x, z.y, z.r, z.r * 0.82, 'rgba(170,62,24,.78)', 2.4, 0, '#6b2410'); for (let i = 0; i < 4; i++) { const a = i * 1.7 + z.x, q = (this.t * 1.4 + i * 0.27) % 1; ell(c, z.x + Math.cos(a) * z.r * 0.55, z.y + Math.sin(a) * z.r * 0.42, 6 * q + 1.5, 5 * q + 1, i % 2 ? '#e8a04a' : '#c9602c', 0); } }
      else if (z.kind === 'puddle') ell(c, z.x, z.y, z.r, z.r * 0.75, 'rgba(70,140,90,.55)', 1.8, 0, 'rgba(40,90,55,.8)');
      else if (z.kind === 'spores') { for (let i = 0; i < 6; i++) { const a = i * 1.05 + this.t * 0.7; ell(c, z.x + Math.cos(a) * z.r * 0.5, z.y + Math.sin(a) * z.r * 0.4, z.r * 0.5, z.r * 0.42, 'rgba(150,170,60,.26)', 0); } }
      else if (z.kind === 'fire') { ell(c, z.x, z.y, z.r, z.r * 0.8, 'rgba(240,100,30,.4)', 1.8, 0, 'rgba(180,50,20,.8)'); for (let i = 0; i < 4; i++) { const a = i * 1.57 + z.y; drawItem(c, 'ember', z.x + Math.cos(a) * z.r * 0.5, z.y + Math.sin(a) * z.r * 0.4 - 6 - Math.abs(Math.sin(this.t * 6 + i)) * 5, 24, 0, 0, this.res); } }
      else if (z.kind === 'egg') { if (z.lit) ell(c, z.x, z.y, z.r, z.r * 0.9, 'rgba(230,60,40,.3)', 2, 0, 'rgba(210,40,30,.9)'); drawItem(c, 'egg', z.x + (z.lit ? Math.sin(this.t * 60) * 2 : 0), z.y - 8, 34, 0, 0, this.res); }
      c.globalAlpha = 1;
    }
  }

  aura(c, run) {
    const p = run.p;
    for (const w of run.weapons) if (w.id === 'radio') {
      const r = w.s.area, k = clamp(w.pulse || 0, 0, 1);
      ell(c, p.x, p.y, r, r * 0.94, `rgba(176,79,176,${0.08 + k * 0.1})`, 2, 0, `rgba(140,50,150,${0.35 + k * 0.4})`);
      if (k > 0) ell(c, p.x, p.y, r * (1 - k), r * 0.94 * (1 - k), null, 3, 0, `rgba(255,255,255,${k * 0.5})`);
      for (let i = 0; i < 3; i++) { const a = this.t * 0.9 + i * 2.09; drawItem(c, 'note', p.x + Math.cos(a) * r * 0.86, p.y + Math.sin(a) * r * 0.8 - 8, 20, Math.sin(this.t * 4 + i) * 0.3, 0, this.res); }
    }
  }

  events(c, run) {
    const ob = run.objective;
    const progress = (x, y, k, r) => { c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(k, 0, 1)); c.lineWidth = 6; c.strokeStyle = '#2f9e8f'; c.stroke(); };
    if (ob && !ob.done) for (const o of ob.items) {
      if (o.done || !this.seen(o.x, o.y)) continue;
      const bob = Math.sin(this.t * 4 + o.x) * 3;
      if (ob.def.kind === 'stand') { ell(c, o.x, o.y, 78, 72, 'rgba(47,158,143,.13)', 2.4, 0, 'rgba(47,158,143,.75)'); progress(o.x, o.y, o.prog / ob.def.time, 78); }
      else ell(c, o.x, o.y + 6, 24, 9, 'rgba(255,240,150,.5)', 0);
      const id = { slipper: 'slipperBlue', fuse: 'fuse', cat: 'cat', file: 'file', plant: 'plant' }[ob.def.icon];
      if (ob.def.kind === 'chase') { c.save(); c.translate(o.x, o.y - 10); c.scale(o.vx < 0 ? -1 : 1, 1); drawItem(c, 'cat', 0, 0, 44, 0, this.t * 14 + 1, this.res); c.restore(); }
      else drawItem(c, id, o.x, o.y - 10 + (ob.def.kind === 'collect' ? bob : 0), 46, 0, 0, this.res);
    }
    const sp = run.supply;
    if (sp && !sp.done) {
      const fall = Math.max(0, 1 - sp.t / 0.6);
      ell(c, sp.x, sp.y, 95, 88, 'rgba(232,99,122,.13)', 2.4, 0, 'rgba(210,60,90,.8)');
      progress(sp.x, sp.y, sp.prog / sp.need, 95);
      drawItem(c, 'parcel', sp.x, sp.y - 14 - fall * 500, 66, 0, 0, this.res);
    }
    const am = run.ambulance;
    if (am) {
      const k = clamp(am.t / 2.2, 0, 1);
      ell(c, am.x, am.y, 74, 66, 'rgba(74,184,255,.16)', 3, 0, `rgba(40,120,220,${0.5 + Math.sin(this.t * 8) * 0.4})`);
      ell(c, am.x, am.y + 4, 66 * k, 16 * k, 'rgba(18,14,34,.3)', 0);
      const lit = Math.floor(this.t * 5) % 2, sy = (1 - k * k) * -620;
      const sv = sprite(`amb${lit}`, 150, 90, 74, 78, this.res, (q) => paintAmbulance(q, lit));
      if (k < 1) { path(c, `M${am.x - 60} ${am.y + sy - 90} Q${am.x} ${am.y + sy - 190} ${am.x + 60} ${am.y + sy - 90} Z`, '#f4f6fb', 3); line(c, [am.x - 58, am.y + sy - 90, am.x, am.y + sy - 50, am.x + 58, am.y + sy - 90], 2); }
      c.drawImage(sv.cv, am.x - 74, am.y - 72 + sy, 150, 90);
    }
  }

  pickups(c, run) {
    for (const o of run.pickups) {
      if (!this.seen(o.x, o.y, 20)) continue;
      const b = o.pull ? 0 : Math.sin(this.t * 3 + o.x * 0.1) * 2;
      if (o.k === 'xp') drawItem(c, xpKey(o.v), o.x, o.y - 5 + b, 25, 0, 0, this.res);
      else drawItem(c, o.k, o.x, o.y - 10 + b, o.k === 'gold' ? 29 : 40, 0, 0, this.res);
    }
  }

  /* ---------- postavy ---------- */

  actors(c, run, dt) {
    const list = [];
    for (const e of run.foes) if (!e.hidden && this.seen(e.x, e.y, 90)) list.push(e);
    for (const t of run.turrets) list.push(t);
    for (const g of run.pets) list.push(g);
    for (const b of this.bundles) list.push(b);
    list.push(run.p);
    list.sort((a, b) => a.y - b.y);
    c.fillStyle = 'rgba(18,14,34,.24)';
    c.beginPath();
    for (const e of list) if (e.d) { const r = e.r * (e.lift ? 0.8 : 1); c.moveTo(e.x + r, e.y + 1); c.ellipse(e.x, e.y + 1, r, r * 0.36, 0, 0, TAU); }
    c.fill();
    for (const e of list) {
      if (e.d) this.foe(c, run, e);
      else if (e === run.p) this.player(c, run, dt);
      else if (e.age !== undefined && e.t) this.bundle(c, e);
      else if (e.fetch !== undefined || e.ph !== undefined) this.dog(c, e);
      else this.turret(c, e);
    }
  }

  foe(c, run, e) {
    const still = e.stun > 0 || e.still || run.freeze > 0;
    const f = still ? 0 : Math.floor(((e.ph * (0.6 + e.spd / 90)) % TAU) / TAU * FRAMES + FRAMES) % FRAMES;
    const s = foeSprite(e.t, f, this.res * e.scale, e.flash > 0.03);
    const lift = e.lift || 0;
    if (e.buff > 0) ell(c, e.x, e.y + 2, e.r * 1.35, e.r * 0.55, null, 2.4, 0, 'rgba(230,180,40,.9)');
    if (e.elite) ell(c, e.x, e.y + 2, e.r * 1.5, e.r * 0.62, 'rgba(230,60,40,.18)', 3, 0, 'rgba(210,50,30,.85)');
    if (e.wet > 0) ell(c, e.x, e.y + 2, e.r * 1.1, e.r * 0.42, 'rgba(90,180,235,.5)', 0);
    if (e.sticky > 0) ell(c, e.x, e.y + 2, e.r * 1.1, e.r * 0.42, 'rgba(250,245,200,.75)', 0);
    let rot = 0, dy = 0;
    if (e.asleep > 0) { rot = -Math.PI / 2 * e.face; dy = -e.r * 0.5; }
    else if (e.slip > 0.7) rot = (1.4 - e.slip) * 9 * e.face;
    else if (e.stun > 0) rot = Math.sin(this.t * 22) * 0.09;
    else if (e.st === 1 && e.d.ai === 'charge') rot = Math.sin(this.t * 50) * 0.06 - 0.12 * e.face;
    else if (!still) rot = Math.sin(e.ph * 2) * 0.05;
    if (e.ai && e.ai.act && e.ai.t < 0) rot = Math.sin(this.t * 40) * 0.05;
    const k = this.res, q = e.scale;
    c.save();
    c.translate(e.x, e.y - lift + dy);
    if (rot) { c.translate(0, -e.r); c.rotate(rot); c.translate(0, e.r); }
    c.scale(e.face * q, q);
    c.drawImage(s.cv, -s.ax, -s.ay, s.w, s.h);
    c.restore();
    void k;
    const top = e.y - 78 * q - lift;
    if (e.asleep > 0) { c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3; c.font = '800 13px Grandstander'; c.textAlign = 'center'; const y = e.y - 26 * q - ((this.t * 14 + e.id * 5) % 14); c.strokeText('z', e.x + 10, y); c.fillText('z', e.x + 10, y); }
    else if (e.tickle > 0 && (e.id + Math.floor(this.t * 2)) % 3 === 0) { c.fillStyle = '#c4306a'; c.font = '800 11px Grandstander'; c.textAlign = 'center'; c.fillText('cha', e.x + 14, top + 10); }
    if (e.hot > 0) drawItem(c, 'ember', e.x + 8, e.y - 30 * q, 16, 0, 0, this.res);
    if ((e.elite || e.d.loot || e.mini) && e.hp < e.max) { const w = 46 * Math.min(1.6, q); box(c, e.x - w / 2, top - 2, w, 6, 3, '#fff', 2); c.fillStyle = '#c4302b'; c.fillRect(e.x - w / 2 + 1, top - 1, (w - 2) * clamp(e.hp / e.max, 0, 1), 4); }
    if (e.elite && Math.floor(this.t * 2 + e.id) % 6 === 0) drawItem(c, 'stamp', e.x + 20, top + 6, 18, 0, 0, this.res);
  }

  player(c, run, dt) {
    const p = run.p;
    if (this.ouch > 0) this.ouch -= dt;
    ell(c, p.x, p.y + 1, 17, 5.5, 'rgba(18,14,34,.3)', 0);
    if (p.dash > 0) { c.globalAlpha = 0.3; c.save(); c.translate(p.x - p.dashX * 34, p.y - p.dashY * 34); c.scale(p.face * 0.86, 0.86); drawGodias(c, { ...this.look, shadow: false }); c.restore(); c.globalAlpha = 1; }
    if (p.inv > 0.05 && p.dash <= 0 && Math.floor(this.t * 16) % 2 && this.ouch <= 0) c.globalAlpha = 0.55;
    c.save();
    c.translate(p.x, p.y);
    if (p.dash > 0) c.rotate(p.dashX * 0.35);
    if (p.digging > 0) c.translate(Math.sin(this.t * 60) * 1.6, 0);
    c.scale(p.face * 0.86, 0.86);
    const w0 = run.weapons[0];
    drawGodias(c, { ...this.look, walk: p.walk, moving: p.moving, t: this.t, mood: this.ouch > 0 ? 'ouch' : 'grin', shadow: false });
    if (w0 && !(w0.id === 'sitka' && this.swings.length) && w0.id !== 'pes' && w0.id !== 'tacy') drawItem(c, w0.id, 21, -24, 30, 0.1, 0, this.res);
    c.restore();
    c.globalAlpha = 1;
    for (const w of run.weapons) if (w.orb) for (const [x, y] of w.orb) drawItem(c, 'tray', x, y, 40, Math.sin(this.t * 7) * 0.2, 0, this.res);
    for (const s of this.swings) {
      s.age += dt;
      const k = clamp(s.age / 0.2, 0, 1), dir = s.n % 2 ? -1 : 1;
      const a = s.a + (k * 2 - 1) * s.half * dir;
      c.globalAlpha = (1 - k) * 0.5 + 0.1;
      c.beginPath(); c.arc(p.x, p.y - 12, s.r, s.a - s.half * dir, a, dir < 0); c.arc(p.x, p.y - 12, s.r * 0.45, a, s.a - s.half * dir, dir > 0); c.closePath(); c.fillStyle = '#fff'; c.fill();
      c.globalAlpha = 1;
      const q = s.r / 100;
      c.save(); c.translate(p.x + Math.cos(a) * s.r * 0.62, p.y - 12 + Math.sin(a) * s.r * 0.62); c.rotate(a + Math.PI / 4); drawItem(c, 'sitka', 0, 0, 82 * q, 0, 0, this.res); c.restore();
    }
    this.swings = this.swings.filter((s) => s.age < 0.2);
    if (p.charges < run.st.dashCount) { c.beginPath(); c.arc(p.x, p.y + 3, 21, Math.PI * 0.15, Math.PI * (0.15 + 0.7 * clamp(p.dashT / run.st.dashCd, 0, 1))); c.lineWidth = 3; c.strokeStyle = '#5f7fd0'; c.stroke(); }
    if (p.hp < run.st.maxHp) { const w = 44, k = p.hp / run.st.maxHp; box(c, p.x - w / 2, p.y + 12, w, 6, 3, '#fff', 2); c.fillStyle = k < 0.3 ? '#d23b32' : '#3f9a5a'; c.fillRect(p.x - w / 2 + 1, p.y + 13, (w - 2) * k, 4); }
  }

  bundle(c, b) {
    const k = b.age / (b.big ? 1.5 : 0.75), s = bundleSprite(b.t, this.res * b.s);
    const hop = Math.abs(Math.sin(b.age * 9)) * 12 * (1 - k), up = k > 0.55 ? ((k - 0.55) / 0.45) ** 2 * 150 : 0;
    c.save();
    c.translate(b.x + b.vx * b.age, b.y - hop - up);
    c.globalAlpha = clamp((1 - k) * 3, 0, 1);
    c.rotate(Math.sin(b.age * 14) * 0.12);
    const q = b.s * (b.age < 0.1 ? 1.25 - b.age * 2.5 : 1);
    c.scale(b.face * q, q);
    c.drawImage(s.cv, -s.ax, -s.ay, s.w, s.h);
    c.restore();
    if (up) { const x = b.x + b.vx * b.age, y = b.y - hop - up - 92 * b.s; line(c, [x, y + 14, x, y + 26], 1.6); ell(c, x, y, 11 * b.s, 13 * b.s, ['#e8536a', '#3f9ad0', '#f0b92b', '#4fae4a'][Math.floor(b.x) & 3], 2); }
    c.globalAlpha = 1;
  }

  dog(c, g) {
    const big = g.w && g.w.flags.bigDog;
    ell(c, g.x, g.y + 2, big ? 22 : 14, big ? 7 : 5, 'rgba(18,14,34,.25)', 0);
    c.save(); c.translate(g.x, g.y - (big ? 18 : 11) - (g.run ? Math.abs(Math.sin(g.ph)) * 5 : 0)); c.scale(g.face, 1);
    drawItem(c, big ? 'dogBig' : 'dogRun', 0, 0, big ? 74 : g.w && g.w.s.count > 3 ? 34 : 44, 0, g.run ? g.ph + 7 : 0, this.res);
    c.restore();
  }

  turret(c, t) {
    const ride = t.w.flags.ride;
    if (!ride) ell(c, t.x, t.y + 3, 18, 6, 'rgba(18,14,34,.25)', 0);
    c.save(); c.translate(t.x, t.y - 14); c.scale(Math.cos(t.a) < 0 ? -1 : 1, 1); if (t.life < 1.5 && Math.floor(this.t * 10) % 2) c.globalAlpha = 0.4;
    drawItem(c, 'turret', 0, 0, ride ? 30 : 46, 0, 0, this.res); c.restore();
  }

  shots(c, run) {
    for (const o of run.shots) {
      if (!this.seen(o.x, o.y, 60)) continue;
      const a = Math.atan2(o.vy, o.vx);
      if (o.mode === 'lob') { ell(c, o.x, o.y + 6, 11, 4, 'rgba(18,14,34,.22)', 0); drawItem(c, o.kind, o.x, o.y - o.z, o.kind === 'pot' ? 44 : clamp((o.boomR || 80) * 0.5, 26, 80), o.age * 7, 0, this.res); }
      else if (o.mode === 'pigeon') { c.save(); c.translate(o.x, o.y - 70); c.scale(o.vx < 0 ? -1 : 1, 1); drawItem(c, o.kind === 'stork' ? 'storkFly' : 'pigeonFly', 0, 0, o.kind === 'stork' ? 84 : 42, 0, this.t * 18 + 1, this.res); c.restore(); ell(c, o.x, o.y + 4, 12, 4, 'rgba(18,14,34,.18)', 0); }
      else if (o.mode === 'cart') { c.save(); c.translate(o.x, o.y - 8 + Math.sin(o.age * 40) * 1.6); c.scale(o.vx < 0 ? -1 : 1, 1); drawItem(c, 'cart', 0, 0, o.r * 2.3, 0, 0, this.res); c.restore(); }
      else {
        const big = o.kind === 'bubble' ? o.r * 2.35 : o.kind === 'dart' ? 27 : o.kind === 'needle' || o.kind === 'tape' ? 24 : o.kind === 'plane' ? 31 : o.kind === 'jacket' ? o.r * 2.9 : o.r * 2.7;
        // obří úlovky kreslíme menší a průsvitné, ať je za nimi vidět Godias
        const size = big > 64 ? 64 + (big - 64) * 0.45 : big;
        const rot = o.kind === 'jacket' || o.kind === 'slipper' || o.kind === 'dumpling' ? o.spin : o.kind === 'bubble' ? Math.sin(o.age * 3) * 0.2 : a;
        if (big > 64) c.globalAlpha = 0.72;
        drawItem(c, SHOT_ITEM[o.kind] || 'dumpling', o.x, o.y, size, rot, 0, this.res);
        c.globalAlpha = 1;
      }
    }
    for (const s of run.foeShots) {
      if (!this.seen(s.x, s.y)) continue;
      ell(c, s.x, s.y, s.r + 6, s.r + 6, 'rgba(225,45,35,.28)', 2, 0, 'rgba(215,35,30,.85)');
      const aim = s.kind === 'paper' || s.kind === 'feather' ? Math.atan2(s.vy, s.vx) : s.kind === 'honk' ? 0 : s.spin;
      drawItem(c, s.kind === 'slipper' ? 'slipperBlue' : s.kind, s.x, s.y, s.r * 2.6, aim, 0, this.res);
    }
    for (const g of run.rings) { ell(c, g.x, g.y, g.r, g.r, null, 13, 0, 'rgba(215,35,60,.28)'); ell(c, g.x, g.y, g.r, g.r, null, 3.4, 0, 'rgba(215,35,60,.95)'); }
  }

  /* ---------- efekty ---------- */

  effects(c, dt) {
    for (const w of this.waves) { w.age += dt; const k = w.age / w.dur; c.globalAlpha = clamp(1 - k, 0, 1); ell(c, w.x, w.y, w.r * (0.25 + 0.75 * k), w.r * (0.25 + 0.75 * k), null, 9 * (1 - k) + 2, 0, w.col); }
    this.waves = this.waves.filter((w) => w.age < w.dur);
    for (const b of this.blasts) { b.age += dt; const k = b.age / 0.26; c.globalAlpha = clamp(1 - k, 0, 1) * 0.6; ell(c, b.x, b.y, b.r * (0.5 + 0.5 * k), b.r * (0.5 + 0.5 * k) * 0.92, (DUST[b.look] || DUST.puff)[0], 0); }
    this.blasts = this.blasts.filter((b) => b.age < 0.26);
    for (const b of this.bolts) {
      b.age += dt; c.globalAlpha = clamp(1 - b.age / 0.2, 0, 1);
      const pts = [];
      b.pts.forEach(([x, y], i) => { if (i) { const [px, py] = b.pts[i - 1]; for (const q of [0.33, 0.66]) pts.push(lerp(px, x, q) + (Math.random() - 0.5) * 22, lerp(py, y, q) + (Math.random() - 0.5) * 22); } pts.push(x, y); });
      line(c, pts, 7, 'rgba(110,190,255,.55)'); line(c, pts, 2.6, '#fff');
    }
    this.bolts = this.bolts.filter((b) => b.age < 0.2);
    c.globalAlpha = 1;
    let j = 0;
    for (const p of this.parts) {
      p.age += dt;
      if (p.age > p.life) continue;
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.foam) { p.vx *= 1 - 2.4 * dt; p.vy *= 1 - 2.4 * dt; }
      const k = 1 - p.age / p.life;
      c.globalAlpha = p.foam ? k * 0.75 : Math.min(1, k * 2);
      c.fillStyle = p.col;
      c.beginPath(); c.arc(p.x, p.y, p.foam ? p.r * (1.6 - k) : p.r * k, 0, TAU); c.fill();
      this.parts[j++] = p;
    }
    this.parts.length = j;
    c.globalAlpha = 1;
    for (const b of this.bundles) b.age += dt;
    this.bundles = this.bundles.filter((b) => b.age < (b.big ? 1.5 : 0.75));

    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const n of this.nums) {
      n.age += dt;
      const k = n.age / 0.65, size = n.hurt ? 19 : n.crit ? 20 : n.heal ? 16 : 13;
      c.globalAlpha = clamp((1 - k) * 2.4, 0, 1);
      c.font = `800 ${size}px Grandstander`;
      const v = Math.round(n.v), str = (n.hurt ? '−' : n.heal ? '+' : '') + (v >= 10000 ? `${Math.round(v / 1000)}k` : v) + (n.crit ? '!' : '');
      const y = n.y - 26 * k;
      c.lineWidth = 3.4; c.strokeStyle = INK; c.strokeText(str, n.x, y);
      c.fillStyle = n.hurt ? '#ff6a5a' : n.heal ? '#8df08a' : n.crit ? '#ffd84a' : '#fff'; c.fillText(str, n.x, y);
    }
    this.nums = this.nums.filter((n) => n.age < 0.65);
    for (const t of this.texts) {
      t.age += dt;
      const k = t.age / 0.9;
      c.globalAlpha = clamp((1 - k) * 2, 0, 1);
      if (t.stamp) { c.save(); c.translate(t.x, t.y); c.rotate(-0.22); c.font = `800 ${t.size}px Grandstander`; c.fillStyle = 'rgba(196,48,43,.92)'; c.fillText(t.s, 0, 1); const w = c.measureText(t.s).width; c.lineWidth = 2.6; c.strokeStyle = 'rgba(196,48,43,.92)'; c.strokeRect(-w / 2 - 5, -t.size * 0.66, w + 10, t.size * 1.3); c.restore(); }
      else { c.font = '800 15px Grandstander'; c.lineWidth = 3.6; c.strokeStyle = INK; c.strokeText(t.s, t.x, t.y - k * 26); c.fillStyle = '#fff'; c.fillText(t.s, t.x, t.y - k * 26); }
    }
    this.texts = this.texts.filter((t) => t.age < 0.9);
    c.globalAlpha = 1;
  }

  darkness(c, p) {
    const g = c.createRadialGradient(p.x, p.y - 14, 120, p.x, p.y - 14, 400);
    g.addColorStop(0, 'rgba(12,8,28,0)'); g.addColorStop(0.6, 'rgba(12,8,28,.7)'); g.addColorStop(1, 'rgba(12,8,28,.95)');
    c.fillStyle = g;
    c.fillRect(this.left - 20, this.top - 20, this.vw + 40, this.vh + 40);
  }

  bubbles(c, run, dt, frozen) {
    if (!frozen) {
      this.talkT -= dt;
      if (this.talkT <= 0) {
        this.talkT = 1.6 + Math.random() * 2;
        const near = run.foes.filter((e) => e.d.lines && !e.hidden && this.seen(e.x, e.y, -70));
        const e = near[Math.floor(Math.random() * near.length)];
        if (e && this.talk.filter((q) => q.e).length < 3) this.fx.speech(e, e.d.lines[Math.floor(Math.random() * e.d.lines.length)]);
      }
      for (const q of this.talk) q.age += dt;
      this.talk = this.talk.filter((q) => q.age < q.dur && !(q.e && (q.e.dead || q.e.hidden)));
    }
    for (const q of this.talk) {
      const o = q.e || run.p, mine = !q.e, up = q.e ? 80 * q.e.scale + (q.e.lift || 0) : 84;
      const k = clamp(q.age * 7, 0, 1), size = mine ? 14.5 : 12.5;
      c.font = `${mine ? 800 : 600} ${size}px Grandstander`;
      const w = c.measureText(q.s).width + 18, h = size + 13;
      const x = clamp(o.x, this.left + w / 2 + 8, this.left + this.vw - w / 2 - 8), y = clamp(o.y - up - h / 2, this.top + 86, this.top + this.vh - 30);
      c.save(); c.translate(x, y); c.scale(k, k);
      poly(c, [-5, h / 2 - 2, 5, h / 2 - 2, clamp(o.x - x, -w / 2 + 6, w / 2 - 6), h / 2 + 9], '#fff', 2.2);
      box(c, -w / 2, -h / 2, w, h, 9, mine ? '#fff6c9' : '#fff', 2.2);
      c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(q.s, 0, 1.4);
      c.restore();
    }
  }

  /** Šipky k věcem mimo obraz. */
  arrows(c, run) {
    const list = [];
    if (run.ambulance) list.push([run.ambulance, 'heart', '#2878dc']);
    if (run.supply && !run.supply.done) list.push([run.supply, 'parcel', '#e8637a']);
    if (run.boss && !run.boss.hidden) list.push([run.boss, 'clock', '#c4302b']);
    const ob = run.objective;
    if (ob && !ob.done && !run.ambulance) for (const o of ob.items) if (!o.done) list.push([o, { slipper: 'slipperBlue', fuse: 'fuse', cat: 'cat', file: 'file', plant: 'plant' }[ob.def.icon], '#2f9e8f']);
    for (const e of run.foes) if (e.t === 'zlodej' && !e.dead) list.push([e, 'gold', '#d9a020']);
    for (const [o, id, col] of list) {
      if (this.seen(o.x, o.y, -24)) continue;
      const dx = o.x - this.x, dy = o.y - this.y, a = Math.atan2(dy, dx);
      const hw = this.vw / 2 - 40, ht = this.vh / 2 - 92, m = Math.min(hw / Math.abs(Math.cos(a) || 1e-6), ht / Math.abs(Math.sin(a) || 1e-6));
      const x = this.x + Math.cos(a) * m, y = this.y + Math.sin(a) * m;
      c.save(); c.translate(x, y); c.rotate(a); poly(c, [30, 0, 15, -11, 15, 11], col, 2.2); c.restore();
      ell(c, x, y, 18, 18, '#fff', 2.4, 0, col);
      drawItem(c, id, x, y, 25, 0, 0, this.res);
    }
  }

  overlay(c, run, dt) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    const W = this.cv.width, H = this.cv.height;
    if (this.hurtT > 0) this.hurtT -= dt;
    const low = run.p.hp / run.st.maxHp < 0.28 ? 0.24 + Math.sin(this.t * 5) * 0.1 : 0;
    const k = Math.max(low, clamp(this.hurtT, 0, 0.4));
    if (run.freeze > 0) { c.fillStyle = 'rgba(120,90,200,.16)'; c.fillRect(0, 0, W, H); }
    if (run.hazeT > 0) { c.fillStyle = 'rgba(80,220,190,.1)'; c.fillRect(0, 0, W, H); }
    if (k <= 0) return;
    const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.32, W / 2, H / 2, Math.max(W, H) * 0.62);
    g.addColorStop(0, 'rgba(200,30,25,0)'); g.addColorStop(1, `rgba(200,30,25,${k})`);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
}
export { hypot };
