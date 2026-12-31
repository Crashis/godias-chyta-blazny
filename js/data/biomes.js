/** foes: [typ, váha, od kterého patra (0–3)] */
export const BIOMES = {
  prijem: {
    name: 'Příjem', sub: 'Pavilon A', boss: 'napoleonXIV', layout: 'rooms', power: 1, gold: 1, music: 0,
    desc: 'Lino, zářivky a vůně dezinfekce. Tady to všechno začíná a většinou i utíká.',
    foes: [['pyzamak', 10, 0], ['slepice', 5, 0], ['toustovac', 2.2, 0], ['namesicnik', 3, 1], ['ridic', 2.4, 1], ['babicka', 1, 1], ['napoleon', 1, 2], ['alobal', 3, 2], ['kapitan', 2.4, 3]],
    pal: { floorA: '#c9d2bb', floorB: '#b9c5ab', grout: '#a3b096', wallTop: '#eef0e2', wallFront: '#79a58a', wallEdge: '#3d6552', dark: '#24382f' }
  },
  jidelna: {
    name: 'Jídelna', sub: 'Pavilon B', boss: 'gulasnik', layout: 'rooms', power: 1.35, gold: 1.15, music: 1, req: ['prijem', 1],
    desc: 'Dnes: čočka. Včera: čočka. Zítra: překvapení (čočka).',
    foes: [['pyzamak', 7, 0], ['toustovac', 4, 0], ['kohout', 3, 0], ['kocka', 3, 0], ['babicka', 2, 1], ['valec', 3, 1], ['nudista', 1.6, 1], ['influencerka', 3, 2], ['opera', 1.2, 2], ['kapitan', 2, 3]],
    pal: { floorA: '#e8d9b8', floorB: '#d98e5f', grout: '#b9784d', wallTop: '#f4f4ee', wallFront: '#a9c4cc', wallEdge: '#4f7078', dark: '#3a2a20' }
  },
  zahrada: {
    name: 'Zahrada', sub: 'Pavilon Venku', unit: 'záhon', boss: 'kompost', layout: 'blobs', power: 1.8, gold: 1.3, music: 2, req: ['jidelna', 1],
    desc: 'Terapie prací. Plevel vyhrává, trpaslíci se hýbou.',
    foes: [['pyzamak', 6, 0], ['slepice', 5, 0], ['trpaslik', 4, 0], ['houbar', 3, 0], ['vodnik', 2.6, 1], ['kun', 2, 1], ['nudista', 2, 1], ['namesicnik', 3, 2], ['ninja', 3, 2], ['kohout', 2.5, 3]],
    pal: { floorA: '#5f8a4e', floorB: '#578046', grout: '#4c733d', wallTop: '#3f7a43', wallFront: '#2c5a34', wallEdge: '#1b3b24', dark: '#16261a' }
  },
  brod: {
    name: 'Brod', sub: 'Za plotem', unit: 'ulice', boss: 'hnat', layout: 'blobs', power: 2.15, gold: 1.4, music: 8, req: ['zahrada', 1],
    desc: 'Někdo nechal otevřenou branku a pacienti vyrazili na náměstí v Havlíčkově Brodě. Broďáci si zatím myslí, že je pouť.',
    foes: [['pyzamak', 6, 0], ['slepice', 3, 0], ['brambora', 3, 0], ['basnik', 2, 0], ['ridic', 2.4, 1], ['influencerka', 2.6, 1], ['hlasny', 1.6, 1], ['kun', 2, 1], ['kapitan', 2.6, 2], ['napoleon', 1.4, 2], ['nudista', 1.8, 3]],
    pal: { floorA: '#bdb5a5', floorB: '#b2a998', grout: '#968c7a', wallTop: '#bb5a41', wallFront: '#ecd6a4', wallEdge: '#57281f', dark: '#241c25' }
  },
  sklep: {
    name: 'Kotelna', sub: 'Pavilon Dole', boss: 'lucifer', layout: 'caves', power: 2.5, gold: 1.5, music: 3, req: ['brod', 1],
    desc: 'Teplo, tma a potrubí, které šeptá. Nejspíš je to pan Vomáčka.',
    foes: [['pyzamak', 5, 0], ['namesicnik', 4, 0], ['alobal', 4, 0], ['vodnik', 3, 0], ['ninja', 4, 1], ['valec', 3, 1], ['ridic', 4, 1], ['nudista', 2, 2], ['kouzelnik', 2, 2], ['opera', 1.5, 3]],
    pal: { floorA: '#6a6470', floorB: '#615b67', grout: '#524c58', wallTop: '#a35a45', wallFront: '#7a3f33', wallEdge: '#3f1f1c', dark: '#1d1620' }
  },
  vedeni: {
    name: 'Vedení', sub: 'Pavilon Nahoře', boss: 'reditel', layout: 'rooms', power: 3.4, gold: 1.75, music: 4, req: ['sklep', 2],
    desc: 'Koberec, kterého se nesmíš dotknout, a lidé, kteří se tě nesmí dotknout.',
    foes: [['uredni', 5, 0], ['napoleon', 2, 0], ['influencerka', 4, 0], ['pyzamak', 5, 0], ['kapitan', 3, 1], ['kouzelnik', 3, 1], ['alobal', 3, 1], ['babicka', 2, 2], ['kun', 2, 2], ['opera', 2, 2], ['ninja', 3, 3]],
    pal: { floorA: '#a34a4a', floorB: '#983f42', grout: '#853539', wallTop: '#c79a62', wallFront: '#8a5a34', wallEdge: '#4a2c1a', dark: '#2a1416' }
  },
  mars: {
    name: 'Mars', sub: 'Tělocvična', unit: 'kráter', boss: 'falesny', layout: 'blobs', power: 4.6, gold: 2.1, music: 5, req: ['vedeni', 2],
    desc: 'Tělocvična, kde se celá směna shodla, že jsou na Marsu. Skály jsou z kartonu. Strach je pravý.',
    foes: [['kosmonaut', 5, 0], ['martan', 5, 0], ['pyzamak', 4, 0], ['valec', 3, 0], ['alobal', 4, 1], ['kun', 3, 1], ['napoleon', 2, 1], ['ninja', 3, 2], ['kouzelnik', 3, 2], ['opera', 2, 2], ['uredni', 2, 3], ['nudista', 3, 3]],
    pal: { floorA: '#c9693f', floorB: '#c06038', grout: '#a9502d', wallTop: '#c99a66', wallFront: '#9a6a3c', wallEdge: '#54351d', dark: '#2a1210' }
  }
};
export const BIOME_IDS = Object.keys(BIOMES);

