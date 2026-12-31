/**
 * hp/dmg jsou hodnoty pro první patro na 1. stupni; škáluje je run.js.
 * ai: walk | zigzag | charge | ghost | shoot | leap | blink | buff | spawn | statue | thief | egg | split | sing | roll
 */
export const FOES = {
  pyzamak: {
    name: 'Pan Pyžamo', hp: 15, spd: 74, dmg: 7, r: 15, xp: 1, ai: 'walk',
    look: { pj: '#8fb8dc', stripe: '#f2f6f8', hair: 'tuft', hairC: '#6b4a2f', arms: 'front' },
    lines: ['Já už spím!', 'Kde je moje kaše?', 'Je pondělí?', 'Maminko?', 'Ještě pět minut!'],
    file: 'Ztratil papuče, číslo pokoje i pointu. Na rozdíl od ostatních si nemyslí, že je někdo jiný. Neví ani, kdo je on.'
  },
  slepice: {
    name: 'Slepičák', hp: 11, spd: 108, dmg: 6, r: 14, xp: 1, ai: 'zigzag',
    look: { pj: '#f4efe2', stripe: '#e0d6bd', hair: 'comb', arms: 'wings', prop: 'beak' },
    lines: ['Kokodák!', 'Kdo mi sedí na vajíčku?', 'Ko-ko-ko!', 'Zobat!'],
    file: 'Přesvědčen, že je slepice. Rodina ho nechtěla léčit, potřebovala vajíčka.'
  },
  toustovac: {
    name: 'Pan Toustovač', hp: 26, spd: 60, dmg: 8, r: 16, xp: 2, ai: 'shoot',
    shot: { kind: 'toast', speed: 205, cd: 3.2, range: 330 },
    look: { pj: '#c9ced6', stripe: '#9aa3b0', hair: 'toaster', arms: 'down' },
    lines: ['CVAK!', 'Dvě minuty dozlatova!', 'Nestrkej do mě vidličku!', 'Džem? Kde je džem?'],
    file: 'Střílí toasty. Odkud je bere, nikdo nezkoumal. Vedení na tom šetří snídaně.'
  },
  namesicnik: {
    name: 'Náměsíčník', hp: 21, spd: 52, dmg: 8, r: 15, xp: 2, ai: 'ghost',
    look: { pj: '#b9b3dd', stripe: '#dcd8f2', hair: 'nightcap', arms: 'front', eyes: 'closed' },
    lines: ['Zzz… lednička…', 'Zzz… doleva…', 'Zzz… to není moje střecha…'],
    file: 'Projde zdí, aniž by si toho všiml. Zeď si toho všimne vždycky.'
  },
  ridic: {
    name: 'Řidič Brm-Brm', hp: 30, spd: 66, dmg: 13, r: 16, xp: 2, ai: 'charge',
    look: { pj: '#d9534a', stripe: '#f0b93a', hair: 'helmet', arms: 'wheel', prop: 'wheel' },
    lines: ['Brm brm BRMMM!', 'Tady mám přednost!', 'Túúút!', 'Kde je tu parkování?'],
    file: 'Řídí neviditelné auto. Loni dostal skutečnou pokutu za skutečné parkování.'
  },
  alobal: {
    name: 'Alobalový Radek', hp: 44, spd: 58, dmg: 9, r: 16, xp: 3, ai: 'walk',
    resist: { technika: 0.45, zvuk: 0.7 },
    look: { pj: '#7f8f6a', stripe: '#a8b58f', hair: 'foil', arms: 'up' },
    lines: ['Čtou nám myšlenky!', 'Holubi nejsou skuteční!', 'Oni to vědí!', 'Víš, kdo vlastní lino?'],
    file: 'Alobal ho chrání před Technikou i Zvukem. Úřad na něj platí skvěle, tomu věřil odjakživa.'
  },
  babicka: {
    name: 'Babička s kočkami', hp: 48, spd: 44, dmg: 6, r: 16, xp: 4, ai: 'spawn', spawn: { type: 'kocka', n: 2, cd: 6 },
    look: { pj: '#c98aa6', stripe: '#f0d3df', hair: 'bun', hairC: '#d9d9de', arms: 'down', glasses: true },
    lines: ['Čičičí!', 'To je Mourek dvacátý!', 'Jsi nějaký hubený!', 'Ony nekoušou. Moc.'],
    file: 'Přijata s jednou kočkou. Podle posledního sčítání jich je v ústavu 214.'
  },
  kocka: {
    name: 'Kočka', hp: 6, spd: 128, dmg: 4, r: 10, xp: 0.5, ai: 'zigzag', animal: true,
    look: { cat: true, fur: '#d08a45' },
    lines: ['Mňau.', 'Mrrr.', '…'],
    file: 'Není pacient. Nemá papíry. Chová se, jako by jí to tu patřilo, a má pravdu.'
  },
  napoleon: {
    name: 'Napoleon z trojky', hp: 62, spd: 54, dmg: 10, r: 16, xp: 5, ai: 'buff', buff: { r: 170, spd: 0.4 },
    look: { pj: '#2f4f8f', stripe: '#d9c04a', hair: 'bicorne', arms: 'vest' },
    lines: ['Vpřed, má gardo!', 'Kde je Josefína?', 'Vaterló nebylo fér!', 'Na Moskvu! Vlastně na jídelnu!'],
    file: 'V ústavu je jich sedm. Každé úterý volí, kdo je ten pravý. Vždy vyhraje Marie.'
  },
  nudista: {
    name: 'Pan Sud', hp: 105, spd: 42, dmg: 13, r: 20, xp: 6, ai: 'walk', heavy: true,
    look: { barrel: true, hair: 'bald', arms: 'down', scale: 1.12 },
    lines: ['Pyžamo škrtí!', 'Svoboda!', 'Trochu tu táhne.', 'Neotáčej se!'],
    file: 'Odmítá textil z principu. Sud je kompromis, na kterém se shodla celá rada ústavu.'
  },
  kapitan: {
    name: 'Kapitán Deka', hp: 38, spd: 62, dmg: 12, r: 16, xp: 3, ai: 'leap',
    look: { pj: '#3f9a6b', stripe: '#f0c93a', hair: 'mask', arms: 'up', prop: 'cape' },
    lines: ['Spravedlnost!', 'Letím! Skoro!', 'Pláštěnka nebyla čistá!', 'Do nekonečna a k lékárničce!'],
    file: 'Superhrdina. Jeho schopností je skok z palandy. Slabinou je přistání.'
  },
  ninja: {
    name: 'Ninja z trojky', hp: 28, spd: 78, dmg: 10, r: 14, xp: 3, ai: 'blink',
    look: { pj: '#2c2c3a', stripe: '#3d3d50', hair: 'ninja', arms: 'front' },
    lines: ['Nikdy jsem tu nebyl.', '…tss…', 'Vidíš mě? Ne.', 'Stín stínů!'],
    file: 'Mistr maskování. Personál mu tři roky nosí oběd na prázdnou postel.'
  },
  houbar: {
    name: 'Houbař Vašek', hp: 40, spd: 50, dmg: 7, r: 16, xp: 3, ai: 'shoot',
    shot: { kind: 'mushroom', speed: 170, cd: 4.2, range: 360, cloud: 58 },
    look: { pj: '#8a6a45', stripe: '#a98a60', hair: 'mushroom', arms: 'down', prop: 'basket' },
    lines: ['Tahle je jedlá. Jednou.', 'Roste pod radiátorem!', 'Ochutnej!', 'Bedlaaa!'],
    file: 'Sbírá v lese, na zahradě i ve sprchách. Jeho smaženice má vlastní oddělení.'
  },
  trpaslik: {
    name: 'Zahradní trpaslík', hp: 30, spd: 118, dmg: 10, r: 13, xp: 2, ai: 'statue',
    look: { pj: '#3a78b5', stripe: '#3a78b5', hair: 'gnome', beard: true, arms: 'down', scale: 0.85 },
    lines: ['…', '(stojí)', '(rozhodně stojí)', 'Nehýbal jsem se!'],
    file: 'Hýbe se, jen když se na něj Godias nedívá. Je mu 42 let a měří 180 cm. V předklonu.'
  },
  vodnik: {
    name: 'Vodník Šploucháč', hp: 46, spd: 56, dmg: 9, r: 16, xp: 3, ai: 'egg', egg: { kind: 'puddle', cd: 2.6, r: 42, dmg: 5, life: 5 },
    resist: { lekarna: 0.6 },
    look: { pj: '#4f9a5a', stripe: '#6fb87a', hair: 'weed', hairC: '#3f7a35', arms: 'front', skin: '#a9d39a' },
    lines: ['Dušičku, prosím!', 'Kdo zavřel vodu?', 'Bul bul!', 'Kape mi ze šosu!'],
    file: 'Bydlí ve vaně na prvním patře. Vlastní 14 hrnečků a všechny podepsané.'
  },
  kohout: {
    name: 'Nosnice Kvokalová', hp: 34, spd: 64, dmg: 7, r: 16, xp: 3, ai: 'egg', egg: { kind: 'egg', cd: 3.4, r: 46, dmg: 11, life: 9 },
    look: { pj: '#e8a0a0', stripe: '#fbe3e3', hair: 'comb', arms: 'wings', prop: 'beak' },
    lines: ['Sneslo se to samo!', 'Kvok!', 'Nešlap mi po rodině!'],
    file: 'Vajíčka po ní zůstávají na podlaze. Praskají. Hlasitě a nespravedlivě.'
  },
  influencerka: {
    name: 'Influencerka Lajka', hp: 36, spd: 66, dmg: 6, r: 15, xp: 3, ai: 'shoot',
    shot: { kind: 'flash', speed: 260, cd: 3, range: 350, slow: 1.4 },
    look: { pj: '#e86fa8', stripe: '#ffd0e6', hair: 'long', hairC: '#e8c55a', arms: 'phone', prop: 'phone' },
    lines: ['Ahojky, moji blázínci!', 'Nejdřív foto!', 'Kód KAZAJKA10!', 'Tohle vlogujem!'],
    file: 'Myslí si, že ji sleduje půl milionu lidí. Alobalový Radek jí to potvrdil.'
  },
  uredni: {
    name: 'Věčný úředník', hp: 52, spd: 48, dmg: 9, r: 16, xp: 4, ai: 'shoot',
    shot: { kind: 'paper', speed: 220, cd: 2.8, range: 380, n: 3 }, resist: { urad: 0.4 },
    look: { pj: '#6a6f7a', stripe: '#7d838f', hair: 'side', hairC: '#4a4038', arms: 'down', glasses: true, tie: true },
    lines: ['Přijďte v úterý.', 'Tohle není moje okénko.', 'Chybí vám kolek!', 'Mám polední pauzu.'],
    file: 'Není pacient ani zaměstnanec. Sedí tu od roku 1981 a čeká na podpis.'
  },
  kun: {
    name: 'Dvoumístný kůň', hp: 84, spd: 72, dmg: 12, r: 22, xp: 5, ai: 'split', split: { type: 'pulkun', n: 2 }, heavy: true,
    look: { horse: true, scale: 1.1 },
    lines: ['Íhahá!', 'Kdo je dneska zadek?', 'Pravou! Tvoji pravou!'],
    file: 'Přední a zadní část spolu od Velikonoc nemluví. Rozdělují se při každé příležitosti.'
  },
  pulkun: {
    name: 'Polovina koně', hp: 26, spd: 104, dmg: 8, r: 14, xp: 1, ai: 'zigzag',
    look: { pj: '#a87345', stripe: '#8f5f36', hair: 'horse', arms: 'front' },
    lines: ['Já byl předek!', 'Konečně sám!', 'Íha?'],
    file: 'Obě poloviny tvrdí, že jsou ta přední.'
  },
  kouzelnik: {
    name: 'Kouzelník Pepino', hp: 58, spd: 52, dmg: 10, r: 16, xp: 5, ai: 'blink', shotOnBlink: { kind: 'card', n: 6, speed: 170 },
    look: { pj: '#5a3a8a', stripe: '#c9a83a', hair: 'tophat', arms: 'up', prop: 'wand' },
    lines: ['A teď… zmizím!', 'Je to vaše karta?', 'Kde je ten králík?', 'Dobrovolník! Vy!'],
    file: 'Jednou nechal zmizet vedoucího směny. Dodnes nikomu nechybí.'
  },
  opera: {
    name: 'Operní pěvkyně Áda', hp: 88, spd: 38, dmg: 10, r: 18, xp: 6, ai: 'sing', sing: { cd: 4.4, r: 170 }, resist: { zvuk: 0.3 }, heavy: true,
    look: { pj: '#a8324a', stripe: '#d9a83a', hair: 'viking', hairC: '#e8b84a', arms: 'up', mouth: 'open', scale: 1.1 },
    lines: ['LÁÁÁÁÁ!', 'Přídavek!', 'Kde je můj orchestr?', 'Mi mi mi MÍÍÍ!'],
    file: 'Vyzpívala všechna okna v západním křídle. Topení v zimě vychází draho.'
  },
  valec: {
    name: 'Valivý Bořek', hp: 54, spd: 88, dmg: 12, r: 18, xp: 4, ai: 'roll', heavy: true,
    look: { pj: '#e0a23a', stripe: '#f6d58a', hair: 'bald', arms: 'roll', roll: true },
    lines: ['Kutálím seeee!', 'Bacha dole!', 'Strike!'],
    file: 'Přesvědčen, že je bowlingová koule. Rekord: devět sester a jeden rentgen.'
  },
  kosmonaut: {
    name: 'Kosmonaut Bez Rakety', hp: 66, spd: 50, dmg: 11, r: 17, xp: 4, ai: 'leap', floaty: true,
    look: { pj: '#e6e9ee', stripe: '#e07a3a', hair: 'fishbowl', arms: 'up' },
    lines: ['Hůstne, máme problém!', 'Malý krok pro mě…', 'Došel mi kyslík i kakao!', 'Hvězdy, samé hvězdy!'],
    file: 'Akvárko na hlavě je vypůjčené. Rybička Adélka o tom ví a má své podmínky.'
  },
  martan: {
    name: 'Marťan Zdeněk', hp: 50, spd: 60, dmg: 10, r: 15, xp: 4, ai: 'shoot',
    shot: { kind: 'zap', speed: 250, cd: 2.4, range: 390 },
    look: { pj: '#7a4aa8', stripe: '#9a6ac8', hair: 'antenna', arms: 'front', skin: '#8fd05a' },
    lines: ['Zaveďte mě k vedoucímu!', 'Bíp bup!', 'Naše planeta má lepší jídelnu!', 'Mám zelenou kartu!'],
    file: 'Natřený balakrylem. Tvrdí, že přiletěl z Marsu. Z okna pokoje 12 je to jen kousek.'
  },
  brambora: {
    name: 'Pan Brambora', hp: 42, spd: 80, dmg: 9, r: 18, xp: 3, ai: 'roll', heavy: true,
    look: { potato: true, pj: '#c79a52', stripe: '#a87c3a', hair: 'sprout', arms: 'down' },
    lines: ['Jsem varný typ B!', 'Loupat zakázáno!', 'Kdo tu řekl hranolky?!', 'Klíčím!'],
    file: 'Považuje se za bramboru. V bramborářském ústavu v Brodě ho dvakrát málem vystavili.'
  },
  basnik: {
    name: 'Havlíček z pětky', hp: 42, spd: 56, dmg: 9, r: 15, xp: 3, ai: 'shoot',
    shot: { kind: 'paper', speed: 235, cd: 3, range: 370, n: 2 }, resist: { urad: 0.6 },
    look: { pj: '#39405c', stripe: '#4d5678', hair: 'side', hairC: '#2a2026', beard: 'goatee', arms: 'up', prop: 'quill' },
    lines: ['Pozor, rýmuju!', 'Cenzura ven z pokoje!', 'Tohle nám nevytisknou!', 'Epigram bolí víc než loket!'],
    file: 'Myslí si, že je Karel Havlíček Borovský. Píše epigramy na personál. Bohužel jsou dobré.'
  },
  hlasny: {
    name: 'Ponocný Bdělák', hp: 78, spd: 42, dmg: 10, r: 17, xp: 5, ai: 'sing', sing: { cd: 4.8, r: 160 }, resist: { zvuk: 0.45 },
    look: { pj: '#5a4a6a', stripe: '#7a688c', hair: 'straw', beard: true, arms: 'down', prop: 'lantern' },
    lines: ['Odbila jedenáctá hodina!', 'Vše v pořádku! Lžu!', 'Spěte sladce! TO JE ROZKAZ!', 'Hoří? Nehoří? Škoda!'],
    file: 'Hlásí každou půlhodinu přesný čas. Hodinky nemá, takže si ho vymýšlí.'
  },
  zlodej: {
    name: 'Zloděj lžiček', hp: 70, spd: 120, dmg: 0, r: 15, xp: 6, ai: 'thief', loot: 14, rare: true,
    look: { pj: '#3f3f4a', stripe: '#e8e8ea', hair: 'burglar', arms: 'up', prop: 'sack' },
    lines: ['Hehe, lžičky!', 'Já nic, to cinká samo!', 'Mě nechytíš!'],
    file: 'V jídelně se od jara jí vidličkou i polévka. Kdo ho chytí, tomu se vysypou stravenky.'
  }
};
export const FOE_IDS = Object.keys(FOES);

