export const RARITIES = [
  { id: 'bezne', name: 'Běžné', color: '#5b6b62', mult: 1, w: 60 },
  { id: 'lepsi', name: 'Lepší', color: '#2e7d4f', mult: 1.5, w: 26 },
  { id: 'vzacne', name: 'Vzácné', color: '#2f62b5', mult: 2.2, w: 10 },
  { id: 'paradni', name: 'Parádní', color: '#8a3fae', mult: 3.2, w: 3 },
  { id: 'legenda', name: 'Legenda', color: '#cf7a12', mult: 4.8, w: 0.7 }
];

/** Karty pro Godiase samotného. `v` = hodnota běžné karty. */
export const STAT_CARDS = [
  { id: 'dmg', stat: 'dmg', v: 0.07, w: 9, name: 'Přísný pohled', text: 'účinek všech zbraní' },
  { id: 'rate', stat: 'rate', v: 0.045, w: 7, name: 'Třetí kafe', text: 'rychlost všech zbraní' },
  { id: 'area', stat: 'area', v: 0.06, w: 6, name: 'Rozmáchlá gesta', text: 'velikost všeho' },
  { id: 'crit', stat: 'crit', v: 0.03, w: 6, name: 'Bystré oko', text: 'šance na trefu do černého' },
  { id: 'critDmg', stat: 'critDmg', v: 0.15, w: 5, name: 'Citlivé místo', text: 'účinek trefy do černého' },
  { id: 'maxHp', stat: 'maxHp', v: 12, w: 7, name: 'Pořádná svačina', text: 'zdraví', flat: true },
  { id: 'regen', stat: 'regen', v: 0.25, w: 5, name: 'Bylinkový čaj', text: 'zdraví za sekundu', flat: true },
  { id: 'armor', stat: 'armor', v: 3, w: 6, name: 'Tlustý svetr', text: 'obrana', flat: true },
  { id: 'speed', stat: 'speed', v: 0.04, w: 6, name: 'Důvod k útěku', text: 'rychlost pohybu' },
  { id: 'magnet', stat: 'magnet', v: 0.18, w: 5, name: 'Lepkavé ruce', text: 'dosah sbírání' },
  { id: 'xp', stat: 'xp', v: 0.05, w: 5, name: 'Dětská zvídavost', text: 'zkušenosti' },
  { id: 'luck', stat: 'luck', v: 0.1, w: 4, name: 'Čtyřlístek z trávníku', text: 'štěstí na vzácné karty' },
  { id: 'gold', stat: 'gold', v: 0.1, w: 3, name: 'Kontrola pod gaučem', text: 'stravenky' },
  { id: 'dig', stat: 'dig', v: 0.25, w: 3, name: 'Rameno napřed', text: 'rychlost bourání' },
  { id: 'dashCd', stat: 'dashCd', v: 0.09, w: 3, name: 'Navoskovaná podlaha', text: 'rychlejší nabíjení skluzu' },
  { id: 'status', stat: 'status', v: 0.12, w: 4, name: 'Recept bez razítka', text: 'síla spánku, lepení, lechtání a pálení' },
  { id: 'bossDmg', stat: 'bossDmg', v: 0.1, w: 3, name: 'Složka na bosse', text: 'účinek na těžké případy a bosse' },
  { id: 'ult', stat: 'ult', v: 0.1, w: 3, name: 'Velké odhodlání', text: 'rychlejší nabíjení velké akce' },
  { id: 'projSpeed', stat: 'projSpeed', v: 0.1, w: 2, name: 'Trénink s míčkem', text: 'rychlost všeho, co letí' },
  { id: 'dur', stat: 'dur', v: 0.08, w: 3, name: 'Trpělivost', text: 'výdrž všeho, co vydrží' }
];

/** Karty, které posílí celý obor, pokud z něj Godias něco má. */
export const TAG_CARD = { v: 0.13, w: 5 };
export const TAG_CARD_NAMES = {
  textil: 'Kroužek šití', jidlo: 'Recepty po babičce', zvuk: 'Hudební sluch', lekarna: 'Klíč od lékárničky',
  urad: 'Znalost vyhlášky', technika: 'Návod v čínštině', zver: 'Kapsa plná pamlsků'
};

/** Zboží v automatu na chodbě mezi patry. */
export const SHOP_ITEMS = [
  { id: 'kafe', name: 'Kafe z automatu', desc: 'Doplní 40 % zdraví. Chuť nespecifikována.', cost: 45, heal: 0.4 },
  { id: 'rizek', name: 'Řízek v chlebu', desc: 'Doplní celé zdraví a přidá 15 k maximu.', cost: 120, heal: 1, mods: { maxHp: 15 } },
  { id: 'karta', name: 'Úplatek vrátnému', desc: 'Dostaneš jednu kartu navíc, aspoň Lepší.', cost: 90, card: 1 },
  { id: 'karta2', name: 'Obálka pro vedení', desc: 'Dostaneš jednu kartu navíc, aspoň Vzácnou.', cost: 210, card: 2 },
  { id: 'nalez', name: 'Ztráty a nálezy', desc: 'Vybereš si jeden nález.', cost: 240, relic: true },
  { id: 'energy', name: 'Energeťák „Srnka“', desc: '+8 % rychlost pohybu i zbraní do konce směny.', cost: 130, mods: { speed: 0.08, rate: 0.08 } },
  { id: 'cinky', name: 'Činky z tělocvičny', desc: '+14 % účinek do konce směny.', cost: 130, mods: { dmg: 0.14 } },
  { id: 'helma', name: 'Helma údržbáře', desc: '+9 obrana do konce směny.', cost: 100, mods: { armor: 9 } },
  { id: 'kostky', name: 'Kostky z Člověče', desc: '+2 přehození karet.', cost: 70, rerolls: 2 },
  { id: 'los', name: 'Stírací los', desc: 'Možná nic. Možná spousta stravenek. Možná papírek.', cost: 40, lottery: true },
  { id: 'pojistka', name: 'Životní pojistka', desc: 'Jedno vstání z podlahy navíc.', cost: 280, mods: { revive: 1 } },
  { id: 'telefon', name: 'Přítel na telefonu', desc: 'Velká akce je hned nabitá.', cost: 60, ult: true }
];