export const HAZARDS = [
  { name: 'Klidná noc', hp: 1, dmg: 1, spawn: 1, gold: 1, stamps: 1, note: 'Pro zapracování.' },
  { name: 'Neklid', hp: 1.75, dmg: 1.3, spawn: 1.1, gold: 1.45, stamps: 1.5, note: 'Od druhého patra se dějí zvláštní věci.' },
  { name: 'Úplněk', hp: 3, dmg: 1.7, spawn: 1.18, gold: 2.1, stamps: 2.2, note: 'Bossové přitvrdí.' },
  { name: 'Blázinec', hp: 5.2, dmg: 2.2, spawn: 1.25, gold: 3, stamps: 3.2, note: 'Dvě komplikace na patro.' },
  { name: 'Úplný blázinec', hp: 9, dmg: 2.9, spawn: 1.32, gold: 4.2, stamps: 4.5, note: 'Vedení vypnulo telefon.' }
];
/** Nad 5. stupněm už jsou jen přesčasy, a ty nemají konec. */
export function hazardInfo(h) {
  if (h <= HAZARDS.length) return { ...HAZARDS[h - 1], overtime: 0 };
  const o = h - HAZARDS.length;
  const top = HAZARDS[HAZARDS.length - 1];
  return {
    name: `Přesčas ${o}`, overtime: o,
    hp: top.hp * Math.pow(1.22, o), dmg: top.dmg * Math.pow(1.08, o), spawn: Math.min(1.7, top.spawn + 0.04 * o),
    gold: top.gold * Math.pow(1.22, o), stamps: top.stamps + 0.8 * o,
    note: 'Neplacený. Jak jinak.'
  };
}

