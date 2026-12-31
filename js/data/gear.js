/** 8 kusů výbavy × 10 úrovní. `per` = bonus za každou úroveň, `extra` = jednorázový bonus na dané úrovni. */
const slot = (name, stat, per, tiers, extra = {}, k = 1) => ({ name, stat, per, tiers, extra, k });

export const GEAR = {
  plast: slot('Plášť', 'výdrž a obrana', { maxHp: 14, armor: 2.5 }, [
    ['Igelitka s otvory', 'Z Večerky. Nese stopy po rohlících.'],
    ['Plášť po kolegovi', 'Kolega odešel ve spěchu. A bez pláště.'],
    ['Vyžehlený plášť', 'Poprvé v historii oddělení.'],
    ['Plášť s náprsní kapsou', 'V kapse propiska. V propisce naděje.'],
    ['Prošívaný plášť', 'Prošila ho Jiřina. I s ubrusem.'],
    ['Plášť s podšívkou z kazajek', 'Drží tě pohromadě, i když nechceš.'],
    ['Olověný plášť z rentgenu', 'Chrání před zářením i před vedením.'],
    ['Plášť s výsuvnými lokty', 'Vyvinuto pro frontu v menze.'],
    ['Pancéřový plášť krizového štábu', 'Přežije blázny, audit i Vánoce.'],
    ['Zlatý plášť primáře', 'Primář ho hledá od úterka. Nic nevíš.']
  ], { 5: { revive: 1 }, 10: { armor: 12, maxHp: 40 } }, 1.1),

  boty: slot('Boty', 'pohyb', { speed: 0.025, dashCd: 0.05 }, [
    ['Ponožky s dírou', 'Palec větrá. Reflexy taky.'],
    ['Nazouváky bez páru', 'Obě levé. Točíš se rychleji doleva.'],
    ['Zdravotní pantofle', 'Dírkované, aby z nich vytekla důstojnost.'],
    ['Sálovky', 'Na světlé podlaze nekreslí. Na tmavé jo.'],
    ['Tenisky z akce', 'Tři proužky a jeden navíc.'],
    ['Boty s gelem', 'Gel byl původně na vlasy.'],
    ['Kolečkové tenisky', 'Kvůli těm nastoupil na ortopedii.'],
    ['Bačkory s pohonem', 'Pohon: strach z vrchní sestry.'],
    ['Raketové nazouváky', 'Na inhalátor. Dva vdechy a letíš.'],
    ['Sedmimílové papuče', 'Došly až z pohádkové terapie.']
  ], { 4: { dashDmg: 25 }, 7: { dashCount: 1 }, 10: { speed: 0.08, dashDmg: 60 } }),

  rukavice: slot('Rukavice', 'účinek zbraní', { dmg: 0.08 }, [
    ['Palčáky na šňůrce', 'Maminka je provlékla rukávy.'],
    ['Kuchyňské chňapky', 'Horké případy? Žádný problém.'],
    ['Gumové rukavice', 'Růžové. Po lokty. Budí respekt.'],
    ['Zahradnické rukavice', 'Na trny, kaktusy a pana Vomáčku.'],
    ['Brankářská lapačka', 'Kdo jde do rohu, neutíká.'],
    ['Svářečské rukavice', 'Uchopíš i žhavé téma.'],
    ['Rukavice s protiskluzem', 'Chytíš i namydleného nudistu.'],
    ['Boxerky ze skříňky č. 13', 'Majitel se nehlásí. Raději.'],
    ['Hydraulické rukavice', 'Podání ruky pouze na vlastní nebezpečí.'],
    ['Rukavice Pevného stisku', 'Vedení je zakázalo. Odbory povolily.']
  ], { 5: { count: 0, crit: 0.05 }, 10: { dmg: 0.25 } }, 1.25),

  bryle: slot('Brýle', 'trefy do černého', { crit: 0.018, critDmg: 0.06 }, [
    ['Brýle z cereálií', 'Papírové. Jedno sklo červené, druhé chybí.'],
    ['Slevněné dioptrie', 'Cizí předpis, vlastní odvaha.'],
    ['Plavecké brýle', 'Kapky slz ani guláše tě nezastaví.'],
    ['Čtečky na gumičku', 'Přečteš i písmo vrchní sestry.'],
    ['Sluneční brýle na noc', 'Nevidíš nic. Vypadáš skvěle.'],
    ['Svářečské brýle', 'Konečně se dá koukat na výplatní pásku.'],
    ['Lupa z filatelie', 'Zvětší problém, ať se líp trefuje.'],
    ['Noční vidění', 'Z armádního výprodeje. Vše je zelené. I bylo.'],
    ['Rentgenové brýle', 'Vidíš do lidí. Hlavně svačiny.'],
    ['Vševidoucí monokl', 'Vidí i to, co ještě neprovedli.']
  ], { 4: { bossDmg: 0.1 }, 7: { bossDmg: 0.15 }, 10: { critDmg: 0.5, crit: 0.05 } }),

  opasek: slot('Opasek', 'rychlost a velikost', { rate: 0.03, area: 0.025 }, [
    ['Provázek od buchet', 'Drží kalhoty i naději.'],
    ['Pásek od županu', 'Župan se teď nedá zavřít. Pacient taky ne.'],
    ['Opasek s karabinou', 'Cinká. Blázni vědí, že jdeš.'],
    ['Ledvinka', 'Módní zločin, praktický trest.'],
    ['Opasek s pouzdrem na sponkovačku', 'Tas rychleji než úřednice v pátek.'],
    ['Montérský pás', 'Osm kapes. V sedmi drobky.'],
    ['Pás s navijákem', 'Klíče se vracejí samy. Občas i s ránou.'],
    ['Zápasnický pás oddělení', 'Vyhrál jsi ho nad sušenkou.'],
    ['Taktický pás zásahovky', 'Nikdo neví, kde zásahovka je. Bez pásu nikde.'],
    ['Kouzelný opasek', 'Pepino tvrdí, že ho nezapomněl schválně.']
  ], { 5: { dur: 0.15 }, 10: { rate: 0.1, area: 0.1 } }, 1.15),

  pytel: slot('Pytel na kořist', 'dosah a stravenky', { magnet: 0.1, gold: 0.05 }, [
    ['Kapsa s dírou', 'Co spadne dírou, to najdeš v botě.'],
    ['Taška na bačkory', 'Vyšitý traktůrek. Hrdě nošeno.'],
    ['Síťovka', 'Vidět je všechno, vypadne jen půlka.'],
    ['Pytel na prádlo', 'Prádlo počká. Už čeká od března.'],
    ['Nákupní taška na kolečkách', 'Závodní edice. Vrže do kopce.'],
    ['Krosna', 'Vejde se do ní celá svačina i s ledničkou.'],
    ['Magnetická brašna', 'Přitahuje lentilky, stravenky a revizory.'],
    ['Pytel od Mikuláše', 'Zapomněl ho tu. I s čertem.'],
    ['Kufr na dvojité dno', 'Pod dnem je další dno. A pod ním oběd.'],
    ['Bezedná peněženka', 'Nikdo ji neviděl otevřenou. Nikdy.']
  ], { 4: { discount: 0.1 }, 10: { gold: 0.25, discount: 0.1 } }, 0.9),

  termoska: slot('Termoska', 'léčení', { regen: 0.12, heal: 0.06 }, [
    ['Kelímek z automatu', 'Bez kelímku. Automat nalil jen tak.'],
    ['Hrnek „Nejlepší zaměstnanec“', 'Vyhrál jsi ho sám nad sebou.'],
    ['Čutora z tábora', 'Čaj z roku 1996. Pořád vlažný.'],
    ['Termoska s traktorem', 'Udrží teplo až tři minuty.'],
    ['Termoska po dědovi', 'Voní po rumu. Čaj v ní nebyl nikdy.'],
    ['Konvice z nemocničního bufetu', 'Zvládne celou směnu a půlku příští.'],
    ['Přenosný kávovar', 'Na záda. Popáleniny v ceně.'],
    ['Kapačka s espressem', 'Schváleno nikým. Doporučeno všemi.'],
    ['Věčný šálek', 'Doplňuje se sám. Ptát se nechceš.'],
    ['Studna mládí 0,75 l', 'Vratná láhev, záloha tři stravenky.']
  ], { 5: { killHeal: 0.04 }, 10: { regen: 1.2 } }, 0.95),

  odznak: slot('Jmenovka', 'zkušenosti a štěstí', { xp: 0.03, luck: 0.05 }, [
    ['Jmenovka „GODIÁŠ“', 'S překlepem. Oprava trvá 60 pracovních dní.'],
    ['Odznak plavce', 'Šnek. Ale zasloužený.'],
    ['Placka „Ptejte se mě“', 'Ptají se. Neustále. Na všechno.'],
    ['Visačka brigádníka', 'Pravomoci: otevřít okno.'],
    ['Služební průkaz', 'Fotka je hrozná, moc skutečná.'],
    ['Stříbrný odznak BOZP', 'Teď smíš na štafle. Na první stupeň.'],
    ['Odznak s blikačkou', 'Vidět na kilometr. Slyšet na dva.'],
    ['Šerifská hvězda', 'Z karnevalu. Pacienti jí věří.'],
    ['Medaile za 100 směn', 'Čokoládová. Sežraná. Obal zůstal.'],
    ['Průkaz „Můžu všechno“', 'Vydal sis ho sám. Funguje skvěle.']
  ], { 5: { reroll: 1 }, 8: { banish: 1 }, 10: { choices: 1 } }, 1.05)
};

