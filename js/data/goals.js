import { BIOMES, BIOME_IDS } from './biomes.js';
import { FOES } from './foes.js';
import { WEAPONS } from './weapons.js';
import { GEAR_IDS } from './gear.js';
import { fmt, plural } from '../core/util.js';

const sum = (o) => Object.values(o || {}).reduce((a, b) => a + b, 0);
const beaten = (s, b) => s.beaten[b] || 0;
const some = (n, few, many) => `${fmt(n)} ${plural(n, few, few, many)}`;
const a = (id, name, desc, goal, value, reward) => ({ id, name, desc, goal, value, reward });

/** Diplomy na nástěnce. value(save) vrací postup, goal cíl. */
export const ACHIEVEMENTS = [
  a('prvni', 'První den v práci', 'Dokonči nebo přežij aspoň jednu směnu', 1, (s) => s.stats.runs, { gold: 40 }),
  a('chyt100', 'Teplo rodinného krbu', 'Chyť celkem 100 bláznů', 100, (s) => s.stats.caught, { gold: 60 }),
  a('chyt1k', 'Tisíc a jedna noční', 'Chyť celkem 1 000 bláznů', 1000, (s) => s.stats.caught, { stamps: 3 }),
  a('chyt10k', 'Okresní přeborník', 'Chyť celkem 10 000 bláznů', 10000, (s) => s.stats.caught, { stamps: 10 }),
  a('chyt50k', 'Plné okresní město', 'Chyť celkem 50 000 bláznů', 50000, (s) => s.stats.caught, { stamps: 25, slippers: 1 }),
  a('chyt250k', 'Celá republika spinká', 'Chyť celkem 250 000 bláznů', 250000, (s) => s.stats.caught, { slippers: 5 }),
  ...BIOME_IDS.map((b, i) => a(`b_${b}`, `${BIOMES[b].name}: uklizeno`, `Dokonči směnu: ${BIOMES[b].name}`, 1, (s) => beaten(s, b), { stamps: 3 + i * 2, slippers: 1 })),
  ...BIOME_IDS.map((b, i) => a(`b5_${b}`, `${BIOMES[b].name}: naleštěno`, `Dokonči ${BIOMES[b].name} na 5. stupni`, 5, (s) => beaten(s, b), { stamps: 14 + i * 3, slippers: 3 })),
  a('presc3', 'Zákoník práce', 'Dokonči Přesčas 3 v libovolném pavilonu', 8, (s) => Math.max(0, ...BIOME_IDS.map((b) => beaten(s, b))), { slippers: 4 }),
  a('presc10', 'Odbory pláčou', 'Dokonči Přesčas 10 v libovolném pavilonu', 15, (s) => Math.max(0, ...BIOME_IDS.map((b) => beaten(s, b))), { slippers: 12 }),
  a('kombo50', 'Hromadný příjem', 'Kombo 50 chycených', 50, (s) => s.stats.bestCombo, { gold: 150 }),
  a('kombo200', 'Koncert na dobrou noc', 'Kombo 200 chycených', 200, (s) => s.stats.bestCombo, { stamps: 5 }),
  a('kombo600', 'Ticho po pěšině', 'Kombo 600 chycených', 600, (s) => s.stats.bestCombo, { stamps: 15 }),
  a('uroven30', 'Kariérní růst', 'Dosáhni 30. úrovně během směny', 30, (s) => s.stats.bestLevel, { stamps: 3 }),
  a('uroven50', 'Workoholik', 'Dosáhni 50. úrovně během směny', 50, (s) => s.stats.bestLevel, { stamps: 9 }),
  a('kun10', 'Rozvodový soudce', 'Rozděl 50 dvoumístných koní', 50, (s) => s.kills.kun || 0, { stamps: 4 }),
  a('lzicky', 'Polévková spravedlnost', 'Chyť 10 zlodějů lžiček', 10, (s) => s.kills.zlodej || 0, { stamps: 4 }),
  a('lzicky100', 'Příbor je kompletní', 'Chyť 75 zlodějů lžiček', 75, (s) => s.kills.zlodej || 0, { slippers: 2 }),
  a('kocky', 'Kočičí muž', 'Chyť 1 000 koček', 1000, (s) => s.kills.kocka || 0, { stamps: 6 }),
  a('napoleoni', 'Vaterló', 'Chyť 200 Napoleonů', 200, (s) => s.kills.napoleon || 0, { stamps: 6 }),
  a('zdi', 'Rekonstrukce bez povolení', 'Zbourej 500 kusů zdi', 500, (s) => s.stats.walls, { gold: 300 }),
  a('zdi5k', 'Open space', 'Zbourej 5 000 kusů zdi', 5000, (s) => s.stats.walls, { stamps: 12 }),
  a('kafe', 'Kofeinový dluh', 'Vypij 150 kafí', 150, (s) => s.stats.coffee, { stamps: 5 }),
  a('ukoly', 'Hodný zaměstnanec', 'Splň 25 vedlejších úkolů na patrech', 25, (s) => s.stats.objectives, { stamps: 6 }),
  a('sestra10', 'Oblíbenec vrchní sestry', 'Splň 10 úkolů od Jiřiny', 10, (s) => s.stats.contracts, { stamps: 6 }),
  a('sestra60', 'Jiřina se usmála', 'Splň 60 úkolů od Jiřiny', 60, (s) => s.stats.contracts, { slippers: 4 }),
  a('boss10', 'Řešíme to na vyšší úrovni', 'Uklidni 10 šéfů pavilonů', 10, (s) => s.stats.bosses, { stamps: 8 }),
  a('boss50', 'Personální čistka', 'Uklidni 50 šéfů pavilonů', 50, (s) => s.stats.bosses, { slippers: 5 }),
  a('plast5', 'Slušně oblečen', 'Vylepši plášť na 5. úroveň', 5, (s) => s.gear.plast || 0, { gold: 400 }),
  a('plast10', 'Zlatý hoch', 'Získej Zlatý plášť primáře', 10, (s) => s.gear.plast || 0, { slippers: 3 }),
  a('vybava40', 'Skříňka se nezavírá', 'Nasbírej 40 úrovní výbavy', 40, (s) => sum(s.gear), { stamps: 12 }),
  a('vybava80', 'Všechno, co jde koupit', 'Vylepši celou výbavu na maximum', GEAR_IDS.length * 10, (s) => sum(s.gear), { slippers: 10 }),
  a('kurzy30', 'Věčný student', 'Absolvuj 30 kurzů', 30, (s) => sum(s.talents), { stamps: 8 }),
  a('kurzy90', 'Docent chytání', 'Absolvuj 90 kurzů', 90, (s) => sum(s.talents), { slippers: 4 }),
  a('zbrane12', 'Sbírka záhadných předmětů', 'Odemkni 12 zbraní', 12, (s) => Object.keys(s.weapons).length, { stamps: 6 }),
  a('zbraneAll', 'Klíč od skladu', 'Odemkni všechny zbraně', Object.keys(WEAPONS).length, (s) => Object.keys(s.weapons).length, { slippers: 3 }),
  a('servis10', 'Mazlíček', 'Dotáhni servis jedné zbraně na maximum', 10, (s) => Math.max(0, ...Object.values(s.weapons)), { stamps: 10 }),
  a('bezrany', 'Nedotknutelný', 'Dokonči patro bez jediného zásahu', 1, (s) => s.stats.flawless, { stamps: 5 }),
  a('kartoteka', 'Kompletní kartotéka', 'Potkej všechny druhy bláznů', Object.keys(FOES).length, (s) => Object.keys(FOES).filter((f) => s.kills[f]).length, { stamps: 12 }),
  a('stravenky', 'Ten, co platí', 'Utrať 50 000 stravenek', 50000, (s) => s.stats.spent, { slippers: 2 }),
  a('hodiny10', 'Zaměstnanec roku', 'Odpracuj 10 hodin na směnách', 36000, (s) => s.stats.time, { slippers: 3 })
];

