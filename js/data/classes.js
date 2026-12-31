/** Pozice: každá má startovní zbraň, stálý bonus a velkou akci. `cost` = zlaté papuče. */
export const CLASSES = {
  osetrovatel: {
    name: 'Ošetřovatel', cost: 0, start: 'sitka',
    desc: 'Klasika. Umí chytat, uklidňovat a tvářit se, že ví, kam jde.',
    perks: ['+15 % účinek Textilu', '+20 zdraví'],
    mods: { t_textil: 0.15, maxHp: 20 },
    ult: { id: 'kazajky', name: 'Hromadná kazajka', desc: 'Všichni na dohled dostanou kazajku a na chvíli ztuhnou.' }
  },
  kuchar: {
    name: 'Kuchař', cost: 1, start: 'knedlik',
    desc: 'Zaskakuje v kuchyni. Od té doby nikdo nechce přidat. Nikdo nesmí nechtít.',
    perks: ['+25 % účinek Jídla', '+30 % léčení'],
    mods: { t_jidlo: 0.25, heal: 0.3 },
    ult: { id: 'obed', name: 'Oběd se podává', desc: 'Prší knedlíky a Godias si 30 % zdraví přidá.' }
  },
  udrzbar: {
    name: 'Údržbář', cost: 2, start: 'svetr',
    desc: 'Má klíče od všeho a paměť na nic.',
    perks: ['+20 % účinek Techniky', '+70 % rychlost bourání', '+4 obrana'],
    mods: { t_technika: 0.2, dig: 0.7, armor: 4 },
    ult: { id: 'pojistky', name: 'Vypadly pojistky', desc: 'Výboje přeskáčou přes celou chodbu a omráčí ji.' }
  },
  vratny: {
    name: 'Vrátný', cost: 3, start: 'formular',
    desc: 'Bez propustky neprojde nikdo. Ani on sám, což je občas problém.',
    perks: ['+20 % účinek Úřadu', '+20 % stravenek', '+1 přehození karet'],
    mods: { t_urad: 0.2, gold: 0.2, reroll: 1 },
    ult: { id: 'zaviracka', name: 'Zavírací doba', desc: 'Na 5 sekund se všechno kromě Godiase zastaví.' }
  },
  psovod: {
    name: 'Psovod', cost: 4, start: 'pes',
    desc: 'Chodí s Bobíkem na procházky. Přesněji řečeno Bobík s ním.',
    perks: ['+25 % účinek Zvěře', '+8 % pohyb', '+25 % dosah sbírání'],
    mods: { t_zver: 0.25, speed: 0.08, magnet: 0.25 },
    ult: { id: 'smecka', name: 'Smečka', desc: 'Osm Bobíků na 9 sekund. Osm!' }
  },
  primar: {
    name: 'Zastupující primář', cost: 6, start: 'foukacka',
    desc: 'Primář je na konferenci. Od roku 2014. Někdo to podepisovat musí.',
    perks: ['+20 % účinek Lékárny', '+25 % síla stavů', '+15 % velká akce'],
    mods: { t_lekarna: 0.2, status: 0.25, ult: 0.15 },
    ult: { id: 'vizita', name: 'Velká vizita', desc: 'Všichni předstírají spánek. 6 sekund spí a schytají o 60 % víc.' }
  },
  pacient: {
    name: 'Omylem přijatý pacient', cost: 10, start: null,
    desc: 'Šel si jen pro kafe do špatných dveří. Teď má župan a názor.',
    perks: ['Náhodná první zbraň', 'Začíná s náhodným nálezem', '+12 % účinek všeho', '−15 zdraví'],
    mods: { dmg: 0.12, maxHp: -15, startRelic: 1 },
    ult: { id: 'zachvat', name: 'Záchvat smíchu', desc: 'Stane se cokoli z ostatních velkých akcí. Nikdo neví co.' }
  }
};
export const CLASS_IDS = Object.keys(CLASSES);
export const CLASS_MAX = 15;
export const classXpNeed = (lvl) => Math.round(60 * Math.pow(lvl + 1, 1.55));
/** Za každý stupeň praxe v dané pozici. */
export const CLASS_LEVEL_MODS = { dmg: 0.02, maxHp: 3, ult: 0.01 };
