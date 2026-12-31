/** Hlášky Godiase během směny. */
export const GODIAS = {
  start: ['Tak jo. Klid. Je to jen práce.', 'Kdo zase nechal otevřené dveře?', 'Osm hodin a jdu domů. Maximálně.', 'Mám plášť, síťku a hypotéku. Jdeme na to.', 'Dneska bude klid. (Nebyl.)'],
  hurt: ['Au! To byl loket!', 'Tohle hlásím!', 'Já mám křehké kosti!', 'Moje svačina!', 'Nekousat!', 'To bude v hlášení!', 'Pojišťovna tohle neproplatí!'],
  low: ['Potřebuju kafe. Hned.', 'Vidím světlo… to je zářivka.', 'Maminka říkala, ať jdu na účetnictví.', 'Kde je tu lékař?! Aha…'],
  level: ['Rostu!', 'Zvyšte mi i plat!', 'Kariéra!', 'Tohle dám do životopisu.', 'Cítím se kvalifikovaněji.'],
  boss: ['Tohle v náplni práce nebylo.', 'Zavolejte někoho kompetentního! Aha, to jsem já.', 'Ten se do kazajky M nevejde.', 'Můžem si o tom promluvit?'],
  catch: ['Do postýlky!', 'Další!', 'Hop a spinkat!', 'Sedí jako ulitá!', 'Kašička bude v osm!', 'A máme tě!'],
  gold: ['Stravenka! Nikdo nic neviděl.', 'Cink. Moje.', 'Tohle je na oběd. Na zítřejší dva.'],
  dig: ['Tady stejně být neměla.', 'Dveře? Kdo potřebuje dveře.', 'To byl sádrokarton. Snad.'],
  relic: ['Tohle si vypůjčím. Navždy.', 'Ztráty a nálezy: teď už jen nálezy.'],
  ambulance: ['Sanitka! Konečně!', 'Taxi!', 'Kdo řídí? Hlavně ať ne Brm-Brm!'],
  idle: ['Jen si tu odpočinu.', 'Stát je taky práce.', 'Pauza. Zákonná.'],
  cat: ['Čičí. Pojď k tatínkovi.']
};

/** Hlášení rozhlasu při kombu. */
export const COMBOS = [
  [15, 'Slušný úlovek'], [30, 'Plná sanitka'], [60, 'Hromadný příjem'], [100, 'Došly postele'],
  [160, 'Dochází kazajky'], [250, 'Vedení je dojaté'], [400, 'Volali z novin'], [600, 'Ústav roku'], [900, 'Godias je legenda'], [1400, 'Už to není legální']
];

/** Vrchní sestra Jiřina ve vysílačce na začátku pater. */
export const NURSE = {
  prijem: ['Godiasi, tady Jiřina. Dveře na příjmu jsou dokořán a Napoleon má plán. Všichni Napoleoni.', 'Půlnoc. Pokoj 6 hraje na schovávanou s pokojem 7. Nikdo nehledá.', 'Vlčí hodina. Pyžama došla, tak se nelekej.', 'Za chvíli vizita. Napoleon XIV. si sedl na recepci a vydává dekrety. Vyřeš to.'],
  jidelna: ['V jídelně došla čočka. Lidé pláčou radostí i vzteky.', 'Někdo pustil robot na těsto. Těsto vyhrává.', 'Babička Vlasta nakrmila kočky guláš. Teď chtějí víc.', 'Gulášník zjistil, že nikdo nechce přidat. Běž tam. Hlavně nic neochutnávej!'],
  zahrada: ['Pacienti šli plít záhony. Záhony už nejsou.', 'Trpaslíci na zahradě: včera pět, dneska třicet. My žádné nemáme.', 'Slyšíš ty krtiny? To nejsou krtci.', 'Zahradník Kompost vyrašil. Říká, že jsi plevel.'],
  brod: ['Godiasi, někdo nechal otevřenou branku. Půlka ústavu je v Brodě na náměstí a má hlad.', 'Na náměstí recitují epigramy a lidi tleskají. Pospěš si, než někoho z nich zvolí.', 'Volali z bramborářského ústavu. Chybí jim jedna brambora. Dva metry, modré oči.', 'Kostlivec na radnici je ve svém okně. Tak kdo tam pobíhá s tou kosou?!'],
  sklep: ['V kotelně je tma. Vypínač je za tmou.', 'Potrubí šeptá tvoje jméno. Neodpovídej mu, má pak řeči.', 'Teplota 48 stupňů. Odbory posílají pohled.', 'Topič Luciper roztopil peklo. Doslova, účet je na tebe.'],
  vedeni: ['Porada vedení trvá od března. Někdo ji musí ukončit.', 'Pozor na koberec! Stál víc než ty.', 'Úředníci se množí dělením kompetencí.', 'Ředitel odmítá podepsat ráno. Bez razítka nevyjde slunce!'],
  mars: ['Tělocvična se odmlčela. Naposled hlásili „přistání“.', 'Mars je zamčený zevnitř. Klíč má ten s akvárkem.', 'Godiasi, volal mi Godias. Že je na Marsu. S kým to teď mluvím?', 'Poslouchej mě. Jeden z vás je pacient. Moc prosím, ať to nejsi ty.']
};

