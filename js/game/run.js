import { Rng, TAU, addMods, clamp, hypot } from '../core/util.js';
import { GameMap, ORE, TILE, WALL } from './map.js';
import { spawnFoe, spawnBoss, updateFoes, updateFoeStuff } from './foes.js';
import { updateWeapons, updateShots, updateZones, updatePets, castUlt } from './arms.js';
import { FOES, MINIBOSSES, MINIBOSS_IDS, BOSSES } from '../data/foes.js';
import { BIOMES, MUTATORS, MUTATOR_IDS, OBJECTIVES, OBJECTIVE_IDS, STAGES, hazardInfo } from '../data/biomes.js';
import { WEAPONS, WEAPON_IDS, WEAPON_STATS, OC_LEVELS, NEW_WEAPON_LEVELS, MAX_WEAPONS } from '../data/weapons.js';
import { RARITIES, STAT_CARDS, TAG_CARD, SHOP_ITEMS } from '../data/cards.js';
import { RELICS, RELIC_BY_ID } from '../data/relics.js';
import { CLASSES } from '../data/classes.js';
import { GODIAS, NURSE, COMBOS } from '../data/texts.js';

export const NOFX = new Proxy({}, { get: () => () => {} });
const CELL = 72;
const MAX_PICKUPS = 260;
export const ULT_MAX = 100;

export const xpNeed = (l) => Math.round(2 + 4.8 * l + 0.11 * l * l);

/** Jedna směna. Neví nic o obrazovce; vše viditelné hlásí přes `fx`. */
export class Run {
  constructor({ biome, hazard = 1, cls = 'osetrovatel', base = {}, weapons = { sitka: 0 }, seed = Date.now(), fx = NOFX }) {
    this.rng = new Rng(seed);
    this.fx = fx;
    this.biomeId = biome;
    this.biome = BIOMES[biome];
    this.hazard = hazard;
    this.hz = hazardInfo(hazard);
    this.clsId = cls;
    this.cls = CLASSES[cls];
    this.base = base;
    this.owned = weapons;
    this.mods = {};
    this.weapons = [];
    this.relics = [];
    this.has = {};
    this.banned = new Set();
    this.queue = [];
    this.level = 1;
    this.xp = 0;
    this.gold = 0;
    this.stamps = 0;
    this.slippers = 0;
    this.time = 0;
    this.kills = {};
    this.combo = 0;
    this.comboT = 0;
    this.comboStep = 0;
    this.uid = 1;
    this.over = null;
    this.tally = {
      caught: 0, bestCombo: 0, walls: 0, stages: 0, goldFound: 0, minis: 0, bosses: 0, objectives: 0,
      coffee: 0, dashes: 0, relics: 0, ults: 0, ocs: 0, flawless: 0, dmgTaken: 0
    };
    this.p = {
      x: 0, y: 0, r: 15, hp: 1, vx: 0, vy: 0, fx: 1, fy: 0, face: 1, inv: 0, dash: 0, dashX: 0, dashY: 0,
      charges: 1, dashT: 0, ult: 0, moving: false, walk: 0, still: 0, slow: 0, revives: 0, boost: 0, digging: 0
    };
    this.input = { x: 0, y: 0, dash: false, ult: false };
    this.recalc();
    this.p.hp = this.st.maxHp;
    this.p.revives = Math.round(this.m.revive || 0);
    this.p.charges = this.st.dashCount;
    this.rerolls = 1 + Math.round(this.m.reroll || 0);
    this.banishes = 1 + Math.round(this.m.banish || 0);

    this.giveWeapon(this.cls.start || this.rng.pick(Object.keys(this.owned)));
    this.startStage(0);
    if (this.m.startRelic) this.giveRelic(this.rng.pick(RELICS).id);
    for (let i = 0; i < Math.round(this.m.startLvl || 0); i++) this.levelUp();
  }

  /* ---------- statistiky ---------- */

  recalc() {
    const m = {};
    addMods(m, this.base);
    addMods(m, this.mods);
    for (const id of this.relics) addMods(m, RELIC_BY_ID[id].mods);
    this.m = m;
    const g = (k) => m[k] || 0;
    let selfSlow = 0;
    for (const w of this.weapons) selfSlow += w.flags.selfSlow || 0;
    const old = this.st ? this.st.maxHp : 0;
    this.st = {
      maxHp: Math.max(20, Math.round((100 + g('maxHp')) * (1 + g('hpPct')))),
      regen: g('regen'),
      guard: g('armor') / (g('armor') + 55),
      speed: 186 * (1 + g('speed')) * Math.max(0.6, 1 - selfSlow),
      dig: 1 + g('dig'),
      magnet: 88 * (1 + g('magnet')),
      dmg: 1 + g('dmg'),
      rate: 1 + g('rate'),
      area: 1 + g('area'),
      dur: 1 + g('dur'),
      projSpeed: 1 + g('projSpeed'),
      count: Math.round(g('count')),
      crit: g('crit'),
      critDmg: 2 + g('critDmg'),
      xp: 1 + g('xp'),
      gold: 1 + g('gold'),
      luck: g('luck'),
      heal: 1 + g('heal'),
      status: 1 + g('status'),
      bossDmg: 1 + g('bossDmg'),
      ult: 1 + g('ult'),
      dashCd: 4.2 / (1 + g('dashCd')),
      dashCount: 1 + Math.round(g('dashCount')),
      dashDmg: g('dashDmg'),
      killHeal: g('killHeal'),
      choices: 3 + Math.round(g('choices')),
      discount: Math.min(0.5, g('discount'))
    };
    if (old && this.st.maxHp > old) this.p.hp += this.st.maxHp - old;
    this.p.hp = Math.min(this.p.hp, this.st.maxHp);
    for (const w of this.weapons) this.calcWeapon(w);
  }

  calcWeapon(w) {
    const d = WEAPONS[w.id], b = d.base, m = w.mods, st = this.st;
    const g = (k) => m[k] || 0;
    const tag = 1 + (this.m['t_' + d.tag] || 0);
    w.s = {
      dmg: b.dmg * Math.max(0.15, 1 + g('dmg')) * (1 + 0.05 * w.service) * st.dmg * tag,
      cd: b.cd / Math.max(0.25, 1 + g('rate')) / st.rate,
      count: b.count ? Math.max(1, Math.round(b.count + g('count') + st.count)) : 1,
      pierce: Math.max(1, Math.round((b.pierce || 1) + g('pierce'))),
      chains: Math.round((b.chains || 0) + g('chains')),
      bounces: Math.round((b.bounces || 0) + g('bounces')),
      area: b.area * Math.max(0.3, 1 + g('area')) * (1 + (st.area - 1) * 0.8),
      speed: (b.speed || 0) * Math.max(0.3, 1 + g('speed')) * st.projSpeed,
      dur: (b.dur || 0) * Math.max(0.3, 1 + g('dur')) * st.dur,
      kb: (b.kb || 0) * (1 + g('kb')),
      crit: (b.crit || 0) + g('crit') + st.crit
    };
    const base = d.status || {}, f = w.flags;
    if (f.solo) { w.s.dmg *= w.s.count; w.s.count = 1; } // jeden velký kus, další mu jen přidají sílu
    w.status = {
      sleep: (base.sleep || 0) + (f.sleep || 0), wet: (base.wet || 0) + (f.wet || 0),
      sticky: (base.sticky || 0) + (f.sticky || 0), tickle: f.tickle || 0, hot: f.hot || 0
    };
  }