export const GEAR_IDS = Object.keys(GEAR);
export const GEAR_MAX = 10;
const GOLD = [60, 150, 330, 680, 1250, 2200, 3800, 6400, 10500, 17000];
const STAMPS = [0, 0, 1, 2, 4, 7, 11, 16, 24, 36];
const SLIPPERS = [0, 0, 0, 0, 0, 0, 0, 1, 2, 4];
export const gearCost = (id, tier) => ({
  gold: Math.round(GOLD[tier] * GEAR[id].k / 5) * 5,
  stamps: STAMPS[tier],
  slippers: SLIPPERS[tier]
});

/** Školení: tři pilíře, každý má čtyři ročníky po dvou kurzech. Ročník se odemyká počtem absolvovaných hodin v pilíři. */
const course = (id, pillar, year, name, desc, mods, max = 5, cost = 1) => ({ id, pillar, year, name, desc, mods, max, cost });
export const PILLARS = {
  sila: { name: 'Pevná ruka', desc: 'Jak chytat rychleji a důrazněji.' },
  telo: { name: 'Zdravé tělo', desc: 'Jak dožít rána. Ideálně v celku.' },
  hlava: { name: 'Chytrá hlava', desc: 'Jak z toho něco mít.' }
};
export const YEAR_REQ = [0, 5, 13, 23];
export const TALENTS = [
  course('stisk', 'sila', 0, 'Kurz pevného stisku', 'Účinek zbraní', { dmg: 0.05 }),
  course('rozcvicka', 'sila', 0, 'Ranní rozcvička s mopem', 'Rychlost zbraní', { rate: 0.025 }),
  course('anatomie', 'sila', 1, 'Anatomie pro údržbáře', 'Šance na trefu do černého', { crit: 0.02 }, 5, 1.2),
  course('rozpeti', 'sila', 1, 'Roztahování rukou', 'Velikost všeho', { area: 0.03 }, 5, 1.2),
  course('tezke', 'sila', 2, 'Seminář Těžké případy', 'Účinek na bosse a těžké případy', { bossDmg: 0.07 }, 5, 1.6),
  course('psychologie', 'sila', 2, 'Psychologie za víkend', 'Síla spánku, lechtání, lepení a pálení', { status: 0.1 }, 5, 1.6),
  course('mistr', 'sila', 3, 'Mistr v oboru chytání', 'Účinek trefy do černého', { critDmg: 0.12 }, 5, 2.2),
  course('navic', 'sila', 3, 'Přednáška „Vezmi dva“', 'Kus navíc pro všechny zbraně, co něco metají', { count: 1 }, 1, 9),

  course('jidelnicek', 'telo', 0, 'Vyvážený jídelníček', 'Maximální zdraví', { maxHp: 8 }),
  course('schody', 'telo', 0, 'Schody místo výtahu', 'Rychlost pohybu', { speed: 0.02 }),
  course('otuzovani', 'telo', 1, 'Otužování v kotelně', 'Obrana', { armor: 2 }, 5, 1.2),
  course('dychani', 'telo', 1, 'Hluboké dýchání', 'Samoléčba za sekundu', { regen: 0.12 }, 5, 1.2),
  course('klouzani', 'telo', 2, 'Klouzání po linu', 'Skluz se nabíjí rychleji', { dashCd: 0.07 }, 5, 1.5),
  course('rameno', 'telo', 2, 'Otevírání dveří ramenem', 'Rychlost bourání', { dig: 0.18 }, 5, 1.2),
  course('svacina', 'telo', 3, 'Teorie druhé svačiny', 'Léčení ze všech zdrojů', { heal: 0.12 }, 5, 1.8),
  course('zmrtvych', 'telo', 3, 'První pomoc sám sobě', 'Jedno vstání z podlahy za směnu', { revive: 1 }, 1, 11),

  course('sporeni', 'hlava', 0, 'Finanční gramotnost', 'Víc stravenek', { gold: 0.06 }),
  course('pozornost', 'hlava', 0, 'Nácvik pozornosti', 'Víc zkušeností', { xp: 0.03 }),
  course('magnet', 'hlava', 1, 'Dlouhé prsty', 'Dosah sbírání', { magnet: 0.12 }, 5, 1),
  course('horoskop', 'hlava', 1, 'Čtení horoskopů', 'Štěstí na vzácnější karty', { luck: 0.07 }, 5, 1.3),
  course('kolegialita', 'hlava', 2, 'Kolegialita v praxi', 'Velká akce se nabíjí rychleji', { ult: 0.08 }, 5, 1.4),
  course('smlouvani', 'hlava', 2, 'Smlouvání s automatem', 'Levnější automat na chodbě', { discount: 0.05 }, 5, 1.3),
  course('prehoz', 'hlava', 3, 'Umění rozmyslet si to', 'Přehození karet navíc', { reroll: 1 }, 3, 3),
  course('naskok', 'hlava', 3, 'Příchod před směnou', 'Začínáš o úroveň výš', { startLvl: 1 }, 3, 4)
];
export const TALENT_BY_ID = Object.fromEntries(TALENTS.map((t) => [t.id, t]));
export const talentCost = (t, rank) => {
  const y = t.year;
  return {
    gold: Math.round((55 + y * 130) * t.cost * Math.pow(1.72, rank) / 5) * 5,
    stamps: y === 0 ? 0 : Math.round((y - 0.4) * t.cost * (1 + rank * 0.6)),
    slippers: 0
  };
};

/** Servis zbraní: 10 úrovní na každou zbraň. */
export const serviceCost = (rank) => ({
  gold: Math.round(70 * Math.pow(1.55, rank) / 5) * 5,
  stamps: rank < 3 ? 0 : (rank - 2) * 2,
  slippers: rank >= 9 ? 1 : 0
});
export const SERVICE_NOTES = {
  3: 'začíná s úrovní navíc',
  6: 'první úprava bez záruky už na 4. úrovni',
  10: 'vybíráš ze 4 úprav místo 3'
};