export const VICTORY = {
  prijem: 'Napoleon XIV. abdikoval na matraci. Příjem je zase příjemný, tedy skoro.',
  jidelna: 'Gulášník spinká s vařečkou v náručí. Zítra bude čočka.',
  zahrada: 'Kompost je zpátky v záhonu. Zalévat dvakrát týdně.',
  brod: 'Falešný Hnát leží v postýlce. Ten pravý na radnici zatleskal. Trochu to chrastilo.',
  sklep: 'Luciper slíbil, že bude topit jen v kotli. Zatím drží slovo.',
  vedeni: 'Pan Kubát se vrátil na pokoj 8. Ústav je bez ředitele a nikdo nepoznal rozdíl.',
  mars: 'Ten druhý Godias dostal tvoji starou jmenovku a je šťastný. Jen ta tvoje fotka v kartotéce… proč je u pokoje 13?'
};

export const DEFEAT = [
  'Godias usnul ve službě. Blázni ho přikryli dekou.',
  'Godiase uložili na pokoj 13. Prý jen na chvilku.',
  'Blázni si zvolili nového ošetřovatele. Je to fíkus.',
  'Godias dostal kazajku. Velikost M. Sedla.',
  'Směna skončila předčasně. Hlášení psala kočka.',
  'Godias omdlel. Pan Toustovač mu udělal snídani.'
];

export const RANKS = [
  [0, 'Brigádník'], [300, 'Noční brigádník'], [1200, 'Pomocná síla'], [3500, 'Ošetřovatel'], [8000, 'Starší ošetřovatel'], [16000, 'Vedoucí směny'],
  [30000, 'Postrach chodeb'], [55000, 'Mistr síťky'], [100000, 'Národní chytač'], [180000, 'Živá legenda'], [320000, 'Socha před ústavem']
];

export const TIPS = [
  'Zeď ze sádrokartonu se dá zbourat. Stačí do ní jít a nemyslet na účet.',
  'Mokrý blázen a Nabitý svetr jsou nejlepší kamarádi.',
  'Spící blázen schytá o 60 % víc. A chrápe.',
  'Zahradní trpaslík se hýbe, jen když se na něj nedíváš.',
  'Na Alobalového Radka neplatí technika. Zato formuláře ho děsí.',
  'Stravenky ušetřené v automatu na chodbě si odneseš do skříňky.',
  'Skluzem projdeš skrz blázny. Skrz zeď ne, zkoušeli jsme.',
  'Lepší plášť je lepší plášť.',
  'Střed Evropy je v Brodě a je to trychtýř. Nikdo z místních se nediví.',
  'Brodský Hnát má kosu a spoustu času. Ty máš síťku a osm hodin.',
  'V zásilce od maminky je vždycky nález. A trenky.',
  'Během skluzu ti nikdo nic neudělá. Mimo práci to neplatí, zkoušel to.'
];
