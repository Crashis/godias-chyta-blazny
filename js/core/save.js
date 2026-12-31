import { WEAPONS, WEAPON_IDS, SERVICE_MAX } from '../data/weapons.js';
import { GEAR, GEAR_IDS, GEAR_MAX, TALENTS, TALENT_BY_ID } from '../data/gear.js';
import { CLASSES, CLASS_IDS, CLASS_LEVEL_MODS, CLASS_MAX, classXpNeed } from '../data/classes.js';
import { BIOMES, BIOME_IDS } from '../data/biomes.js';
import { FOE_IDS, MINIBOSS_IDS, BOSS_IDS } from '../data/foes.js';
import { ACHIEVEMENTS, FILE_STEPS, contractDef } from '../data/goals.js';
import { addMods } from './util.js';

const KEY = 'godias-chyta-blazny.v1';

export function freshSave() {
  const weapons = {};
  for (const id in WEAPONS) if (!WEAPONS[id].cost) weapons[id] = 0;
  return {
    v: 1, gold: 0, stamps: 0, slippers: 0,
    gear: {}, talents: {}, weapons, classes: { osetrovatel: 0 }, cls: 'osetrovatel',
    beaten: {}, kills: {}, files: {}, ach: {}, contracts: [], seen: {},
    last: { biome: 'prijem', hazard: 1 },
    stats: {
      runs: 0, wins: 0, caught: 0, time: 0, walls: 0, coffee: 0, objectives: 0, contracts: 0, bosses: 0,
      flawless: 0, spent: 0, bestCombo: 0, bestLevel: 0, earned: 0, dashes: 0
    },
    settings: { music: 0.5, sfx: 0.7, shake: true, numbers: true, autoPause: true, full: true, buzz: true, lefty: false }
  };
}

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

const num = (v, max = Number.MAX_SAFE_INTEGER) => (Number.isFinite(v) && v > 0 ? Math.min(v, max) : 0);
const int = (v, max) => Math.floor(num(v, max));

/**
 * Poskládá platnou hru z čehokoli, co přijde z úložiště nebo z kódu.
 * Přebírá jen známé klíče a čísla v povoleném rozsahu, zbytek hry už nic nekontroluje.
 */
export function migrate(raw) {
  const s = freshSave();
  if (!isObj(raw)) return s;
  const take = (k, ids, fix) => { if (isObj(raw[k])) for (const id of ids) if (raw[k][id] !== undefined) s[k][id] = fix(raw[k][id], id); };
  const caught = [...FOE_IDS, ...MINIBOSS_IDS, ...BOSS_IDS];
  for (const k of ['gold', 'stamps', 'slippers']) s[k] = num(raw[k]);
  take('gear', GEAR_IDS, (v) => int(v, GEAR_MAX));
  take('talents', Object.keys(TALENT_BY_ID), (v, id) => int(v, TALENT_BY_ID[id].max));
  take('weapons', WEAPON_IDS, (v) => int(v, SERVICE_MAX));
  take('classes', CLASS_IDS, (v) => num(v));
  take('beaten', BIOME_IDS, (v) => int(v, 999));
  take('kills', caught, (v) => int(v));
  take('files', caught, (v) => int(v, FILE_STEPS.length));
  take('stats', Object.keys(s.stats), (v) => num(v));
  take('settings', Object.keys(s.settings), (v, k) => (typeof s.settings[k] === 'boolean' ? !!v : num(v, 1)));
  for (const a of ACHIEVEMENTS) if (raw.ach?.[a.id]) s.ach[a.id] = 1;
  if (raw.seen?.finale) s.seen.finale = 1;
  if (CLASSES[raw.cls] && s.classes[raw.cls] !== undefined) s.cls = raw.cls;
  if (BIOMES[raw.last?.biome]) s.last = { biome: raw.last.biome, hazard: Math.max(1, int(raw.last.hazard, 1000)) };
  for (const c of Array.isArray(raw.contracts) ? raw.contracts : []) {
    if (s.contracts.length === 3 || !contractDef(c?.id) || int(c.n) < 1 || s.contracts.some((x) => x.id === c.id)) continue;
    s.contracts.push({ id: c.id, n: int(c.n), have: num(c.have), gold: int(c.gold), stamps: int(c.stamps) });
  }
  return s;
}

export function load() {
  try { return migrate(JSON.parse(localStorage.getItem(KEY))); } catch { return freshSave(); }
}
export function store(save) {
  try { localStorage.setItem(KEY, JSON.stringify(save)); return true; } catch { return false; }
}
export function wipe() {
  try { localStorage.removeItem(KEY); } catch { /* bez úložiště není co mazat */ }
}
export const exportSave = (save) => btoa(unescape(encodeURIComponent(JSON.stringify(save))));
export function importSave(text) {
  const raw = JSON.parse(decodeURIComponent(escape(atob(text.trim()))));
  if (!isObj(raw) || !isObj(raw.stats) || !isObj(raw.weapons)) throw new Error('Tohle není uložená hra.');
  return migrate(raw);
}

export function classLevel(xp) {
  let lvl = 0, rest = xp || 0;
  while (lvl < CLASS_MAX && rest >= classXpNeed(lvl)) { rest -= classXpNeed(lvl); lvl++; }
  return { lvl, rest, need: lvl < CLASS_MAX ? classXpNeed(lvl) : 0 };
}

/** Všechny trvalé bonusy, se kterými Godias nastupuje na směnu. */
export function loadoutMods(save, cls = save.cls) {
  const m = {};
  for (const id of GEAR_IDS) {
    const tier = save.gear[id] || 0;
    addMods(m, GEAR[id].per, tier);
    for (const t in GEAR[id].extra) if (tier >= +t) addMods(m, GEAR[id].extra[t]);
  }
  for (const t of TALENTS) addMods(m, t.mods, save.talents[t.id] || 0);
  addMods(m, CLASSES[cls].mods);
  addMods(m, CLASS_LEVEL_MODS, classLevel(save.classes[cls]).lvl);
  return m;
}

export function biomeUnlocked(save, id) {
  const req = BIOMES[id].req;
  return !req || (save.beaten[req[0]] || 0) >= req[1];
}
export const maxHazard = (save, id) => (save.beaten[id] || 0) + 1;

export const canPay = (save, c) => save.gold >= (c.gold || 0) && save.stamps >= (c.stamps || 0) && save.slippers >= (c.slippers || 0);
export function pay(save, c) {
  if (!canPay(save, c)) return false;
  save.gold -= c.gold || 0;
  save.stamps -= c.stamps || 0;
  save.slippers -= c.slippers || 0;
  save.stats.spent += c.gold || 0;
  return true;
}
