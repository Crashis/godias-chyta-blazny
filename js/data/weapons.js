export const TAGS = {
  textil: { name: 'Textil', color: '#5f7fd0' },
  jidlo: { name: 'Jídlo', color: '#d98a2b' },
  zvuk: { name: 'Zvuk', color: '#b04fb0' },
  lekarna: { name: 'Lékárna', color: '#2f9e8f' },
  urad: { name: 'Úřad', color: '#c4302b' },
  technika: { name: 'Technika', color: '#5d6b7a' },
  zver: { name: 'Zvěř', color: '#8a6034' }
};

/** Hodnota běžné karty; vzácnost ji násobí. `min` = nejnižší vzácnost, od které karta padá. */
export const WEAPON_STATS = {
  dmg: { name: 'účinek', v: 0.18, w: 10 },
  rate: { name: 'rychlost', v: 0.12, w: 8 },
  area: { name: 'velikost', v: 0.12, w: 6 },
  speed: { name: 'rychlost letu', v: 0.15, w: 3 },
  dur: { name: 'výdrž', v: 0.15, w: 5 },
  kb: { name: 'odstrčení', v: 0.25, w: 2 },
  crit: { name: 'šance na trefu do černého', v: 0.05, w: 5 },
  count: { name: 'kus navíc', v: 1, w: 3, flat: true, min: 2 },
  pierce: { name: 'blázen navíc na jednu ránu', v: 1, w: 4, flat: true, min: 1 },
  chains: { name: 'přeskok navíc', v: 1, w: 5, flat: true, min: 1 },
  bounces: { name: 'odraz navíc', v: 1, w: 4, flat: true, min: 1 }
};

const oc = (id, name, desc, mods, flags = {}, wild = false) => ({ id, name, desc, mods, flags, wild });
const wild = (id, name, desc, mods, flags = {}) => oc(id, name, desc, mods, flags, true);

/**
 * base: dmg, cd (s), count, pierce, area (px), speed (px/s), dur (s), kb, crit.
 * cost: razítka za odemčení ve skladu; 0 = k dispozici od začátku.
 */