  giveWeapon(id) {
    const service = this.owned[id] || 0;
    const w = { id, d: WEAPONS[id], lvl: 1, mods: {}, flags: {}, ocs: [], ocStep: 0, service, cd: 0.4, done: 0, t: 0, a: 0, n: 0, pend: [] };
    this.weapons.push(w);
    this.recalc();
    if (service >= 3) this.levelWeapon(w, 1);
    this.fx.event('weapon', id);
    return w;
  }

  levelWeapon(w, n) {
    w.lvl += n;
    const need = (step) => (step === 0 && w.service >= 6 ? OC_LEVELS[0] - 1 : OC_LEVELS[step]);
    while (w.ocStep < OC_LEVELS.length && w.lvl >= need(w.ocStep)) {
      w.ocStep++;
      const cards = this.ocCards(w);
      if (cards.length) this.queue.unshift({ type: 'oc', weapon: w, cards });
    }
  }

  ocCards(w) {
    const left = w.d.ocs.filter((o) => !w.ocs.includes(o.id));
    const wantWild = w.ocStep >= 2;
    const list = this.rng.shuffle(left).sort((a, b) => (b.wild === wantWild) - (a.wild === wantWild));
    return list.slice(0, w.service >= 10 ? 4 : 3);
  }

  giveRelic(id) {
    if (this.relics.includes(id)) return;
    this.relics.push(id);
    const r = RELIC_BY_ID[id];
    if (r.flag) this.has[r.flag] = { t: 0, n: 0 };
    if (r.mods.revive) this.p.revives += r.mods.revive;
    if (r.mods.reroll) this.rerolls += r.mods.reroll;
    if (r.mods.dashCount) this.p.charges += r.mods.dashCount;
    this.tally.relics++;
    this.recalc();
    this.fx.event('relic', id);
  }

  relicCards(n = 3) {
    const left = RELICS.filter((r) => !this.relics.includes(r.id));
    const out = [];
    while (out.length < n && out.length < left.length) {
      const r = this.rng.weighted(left.filter((x) => !out.includes(x.id)), (x) => (x.rare ? 0.45 + this.st.luck * 0.4 : 1));
      out.push(r.id);
    }
    return out;
  }

  /* ---------- karty ---------- */

  rollRarity(min = 0) {
    const l = this.st.luck;
    const pool = RARITIES.map((r, i) => ({ i, w: r.w * (i === 0 ? 1 / (1 + l * 0.7) : 1 + l * i * 0.55) })).filter((r) => r.i >= min);
    return this.rng.weighted(pool, (r) => r.w).i;
  }

  makeCard(minRarity = 0) {
    let rarity = this.rollRarity(minRarity);
    const roll = this.rng.next();
    if (roll < 0.64) {
      const w = this.rng.pick(this.weapons);
      const ups = w.d.ups.filter((s) => !this.banned.has(`${w.id}.${s}`));
      if (ups.length) {
        const stat = this.rng.weighted(ups, (s) => WEAPON_STATS[s].w);
        const def = WEAPON_STATS[stat];
        if (def.min && rarity < def.min) rarity = def.min;
        const val = (s, k) => {
          const x = WEAPON_STATS[s];
          return x.flat ? (k >= 4 ? 2 : 1) : x.v * RARITIES[k].mult;
        };
        const card = { kind: 'weapon', weapon: w.id, stat, rarity, value: val(stat, rarity) };
        if (rarity >= 3) {
          const rest = ups.filter((s) => s !== stat && !WEAPON_STATS[s].flat);
          if (rest.length) { card.stat2 = this.rng.pick(rest); card.value2 = val(card.stat2, 1); }
        }
        return card;
      }
    }
    const tags = [...new Set(this.weapons.map((w) => w.d.tag))].filter((t) => !this.banned.has(`tag.${t}`));
    if (roll < 0.72 && tags.length) return { kind: 'tag', tag: this.rng.pick(tags), rarity, value: TAG_CARD.v * RARITIES[rarity].mult };
    const pool = STAT_CARDS.filter((c) => !this.banned.has(c.id));
    const c = this.rng.weighted(pool, (x) => x.w);
    return { kind: 'stat', id: c.id, rarity, value: c.v * RARITIES[rarity].mult };
  }

  cardKey(c) { return c.kind === 'weapon' ? `${c.weapon}.${c.stat}` : c.kind === 'tag' ? `tag.${c.tag}` : c.id; }

  rollCards(min = 0) {
    const out = [], seen = new Set();
    for (let tries = 0; out.length < this.st.choices && tries < 80; tries++) {
      const c = this.makeCard(min), k = this.cardKey(c);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(c);
    }
    return out;
  }

  applyCard(c) {
    if (c.kind === 'weapon') {
      const w = this.weapons.find((x) => x.id === c.weapon);
      addMods(w.mods, { [c.stat]: c.value });
      if (c.stat2) addMods(w.mods, { [c.stat2]: c.value2 });
      this.levelWeapon(w, c.rarity >= 4 ? 2 : 1);
    } else if (c.kind === 'tag') addMods(this.mods, { ['t_' + c.tag]: c.value });
    else addMods(this.mods, { [STAT_CARDS.find((x) => x.id === c.id).stat]: c.value });
    this.recalc();
  }

  weaponCards() {
    const left = Object.keys(this.owned).filter((id) => WEAPONS[id] && !this.weapons.some((w) => w.id === id));
    return this.rng.shuffle(left).slice(0, Math.max(3, this.st.choices));
  }

  levelUp() {
    this.level++;
    this.p.ult = Math.min(ULT_MAX, this.p.ult + 4);
    if (this.has.calendar) { addMods(this.mods, { dmg: 0.01 }); this.recalc(); }
    this.queue.push({ type: NEW_WEAPON_LEVELS.includes(this.level) ? 'weapon' : 'level', level: this.level, cards: null, min: 0 });
    this.fx.event('levelup', this.level);
  }

