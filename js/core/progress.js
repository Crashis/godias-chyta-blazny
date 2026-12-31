import { ACHIEVEMENTS, FILE_STEPS, FILE_STAMPS, contractDef, makeContract } from '../data/goals.js';
import { RANKS } from '../data/texts.js';
import { classLevel } from './save.js';

export const rankOf = (caught) => {
  let r = 0;
  while (r + 1 < RANKS.length && caught >= RANKS[r + 1][0]) r++;
  return { i: r, name: RANKS[r][1], from: RANKS[r][0], next: RANKS[r + 1] || null };
};

function give(save, r) {
  save.gold += r.gold || 0;
  save.stamps += r.stamps || 0;
  save.slippers += r.slippers || 0;
}

export function fillContracts(save, rng) {
  while (save.contracts.length < 3) save.contracts.push(makeContract(rng, save));
}

/** Rozdá diplomy, na které už Godias dosáhl. Vrací nově získané. */
export function grantAchievements(save) {
  const out = [];
  for (const a of ACHIEVEMENTS) {
    if (save.ach[a.id] || a.value(save) < a.goal) continue;
    save.ach[a.id] = 1;
    give(save, a.reward);
    out.push(a);
  }
  return out;
}

/** Připíše výsledek směny do uložené hry a vrátí, co se změnilo. */
export function settle(save, r, rng) {
  const st = save.stats;
  const rank0 = rankOf(st.caught), cls0 = classLevel(save.classes[r.cls]).lvl;
  const report = { contracts: [], files: [], unlocked: [], ach: [] };

  save.gold += r.gold; save.stamps += r.stamps; save.slippers += r.slippers;
  st.runs++; st.earned += r.gold; st.caught += r.caught; st.time += r.time;
  if (r.win) st.wins++;
  for (const k of ['walls', 'coffee', 'objectives', 'bosses', 'flawless', 'dashes']) st[k] = (st[k] || 0) + r[k];
  st.bestCombo = Math.max(st.bestCombo, r.bestCombo);
  st.bestLevel = Math.max(st.bestLevel, r.level);

  for (const id in r.kills) {
    const n = (save.kills[id] || 0) + r.kills[id];
    save.kills[id] = n;
    let step = save.files[id] || 0;
    while (step < FILE_STEPS.length && n >= FILE_STEPS[step]) { save.stamps += FILE_STAMPS[step]; report.files.push({ id, stamps: FILE_STAMPS[step] }); step++; }
    save.files[id] = step;
  }

  if (r.win && r.hazard > (save.beaten[r.biome] || 0)) { save.beaten[r.biome] = r.hazard; report.unlocked.push(r.biome); }
  save.classes[r.cls] = (save.classes[r.cls] || 0) + r.classXp;

  for (const c of save.contracts) {
    const d = contractDef(c.id);
    c.have = d.mode === 'max' ? Math.max(c.have, r[d.stat]) : c.have + r[d.stat];
    if (c.have >= c.n) { report.contracts.push(c); give(save, c); st.contracts++; }
  }
  save.contracts = save.contracts.filter((c) => !report.contracts.includes(c));
  fillContracts(save, rng);
  report.ach = grantAchievements(save);

  const rank1 = rankOf(st.caught), cls1 = classLevel(save.classes[r.cls]).lvl;
  if (rank1.i > rank0.i) report.rank = rank1.name;
  if (cls1 > cls0) report.clsLevel = cls1;
  return report;
}