/** Těžké případy: jeden na konci každého z prvních tří pater. */
export const MINIBOSSES = {
  nakladak: {
    name: 'Kamion Brm-Brm', title: 'Řidič, tentokrát s návěsem', hp: 900, spd: 62, dmg: 16, r: 34, base: 'ridic', scale: 2.1,
    attacks: [{ do: 'charge', n: 3 }, { do: 'radial', n: 10, kind: 'honk', speed: 170 }, { do: 'charge', n: 2 }],
    lines: ['TŮŮŮT! Široký náklad!', 'Kilometry se samy neudělají!'],
    file: 'Má za sebou tři tisíce kilometrů. Všechny po chodbě B.'
  },
  aria: {
    name: 'Áda Céčková', title: 'Primadona se třemi tisíci decibely', hp: 1000, spd: 40, dmg: 14, r: 36, base: 'opera', scale: 2,
    attacks: [{ do: 'ring', n: 2 }, { do: 'spread', n: 7, arc: 1.2, kind: 'note', speed: 200 }, { do: 'ring', n: 3 }],
    lines: ['Tohle vám zazpívám OD ZAČÁTKU!', 'Publikum zůstane sedět!'],
    file: 'Její vysoké C se v ústavu používá místo požárního poplachu.'
  },
  kvocna: {
    name: 'Matka Kvočna', title: 'Hlava rodiny. Velmi velké rodiny', hp: 950, spd: 54, dmg: 13, r: 34, base: 'kohout', scale: 2.1,
    attacks: [{ do: 'summon', type: 'slepice', n: 7 }, { do: 'rain', n: 6, r: 52, kind: 'egg' }, { do: 'charge', n: 1 }],
    lines: ['Kdo mi sáhl na mladé?!', 'Kvok znamená KVOK!'],
    file: 'Vejce na vánoční cukroví pro celé město. Nikdo se neptá odkud.'
  },
  toustmaster: {
    name: 'Toustmaster 3000', title: 'Osm plátků, žádné slitování', hp: 920, spd: 46, dmg: 13, r: 34, base: 'toustovac', scale: 2.1,
    attacks: [{ do: 'spiral', n: 26, kind: 'toast', speed: 180 }, { do: 'spread', n: 5, arc: 0.8, kind: 'toast', speed: 260 }, { do: 'rain', n: 5, r: 50, kind: 'fire' }],
    lines: ['Stupeň opečení: ŠEST!', 'Drobky budou všude!'],
    file: 'Vznikl, když se Pan Toustovač dočetl o umělé inteligenci.'
  },
  dekaman: {
    name: 'Superkapitán Peřina', title: 'Hrdina, kterého si nikdo neobjednal', hp: 880, spd: 66, dmg: 15, r: 33, base: 'kapitan', scale: 2,
    attacks: [{ do: 'jump', n: 3 }, { do: 'radial', n: 12, kind: 'feather', speed: 190 }, { do: 'jump', n: 2 }],
    lines: ['Přiletím, ani nemrkneš!', 'Peřina zla je poražena… vlastně ne!'],
    file: 'Létá. Krátce. Směrem dolů.'
  },
  mag: {
    name: 'Velký Pepino', title: 'Iluzionista, kterému došly iluze', hp: 860, spd: 52, dmg: 13, r: 32, base: 'kouzelnik', scale: 2,
    attacks: [{ do: 'blink' }, { do: 'radial', n: 14, kind: 'card', speed: 175 }, { do: 'blink' }, { do: 'spiral', n: 22, kind: 'card', speed: 160 }],
    lines: ['Rozříznu vás napůl! Zatím jen obrazně!', 'Vaše karta je… dvojka?'],
    file: 'Králíka hledá dodnes. Králík se dobře schovává.'
  },
  sudmaster: {
    name: 'Obří Sud', title: 'Rezervoár svobody', hp: 1250, spd: 38, dmg: 17, r: 38, base: 'nudista', scale: 1.95,
    attacks: [{ do: 'charge', n: 1 }, { do: 'jump', n: 2 }, { do: 'summon', type: 'nudista', n: 2 }],
    lines: ['Nic neskrývám! Bohužel!', 'Otvírám naturistickou sezónu!'],
    file: 'Do sudu se vejde 300 litrů. Nebo on.'
  }
};
export const MINIBOSS_IDS = Object.keys(MINIBOSSES);