  /** Vrátí volbu, na kterou se čeká. Karty se losují až při zobrazení, aby počítaly s aktuální výbavou. */
  pending() {
    for (;;) {
      const q = this.queue[0];
      if (!q || q.type === 'shop') return q || null;
      if (q.type === 'weapon' && !q.cards) {
        q.cards = this.weapons.length < MAX_WEAPONS ? this.weaponCards() : [];
        if (!q.cards.length) { q.type = 'level'; q.cards = null; }
      }
      q.cards ??= q.type === 'relic' ? this.relicCards() : this.rollCards(q.min);
      if (q.cards.length) return q;
      this.queue.shift();
      this.addGold(60, true);
    }
  }

  choose(i) {
    const q = this.pending();
    if (!q || q.type === 'shop' || !q.cards[i]) return false;
    this.queue.shift();
    const c = q.cards[i];
    if (q.type === 'level') this.applyCard(c);
    else if (q.type === 'weapon') this.giveWeapon(c);
    else if (q.type === 'relic') this.giveRelic(c);
    else if (q.type === 'oc') {
      q.weapon.ocs.push(c.id);
      addMods(q.weapon.mods, c.mods);
      addMods(q.weapon.flags, Object.fromEntries(Object.entries(c.flags).map(([k, v]) => [k, +v])));
      this.tally.ocs++;
      this.recalc();
    }
    return true;
  }

  reroll() {
    const q = this.pending();
    if (!q || this.rerolls < 1 || q.type === 'shop') return false;
    this.rerolls--;
    if (q.type === 'level') q.cards = this.rollCards(q.min);
    else if (q.type === 'weapon') q.cards = this.weaponCards();
    else if (q.type === 'relic') q.cards = this.relicCards(q.cards.length);
    else q.cards = this.ocCards(q.weapon);
    return true;
  }

  banish(i) {
    const q = this.pending();
    if (!q || q.type !== 'level' || this.banishes < 1 || !q.cards[i]) return false;
    this.banishes--;
    this.banned.add(this.cardKey(q.cards[i]));
    const seen = new Set(q.cards.map((c) => this.cardKey(c)));
    for (let t = 0; t < 60; t++) {
      const c = this.makeCard(q.min);
      if (!seen.has(this.cardKey(c))) { q.cards[i] = c; return true; }
    }
    q.cards.splice(i, 1);
    return true;
  }

  skip() {
    const q = this.pending();
    if (!q || q.type === 'shop') return false;
    this.queue.shift();
    this.addGold(q.type === 'level' ? 12 : 40, true);
    return true;
  }

  /* ---------- automat mezi patry ---------- */

  openShop() {
    const items = this.rng.shuffle(SHOP_ITEMS).slice(0, 5);
    if (!items.some((i) => i.heal)) items[0] = SHOP_ITEMS[0];
    const scale = 1 + this.stage * 0.55;
    this.queue.push({
      type: 'shop',
      items: items.map((it) => ({ it, sold: false, cost: Math.round(it.cost * scale * (1 - this.st.discount) / 5) * 5 }))
    });
  }

  buy(i) {
    const q = this.pending();
    if (!q || q.type !== 'shop') return null;
    const s = q.items[i];
    if (!s || s.sold || this.gold < s.cost) return null;
    this.gold -= s.cost;
    s.sold = true;
    const it = s.it;
    if (it.mods) { addMods(this.mods, it.mods); if (it.mods.revive) this.p.revives += it.mods.revive; this.recalc(); }
    if (it.heal) this.heal(this.st.maxHp * it.heal, true);
    if (it.card) this.queue.push({ type: 'level', level: 0, cards: null, min: it.card });
    if (it.relic) this.queue.push({ type: 'relic', cards: null });
    if (it.rerolls) this.rerolls += it.rerolls;
    if (it.ult) this.p.ult = ULT_MAX;
    if (it.lottery) {
      const r = this.rng.next();
      const win = r < 0.5 ? 0 : r < 0.85 ? s.cost * 2 : r < 0.97 ? s.cost * 4 : s.cost * 12;
      this.gold += win;
      s.note = win ? `Výhra ${win}!` : 'Zkus to jindy.';
    }
    return s;
  }

  leaveShop() {
    const q = this.pending();
    if (!q || q.type !== 'shop') return;
    this.queue.shift();
    this.startStage(this.stage + 1);
  }

  /* ---------- patro ---------- */

  startStage(n) {
    this.stage = n;
    this.sd = STAGES[n];
    this.t = 0;
    this.phase = 'hunt';
    this.env = {};
    this.mutators = [];
    const howMany = n === 0 ? 0 : this.hazard >= 4 ? 2 : this.hazard >= 2 ? 1 : 0;
    for (const id of this.rng.shuffle(MUTATOR_IDS).slice(0, howMany)) {
      this.mutators.push(id);
      Object.assign(this.env, MUTATORS[id].env);
    }
    this.map = new GameMap(this.biome.layout, this.rng);
    this.foes = [];
    this.shots = [];
    this.foeShots = [];
    this.zones = [];
    this.rings = [];
    this.pickups = [];
    this.pets = [];
    this.turrets = [];
    this.flowT = 0;
    this.spawnAcc = 0;
    this.hordes = [0.28, 0.58, 0.86].map((k) => k * this.sd.dur);
    this.elites = [0.42, 0.75].map((k) => k * this.sd.dur);
    if (this.env.elite) this.elites.push(0.2 * this.sd.dur, 0.6 * this.sd.dur, 0.9 * this.sd.dur);
    this.thieves = [];
    const th = (this.env.thieves || 0) + (this.rng.chance(0.4) ? 1 : 0);
    for (let i = 0; i < th; i++) this.thieves.push(this.rng.range(0.15, 0.9) * this.sd.dur);
    this.supplyAt = this.sd.dur * this.rng.range(0.32, 0.5);
    this.supply = null;
    this.ambulance = null;
    this.boss = null;
    this.stageHurt = 0;
    this.freeze = 0;
    this.hazeT = 0;
    this.p.x = this.map.cx * TILE + TILE / 2;
    this.p.y = this.map.cy * TILE + TILE / 2;
    this.p.vx = this.p.vy = 0;
    this.p.inv = 1.5;
    for (const w of this.weapons) { w.cd = 0.3; w.pend = []; w.t = 0; }
    this.map.flow(this.p.x, this.p.y);
    // uvítací výbor, ať je co chytat hned
    for (let i = 0; i < 9 + n * 2; i++) { const s = this.map.spot(this.rng, this.p.x, this.p.y, 290, 470); if (s) spawnFoe(this, this.biome.foes[0][0], s.x, s.y); }
    this.buildGrid();
    this.setObjective();
    this.fx.event('stage', n);
    this.fx.say(n === 0 ? this.rng.pick(GODIAS.start) : null);
    this.fx.nurse(NURSE[this.biomeId][n]);
  }