export const WEAPONS = {
  sitka: {
    name: 'Síťka na motýly', tag: 'textil', cost: 0,
    desc: 'Máchne před sebe a sbalí všechno, co se nestihlo skrčit.',
    joke: 'Motýla v ní nikdo nikdy neviděl. Zato pana Nováka každý čtvrtek.',
    base: { dmg: 17, cd: 0.9, area: 104, kb: 150, crit: 0.05 },
    ups: ['dmg', 'rate', 'area', 'kb', 'crit'],
    ocs: [
      oc('oka', 'Menší oka', 'Neproklouzne ani hubený. +35 % účinek.', { dmg: 0.35 }),
      oc('tyc', 'Teleskopická tyč', 'Z výprodeje rybářských potřeb. +30 % dosah.', { area: 0.3 }),
      oc('med', 'Síťka od medu', 'Ulepený blázen je pomalý blázen. Lepí na 2 s.', { dmg: 0.1 }, { sticky: 2 }),
      wild('vrtule', 'Vrtule', 'Točíš se jako Godias po firemním večírku. Máchne kolem dokola, ale o 15 % pomaleji.', { rate: -0.15 }, { spin: true }),
      wild('dvojka', 'Obouručák', 'Druhá síťka do druhé ruky. Každé máchnutí se zopakuje dozadu.', { dmg: -0.1 }, { echo: 1, echoFlip: true }),
      wild('vlecna', 'Vlečná síť', 'Zabaveno rybářské stráži. +90 % účinek, přitahuje místo odhazování.', { dmg: 0.9, rate: -0.2 }, { pull: true })
    ]
  },
  kazajka: {
    name: 'Kazajkomet', tag: 'textil', cost: 0,
    desc: 'Střílí svěrací kazajky. Velikost M sedne každému, když se zatlačí.',
    joke: 'Rukávy se vážou samy. Skoro. Dobře, vůbec.',
    base: { dmg: 18, cd: 0.8, count: 1, pierce: 2, area: 13, speed: 540, dur: 1.3, kb: 60, crit: 0.05 },
    ups: ['dmg', 'rate', 'count', 'pierce', 'area', 'speed', 'crit'],
    ocs: [
      oc('xxl', 'Velikost XXL', 'Vejdou se do ní dva. +50 % velikost, +1 blázen na ránu.', { area: 0.5, pierce: 1 }),
      oc('zip', 'Rychlozip', 'Švadlena měla světlou chvilku. +30 % rychlost střelby.', { rate: 0.3 }),
      oc('buzola', 'Kazajka s buzolou', 'Sama si najde majitele. Navádí se.', { dmg: 0.1 }, { homing: 4 }),
      wild('rodinne', 'Rodinné balení', '+3 kazajky na výstřel, každá o 30 % slabší. Rukávů je tam osm.', { count: 3, dmg: -0.3 }),
      wild('molitan', 'Přecpaná molitanem', 'Při zásahu praskne a obalí i okolí.', { rate: -0.2 }, { boom: 70 }),
      wild('sponky', 'Sešitá sponkovačkou', 'Trefa do černého třikrát častěji, ale letí jen kousek.', { crit: 0.25, dmg: 0.4, dur: -0.45 })
    ]
  },
  foukacka: {
    name: 'Uspávací foukačka', tag: 'lekarna', cost: 0,
    desc: 'Rychlé šipky s meduňkou. Po pár zásazích pacient spinká.',
    joke: 'Nádech nosem, výdech pusou. NIKDY obráceně, ptej se Lojzy.',
    base: { dmg: 7, cd: 0.3, count: 1, pierce: 1, area: 7, speed: 760, dur: 1, kb: 15, crit: 0.08 },
    status: { sleep: 14 },
    ups: ['dmg', 'rate', 'count', 'pierce', 'crit', 'speed'],
    ocs: [
      oc('medunka', 'Dvojitá meduňka', 'Uspává dvakrát rychleji.', {}, { sleep: 14 }),
      oc('plice', 'Trubačovy plíce', 'Godias nastoupil do dechovky. +30 % rychlost.', { rate: 0.3 }),
      oc('tresne', 'Třešňové pecky', 'Došly šipky. +45 % účinek, sem tam někdo utrousí lentilku navíc.', { dmg: 0.45 }, { killXp: 0.08 }),
      wild('kulomet', 'Kulometná foukačka', '+90 % rychlost, −35 % účinek. Godiasovi se motá hlava.', { rate: 0.9, dmg: -0.35 }),
      wild('jehlicky', 'Akupunktura zdarma', 'Každá šipka se rozletí na 3 jehličky.', { rate: -0.1 }, { split: 3 }),
      wild('trumf', 'Velká fouka', 'Jedna pořádná rána: +180 % účinek, +3 blázni na šipku, −50 % rychlost.', { dmg: 1.8, pierce: 3, rate: -0.5, area: 1 })
    ]
  },
  polstar: {
    name: 'Polštářové dělo', tag: 'textil', cost: 0,
    desc: 'Metá polštáře, co se roztrhnou a zavalí okolí peřím.',
    joke: 'Alergici na peří se hlásí na chodbě B. Kýchnutím.',
    base: { dmg: 26, cd: 1.6, count: 1, area: 82, speed: 430, dur: 1, kb: 170, crit: 0.05 },
    ups: ['dmg', 'rate', 'area', 'count', 'kb', 'crit'],
    ocs: [
      oc('husi', 'Husí peří', 'Prémiová kvalita. +35 % velikost výbuchu.', { area: 0.35 }),
      oc('dratky', 'Polštář po babičce', 'Bůhví, co v něm je. +45 % účinek.', { dmg: 0.45 }),
      oc('levandule', 'Levandulová náplň', 'Voní, uklidňuje, uspává.', {}, { sleep: 35 }),
      wild('kazeta', 'Polštářek v polštáři', 'Po výbuchu vyletí 4 menší polštářky.', { dmg: -0.1 }, { cluster: 4 }),
      wild('valecna', 'Válečná matrace', '+130 % účinek, +60 % velikost, ale nabíjí ji tři lidi.', { dmg: 1.3, area: 0.6, rate: -0.45 }),
      wild('baterie', 'Polštářová baterie', '+2 polštáře, míří kam chtějí.', { count: 2, dmg: -0.15 }, { sloppy: true })
    ]
  },
  knedlik: {
    name: 'Knedlíkomet', tag: 'jidlo', cost: 0,
    desc: 'Houskové knedlíky z úterka. Odrážejí se od zdí i od čel.',
    joke: 'Kuchařka přísahá, že jsou čerstvé. Geolog tvrdí opak.',
    base: { dmg: 14, cd: 1.15, count: 2, bounces: 4, area: 12, speed: 400, dur: 3.2, kb: 90, crit: 0.05 },
    ups: ['dmg', 'rate', 'count', 'bounces', 'area', 'speed'],
    ocs: [
      oc('tuhy', 'Předvčerejší', 'Tvrdší než zubařský účet. +40 % účinek.', { dmg: 0.4 }),
      oc('gumovy', 'Gumové těsto', '+4 odrazy a o čtvrtinu delší let.', { bounces: 4, dur: 0.25 }),
      oc('omacka', 'Svíčková omáčka', 'Kdo dostane, ten klouže a lepí. Zpomaluje.', { dmg: 0.1 }, { sticky: 1.5 }),
      wild('pulka', 'Krájený nití', 'Při odrazu od blázna se knedlík rozpůlí. Jednou.', {}, { halve: true }),
      wild('bramborovy', 'Bramborový obr', '+120 % velikost, +110 % účinek, −1 knedlík.', { area: 1.2, dmg: 1.1, count: -1, rate: -0.15 }),
      wild('plneny', 'Plněný švestkou', 'Poslední odraz bouchne. Pozor na pecku.', {}, { finale: 95 })
    ]
  },
  papuce: {
    name: 'Papučový bumerang', tag: 'textil', cost: 0,
    desc: 'Letí tam, letí zpátky, bolí oběma směry.',
    joke: 'Technika předávaná z babičky na vnuka přes záda.',
    base: { dmg: 14, cd: 1.35, count: 1, area: 15, speed: 470, dur: 0.62, kb: 45, crit: 0.08 },
    ups: ['dmg', 'rate', 'count', 'area', 'dur', 'crit'],
    ocs: [
      oc('levy', 'Pár je pár', '+1 papuče. Levá konečně našla pravou.', { count: 1, dmg: -0.05 }),
      oc('podpatek', 'Dřevák', 'Holandská kvalita. +45 % účinek, +15 % velikost.', { dmg: 0.45, area: 0.15 }),
      oc('dalka', 'Babiččina ruka', 'Dohodí přes celou chodbu. +45 % dolet.', { dur: 0.45, speed: 0.15 }),
      wild('kolotoc', 'Kolotoč', 'Papuče místo návratu ještě dvakrát obkrouží Godiase.', { rate: -0.15 }, { orbitBack: true }),
      wild('smrad', 'Nevětrané', 'Zásah pacienta rozveselí k slzám. Lechtá a oslabuje.', { dmg: 0.15 }, { tickle: 3 }),
      wild('sestka', 'Celý botník', '+4 papuče, −45 % účinek. Vlastníci si je vyzvednou v pondělí.', { count: 4, dmg: -0.45 })
    ]
  },
  radio: {
    name: 'Rádio s dechovkou', tag: 'zvuk', cost: 0,
    desc: 'Hraje kolem Godiase. Kdo je blízko, tomu mlaskne tuba do duše.',
    joke: 'Vypnout nejde. Ladit nejde. Je to vlastně pacient číslo nula.',
    base: { dmg: 6, cd: 0.5, area: 118, kb: 8, crit: 0 },
    ups: ['dmg', 'rate', 'area', 'crit'],
    ocs: [
      oc('basy', 'Basový repráček', 'Vykradené z trabanta. +25 % dosah.', { area: 0.25 }),
      oc('stanice', 'Lepší stanice', '+40 % účinek a méně reklam.', { dmg: 0.4 }),
      oc('ukolebavka', 'Půlnoční ukolébavky', 'Pomalu uspává všechny v dosahu.', {}, { sleep: 5 }),
      wild('solo', 'Tubové sólo', 'Každý pátý takt je sólo: čtyřnásobný účinek a odhodí okolí.', {}, { solo: 5 }),
      wild('sluchatka', 'Rozbitý knoflík hlasitosti', '+100 % účinek, +40 % dosah, ale Godias z toho je o 8 % pomalejší.', { dmg: 1, area: 0.4 }, { selfSlow: 0.08 }),
      wild('sousede', 'Rušení nočního klidu', 'Čím víc bláznů v dosahu, tím větší účinek (až +150 %).', { area: 0.1 }, { crowd: 1.5 })
    ]
  },
  tacy: {
    name: 'Tácy z jídelny', tag: 'jidlo', cost: 0,
    desc: 'Krouží kolem Godiase. Fyzika to nevysvětlila, kuchyň to neřeší.',
    joke: 'Pořád se na nich drží trocha hrášku.',
    base: { dmg: 12, cd: 0.45, count: 3, area: 92, speed: 3.1, kb: 110, crit: 0.05 },
    ups: ['dmg', 'count', 'area', 'speed', 'kb', 'crit'],
    ocs: [
      oc('nerez', 'Nerezové tácy', 'S certifikátem na čelní náraz. +40 % účinek.', { dmg: 0.4 }),
      oc('servis', 'Servis pro šest', '+2 tácy.', { count: 2, dmg: -0.05 }),
      oc('polevka', 'Horká polévka', 'Vylévá se na všechny. Pálí.', {}, { hot: 0.5 }),
      wild('pila', 'Cirkulárka', '+90 % rychlost otáčení, tácy zasahují dvakrát častěji.', { speed: 0.9, rate: 0.9, dmg: -0.2 }),
      wild('druha', 'Dvoupatrová obsluha', 'Druhý kruh táců ve dvojnásobné vzdálenosti.', { dmg: -0.1 }, { ring2: true }),
      wild('stit', 'Číšníkův reflex', 'Tácy sestřelují vše, co po Godiasovi letí.', { area: 0.15 }, { block: true })
    ]
  },
  formular: {
    name: 'Formulář 27B', tag: 'urad', cost: 2,
    desc: 'Vlaštovky z tiskopisů. Žadatele si najdou samy.',
    joke: 'Vyplňte hůlkovým písmem. Ve třech kopiích. Za letu.',
    base: { dmg: 11, cd: 1, count: 2, pierce: 1, area: 9, speed: 330, dur: 3, kb: 20, crit: 0.06 },
    status: {}, homing: 7,
    ups: ['dmg', 'rate', 'count', 'pierce', 'speed', 'crit'],
    ocs: [
      oc('kopie', 'Průklepák', '+1 vlaštovka z kopíráku.', { count: 1 }),
      oc('spis', 'Tvrdé desky', '+40 % účinek. Hrany jsou ostré.', { dmg: 0.4 }),
      oc('kolek', 'Kolek za stravenku', 'Chycený blázen občas utrousí stravenku.', { dmg: 0.1 }, { killGold: 0.12 }),
      wild('rejstrik', 'Hromadné podání', '+4 vlaštovky, −35 % účinek.', { count: 4, dmg: -0.35 }),
      wild('odvolani', 'Odvolání se zamítá', 'Vlaštovka po zásahu míří na dalšího, a dalšího, a dalšího. +4 blázni.', { pierce: 4, rate: -0.2 }),
      wild('skartace', 'Skartovačka', 'Chycený blázen vybuchne v konfety a zasáhne okolí.', {}, { killBoom: 75 })
    ]
  },
  gulas: {
    name: 'Kotlík guláše', tag: 'jidlo', cost: 3,
    desc: 'Vyklopí na zem kaluž guláše. Šest knedlíků v ceně nejsou.',
    joke: 'Pálivost: ano.',
    base: { dmg: 9, cd: 2.4, count: 1, area: 74, dur: 3.4, speed: 380, kb: 0, crit: 0.03 },
    tick: 0.4,
    ups: ['dmg', 'rate', 'area', 'dur', 'count'],
    ocs: [
      oc('feferonka', 'Feferonka navíc', 'Kdo vyleze z guláše, ještě chvíli pálí.', {}, { hot: 0.45 }),
      oc('kotel', 'Obecní kotel', '+35 % velikost kaluže.', { area: 0.35 }),
      oc('drozdi', 'Druhý den je nejlepší', '+50 % výdrž, +15 % účinek.', { dur: 0.5, dmg: 0.15 }),
      wild('lava', 'Segedín z pekla', '+140 % účinek, −30 % velikost. Kachličky plakaly.', { dmg: 1.4, area: -0.3 }),
      wild('poledne', 'Polední výdej', '+2 kotlíky najednou, −25 % rychlost.', { count: 2, rate: -0.25 }),
      wild('dotace', 'Porce pro personál', 'Godias stojící v guláši se léčí. Hygiena o tom neví.', { area: 0.1 }, { healIn: 2.2 })
    ]
  },
  hasicak: {
    name: 'Hasičák', tag: 'lekarna', cost: 3,
    desc: 'Kužel pěny. Máčí, zpomaluje, uhasí i nejžhavější nápad.',
    joke: 'Revize propadla v roce 2009. O to větší má tlak.',
    base: { dmg: 5, cd: 0.13, area: 175, dur: 1.5, kb: 26, crit: 0.03 },
    status: { wet: 3 }, pause: 1.1,
    ups: ['dmg', 'area', 'dur', 'rate', 'kb'],
    ocs: [
      oc('tlak', 'Vyšší tlak', '+30 % dostřel, +50 % odstrčení.', { area: 0.3, kb: 0.5 }),
      oc('pena', 'Pěna do koupele', '+40 % účinek a voní po borovici.', { dmg: 0.4 }),
      oc('naplne', 'Velká bomba', '+50 % výdrž náplně.', { dur: 0.5 }),
      wild('snezny', 'Sněhový hasičák', 'Pacienty rychle znehybní. Ne spánkem, zimou.', { dmg: -0.15 }, { sleep: 8 }),
      wild('oboustranny', 'Prasklá hadice', 'Stříká dopředu i dozadu.', { dmg: -0.05 }, { rear: true }),
      wild('nepretrzite', 'Zaseknutá páčka', 'Nikdy nepřestane stříkat, ale o 30 % slaběji.', { dmg: -0.3 }, { nonstop: true })
    ]
  },
  mop: {
    name: 'Mokrá podlaha', tag: 'technika', cost: 4,
    desc: 'Godias za sebou vytírá. Kdo na to šlápne, letí.',
    joke: 'Cedulka „Pozor, kluzko“ se ztratila. Dvakrát.',
    base: { dmg: 7, cd: 0.55, area: 46, dur: 3, kb: 0, crit: 0.03 },
    status: { wet: 2 }, tick: 0.4, slip: 0.22,
    ups: ['dmg', 'area', 'dur', 'rate'],
    ocs: [
      oc('savo', 'Víc saponátu', '+45 % účinek.', { dmg: 0.45 }),
      oc('siroky', 'Široký mop', '+30 % velikost louže.', { area: 0.3 }),
      oc('mydlo', 'Ztracené mýdlo', 'Šance na uklouznutí je dvojnásobná.', {}, { slip: 0.22 }),
      wild('potopa', 'Prasklé potrubí', 'Louže vydrží dvakrát déle a pomalu se roztahují.', { dur: 1, dmg: -0.15 }, { growZone: 0.35 }),
      wild('proud', 'Prodlužka ve vodě', 'Louže jiskří a přeskakují na sousedy. BOZP omdlela.', { dmg: 0.3 }, { chain: 2 }),
      wild('zavodni', 'Závodní vytírání', 'Dokud se Godias hýbe, louže mají +110 % účinek.', { rate: 0.25 }, { moving: 1.1 })
    ]
  },
  pes: {
    name: 'Terapeutický pes Bobík', tag: 'zver', cost: 5,
    desc: 'Přiběhne, olízne, povalí. Terapie funguje.',
    joke: 'Má víc kurzů než Godias. A vyšší plat.',
    base: { dmg: 20, cd: 0.55, count: 1, area: 20, speed: 330, kb: 40, crit: 0.1 },
    ups: ['dmg', 'rate', 'speed', 'crit', 'count'],
    ocs: [
      oc('granule', 'Prémiové granule', '+40 % účinek. Godias taky ochutnal.', { dmg: 0.4 }),
      oc('kamarad', 'Bobíkův brácha', '+1 pes. Jmenuje se taky Bobík.', { count: 1, dmg: -0.1 }),
      oc('aport', 'Aport!', 'Bobík nosí lentilky i stravenky.', { speed: 0.25 }, { fetch: true }),
      wild('jezevcik', 'Smečka jezevčíků', '+4 psi, každý o 50 % slabší. Zabírají stejně místa.', { count: 4, dmg: -0.5, speed: 0.2 }),
      wild('bernardyn', 'Bernardýn Bohouš', 'Obr: +170 % účinek, zasáhne vše kolem sebe, běhá pomaleji.', { dmg: 1.7, speed: -0.25, rate: -0.2 }, { bigDog: true }),
      wild('steky', 'Hlasitý štěkot', 'Zásah vyděsí okolí: uspává a lechtá zároveň.', {}, { sleep: 20, tickle: 2 })
    ]
  },
  megafon: {
    name: 'Megafon', tag: 'zvuk', cost: 5,
    desc: '„VEČERKA!“ Tlaková vlna, co srovná celou chodbu.',
    joke: 'Slyšeli ho i ve vedlejším okrese. Šli spát taky.',
    base: { dmg: 22, cd: 2.7, area: 235, kb: 330, crit: 0.05 },
    ups: ['dmg', 'rate', 'area', 'kb', 'crit'],
    ocs: [
      oc('baterky', 'Nové baterky', '+30 % rychlost.', { rate: 0.3 }),
      oc('hlasivky', 'Vajíčko na hlasivky', '+40 % účinek.', { dmg: 0.4 }),
      oc('uspavacka', 'Monotónní hlas', 'Čte provozní řád. Uspává.', {}, { sleep: 40 }),
      wild('ozvena', 'Ozvěna', 'Večerka! …čerka! …erka! Vlna se dvakrát zopakuje.', { dmg: -0.15 }, { echo: 2 }),
      wild('sept', 'Zlověstný šepot', '+160 % účinek, ale o polovinu menší dosah.', { dmg: 1.6, area: -0.45 }),
      wild('vysavac', 'Zapojený obráceně', 'Vlna blázny přitáhne. Skvělé, když máš co dělat zblízka.', { dmg: 0.35, rate: 0.15 }, { pull: true })
    ]
  },
  bublifuk: {
    name: 'Bublifuk', tag: 'lekarna', cost: 6,
    desc: 'Pomalé bubliny, co blázna obalí a zvednou.',
    joke: 'Nejúčinnější přístroj na oddělení. Oficiálně hračka.',
    base: { dmg: 13, cd: 1.05, count: 3, pierce: 3, area: 19, speed: 125, dur: 4, kb: 0, crit: 0.04 },
    status: { sleep: 22 },
    ups: ['dmg', 'rate', 'count', 'area', 'dur', 'pierce'],
    ocs: [
      oc('jar', 'Kapka jaru navíc', '+35 % velikost bublin.', { area: 0.35 }),
      oc('dech', 'Dlouhý dech', '+2 bubliny.', { count: 2, dmg: -0.05 }),
      oc('duha', 'Duhové bubliny', 'Rozesmějí. Rozesmátý blázen se chytá líp.', { dmg: 0.15 }, { tickle: 3 }),
      wild('prask', 'Praskavé', 'Bublina na konci praskne a zasáhne okolí.', {}, { finale: 80 }),
      wild('obri', 'Obří bublina', 'Jedna, zato jako skříň. +200 % velikost, +160 % účinek, projde vším. Bubliny navíc ji posílí.', { area: 2, dmg: 1.6, count: -2, pierce: 20, rate: -0.25 }, { solo: true }),
      wild('stado', 'Zamilované bubliny', 'Bubliny se lepí na nejbližšího blázna.', { speed: 0.6 }, { homing: 3 })
    ]
  },
  vozik: {
    name: 'Splašený vozík', tag: 'technika', cost: 7,
    desc: 'Jídelní vozík bez brzd. Projede blázny i sádrokartonem.',
    joke: 'Vyjel v roce 1998. Zastávka: neplánovaná.',
    base: { dmg: 44, cd: 3, count: 1, area: 32, speed: 560, dur: 1.6, kb: 280, crit: 0.08 },
    ups: ['dmg', 'rate', 'area', 'count', 'dur', 'crit'],
    ocs: [
      oc('naklad', 'Plný nádobí', '+45 % účinek. Rozbije se to jen jednou.', { dmg: 0.45 }),
      oc('kolecka', 'Promazaná kolečka', '+30 % rychlost nabití, +20 % rychlost jízdy.', { rate: 0.3, speed: 0.2 }),
      oc('siroko', 'Vozík na prádlo', '+50 % velikost.', { area: 0.5 }),
      wild('zpatky', 'Zpáteční lístek', 'Na konci jízdy se otočí a jede znovu.', { rate: -0.1 }, { returns: true }),
      wild('souprava', 'Vlaková souprava', '+3 vozíky za sebou, každý o 35 % slabší.', { count: 3, dmg: -0.35 }, { train: true }),
      wild('gulasovy', 'Teče z něj guláš', 'Nechává za sebou pálivou stopu.', { dmg: -0.1 }, { trail: true })
    ]
  },
  razitko: {
    name: 'Razítko shůry', tag: 'urad', cost: 8,
    desc: 'Z nebe padá obří razítko ZAMÍTNUTO. Bez odvolání.',
    joke: 'Shora se u nás vždycky rozhodovalo nejlíp.',
    base: { dmg: 38, cd: 1.5, count: 1, area: 56, kb: 60, crit: 0.1 },
    ups: ['dmg', 'rate', 'count', 'area', 'crit'],
    ocs: [
      oc('kulate', 'Kulaté razítko', 'Teprve teď to platí. +45 % účinek.', { dmg: 0.45 }),
      oc('poduska', 'Nová poduška', '+35 % velikost.', { area: 0.35 }),
      oc('modre', 'Modrý inkoust', 'Orazítkovaní lepí k zemi.', {}, { sticky: 2.5 }),
      wild('petkrat', 'Pětkrát, ať je klid', 'Úředník se rozjel. +3 razítka, −35 % účinek.', { count: 3, dmg: -0.35 }),
      wild('schvaleno', 'SCHVÁLENO', 'Kdo má po razítku pod 20 % šílenosti, je hned chycen.', {}, { exec: 0.2 }),
      wild('statni', 'Státní pečeť', '+170 % účinek, +70 % velikost, −45 % rychlost. Podpis ministra v ceně.', { dmg: 1.7, area: 0.7, rate: -0.45 })
    ]
  },
  svetr: {
    name: 'Nabitý svetr', tag: 'technika', cost: 9,
    desc: 'Statická elektřina z umělého vlákna přeskakuje z blázna na blázna.',
    joke: '100 % polyester. 100 % zločin.',
    base: { dmg: 17, cd: 1.15, chains: 4, area: 150, kb: 20, crit: 0.06 }, electric: true,
    ups: ['dmg', 'rate', 'chains', 'area', 'crit'],
    ocs: [
      oc('balonek', 'Třený balónkem', '+40 % účinek.', { dmg: 0.4 }),
      oc('rolak', 'Rolák', '+3 přeskoky.', { chains: 3 }),
      oc('koberec', 'Šoupání po koberci', 'Dokud se Godias hýbe, +60 % účinek.', {}, { moving: 0.6 }),
      wild('komplet', 'Souprava s ponožkami', 'Výboj vyšlehne i podruhé.', { dmg: -0.15 }, { echo: 1 }),
      wild('bourka', 'Bouřka v sušičce', '+110 % účinek, +60 % dosah skoku, −35 % rychlost.', { dmg: 1.1, area: 0.6, rate: -0.35 }),
      wild('vlasy', 'Vlasy na ježka', 'Zasažení se smějí, jak vypadají. Lechtá a oslabuje.', { rate: 0.15 }, { tickle: 3 })
    ]
  },
  paska: {
    name: 'Páskovací věžička', tag: 'technika', cost: 10,
    desc: 'Automat na lepicí pásku. Godias ho postaví a ten už si poradí.',
    joke: 'Co nespraví páska, to nespraví ani pojišťovna.',
    base: { dmg: 10, cd: 6.5, count: 1, area: 8, speed: 620, dur: 11, pierce: 1, kb: 25, crit: 0.05 },
    status: { sticky: 0.8 }, fire: 0.38,
    ups: ['dmg', 'rate', 'dur', 'pierce', 'count', 'crit'],
    ocs: [
      oc('stribrna', 'Stříbrná páska', '+40 % účinek. Ta správná.', { dmg: 0.4 }),
      oc('kabel', 'Delší kabel', '+45 % výdrž věžičky.', { dur: 0.45 }),
      oc('hlaven', 'Oboustranná páska', '+2 blázni na ránu.', { pierce: 2 }),
      wild('sklad', 'Sklad se vyklízí', 'Dvě věžičky najednou, obě o čtvrtinu slabší.', { count: 1, dmg: -0.25, rate: 0.2 }),
      wild('minipaska', 'Přetočený motorek', 'Věžička střílí dvakrát rychleji, ale vydrží polovinu.', { dur: -0.5 }, { turretRate: 1 }),
      wild('batoh', 'Věžička na zádech', 'Nestojí na zemi, jede s Godiasem.', { dmg: -0.1 }, { ride: true })
    ]
  },
  holubi: {
    name: 'Holubí letka', tag: 'zver', cost: 12,
    desc: 'Hejno přeletí chodbu a bombarduje. Mířit netřeba.',
    joke: 'Důchodce z lavičky je cvičil dvacet let. Na tohle.',
    base: { dmg: 21, cd: 3.6, count: 4, area: 44, speed: 430, kb: 30, crit: 0.06 },
    ups: ['dmg', 'rate', 'count', 'area', 'crit'],
    ocs: [
      oc('rohlik', 'Rohlík na cestu', '+30 % rychlost náletů.', { rate: 0.3 }),
      oc('tresen', 'Po třešních', '+45 % účinek a barva nepustí.', { dmg: 0.45 }),
      oc('postovni', 'Poštovní holubi', 'Občas donesou stravenku.', { dmg: 0.1 }, { killGold: 0.1 }),
      wild('eskadra', 'Celá náměstí', '+6 holubů, −30 % účinek.', { count: 6, dmg: -0.3 }),
      wild('cap', 'Zmatený čáp', 'Jeden čáp místo hejna: +260 % účinek, +90 % velikost. Holubi navíc ho posílí.', { dmg: 2.6, area: 0.9, count: -3 }, { solo: true }),
      wild('lepivi', 'Přírodní lepidlo', 'Zasažení se lepí k zemi a po chycených občas zůstane kaluž.', {}, { sticky: 2, puddle: true })
    ]
  }
};

export const WEAPON_IDS = Object.keys(WEAPONS);

/** Úrovně zbraně, na kterých se vybírá vylepšení bez záruky. */
export const OC_LEVELS = [5, 10, 16, 24];
/** Úrovně směny, na kterých Godias dostane další vybavení. */
export const NEW_WEAPON_LEVELS = [4, 9, 15];
export const MAX_WEAPONS = 4;
export const SERVICE_MAX = 10;