/** Úkoly od vrchní sestry. stat = klíč ve výsledku směny; mode add = sčítá se, max = musí padnout v jedné směně. */
export const CONTRACTS = [
  { id: 'chyt', text: (n) => `Chyť ${fmt(n)} bláznů`, stat: 'caught', mode: 'add', base: 350, step: 250, gold: 120 },
  { id: 'kombo', text: (n) => `Udělej kombo ${fmt(n)}`, stat: 'bestCombo', mode: 'max', base: 60, step: 30, gold: 130, cap: 600 },
  { id: 'zdi', text: (n) => `Zbourej ${fmt(n)} kusů zdi`, stat: 'walls', mode: 'add', base: 60, step: 30, gold: 90 },
  { id: 'patra', text: (n) => `Projdi ${n} pater`, stat: 'stages', mode: 'add', base: 5, step: 2, gold: 140 },
  { id: 'uroven', text: (n) => `Dosáhni ${n}. úrovně`, stat: 'level', mode: 'max', base: 18, step: 3, gold: 120, cap: 50 },
  { id: 'stravenky', text: (n) => `Posbírej ${fmt(n)} stravenek`, stat: 'goldFound', mode: 'add', base: 250, step: 200, gold: 130 },
  { id: 'bosse', text: (n) => `Uklidni ${some(n, 'těžké případy', 'těžkých případů')}`, stat: 'minis', mode: 'add', base: 3, step: 1, gold: 150 },
  { id: 'ukoly', text: (n) => `Splň ${some(n, 'vedlejší úkoly', 'vedlejších úkolů')} na patře`, stat: 'objectives', mode: 'add', base: 2, step: 1, gold: 150 },
  { id: 'kafe', text: (n) => `Vypij ${n} kafí`, stat: 'coffee', mode: 'add', base: 8, step: 3, gold: 80 },
  { id: 'skluz', text: (n) => `Sklouzni se ${fmt(n)}×`, stat: 'dashes', mode: 'add', base: 60, step: 25, gold: 80 },
  { id: 'nalezy', text: (n) => `Najdi ${some(n, 'nálezy', 'nálezů')}`, stat: 'relics', mode: 'add', base: 4, step: 2, gold: 130 },
  { id: 'akce', text: (n) => `Použij velkou akci ${n}×`, stat: 'ults', mode: 'add', base: 6, step: 3, gold: 100 },
  { id: 'uprava', text: (n) => `Namontuj ${some(n, 'úpravy', 'úprav')} bez záruky`, stat: 'ocs', mode: 'add', base: 4, step: 2, gold: 130 }
];

export function makeContract(rng, save) {
  const taken = new Set(save.contracts.map((c) => c.id));
  const def = rng.pick(CONTRACTS.filter((c) => !taken.has(c.id)));
  const tier = Math.min(12, Math.floor(save.stats.contracts / 3));
  let n = def.base + def.step * tier;
  if (def.cap) n = Math.min(def.cap, n);
  return { id: def.id, n, have: 0, gold: Math.round(def.gold * (1 + tier * 0.45)), stamps: 1 + Math.floor(tier / 2) };
}
export const contractDef = (id) => CONTRACTS.find((c) => c.id === id);

export const FILE_STEPS = [25, 250, 1500, 8000];
export const FILE_STAMPS = [1, 3, 8, 20];
