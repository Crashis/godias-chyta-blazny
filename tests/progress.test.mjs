import test from 'node:test';
import assert from 'node:assert/strict';
import { Rng } from '../js/core/util.js';
import { freshSave, exportSave, importSave, biomeUnlocked, maxHazard } from '../js/core/save.js';
import { settle, fillContracts, grantAchievements, rankOf } from '../js/core/progress.js';
import { Run } from '../js/game/run.js';
import { ACHIEVEMENTS, FILE_STEPS } from '../js/data/goals.js';

/** V uložené hře nesmí skončit NaN ani záporná měna. */
const sane = (s) => { for (const v of [s.gold, s.stamps, s.slippers, ...Object.values(s.stats), ...Object.values(s.kills)]) assert.ok(Number.isFinite(v) && v >= 0); };

const start = () => { const s = freshSave(); fillContracts(s, new Rng(1)); return s; };
/** Skutečný výsledek z enginu, jen s upravenými čísly. */
function result(over = {}) {
  const run = new Run({ biome: 'prijem', seed: 3 });
  run.step(1 / 60);
  run.giveUp();
  return { ...run.over, ...over };
}

test('ukončená směna se připíše a uložená hra projde exportem beze ztráty', () => {
  const s = start(), r = result({ gold: 100, stamps: 4, caught: 30, kills: { pyzamak: 30 } });
  const rep = settle(s, r, new Rng(2));
  assert.equal(s.stats.runs, 1);
  assert.equal(s.stats.wins, 0);
  assert.equal(s.kills.pyzamak, 30);
  assert.ok(s.gold >= 100 && s.stamps > 4, 'za první spis je razítko navíc');
  assert.equal(rep.files.length, 1);
  assert.equal(s.contracts.length, 3);
  sane(s);
  assert.deepEqual(importSave(exportSave(s)), s);
});

test('výhra odemkne další pavilon a stupeň, prohra ne', () => {
  const s = start();
  settle(s, result({ win: false }), new Rng(2));
  assert.ok(!biomeUnlocked(s, 'jidelna'));
  const rep = settle(s, result({ win: true, hazard: 1 }), new Rng(2));
  assert.deepEqual(rep.unlocked, ['prijem']);
  assert.ok(biomeUnlocked(s, 'jidelna'));
  assert.equal(maxHazard(s, 'prijem'), 2);
  assert.deepEqual(settle(s, result({ win: true, hazard: 1 }), new Rng(2)).unlocked, []);
});

test('diplom i odměna za spis přijdou jen jednou', () => {
  const s = start();
  s.stats.caught = 1000;
  assert.ok(grantAchievements(s).length > 0);
  const { gold, stamps, slippers } = s;
  assert.equal(grantAchievements(s).length, 0);
  assert.deepEqual([s.gold, s.stamps, s.slippers], [gold, stamps, slippers]);
  settle(s, result({ kills: { pyzamak: FILE_STEPS.at(-1) } }), new Rng(4));
  assert.equal(settle(s, result({ kills: { pyzamak: 5 } }), new Rng(4)).files.length, 0);
});

test('splněný úkol zaplatí a Jiřina napíše nový', () => {
  const s = start(), rng = new Rng(9);
  const before = s.contracts.slice();
  const big = Object.fromEntries(['caught', 'bestCombo', 'level', 'walls', 'coffee', 'objectives', 'relics', 'ocs', 'minis', 'bosses', 'goldFound', 'ults', 'dashes', 'stages', 'time'].map((k) => [k, 1e6]));
  const rep = settle(s, result(big), rng);
  assert.ok(rep.contracts.length > 0);
  assert.equal(s.contracts.length, 3);
  for (const c of rep.contracts) assert.ok(!s.contracts.includes(c) && before.includes(c));
  sane(s);
});

test('hodnosti stoupají a každý diplom jde splnit', () => {
  let last = -1;
  for (const n of [0, 300, 5000, 1e9]) { const r = rankOf(n); assert.ok(r.i > last); last = r.i; }
  assert.equal(rankOf(1e9).next, null);
  const s = start();
  for (const a of ACHIEVEMENTS) assert.ok(Number.isFinite(a.value(s)) && a.goal > 0, a.id);
});
