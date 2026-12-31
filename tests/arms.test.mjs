import test from 'node:test';
import assert from 'node:assert/strict';
import { Run } from '../js/game/run.js';
import { updateShots } from '../js/game/arms.js';
import { WEAPONS } from '../js/data/weapons.js';
import { CLASSES } from '../js/data/classes.js';
import { spawnFoe } from '../js/game/foes.js';
import { drive, decide } from '../tools/bot.mjs';
import { addMods } from '../js/core/util.js';
import { sane } from './helpers.mjs';

function arena(weapon, ocs = []) {
  const run = new Run({ biome: 'prijem', weapons: { sitka: 0 }, base: { maxHp: 1e6 }, seed: 42 });
  run.weapons.length = 0;
  const w = run.giveWeapon(weapon);
  for (const id of ocs) {
    const o = w.d.ocs.find((x) => x.id === id);
    w.ocs.push(id);
    addMods(w.mods, o.mods);
    addMods(w.flags, Object.fromEntries(Object.entries(o.flags).map(([k, v]) => [k, +v])));
  }
  run.recalc();
  return run;
}

function fight(run, seconds) {
  for (let i = 0; i < seconds * 30; i++) {
    if (i % 12 === 0 && run.foes.length < 70) { const s = run.map.spot(run.rng, run.p.x, run.p.y, 90, 260); if (s) spawnFoe(run, 'pyzamak', s.x, s.y); }
    let g = 0;
    while (run.queue.length && g++ < 50) { run.queue.shift(); }
    drive(run, 0.6);
    run.step(1 / 30);
  }
  sane(run);
}

for (const id in WEAPONS) {
  test(`${id}: základ chytá a každá úprava funguje`, () => {
    const plain = arena(id);
    fight(plain, 16);
    assert.ok(plain.weapons[0].done > 0, `${id} nic nezasáhla`);
    for (const o of WEAPONS[id].ocs) {
      const run = arena(id, [o.id]);
      fight(run, 9);
      assert.ok(run.weapons[0].done > 0, `${id} + ${o.id} nic nezasáhla`);
    }
    const all = arena(id, WEAPONS[id].ocs.map((o) => o.id));
    fight(all, 10);
    assert.ok(all.weapons[0].done > 0);
  });
}

test('každá velká akce proběhne a vybije se', () => {
  for (const cls in CLASSES) {
    const run = new Run({ biome: 'zahrada', cls, weapons: { sitka: 0, kazajka: 0 }, base: { maxHp: 1e5 }, seed: 7 });
    let g = 0;
    while (run.queue.length && g++ < 50) decide(run);
    for (let i = 0; i < 25; i++) { const s = run.map.spot(run.rng, run.p.x, run.p.y, 80, 300); if (s) spawnFoe(run, 'pyzamak', s.x, s.y); }
    run.buildGrid();
    run.p.ult = 100;
    run.input.ult = true;
    for (let i = 0; i < 240; i++) { run.queue.length = 0; run.step(1 / 30); }
    assert.equal(run.tally.ults, 1, cls);
    assert.ok(run.p.ult < 100);
    sane(run);
  }
});

test('praskavá bublina praskne i po posledním zásahu', () => {
  const run = arena('bublifuk', ['prask']);
  run.foes.length = 0;
  let booms = 0;
  run.fx = new Proxy({}, { get: (_, k) => () => { if (k === 'blast') booms++; } });
  const s = run.map.spot(run.rng, run.p.x, run.p.y, 90, 200);
  const e = spawnFoe(run, 'pyzamak', s.x, s.y);
  e.hp = e.max = 1e6;
  run.buildGrid();
  run.shots.push({ kind: 'bubble', mode: 'bubble', w: run.weapons[0], k: 1, x: e.x, y: e.y, vx: 0, vy: 0, a: 0, r: 30, life: 3, age: 0, spin: 0, pierce: 1, hits: new Set(), homing: 0, finale: 80 });
  updateShots(run, 1 / 60);
  assert.equal(booms, 1);
});

test('čáp letí vždy jen jeden a holubi navíc ho posílí', () => {
  const one = arena('holubi', ['cap']).weapons[0], more = arena('holubi', ['cap', 'eskadra']).weapons[0];
  assert.equal(one.s.count, 1);
  assert.equal(more.s.count, 1);
  assert.ok(more.s.dmg > one.s.dmg * 2);
});
