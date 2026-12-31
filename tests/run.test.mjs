import test from 'node:test';
import assert from 'node:assert/strict';
import { Run, xpNeed } from '../js/game/run.js';
import { GameMap, TILE } from '../js/game/map.js';
import { spawnFoe, spawnBoss, updateFoeStuff } from '../js/game/foes.js';
import { play } from '../tools/bot.mjs';
import { Rng } from '../js/core/util.js';
import { FOES, BOSSES, MINIBOSSES } from '../js/data/foes.js';
import { RELICS } from '../js/data/relics.js';
import { BIOME_IDS, MUTATOR_IDS, MUTATORS } from '../js/data/biomes.js';
import { sane } from './helpers.mjs';

const calm = (o = {}) => new Run({ biome: 'prijem', weapons: { sitka: 0, kazajka: 0, radio: 0 }, seed: 5, ...o });

test('stejný seed dá stejnou směnu', () => {
  const a = calm(), b = calm();
  play(a, { maxTime: 60 }); play(b, { maxTime: 60 });
  assert.equal(a.tally.caught, b.tally.caught);
  assert.equal(a.p.x, b.p.x);
});

test('mapa: střed je volný, okraj pevný, skoro vše dosažitelné', () => {
  for (const layout of ['rooms', 'blobs', 'caves']) for (let seed = 1; seed < 12; seed++) {
    const m = new GameMap(layout, new Rng(seed));
    const c = (m.cx + 0.5) * TILE;
    assert.equal(m.solidAt(c, c), false);
    for (let i = 0; i < m.w; i++) assert.ok(m.at(i, 0) === 2 && m.at(0, i) === 2 && m.at(m.w - 1, i) === 2);
    m.flow(c, c);
    let floor = 0, reach = 0;
    for (let i = 0; i < m.tile.length; i++) if (m.tile[i] === 0) { floor++; if (m.dist[i] >= 0) reach++; }
    assert.ok(reach / floor > 0.6, `${layout} ${seed}: dosažitelné jen ${(reach / floor * 100).toFixed(0)} %`);
  }
});

test('Godias neprojde pevným okrajem ani skluzem', () => {
  const run = calm({ base: { maxHp: 1e6, speed: 2 } });
  run.input.x = 1;
  for (let i = 0; i < 2400; i++) { run.queue.length = 0; run.input.dash = i % 20 === 0; run.step(1 / 60); }
  assert.ok(run.p.x < run.map.px - TILE && run.p.x > TILE);
  assert.ok(run.tally.walls > 0, 'cestou nic nezboural');
});

test('každý druh blázna přežije 12 sekund bez chyby', () => {
  for (const id in FOES) {
    const run = calm({ base: { maxHp: 1e7 } });
    for (let i = 0; i < 8; i++) { const s = run.map.spot(run.rng, run.p.x, run.p.y, 130, 330); if (s) spawnFoe(run, id, s.x, s.y, { elite: i === 0 }); }
    for (let i = 0; i < 360; i++) { run.queue.length = 0; run.input.x = Math.sin(i / 40); run.input.y = Math.cos(i / 55); run.step(1 / 30); }
    sane(run);
  }
});

test('každý boss provede všechny útoky i druhou fázi a zavolá sanitku', () => {
  for (const [id, def] of [...Object.entries(MINIBOSSES), ...Object.entries(BOSSES)]) {
    const run = calm({ base: { maxHp: 1e8 }, hazard: 3 });
    run.phase = 'boss';
    const boss = !!BOSSES[id];
    const e = run.boss = spawnBoss(run, id, def, boss);
    e.hp = e.max = 1e9;
    const seen = new Set();
    for (let i = 0; i < 60 * 45; i++) {
      run.queue.length = 0;
      if (i === 60 * 20) e.hp = e.max * 0.4;
      if (e.ai.act) seen.add(e.ai.act);
      run.input.x = Math.sin(i / 60); run.input.y = Math.cos(i / 80);
      run.step(1 / 60);
    }
    for (const a of def.attacks) assert.ok(seen.has(a), `${id}: útok ${a.do} neproběhl`);
    sane(run);
    e.hidden = false;
    run.harm(e, 1e12, {});
    assert.equal(run.phase, 'leave', id);
    assert.ok(run.ambulance);
  }
});

test('všechny nálezy najednou nic nerozbijí', () => {
  const run = calm({ base: { maxHp: 5000 } });
  for (const r of RELICS) run.giveRelic(r.id);
  assert.equal(run.relics.length, RELICS.length);
  assert.equal(run.relicCards().length, 0);
  run.queue.push({ type: 'relic', cards: run.relicCards() });
  play(run, { maxTime: 150 });
  assert.ok(run.time >= 150 || run.over, 'prázdná nabídka nálezů zablokovala směnu');
  sane(run);
});

test('komplikace se dají zapnout na každém patře', () => {
  for (const id of MUTATOR_IDS) {
    const run = calm({ base: { maxHp: 1e6 } });
    run.mutators = [id];
    Object.assign(run.env, MUTATORS[id].env);
    play(run, { maxTime: 25 });
    sane(run);
  }
});