  setObjective() {
    const id = this.rng.pick(OBJECTIVE_IDS);
    const def = OBJECTIVES[id];
    const items = [];
    for (let i = 0; i < def.n; i++) {
      let s = null;
      for (let k = 0; k < 6 && !s; k++) {
        s = this.map.spot(this.rng, this.p.x, this.p.y, 420, 1250, 20);
        if (s && items.some((o) => hypot(o.x - s.x, o.y - s.y) < 200)) s = null;
      }
      if (s) items.push({ x: s.x, y: s.y, done: false, prog: 0, vx: 0, vy: 0 });
    }
    this.objective = { id, def, items, need: items.length, have: 0, done: items.length === 0 };
  }

  get rewardMult() {
    return this.hz.gold * this.biome.gold * this.mutators.reduce((k, id) => k * MUTATORS[id].reward, 1);
  }

  /** Celý krok simulace. */
  step(dt) {
    if (this.over || this.queue.length) return;
    this.time += dt;
    this.t += dt;
    if (this.freeze > 0) this.freeze -= dt;
    this.movePlayer(dt);
    this.flowT -= dt;
    if (this.flowT <= 0) { this.flowT = 0.22; this.map.flow(this.p.x, this.p.y); }
    this.direct(dt);
    updateFoes(this, dt);
    updateFoeStuff(this, dt);
    updateWeapons(this, dt);
    updateShots(this, dt);
    updateZones(this, dt);
    updatePets(this, dt);
    this.updatePickups(dt);
    this.updateEvents(dt);
    this.updateRelics(dt);
    this.updatePlayer(dt);
    this.sweep();
  }

  /* ---------- Godias ---------- */

  movePlayer(dt) {
    const p = this.p, st = this.st;
    let ix = this.input.x, iy = this.input.y;
    const l = hypot(ix, iy);
    if (l > 1) { ix /= l; iy /= l; }
    p.moving = l > 0.12;
    if (p.moving) {
      const k = 1 / (l || 1);
      p.fx = this.input.x * k; p.fy = this.input.y * k;
      if (Math.abs(ix) > 0.15) p.face = ix > 0 ? 1 : -1;
      p.walk += dt * 9; p.still = 0;
    } else p.still += dt;

    if (p.charges < st.dashCount) {
      p.dashT += dt;
      if (p.dashT >= st.dashCd) { p.dashT = 0; p.charges++; }
    }
    if (this.input.dash && p.dash <= 0 && p.charges > 0) {
      p.charges--; p.dash = 0.2; p.dashX = p.fx; p.dashY = p.fy;
      p.inv = Math.max(p.inv, 0.3);
      p.dashHit = new Set();
      this.tally.dashes++;
      this.fx.sfx('dash');
    }
    this.input.dash = false;
    if (this.input.ult && p.ult >= ULT_MAX) {
      p.ult = 0;
      this.tally.ults++;
      castUlt(this);
    }
    this.input.ult = false;

    let sp = st.speed * (p.slow > 0 ? 0.6 : 1) * (1 + p.boost);
    if (p.slow > 0) p.slow -= dt;
    if (p.boost > 0) p.boost = Math.max(0, p.boost - dt * 0.4);
    let tx = ix * sp, ty = iy * sp;
    if (p.dash > 0) {
      p.dash -= dt;
      tx = p.dashX * sp * 3.6; ty = p.dashY * sp * 3.6;
      p.vx = tx; p.vy = ty;
      if (p.dash <= 0) {
        p.vx *= 0.3; p.vy *= 0.3;
        if (this.has.dashboom) this.blast(p.x, p.y, 120, 3.2, { kb: 260 });
      }
    } else {
      const k = Math.min(1, dt * (this.env.slide ? 2.6 : 14));
      p.vx += (tx - p.vx) * k; p.vy += (ty - p.vy) * k;
    }
    const bump = this.map.move(p, p.vx * dt, p.vy * dt, p.r);
    p.digging = Math.max(0, p.digging - dt);
    if (bump && (p.moving || p.dash > 0)) {
      p.digging = 0.12;
      this.dig(bump.tx, bump.ty, dt * st.dig * (this.env.dig || 1) * (p.dash > 0 ? 7 : 1));
    }
  }

  dig(tx, ty, amount) {
    const b = this.map.damage(tx, ty, amount);
    if (!b) { if (this.rng.chance(0.12)) this.fx.sfx('dig'); return; }
    this.tally.walls++;
    this.fx.burst(b.prop ? 'wood' : 'wall', b.x, b.y, 9);
    this.fx.sfx('crack');
    this.fx.wall(b);
    const bonus = this.has.orebonus ? 2 : 1;
    if (b.ore === ORE.GOLD) for (let i = 0; i < 2 * bonus; i++) this.drop('gold', b.x, b.y, 3 + this.stage);
    else if (b.ore === ORE.STAMP) this.drop('stamp', b.x, b.y, 1);
    else if (b.ore === ORE.COFFEE) this.drop('coffee', b.x, b.y, 1);
    else if (b.ore === ORE.CANDY) for (let i = 0; i < 3 * bonus; i++) this.drop('xp', b.x, b.y, 2 + this.stage * 2);
    else if (this.rng.chance(0.06 * bonus)) this.drop('gold', b.x, b.y, 1 + this.stage);
    if (this.rng.chance(0.03)) this.fx.say(this.rng.pick(GODIAS.dig));
  }

  updatePlayer(dt) {
    const p = this.p;
    if (p.inv > 0) p.inv -= dt;
    if (this.st.regen) p.hp = Math.min(this.st.maxHp, p.hp + this.st.regen * dt);
    p.ult = Math.min(ULT_MAX, p.ult + dt * 0.45 * this.st.ult * (this.env.ult || 1));
    if (this.comboT > 0) {
      this.comboT -= dt;
      if (this.comboT <= 0) { this.combo = 0; this.comboStep = 0; }
    }
    if (p.dash > 0 && this.st.dashDmg) {
      this.near(p.x, p.y, 34, (e) => {
        if (p.dashHit.has(e.id)) return;
        p.dashHit.add(e.id);
        this.harm(e, this.st.dashDmg * (1 + this.level * 0.35) * this.st.dmg, { a: Math.atan2(e.y - p.y, e.x - p.x), kb: 240 });
      });
    }
  }