/** Šéfové pavilonů. `phases` = zlomek zdraví, pod kterým se přidá tempo a další útoky. */
export const BOSSES = {
  napoleonXIV: {
    name: 'Napoleon XIV.', title: 'Císař chodby, král výtahu, vévoda od radiátoru', hp: 2700, spd: 58, dmg: 17, r: 42, base: 'napoleon', scale: 2.5,
    attacks: [{ do: 'rain', n: 7, r: 58, kind: 'cannon' }, { do: 'summon', type: 'pyzamak', n: 8 }, { do: 'charge', n: 2 }, { do: 'spread', n: 9, arc: 1.3, kind: 'cannonball', speed: 210 }],
    phase2: [{ do: 'summon', type: 'napoleon', n: 2 }, { do: 'rain', n: 11, r: 58, kind: 'cannon' }],
    lines: ['Ústav, to jsem já!', 'Gardo, nasadit bačkory!', 'Elba byla lepší než tahle postel!'],
    file: 'Dobyl polovinu Evropy a celou společenskou místnost. Trůn je židle z jídelny.'
  },
  gulasnik: {
    name: 'Šéfkuchař Gulášník', title: 'Osmkrát nominován. Hygienou.', hp: 3100, spd: 50, dmg: 18, r: 44, base: 'chef', scale: 2.5,
    attacks: [{ do: 'rain', n: 8, r: 62, kind: 'soup', leave: 'fire' }, { do: 'spread', n: 7, arc: 1, kind: 'dumpling', speed: 230 }, { do: 'spiral', n: 30, kind: 'dumpling', speed: 170 }, { do: 'charge', n: 1 }],
    phase2: [{ do: 'summon', type: 'toustovac', n: 4 }, { do: 'radial', n: 18, kind: 'dumpling', speed: 190 }],
    lines: ['Kdo tady nechtěl PŘÍDAVEK?!', 'Talíř se u mě vrací prázdný!', 'Omáčka je základ státu!'],
    file: 'Recept na jeho guláš je utajený. Interpol by ho přesto rád viděl.'
  },
  kompost: {
    name: 'Zahradník Kompost', title: 'Ten, co roste pod námi', hp: 3000, spd: 60, dmg: 18, r: 42, base: 'gardener', scale: 2.4,
    attacks: [{ do: 'burrow', n: 2 }, { do: 'rain', n: 8, r: 54, kind: 'root' }, { do: 'summon', type: 'trpaslik', n: 6 }, { do: 'radial', n: 14, kind: 'seed', speed: 200 }],
    phase2: [{ do: 'burrow', n: 4 }, { do: 'spiral', n: 28, kind: 'seed', speed: 185 }],
    lines: ['Zasadím tě ke kedlubnám!', 'Žížaly jsou na mé straně!', 'Kdo mi šlápl na salát?!'],
    file: 'Zakopal se na podzim. Na jaře vyrašil. Od té doby odmítá obuv.'
  },
  hnat: {
    name: 'Hnát z radnice', title: 'Neznáš dne ani hodiny. On taky ne', hp: 3150, spd: 58, dmg: 19, r: 42, base: 'skeleton', scale: 2.4,
    attacks: [{ do: 'charge', n: 2 }, { do: 'spread', n: 9, arc: 1.2, kind: 'bone', speed: 230 }, { do: 'ring', n: 3 }, { do: 'rain', n: 8, r: 58, kind: 'bell' }],
    phase2: [{ do: 'spiral', n: 32, kind: 'bone', speed: 190 }, { do: 'summon', type: 'hlasny', n: 2 }, { do: 'radial', n: 16, kind: 'bone', speed: 205 }],
    lines: ['Odbila tvoje hodina!', 'Stojím tam staletí a nikdo nepřinese židli!', 'Kosa je moje! Tráva taky!'],
    file: 'Pacient v masce brodského Hnáta. Ten pravý kostlivec stojí pořád v okně staré radnice a tváří se, že ho nezná.'
  },
  lucifer: {
    name: 'Topič Luciper', title: 'Peklo, sklep, dveře vlevo', hp: 3300, spd: 56, dmg: 20, r: 42, base: 'devil', scale: 2.4,
    attacks: [{ do: 'radial', n: 16, kind: 'ember', speed: 195 }, { do: 'rain', n: 9, r: 56, kind: 'fire', leave: 'fire' }, { do: 'charge', n: 2 }, { do: 'ring', n: 2 }],
    phase2: [{ do: 'spiral', n: 36, kind: 'ember', speed: 190 }, { do: 'summon', type: 'valec', n: 4 }],
    lines: ['Vítej v pekle! Zavři, táhne!', 'Uhlí došlo, vezmu tebe!', 'Tady je věčný oheň. A věčná revize.'],
    file: 'Myslí si, že je čert. Topí za to celou zimu zadarmo, tak mu to nikdo nevymlouvá.'
  },
  reditel: {
    name: 'Ředitel Mgr. Bc. DiS. Razítko', title: 'Neschválil ani tuhle bitvu', hp: 3600, spd: 48, dmg: 20, r: 42, base: 'director', scale: 2.4,
    attacks: [{ do: 'stampline', n: 7, r: 50 }, { do: 'spread', n: 11, arc: 1.5, kind: 'paper', speed: 240 }, { do: 'summon', type: 'uredni', n: 3 }, { do: 'spiral', n: 30, kind: 'paper', speed: 200 }],
    phase2: [{ do: 'stampline', n: 10, r: 50 }, { do: 'rain', n: 12, r: 54, kind: 'stamp' }],
    lines: ['Vaše žádost o přežití se ZAMÍTÁ!', 'Na tohle máme formulář!', 'Škrtám vám dovolenou! I minulou!'],
    file: 'Ukázalo se, že skutečný ředitel odešel v roce 2003. Tohle je pan Kubát z pokoje 8.'
  },
  falesny: {
    name: 'Ten druhý Godias', title: 'Pacient, který si myslí, že je Godias', hp: 4600, spd: 84, dmg: 21, r: 34, base: 'fakegodias', scale: 1.9,
    attacks: [{ do: 'spread', n: 9, arc: 1.2, kind: 'jacket', speed: 260 }, { do: 'charge', n: 3 }, { do: 'ring', n: 2 }, { do: 'spiral', n: 32, kind: 'slipper', speed: 210 }, { do: 'rain', n: 9, r: 58, kind: 'pillow' }],
    phase2: [{ do: 'blink' }, { do: 'radial', n: 22, kind: 'jacket', speed: 220 }, { do: 'summon', type: 'pyzamak', n: 10 }, { do: 'jump', n: 3 }],
    lines: ['Godias jsem JÁ!', 'Zkus dokázat, že nejsi pacient ty!', 'Hezký plášť. Je můj!', 'Mám i tvoji svačinu!'],
    file: 'Má stejný plášť, stejný úsměv i stejný rozvrh služeb. Mzdová účtárna dodnes neví, komu to posílá.'
  }
};
export const BOSS_IDS = Object.keys(BOSSES);

/** Vzhledy, které patří jen bossům. */
export const BOSS_LOOKS = {
  chef: { pj: '#f4f2ea', stripe: '#d9d4c4', hair: 'chefhat', arms: 'up', prop: 'ladle', belly: true },
  gardener: { pj: '#5a7a3a', stripe: '#6f9148', hair: 'straw', beard: true, arms: 'up', prop: 'rake', skin: '#d9a87a' },
  skeleton: { pj: '#2a2a38', stripe: '#343446', hair: 'skull', arms: 'up', prop: 'scythe', skin: '#f2eddc', ribs: true },
  devil: { pj: '#5a2a24', stripe: '#73362d', hair: 'horns', arms: 'up', prop: 'fork', skin: '#e2705a', beard: 'goatee' },
  director: { pj: '#2f3a52', stripe: '#3c4966', hair: 'comboverr', arms: 'down', glasses: true, tie: true, prop: 'stamp', belly: true },
  fakegodias: { godias: true }
};
