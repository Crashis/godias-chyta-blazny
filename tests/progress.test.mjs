import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Rng } from '../js/core/util.js';
import { freshSave, exportSave, importSave, migrate, loadoutMods, biomeUnlocked, maxHazard } from '../js/core/save.js';
import { settle, fillContracts, grantAchievements, rankOf } from '../js/core/progress.js';
import { Run } from '../js/game/run.js';
import { ACHIEVEMENTS, CONTRACTS, FILE_STEPS, contractDef } from '../js/data/goals.js';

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

test('poškozený kód se při nahrání opraví a směna s ním doběhne', () => {
  const s = start();
  const code = (o) => btoa(unescape(encodeURIComponent(JSON.stringify({ ...s, ...o }))));
  const bad = importSave(code({
    gold: 'hodně', stamps: -5, slippers: null, gear: { sitka: 99, nesmysl: 3 }, talents: { naskok: 1e9, stisk: 'x' }, weapons: { sitka: 'x', radio: 50, bomba: 1 },
    classes: { osetrovatel: 'x' }, cls: 'reditel', beaten: { prijem: -2, mars: 'x' }, kills: { pyzamak: null, '<b>': 4 }, files: { pyzamak: 77 },
    last: { biome: 'prijem', hazard: 'bad' }, stats: { caught: '<img src=x onerror=alert(1)>', time: null }, settings: { music: 'x', sfx: 9 },
    contracts: [null, { id: 'old' }, { id: 'chyt', n: 0 }, { id: 'zdi', n: 60 }, { id: 'zdi', n: 60 }]
  }));
  sane(bad);
  assert.equal(bad.stats.caught, 0);
  assert.equal(bad.talents.naskok, 3);
  assert.deepEqual([bad.weapons.sitka, bad.weapons.radio, bad.weapons.bomba], [0, 10, undefined]);
  assert.deepEqual(bad.last, { biome: 'prijem', hazard: 1 });
  assert.deepEqual(Object.keys(bad.kills), ['pyzamak']);
  assert.equal(bad.settings.sfx, 1);
  assert.equal(bad.contracts.length, 1);
  fillContracts(bad, new Rng(1));
  settle(bad, result({ gold: 45 }), new Rng(2));
  assert.equal(bad.stats.runs, 1);
  sane(bad);
  const run = new Run({ biome: bad.last.biome, hazard: bad.last.hazard, base: loadoutMods(bad), weapons: bad.weapons, seed: 1 });
  run.step(1 / 60);
  assert.ok(run.foes.every((e) => Number.isFinite(e.hp)));
  for (const junk of [null, [], 'x', { contracts: 5, stats: 1 }]) sane(migrate(junk));
});

test('každý úkol se plní číslem ze skutečné směny', () => {
  const run = new Run({ biome: 'prijem', seed: 3 });
  run.giveRelic('kniha');
  run.step(1 / 60);
  run.giveUp();
  for (const c of CONTRACTS) assert.ok(Number.isFinite(run.over[c.stat]), c.id);
  const s = start();
  s.contracts = [{ id: 'nalezy', n: 4, have: 2, gold: 10, stamps: 1 }];
  settle(s, run.over, new Rng(2));
  assert.equal(s.contracts[0].have, 3);
});

test('úkoly mají správné tvary', () => {
  const t = (id, n) => contractDef(id).text(n);
  assert.deepEqual([t('bosse', 3), t('bosse', 5), t('ukoly', 2), t('nalezy', 4), t('nalezy', 6), t('uprava', 4)], [
    'Uklidni 3 těžké případy', 'Uklidni 5 těžkých případů', 'Splň 2 vedlejší úkoly na patře', 'Najdi 4 nálezy', 'Najdi 6 nálezů', 'Namontuj 4 úpravy bez záruky']);
});

test('hra i service worker používají stejnou mezipaměť', () => {
  const name = (f) => readFileSync(new URL(f, import.meta.url), 'utf8').match(/godias-\d+/)[0];
  assert.equal(name('../js/main.js'), name('../sw.js'));
});
