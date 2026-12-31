// node tools/sim.mjs [pavilon] [stupeň] [počet] [výbava 0–10] [pozice]
import { Run } from '../js/game/run.js';
import { play } from './bot.mjs';
import { freshSave, loadoutMods } from '../js/core/save.js';
import { GEAR_IDS, TALENTS } from '../js/data/gear.js';
import { WEAPON_IDS } from '../js/data/weapons.js';

const [biome = 'prijem', hazard = '1', count = '12', gear = '0', cls = 'osetrovatel', skill = '0.7'] = process.argv.slice(2);
const save = freshSave();
for (const id of GEAR_IDS) save.gear[id] = +gear;
for (const t of TALENTS) save.talents[t.id] = Math.min(t.max, Math.round((t.max * +gear) / 10));
for (const id of WEAPON_IDS) if (+gear > 2) save.weapons[id] = +gear; else if (save.weapons[id] !== undefined) save.weapons[id] = Math.min(+gear, 10);
save.classes[cls] = +gear * 900;
const base = loadoutMods(save, cls);
const rows = [], arms = {};
const t0 = performance.now();
for (let i = 0; i < +count; i++) {
  const run = new Run({ biome, hazard: +hazard, cls, base, weapons: save.weapons, seed: 1000 + i * 77 });
  const lv = [];
  const o = play(run, { skill: +skill, onStage: (r) => lv.push(r.level) });
  rows.push({ win: o?.win, patro: run.stage + 1, faze: run.phase, cas: Math.round(run.time), uroven: run.level, poPatrech: lv.join('/'), chyceno: run.tally.caught, zraneni: Math.round(run.tally.dmgTaken), stravenky: Math.round(run.gold), razitka: run.stamps, kombo: run.tally.bestCombo });
  for (const w of run.weapons) { const a = (arms[w.id] ||= { n: 0, share: 0, lvl: 0 }); const total = run.weapons.reduce((s, x) => s + x.done, 0) || 1; a.n++; a.share += w.done / total; a.lvl += w.lvl; }
}
console.table(rows);
console.log('výhry', rows.filter((r) => r.win).length, '/', rows.length, 'čas simulace', Math.round(performance.now() - t0), 'ms');
console.table(Object.fromEntries(Object.entries(arms).sort((a, b) => b[1].share / b[1].n - a[1].share / a[1].n).map(([k, a]) => [k, { n: a.n, podil: +(a.share / a.n).toFixed(2), lvl: +(a.lvl / a.n).toFixed(1) }])));