test('volby: přehození, vyškrtnutí, přeskočení a neplatný výběr', () => {
  const run = calm({ base: { reroll: 2, banish: 1 } });
  run.levelUp();
  assert.equal(run.pending().cards.length, 3);
  assert.equal(run.choose(9), false);
  assert.equal(run.queue.length, 1);
  const r = run.rerolls;
  assert.ok(run.reroll());
  assert.equal(run.rerolls, r - 1);
  const key = run.cardKey(run.pending().cards[0]);
  assert.ok(run.banish(0));
  assert.ok(run.banned.has(key));
  assert.ok(run.pending().cards.every((c) => run.cardKey(c) !== key));
  assert.ok(run.skip());
  assert.equal(run.pending(), null);
  assert.ok(run.gold > 0);
});

test('čas během výběru karty stojí', () => {
  const run = calm();
  run.levelUp();
  const t = run.time;
  run.step(1 / 60);
  assert.equal(run.time, t);
});

test('zkušenosti přes víc úrovní naráz nic neztratí', () => {
  const run = calm();
  const total = xpNeed(1) + xpNeed(2) + xpNeed(3) + 2;
  run.gainXp(total);
  assert.equal(run.level, 4);
  assert.equal(run.xp, 2);
  assert.equal(run.queue.length, 3);
});

test('vstání z podlahy se spotřebuje a pak směna končí', () => {
  const run = calm({ base: { revive: 1 } });
  run.p.inv = 0; run.hurt(1e9);
  assert.equal(run.over, null);
  assert.equal(run.p.revives, 0);
  run.p.inv = 0; run.hurt(1e9);
  assert.equal(run.over.win, false);
});

test('automat: nákup strhne cenu, nejde dvakrát a odchod spustí další patro', () => {
  const run = calm();
  run.gold = 5000;
  run.openShop();
  const q = run.pending();
  const before = run.gold, cost = q.items[0].cost;
  assert.ok(run.buy(0));
  if (!q.items[0].it.lottery) assert.equal(run.gold, before - cost);
  assert.equal(run.buy(0), null);
  run.queue = [q];
  run.leaveShop();
  assert.equal(run.stage, 1);
});

test('celé směny ve všech pavilonech doběhnou', () => {
  for (const biome of BIOME_IDS) {
    const run = new Run({ biome, base: { dmg: 8, maxHp: 4000, armor: 60, regen: 20 }, weapons: { sitka: 5, kazajka: 5, polstar: 5, radio: 5, pes: 5, svetr: 5 }, seed: 11 });
    const over = play(run, { maxTime: 1400 });
    assert.ok(over && over.win, `${biome}: směna nedoběhla k výhře`);
    assert.equal(over.stages, 4);
    assert.ok(over.slippers >= 1);
    sane(run);
  }
});

test('víc povýšení naráz nenabídne zbraň ani nález, který už Godias má', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const run = calm({ seed });
    run.gainXp(900);
    for (let i = 0; i < 4; i++) run.queue.push({ type: 'relic', cards: null });
    for (let g = 0; run.pending() && g < 80; g++) run.choose(0);
    const ids = run.weapons.map((w) => w.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(ids.length > 1 && ids.length <= 4);
    assert.equal(run.relics.length, 4);
  }
});

test('velká vizita přidá přesně 60 % účinku', () => {
  const run = calm();
  const hurt = (o) => { const e = run.foes[0]; Object.assign(e, { hp: 1e6, max: 1e6, asleep: 0, tickle: 0, elite: false }, o); run.harm(e, 100); return Math.round(1e6 - e.hp); };
  assert.equal(hurt({}), 100);
  assert.equal(hurt({ asleep: 2 }), 160);
  run.hazeT = 6;
  assert.equal(hurt({ asleep: 2 }), 160);
});

test('boss dodělaný odvetou uprostřed zásahu nerozbije střely ani vlny', () => {
  for (const kind of ['foeShots', 'rings']) {
    const run = calm();
    run.giveRelic(RELICS.find((r) => r.flag === 'beans').id);
    run.foes.length = 0;
    run.callBoss();
    Object.assign(run.boss, { x: run.p.x + 60, y: run.p.y, hp: 1 });
    run.buildGrid();
    run.p.inv = 0;
    const far = { x: run.p.x + 5, y: run.p.y - 300, vx: 0, vy: 0, life: 9, spin: 0, r: 6, dmg: 5, v: 0, max: 999, hit: false }, near = { ...far, x: run.p.x, y: run.p.y - 12 };
    run.map.clear(far.x, far.y, 40);
    if (kind === 'rings') Object.assign(near, { x: run.p.x + 100, r: 100 });
    run[kind].push(far, { ...far }, near);
    updateFoeStuff(run, 1 / 60);
    assert.equal(run.phase, 'leave', kind);
    run.queue.length = 0;
    for (let i = 0; i < 5; i++) run.step(1 / 60);
    assert.ok(run[kind].every(Boolean));
  }
});