  hurt(amount, src) {
    const p = this.p;
    if (p.inv > 0 || p.dash > 0 || this.over) return;
    if (this.has.mirror && this.has.mirror.t <= 0) {
      this.has.mirror.t = 12;
      p.inv = 0.5;
      this.fx.text(p.x, p.y - 60, 'Odraz!');
      return;
    }
    const d = Math.max(1, amount * (1 - this.st.guard));
    p.hp -= d;
    p.inv = 0.55;
    this.stageHurt += d;
    this.tally.dmgTaken += d;
    if (this.has.streak) this.has.streak.t = 0;
    if (this.has.thorns && src) this.harm(src, this.relicDmg(2.5), {});
    if (this.has.beans) this.blast(p.x, p.y, 150, 2.2, { kb: 420 });
    this.fx.hurt(d);
    if (p.hp < this.st.maxHp * 0.28) { if (this.rng.chance(0.3)) this.fx.say(this.rng.pick(GODIAS.low)); }
    else if (this.rng.chance(0.14)) this.fx.say(this.rng.pick(GODIAS.hurt));
    if (p.hp > 0) return;
    if (p.revives > 0) {
      p.revives--;
      p.hp = this.st.maxHp * 0.5;
      p.inv = 2.5;
      this.near(p.x, p.y, 420, (e) => { this.shove(e, Math.atan2(e.y - p.y, e.x - p.x), 700); this.stun(e, 3, true); });
      this.fx.ring(p.x, p.y, 420, '#fff3b0');
      this.fx.banner('Ještě ne!', 'Godias vstal z podlahy a dělá, že si jen zavazoval tkaničku.');
      this.fx.sfx('revive');
      return;
    }
    p.hp = 0;
    this.finish(false);
  }

  heal(n, quiet) {
    const p = this.p, before = p.hp;
    p.hp = Math.min(this.st.maxHp, p.hp + n * (quiet ? 1 : this.st.heal));
    if (!quiet && p.hp - before >= 1) this.fx.healed(p.hp - before);
  }

  addGold(n, raw) {
    const g = raw ? n : n * this.st.gold * this.rewardMult;
    this.gold += g;
    this.tally.goldFound += g;
  }

  gainXp(n) {
    this.xp += n * this.st.xp * (this.env.xp || 1);
    while (this.xp >= xpNeed(this.level)) { this.xp -= xpNeed(this.level); this.levelUp(); }
  }

  relicDmg(k) { return k * (9 + this.level * 3.4 + this.stage * 14) * this.st.dmg; }

  /* ---------- blázni ---------- */

  buildGrid() {
    const n = Math.ceil(this.map.px / CELL) + 1;
    if (!this.head || this.gridN !== n) { this.gridN = n; this.head = new Int32Array(n * n); }
    if (!this.next || this.next.length < this.foes.length) this.next = new Int32Array(Math.max(512, this.foes.length * 2));
    this.head.fill(-1);
    this.gridLen = this.foes.length;
    for (let i = 0; i < this.foes.length; i++) {
      const e = this.foes[i];
      const c = clamp(Math.floor(e.y / CELL), 0, n - 1) * n + clamp(Math.floor(e.x / CELL), 0, n - 1);
      this.next[i] = this.head[c];
      this.head[c] = i;
    }
  }

