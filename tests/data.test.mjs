import test from 'node:test';
import assert from 'node:assert/strict';
import { WEAPONS, WEAPON_STATS, TAGS } from '../js/data/weapons.js';
import { GEAR, GEAR_IDS, GEAR_MAX, TALENTS, gearCost, talentCost, serviceCost } from '../js/data/gear.js';
import { RELICS } from '../js/data/relics.js';
import { CLASSES } from '../js/data/classes.js';
import { FOES, MINIBOSSES, BOSSES, BOSS_LOOKS } from '../js/data/foes.js';
import { BIOMES, BIOME_IDS, hazardInfo } from '../js/data/biomes.js';
import { ACHIEVEMENTS, CONTRACTS, makeContract } from '../js/data/goals.js';
import { NURSE, VICTORY } from '../js/data/texts.js';
import { ULT_IDS } from '../js/game/arms.js';
import { freshSave, migrate, exportSave, importSave, loadoutMods, classLevel, canPay, pay, biomeUnlocked } from '../js/core/save.js';
import { Rng } from '../js/core/util.js';

globalThis.btoa ??= (s) => Buffer.from(s, 'binary').toString('base64');
globalThis.atob ??= (s) => Buffer.from(s, 'base64').toString('binary');

const unique = (list) => assert.equal(new Set(list).size, list.length);

test('zbraně mají platné obory, vylepšení a šest úprav', () => {
  for (const [id, w] of Object.entries(WEAPONS)) {
    assert.ok(TAGS[w.tag], id);
    for (const s of w.ups) assert.ok(WEAPON_STATS[s], `${id}: ${s}`);
    assert.equal(w.ocs.length, 6, id);
    unique(w.ocs.map((o) => o.id));
    assert.equal(w.ocs.filter((o) => o.wild).length, 3, id);
    for (const o of w.ocs) assert.ok(Object.keys(o.mods).length + Object.keys(o.flags).length > 0, `${id}.${o.id} nic nedělá`);
  }
});

test('výbava, školení a nálezy jsou úplné a ceny rostou', () => {
  for (const id of GEAR_IDS) {
    assert.equal(GEAR[id].tiers.length, GEAR_MAX);
    for (let t = 1; t < GEAR_MAX; t++) assert.ok(gearCost(id, t).gold > gearCost(id, t - 1).gold);
  }
  unique(TALENTS.map((t) => t.id));
  for (const t of TALENTS) for (let r = 1; r < t.max; r++) assert.ok(talentCost(t, r).gold > talentCost(t, r - 1).gold);
  for (let r = 1; r < 10; r++) assert.ok(serviceCost(r).gold > serviceCost(r - 1).gold);
  unique(RELICS.map((r) => r.id));
  for (const r of RELICS) assert.ok(Object.keys(r.mods).length || r.flag, r.id);
});

test('pavilony odkazují na existující blázny, bosse a texty', () => {
  for (const id of BIOME_IDS) {
    const b = BIOMES[id];
    assert.ok(BOSSES[b.boss]);
    assert.equal(NURSE[id].length, 4);
    assert.ok(VICTORY[id]);
    for (const [f] of b.foes) assert.ok(FOES[f], f);
    assert.ok(b.foes.filter((f) => f[2] === 0).length >= 3);
  }
  for (const m of [...Object.values(MINIBOSSES), ...Object.values(BOSSES)]) {
    assert.ok(FOES[m.base] || BOSS_LOOKS[m.base], m.name);
    for (const a of [...m.attacks, ...(m.phase2 || [])]) if (a.do === 'summon') assert.ok(FOES[a.type]);
  }
  for (const c of Object.values(CLASSES)) {
    assert.ok(c.start === null || WEAPONS[c.start]);
    assert.ok(c.ult.id === 'zachvat' || ULT_IDS.includes(c.ult.id));
  }
});

test('přesčasy rostou bez konce, ale zůstávají konečné', () => {
  for (let h = 2; h < 60; h++) {
    assert.ok(hazardInfo(h).hp > hazardInfo(h - 1).hp);
    assert.ok(Number.isFinite(hazardInfo(h).hp));
  }
});

test('nové uložení má platné bonusy a diplomy jdou spočítat', () => {
  const s = freshSave();
  for (const a of ACHIEVEMENTS) assert.ok(Number.isFinite(a.value(s)), a.id);
  unique(ACHIEVEMENTS.map((a) => a.id));
  assert.ok(biomeUnlocked(s, 'prijem') && !biomeUnlocked(s, 'mars'));
  for (const id in CLASSES) for (const v of Object.values(loadoutMods({ ...s, classes: { [id]: 500 } }, id))) assert.ok(Number.isFinite(v));
});

test('export a import zachovají postup i češtinu, nesmysl odmítnou', () => {
  const s = freshSave();
  s.gold = 1234; s.gear.plast = 4; s.last.biome = 'zahrada'; s.poznamka = 'žluťoučký';
  const back = importSave(exportSave(s));
  assert.equal(back.gold, 1234);
  assert.equal(back.gear.plast, 4);
  assert.throws(() => importSave('tohle neni ulozeni'));
  assert.throws(() => importSave(btoa('{"a":1}')));
});

test('poškozené uložení se opraví', () => {
  for (const bad of [null, 5, 'x', [], { gold: -5 }, { gold: NaN, weapons: null, contracts: {}, cls: 'nic', last: { biome: 'atlantida' } }]) {
    const s = migrate(bad);
    assert.ok(s.gold >= 0);
    assert.equal(s.cls, 'osetrovatel');
    assert.ok(Array.isArray(s.contracts));
    assert.ok('sitka' in s.weapons);
    assert.ok(BIOMES[s.last.biome]);
  }
});

test('placení neumožní dluh', () => {
  const s = freshSave();
  s.gold = 100;
  assert.equal(canPay(s, { gold: 101 }), false);
  assert.equal(pay(s, { gold: 60, stamps: 1 }), false);
  assert.equal(s.gold, 100);
  assert.equal(pay(s, { gold: 60 }), true);
  assert.equal(s.gold, 40);
  assert.equal(s.stats.spent, 60);
});

test('praxe v pozici roste a zastaví se na maximu', () => {
  assert.equal(classLevel(0).lvl, 0);
  assert.ok(classLevel(5000).lvl > classLevel(500).lvl);
  assert.equal(classLevel(1e9).lvl, 15);
});

test('úkoly od Jiřiny se neopakují a jdou splnit', () => {
  const s = freshSave(), rng = new Rng(3);
  for (let i = 0; i < 6; i++) s.contracts.push(makeContract(rng, s));
  unique(s.contracts.map((c) => c.id));
  const probe = { caught: 0, bestCombo: 0, walls: 0, stages: 0, level: 0, goldFound: 0, minis: 0, objectives: 0, coffee: 0, dashes: 0, relics: 0, ults: 0, ocs: 0 };
  for (const c of CONTRACTS) assert.ok(c.stat in probe, c.id);
});
