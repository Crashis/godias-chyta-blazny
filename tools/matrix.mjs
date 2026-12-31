// node tools/matrix.mjs: podíl výher robota podle pavilonu, stupně a úrovně výbavy
import { Run } from '../js/game/run.js';
import { play } from './bot.mjs';
import { freshSave, loadoutMods } from '../js/core/save.js';
import { GEAR_IDS, TALENTS } from '../js/data/gear.js';
import { WEAPON_IDS } from '../js/data/weapons.js';

const N = +(process.argv[2] || 6);
const plan = (process.argv[3] || 'prijem:1:0,prijem:1:1,prijem:1:2,prijem:2:2,prijem:2:3,jidelna:1:2,jidelna:2:3,zahrada:1:3,zahrada:2:4,sklep:1:4,sklep:2:5,vedeni:1:5,vedeni:2:6,mars:1:6,mars:2:7,prijem:3:4,prijem:5:7,mars:3:8,mars:5:10,mars:8:10').split(',');
for (const p of plan) {
  const [biome, hazard, g] = p.split(':');
  const save = freshSave();
  for (const id of GEAR_IDS) save.gear[id] = +g;
  for (const t of TALENTS) save.talents[t.id] = Math.min(t.max, Math.round((t.max * +g) / 10));
  for (const id of WEAPON_IDS) if (+g > 2) save.weapons[id] = Math.min(10, Math.round(+g * 0.8)); else if (save.weapons[id] !== undefined) save.weapons[id] = Math.round(+g / 2);
  save.classes.osetrovatel = +g * 700;
  let win = 0, st = 0, lv = 0, gold = 0, tm = 0, bt = 0;
  for (let i = 0; i < N; i++) {
    const run = new Run({ biome, hazard: +hazard, base: loadoutMods(save), weapons: save.weapons, seed: 51 + i * 991 });
    const o = play(run, { skill: 0.75 });
    win += o?.win ? 1 : 0; st += run.stage + (o?.win ? 1 : 0); lv += run.level; gold += run.gold; tm += run.time; bt += run.tally.caught;
  }
  console.log(`${p.padEnd(15)} výhry ${win}/${N}  patra ${(st / N).toFixed(1)}  úroveň ${(lv / N).toFixed(0)}  chyceno ${(bt / N).toFixed(0)}  stravenky ${(gold / N).toFixed(0)}  čas ${(tm / N / 60).toFixed(1)} min`);
}