  /** Zavolá cb pro každého živého blázna v kruhu. cb může vrátit true pro konec. */
  near(x, y, r, cb) {
    const n = this.gridN, pad = r + 46;
    const x0 = clamp(Math.floor((x - pad) / CELL), 0, n - 1), x1 = clamp(Math.floor((x + pad) / CELL), 0, n - 1);
    const y0 = clamp(Math.floor((y - pad) / CELL), 0, n - 1), y1 = clamp(Math.floor((y + pad) / CELL), 0, n - 1);
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
      for (let i = this.head[cy * n + cx]; i >= 0; i = this.next[i]) {
        const e = this.foes[i];
        if (e.dead || e.hidden) continue;
        const dx = e.x - x, dy = e.y - y, rr = r + e.r;
        if (dx * dx + dy * dy < rr * rr && cb(e, dx, dy)) return;
      }
    }
  }

  nearest(x, y, max, skip) {
    let best = null, bd = max * max;
    for (const e of this.foes) {
      if (e.dead || e.hidden || (skip && skip.has(e.id))) continue;
      const dx = e.x - x, dy = e.y - y, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }

  randomFoe(max) {
    const p = this.p, list = [];
    for (const e of this.foes) if (!e.dead && !e.hidden && hypot(e.x - p.x, e.y - p.y) < max) list.push(e);
    return list.length ? this.rng.pick(list) : null;
  }

  shove(e, a, force) {
    if (!force || e.boss) return;
    const k = e.d.heavy || e.mini ? 0.3 : e.elite ? 0.5 : 1;
    e.kx += Math.cos(a) * force * k;
    e.ky += Math.sin(a) * force * k;
  }

  stun(e, t, sleeping) {
    const k = e.boss ? 0.15 : e.mini ? 0.3 : e.elite ? 0.6 : 1;
    e.stun = Math.max(e.stun, t * k);
    if (sleeping) e.asleep = Math.max(e.asleep, t * k);
  }

  /** Zásah zbraní: k násobí účinek, a = směr odhození. */
  hit(e, w, k = 1, a = null) {
    if (e.dead || e.hidden) return;
    const s = w.s, f = w.flags, p = this.p;
    let d = s.dmg * k;
    if (f.moving && p.moving) d *= 1 + f.moving;
    if (f.exec && !e.boss && !e.mini && e.hp - d < e.max * f.exec) d = Math.max(d, e.hp + 1);
    const crit = this.rng.chance(s.crit);
    if (crit) d *= this.st.critDmg;
    const res = e.d.resist && e.d.resist[w.d.tag];
    if (res) d *= res;
    if (w.d.electric && e.wet > 0) d *= 1.6;
    const angle = a === null ? null : f.pull ? a + Math.PI : a;
    const x = e.x, y = e.y;
    const killed = this.harm(e, d, { w, crit, a: angle, kb: s.kb * (f.pull ? 0.8 : 1) });
    const q = w.status, sk = this.st.status;
    if (!killed) {
      if (q.sleep) this.lull(e, q.sleep * sk * Math.min(1, k + 0.2));
      if (q.wet) e.wet = Math.max(e.wet, q.wet);
      if (q.sticky) e.sticky = Math.max(e.sticky, q.sticky * sk);
      if (q.tickle) e.tickle = Math.max(e.tickle, q.tickle * sk);
      if (q.hot) { e.hot = 3; e.hotDps = Math.max(e.hotDps, s.dmg * q.hot * sk); }
      if (this.has.feather && this.rng.chance(0.12)) e.tickle = Math.max(e.tickle, 3 * sk);
      if (crit && this.has.critstun) this.stun(e, 0.5);
    } else {
      if (f.killGold && this.rng.chance(f.killGold)) this.drop('gold', x, y, 1);
      if (f.killXp && this.rng.chance(f.killXp)) this.drop('xp', x, y, 2);
      if (f.killBoom) this.blast(x, y, f.killBoom, 0, { raw: s.dmg * 0.7, w, look: 'paper' });
      if (f.puddle && this.rng.chance(0.5)) this.zones.push({ own: 'me', kind: 'glue', x, y, r: 40, life: 3, tick: 0.5, t: 0, w, k: 0.25, delay: 0, age: 0 });
    }
    if (f.chain) this.spark(e.x, e.y, f.chain, 130, d * 0.4, new Set([e.id]), w);
  }

  lull(e, amount) {
    if (e.asleep > 0) return;
    e.sleep += amount * (e.boss ? 0.12 : e.mini ? 0.25 : 1);
    if (e.sleep >= 100) { e.sleep = 0; this.stun(e, 2.4, true); this.fx.text(e.x, e.y - 50, 'Zzz'); }
  }

  /** Konečné uplatnění účinku. Vrací true, když byl blázen chycen. */
  harm(e, d, { w = null, crit = false, a = null, kb = 0, quiet = false } = {}) {
    if (e.dead || e.hidden) return false;
    if (e.tickle > 0) d *= 1.25;
    if (e.asleep > 0 || this.hazeT > 0) d *= 1.6 + (this.has.teddy ? 0.4 : 0);
    if (e.boss || e.mini || e.elite) d *= this.st.bossDmg;
    if (this.has.coldcoffee && this.p.hp < this.st.maxHp * 0.5) d *= 1.3;
    if (this.has.streak) d *= 1 + Math.min(0.4, this.has.streak.t * 0.02);
    e.hp -= d;
    e.flash = 0.09;
    if (w) w.done += d;
    if (a !== null) this.shove(e, a, kb);
    if (!quiet) this.fx.num(e, d, crit);
    if (e.hp > 0) return false;
    this.capture(e, w);
    return true;
  }

  capture(e, w) {
    e.dead = true;
    const p = this.p;
    this.kills[e.t] = (this.kills[e.t] || 0) + 1;
    this.tally.caught++;
    this.combo++;
    this.comboT = 2.6;
    this.tally.bestCombo = Math.max(this.tally.bestCombo, this.combo);
    const step = COMBOS[this.comboStep];
    if (step && this.combo >= step[0]) { this.comboStep++; this.fx.combo(this.combo, step[1]); }
    p.ult = Math.min(ULT_MAX, p.ult + 0.42 * this.st.ult * (this.env.ult || 1));
    this.fx.capture(e, w);

    const big = e.boss || e.mini;
    let xp = e.xp * (e.elite ? 9 : 1);
    if (big) {
      for (let i = 0; i < 16; i++) this.drop('xp', e.x, e.y, 4 + this.stage * 5);
      for (let i = 0; i < (e.boss ? 16 : 8); i++) this.drop('gold', e.x, e.y, 4 + this.stage * 2);
      for (let i = 0; i < (e.boss ? 4 : 1); i++) this.drop('stamp', e.x, e.y, 1);
    } else if (xp >= 1 || this.rng.chance(xp)) this.drop('xp', e.x, e.y, Math.max(1, xp));
    if (e.elite) { this.drop('stamp', e.x, e.y, 1); this.drop('coffee', e.x, e.y, 1); for (let i = 0; i < 4; i++) this.drop('gold', e.x, e.y, 2 + this.stage); }
    if (e.d.loot) for (let i = 0; i < e.d.loot; i++) this.drop('gold', e.x, e.y, 2 + this.stage);
    if (!big) {
      if (this.rng.chance(0.05)) this.drop('gold', e.x, e.y, 1 + Math.floor(this.stage / 2));
      if (this.rng.chance(0.0045)) this.drop('coffee', e.x, e.y, 1);
      if (this.rng.chance(0.0011)) this.drop(this.rng.pick(['vac', 'clock']), e.x, e.y, 1);
    }
    if (e.d.split && !e.half) for (let i = 0; i < e.d.split.n; i++) {
      const c = spawnFoe(this, e.d.split.type, e.x + (i ? 22 : -22), e.y);
      if (c) this.shove(c, i ? 0 : Math.PI, 260);
    }
    if (this.st.killHeal) p.hp = Math.min(this.st.maxHp, p.hp + this.st.killHeal);
    if (this.has.fishheal && this.rng.chance(0.03)) this.heal(3);
    if (this.has.bell && ++this.has.bell.n >= 50) {
      this.has.bell.n = 0;
      let top = null;
      for (const f of this.foes) if (!f.dead && !f.hidden && hypot(f.x - p.x, f.y - p.y) < 700 && (!top || f.hp > top.hp)) top = f;
      if (top) this.blast(top.x, top.y, 90, 7, { look: 'stamp' });
    }
    if (this.rng.chance(0.006)) this.fx.say(this.rng.pick(e.d.animal ? GODIAS.cat : GODIAS.catch));
    if (big) this.bossDown(e);
  }

  /** Výbuch kolem bodu. k = násobek nálezového účinku, raw = přesná hodnota. */
  blast(x, y, r, k, { kb = 120, raw = 0, w = null, look = 'puff' } = {}) {
    const d = raw || this.relicDmg(k);
    this.fx.blast(x, y, r, look);
    this.near(x, y, r, (e, dx, dy) => { this.harm(e, d, { w, a: Math.atan2(dy, dx), kb }); });
  }

  /** Řetězový výboj. */
  spark(x, y, n, reach, d, seen, w) {
    const path = [[x, y]];
    let cx = x, cy = y;
    for (let i = 0; i < n; i++) {
      const e = this.nearest(cx, cy, reach, seen);
      if (!e) break;
      seen.add(e.id);
      path.push([e.x, e.y - e.r]);
      cx = e.x; cy = e.y;
      this.harm(e, d * (e.wet > 0 ? 1.6 : 1), { w });
    }
    if (path.length > 1) this.fx.bolt(path);
  }

  sweep() {
    let j = 0;
    for (let i = 0; i < this.foes.length; i++) if (!this.foes[i].dead) this.foes[j++] = this.foes[i];
    this.foes.length = j;
    this.buildGrid();
  }

  /* ---------- dozorčí směny: kdo a kdy přijde ---------- */

  pickType() {
    const pool = this.biome.foes.filter((f) => f[2] <= this.stage);
    return this.rng.weighted(pool, (f) => f[1] * (f[2] === this.stage && this.stage > 0 ? 1.4 : 1))[0];
  }

  edgeSpot() {
    return this.map.spot(this.rng, this.p.x, this.p.y, 700, 900) || this.map.spot(this.rng, this.p.x, this.p.y, 480, 1200);
  }

  direct(dt) {
    const { sd, t } = this;
    const cap = Math.min(310, 210 + this.stage * 25 + this.hazard * 6);
    const k = clamp(t / sd.dur, 0, 1);
    let rate = (sd.rate[0] + (sd.rate[1] - sd.rate[0]) * k) * this.hz.spawn * (this.env.spawn || 1);
    if (this.phase === 'boss') rate *= 0.45;
    if (this.phase === 'leave') rate *= 1.25 + Math.min(1.5, this.ambulance ? this.ambulance.t / 40 : 0);
    this.spawnAcc += rate * dt;
    while (this.spawnAcc >= 1) {
      this.spawnAcc--;
      if (this.foes.length >= cap) continue;
      const s = this.edgeSpot();
      if (s) spawnFoe(this, this.pickType(), s.x, s.y);
    }
    if (this.phase === 'hunt') {
      if (this.hordes.length && t > this.hordes[0]) { this.hordes.shift(); this.horde(); }
      if (this.elites.length && t > Math.min(...this.elites)) {
        this.elites.splice(this.elites.indexOf(Math.min(...this.elites)), 1);
        const s = this.edgeSpot();
        if (s) { const e = spawnFoe(this, this.pickType(), s.x, s.y, { elite: true }); if (e) this.fx.toast(`Zapeklitý případ: ${e.d.name}`); }
      }
      if (this.thieves.length && t > Math.min(...this.thieves)) {
        this.thieves.splice(this.thieves.indexOf(Math.min(...this.thieves)), 1);
        const s = this.map.spot(this.rng, this.p.x, this.p.y, 300, 520);
        if (s) { spawnFoe(this, 'zlodej', s.x, s.y); this.fx.toast('Někdo tu cinká lžičkami! Chyť ho!'); this.fx.sfx('thief'); }
      }
      if (t > sd.dur) this.callBoss();
    }
  }

  horde() {
    const pool = this.biome.foes.filter((f) => f[2] <= this.stage && (FOES[f[0]].hp < 50));
    const type = this.rng.pick(pool)[0];
    const n = Math.round((11 + this.stage * 5) * this.hz.spawn);
    const a = this.rng.range(0, TAU);
    for (let i = 0; i < n; i++) {
      const b = a + ((i / n) - 0.5) * 2.2, d = 720 + this.rng.range(0, 130);
      let x = this.p.x + Math.cos(b) * d, y = this.p.y + Math.sin(b) * d;
      if (this.map.reach(x, y) < 0) { const s = this.edgeSpot(); if (!s) continue; x = s.x; y = s.y; }
      spawnFoe(this, type, x, y);
    }
    this.fx.toast(`Hromadný útěk: ${FOES[type].name} ×${n}`);
    this.fx.sfx('horde');
  }

  callBoss() {
    this.phase = 'boss';
    const last = this.stage === STAGES.length - 1;
    if (!last) {
      this.usedMini = this.usedMini || [];
      const id = this.rng.pick(MINIBOSS_IDS.filter((x) => !this.usedMini.includes(x)));
      this.usedMini.push(id);
      this.boss = spawnBoss(this, id, MINIBOSSES[id], false);
    } else this.boss = spawnBoss(this, this.biome.boss, BOSSES[this.biome.boss], true);
    this.fx.boss(this.boss);
    this.fx.say(this.rng.pick(GODIAS.boss));
  }

  bossDown(e) {
    if (e.boss) this.tally.bosses++; else this.tally.minis++;
    if (e !== this.boss) return;
    this.boss = null;
    this.phase = 'leave';
    this.foeShots = [];
    this.rings = [];
    this.zones = this.zones.filter((z) => z.own === 'me');
    for (const q of this.pickups) q.pull = true;
    if (e.boss) this.slippers += this.hazard >= 3 ? 2 : 1;
    const s = this.map.spot(this.rng, this.p.x, this.p.y, 420, 760) || { x: this.p.x + 120, y: this.p.y };
    this.map.clear(s.x, s.y, 80);
    this.ambulance = { x: s.x, y: s.y, t: 0, landed: false };
    this.fx.bossDown(e);
    this.fx.say(this.rng.pick(GODIAS.ambulance));
  }

  /* ---------- věci na zemi ---------- */

  drop(k, x, y, v) {
    if (k === 'coffee' && this.env.noHeal) { k = 'gold'; v = 3; }
    if (k === 'xp' && this.pickups.length >= MAX_PICKUPS) {
      const list = this.pickups;
      const o = list[this.rng.int(0, list.length - 1)];
      if (o.k === 'xp') { o.v += v; return; }
    }
    const a = this.rng.range(0, TAU), s = this.rng.range(30, 130);
    this.pickups.push({ k, v, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, age: 0, pull: false });
  }

  updatePickups(dt) {
    const p = this.p, list = this.pickups;
    const reach = this.st.magnet;
    let j = 0;
    for (let i = 0; i < list.length; i++) {
      const o = list[i];
      o.age += dt;
      const dx = p.x - o.x, dy = p.y - o.y, d = hypot(dx, dy) || 1;
      if (!o.pull && o.age > 0.25 && d < reach) o.pull = true;
      if (o.pull) {
        const s = 260 + o.age * 120 + Math.max(0, 600 - d) * 0.8;
        o.x += (dx / d) * s * dt; o.y += (dy / d) * s * dt;
        if (d < 22 + s * dt) { this.take(o); continue; }
      } else if (o.vx || o.vy) {
        const nx = o.x + o.vx * dt, ny = o.y + o.vy * dt;
        if (!this.map.solidAt(nx, o.y)) o.x = nx;
        if (!this.map.solidAt(o.x, ny)) o.y = ny;
        o.vx *= 1 - 6 * dt; o.vy *= 1 - 6 * dt;
        if (Math.abs(o.vx) + Math.abs(o.vy) < 4) o.vx = o.vy = 0;
      }
      list[j++] = o;
    }
    list.length = j;
  }

  take(o) {
    if (o.k === 'xp') { this.gainXp(o.v); this.fx.sfx('xp'); }
    else if (o.k === 'gold') {
      this.addGold(o.v);
      this.fx.sfx('gold');
      if (this.has.goldrush) this.p.boost = Math.min(0.35, this.p.boost + 0.12);
      if (this.rng.chance(0.015)) this.fx.say(this.rng.pick(GODIAS.gold));
    } else if (o.k === 'stamp') { this.stamps += o.v; this.fx.sfx('stamp'); this.fx.text(this.p.x, this.p.y - 64, '+razítko'); }
    else if (o.k === 'coffee') {
      this.tally.coffee++;
      this.heal(18 + this.st.maxHp * 0.08);
      this.fx.sfx('heal');
      if (this.has.coffeeboom) this.blast(this.p.x, this.p.y, 170, 4, { look: 'steam' });
    } else if (o.k === 'vac') { for (const q of this.pickups) q.pull = true; this.fx.toast('Vysavač! Všechno míří ke Godiasovi.'); this.fx.sfx('vac'); }
    else if (o.k === 'clock') {
      this.fx.toast('Budíček! Celá chodba leží.');
      this.fx.sfx('alarm');
      this.near(this.p.x, this.p.y, 760, (e) => { this.stun(e, 3, true); this.harm(e, this.relicDmg(4), {}); });
    }
  }

  /* ---------- úkoly, zásilka, sanitka ---------- */

  updateEvents(dt) {
    const p = this.p, ob = this.objective;
    if (!ob.done) {
      for (const o of ob.items) {
        if (o.done) continue;
        const dx = p.x - o.x, dy = p.y - o.y, d = hypot(dx, dy) || 1;
        if (ob.def.kind === 'chase') {
          if (d < 260) { o.vx += (-dx / d) * 900 * dt; o.vy += (-dy / d) * 900 * dt; }
          const v = hypot(o.vx, o.vy), cap = 178;
          if (v > cap) { o.vx *= cap / v; o.vy *= cap / v; }
          o.vx *= 1 - 1.6 * dt; o.vy *= 1 - 1.6 * dt;
          const b = this.map.move(o, o.vx * dt, o.vy * dt, 10);
          if (b) { const a = this.rng.range(0, TAU); o.vx = Math.cos(a) * 170; o.vy = Math.sin(a) * 170; }
          if (d < 34) o.done = true;
        } else if (ob.def.kind === 'collect') { if (d < 40) o.done = true; }
        else if (d < 78) { o.prog += dt; if (o.prog >= ob.def.time) o.done = true; }
        else o.prog = Math.max(0, o.prog - dt * 0.4);
        if (o.done) { ob.have++; this.fx.sfx('objective'); this.fx.text(o.x, o.y - 40, `${ob.have}/${ob.need}`); }
      }
      if (ob.have >= ob.need) {
        ob.done = true;
        this.tally.objectives++;
        this.stamps += 1 + (this.hazard >= 3 ? 1 : 0);
        this.addGold(16 + this.stage * 8);
        this.queue.push({ type: 'level', level: 0, cards: null, min: 1, bonus: 'Odměna za úkol' });
        this.fx.toast(`Úkol splněn: ${ob.def.name}`);
      }
    }

    if (!this.supply && this.t > this.supplyAt && this.phase === 'hunt') {
      const s = this.map.spot(this.rng, p.x, p.y, 320, 620);
      if (s) {
        this.map.clear(s.x, s.y, 60);
        this.supply = { x: s.x, y: s.y, t: 0, prog: 0, need: 4.5, done: false };
        this.fx.toast('Přišla zásilka od maminky! Postůj u ní, než ji rozbalíš.');
        this.fx.sfx('supply');
      }
    }
    const sp = this.supply;
    if (sp && !sp.done) {
      sp.t += dt;
      if (hypot(p.x - sp.x, p.y - sp.y) < 95) sp.prog += dt; else sp.prog = Math.max(0, sp.prog - dt * 0.35);
      if (sp.prog >= sp.need) {
        sp.done = true;
        this.queue.push({ type: 'relic', cards: null });
        this.fx.say(this.rng.pick(GODIAS.relic));
      }
    }

    const am = this.ambulance;
    if (am) {
      am.t += dt;
      if (!am.landed && am.t > 2.2) { am.landed = true; this.fx.sfx('ambulance'); this.fx.shake(7); }
      if (am.landed && hypot(p.x - am.x, p.y - am.y) < 74) this.clearStage();
    }
  }

  clearStage() {
    this.tally.stages++;
    if (this.stageHurt === 0) this.tally.flawless++;
    for (const o of this.pickups) if (o.k === 'gold') this.addGold(o.v); else if (o.k === 'stamp') this.stamps += o.v; else if (o.k === 'xp') this.gainXp(o.v);
    this.pickups.length = 0;
    this.addGold(22 + this.stage * 16);
    this.stamps += Math.round((this.stage === 3 ? 3 : 1) * this.hz.stamps);
    this.ambulance = null;
    this.heal(this.st.maxHp * 0.15, true);
    this.foes.length = 0;
    this.buildGrid();
    this.fx.event('stageclear', this.stage);
    if (this.stage >= STAGES.length - 1) this.finish(true);
    else this.openShop();
  }

  updateRelics(dt) {
    const h = this.has, p = this.p;
    if (this.hazeT > 0) this.hazeT -= dt;
    if (h.mirror && h.mirror.t > 0) h.mirror.t -= dt;
    if (h.streak) { if (p.moving) h.streak.t += dt; }
    if (h.alarm && (h.alarm.t += dt) > 15) {
      h.alarm.t = 0;
      this.near(p.x, p.y, 260, (e) => this.stun(e, 1.6));
      this.fx.ring(p.x, p.y, 260, '#ffd24a');
      this.fx.sfx('alarm');
    }
    if (h.photo && (h.photo.t += dt) > 0.4) { h.photo.t = 0; this.near(p.x, p.y, 700, (e) => { e.photo = 0.5; }); }
    if (h.lamp && (h.lamp.t += dt) > 0.6) { h.lamp.t = 0; this.near(p.x, p.y, 95, (e) => { this.harm(e, this.relicDmg(0.35), { quiet: true }); }); }
    if (h.cat && (h.cat.t += dt) > 2.6) {
      h.cat.t = 0;
      const e = this.nearest(p.x, p.y, 240);
      if (e) { this.harm(e, this.relicDmg(2.4), { crit: true }); this.fx.burst('claw', e.x, e.y - 16, 1); }
    }
    if (h.mouse && (h.mouse.t += dt) > 0.7) {
      h.mouse.t = 0;
      const o = this.pickups.find((q) => q.k === 'xp' && !q.pull);
      if (o) o.pull = true;
    }
    if (h.wheel && (h.wheel.t += dt) > 20) {
      h.wheel.t = 0;
      const r = this.rng.int(0, 2);
      if (r === 0) this.drop('coffee', p.x + 60, p.y, 1);
      else if (r === 1) for (let i = 0; i < 8; i++) this.drop('xp', p.x + 40, p.y, 2 + this.stage * 2);
      else this.blast(p.x, p.y, 210, 5, { look: 'puff', kb: 260 });
      this.fx.toast(['Kolo: kafe!', 'Kolo: lentilky!', 'Kolo: rána!'][r]);
    }
  }

  finish(win) {
    if (this.over) return;
    if (win) this.addGold(70);
    this.over = {
      win, biome: this.biomeId, hazard: this.hazard, cls: this.clsId, stage: this.stage, time: this.time, level: this.level,
      gold: Math.round(this.gold), stamps: Math.round(this.stamps), slippers: this.slippers,
      kills: this.kills, ...this.tally, goldFound: Math.round(this.tally.goldFound),
      classXp: Math.round((this.time / 9 + this.tally.stages * 22 + (win ? 60 : 0)) * (1 + (this.hazard - 1) * 0.35)),
      weapons: this.weapons.map((w) => ({ id: w.id, lvl: w.lvl, done: w.done, ocs: w.ocs.slice() }))
    };
    this.fx.event('over', win);
  }

  giveUp() { this.queue.length = 0; this.finish(false); }
}

export { WALL, WEAPON_IDS };