export const STAGES = [
  { name: 'Večerka', clock: '21:00', dur: 120, hp: 1, dmg: 1, rate: [0.9, 2.2] },
  { name: 'Půlnoc', clock: '00:00', dur: 140, hp: 2.3, dmg: 1.2, rate: [1.9, 3.5] },
  { name: 'Vlčí hodina', clock: '03:00', dur: 150, hp: 4.8, dmg: 1.45, rate: [2.8, 4.8] },
  { name: 'Ranní vizita', clock: '05:45', dur: 160, hp: 9, dmg: 1.75, rate: [3.6, 6] }
];

/** Komplikace na patře. mods upravují run.env. */
export const MUTATORS = {
  tma: { name: 'Vypadla elektřina', desc: 'Svítí jen Godiasova baterka. Baterie jsou z ovladače.', env: { dark: 1 }, reward: 1.25 },
  klouze: { name: 'Čerstvě navoskováno', desc: 'Godiasovi to klouže. Blázni mají protiskluzové ponožky.', env: { slide: 1 }, reward: 1.15 },
  navstevy: { name: 'Návštěvní hodiny', desc: 'O třetinu víc lidí na chodbě, o třetinu víc zkušeností.', env: { spawn: 1.35, xp: 1.35 }, reward: 1.1 },
  kafepaty: { name: 'Pacienti našli kávovar', desc: 'Blázni jsou o 20 % rychlejší.', env: { foeSpd: 1.2 }, reward: 1.2 },
  dieta: { name: 'Dietní den', desc: 'Žádné kafe na zemi. Zato víc stravenek.', env: { noHeal: 1 }, reward: 1.6 },
  slavnost: { name: 'Narozeniny Napoleona', desc: 'Víc těžších případů, víc razítek.', env: { elite: 2.4 }, reward: 1.2 },
  tenke: { name: 'Zdi z dotací', desc: 'Sádrokarton se boří třikrát rychleji.', env: { dig: 3 }, reward: 1 },
  inventura: { name: 'Inventura', desc: 'Zloději lžiček v akci. Několik.', env: { thieves: 3 }, reward: 1 },
  ozvena: { name: 'Zkouška rozhlasu', desc: 'Velká akce se nabíjí o polovinu rychleji.', env: { ult: 1.5 }, reward: 1 },
  tuhy: { name: 'Vitamínová kúra', desc: 'Blázni vydrží o 30 % víc.', env: { foeHp: 1.3 }, reward: 1.3 }
};
export const MUTATOR_IDS = Object.keys(MUTATORS);

/** Vedlejší úkoly na patře. */
export const OBJECTIVES = {
  papuce: { name: 'Ztracené papuče', text: 'Posbírej papuče po chodbě', kind: 'collect', n: 5, icon: 'slipper' },
  pojistky: { name: 'Pojistková skříň', text: 'Postůj u pojistek, než naskočí', kind: 'stand', n: 3, icon: 'fuse', time: 5 },
  kocour: { name: 'Ředitelův kocour', text: 'Chyť ředitelova kocoura Šmudlu', kind: 'chase', n: 1, icon: 'cat' },
  spisy: { name: 'Rozházené spisy', text: 'Sesbírej spisy, než je někdo přečte', kind: 'collect', n: 7, icon: 'file' },
  kvetiny: { name: 'Žíznivé fíkusy', text: 'Zalij fíkusy, postůj u nich', kind: 'stand', n: 4, icon: 'plant', time: 3 }
};
export const OBJECTIVE_IDS = Object.keys(OBJECTIVES);
