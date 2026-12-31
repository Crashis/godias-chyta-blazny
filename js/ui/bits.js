import { fmt, pct } from '../core/util.js';
import { canPay } from '../core/save.js';
import { icon } from '../art/items.js';
import { TAGS } from '../data/weapons.js';

export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];

const flat = (n) => (Math.round(n * 100) / 100).toLocaleString('cs-CZ');
const P = (name) => (v) => `${pct(v)} ${name}`;
const F = (name) => (v) => `${v > 0 ? '+' : ''}${flat(v)} ${name}`;
const MOD = {
  maxHp: F('zdraví'), hpPct: P('zdraví'), armor: F('obrana'), regen: F('zdraví za sekundu'), revive: F('vstání z podlahy'),
  speed: P('rychlost pohybu'), dashCd: P('nabíjení skluzu'), dashDmg: F('účinek skluzu'), dashCount: F('nabití skluzu'),
  dmg: P('účinek'), rate: P('rychlost zbraní'), area: P('velikost'), dur: P('výdrž'), count: F('kus navíc'), crit: P('trefy do černého'), critDmg: P('účinek trefy'),
  bossDmg: P('na bosse'), magnet: P('dosah sbírání'), gold: P('stravenek'), discount: P('sleva v automatu'), heal: P('léčení'), killHeal: F('zdraví za chyceného'),
  xp: P('zkušenosti'), luck: P('štěstí'), reroll: F('přehození karet'), banish: F('vyškrtnutí karty'), choices: F('karta na výběr'), status: P('síla stavů'),
  ult: P('nabíjení velké akce'), dig: P('rychlost bourání'), startLvl: F('úroveň na začátku'), projSpeed: P('rychlost letu')
};
export const modLine = (k, v) => (k.startsWith('t_') ? `${pct(v)} účinek oboru ${TAGS[k.slice(2)].name}` : (MOD[k] || P(k))(v));
export const modText = (mods, k = 1) => Object.entries(mods).filter(([, v]) => v).map(([m, v]) => modLine(m, v * k)).join(', ');

const COINS = [['gold', 'gold', 'stravenky'], ['stamps', 'stamp', 'razítka'], ['slippers', 'slipperGold', 'zlaté papuče']];
export function price(save, cost) {
  const parts = COINS.filter(([k]) => cost[k]).map(([k, id, name]) => `<span class="${save[k] < cost[k] ? 'no' : ''}">${icon(id, 22, name)}${fmt(cost[k])}</span>`);
  return `<span class="price">${parts.join('') || 'zdarma'}</span>`;
}
export const reward = (r) => `<span class="price">${COINS.filter(([k]) => r[k]).map(([k, id, name]) => `<span>${icon(id, 20, name)}${fmt(r[k])}</span>`).join('')}</span>`;
export const purse = (save) => `<div class="purse">${COINS.map(([k, id, name]) => `<span class="coin" title="${name[0].toUpperCase() + name.slice(1)}">${icon(id, 26, name)}<span>${fmt(save[k])}</span></span>`).join('')}</div>`;
export const buyBtn = (save, cost, act, label, id = '') => `<button class="btn small ${canPay(save, cost) ? 'main' : ''}" data-act="${act}" data-id="${id}" ${canPay(save, cost) ? '' : 'disabled'}>${label} ${price(save, cost)}</button>`;
export const pips = (n, max, gold = false) => `<span class="pips" role="img" aria-label="${n} z ${max}">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}${gold && i < n && n === max ? ' gold' : ''}"></i>`).join('')}</span>`;
export const tagChip = (t) => `<span class="tag" style="--c:${TAGS[t].color}">${TAGS[t].name}</span>`;
export const meter = (k) => `<div class="meter"><i style="width:${Math.min(100, Math.max(0, k * 100))}%"></i></div>`;

export function toast(text, cls = '') {
  const box = $('#toasts'), d = document.createElement('div');
  d.className = `toast ${cls}`;
  d.textContent = text;
  box.append(d);
  while (box.children.length > (innerWidth < 620 || innerHeight < 480 ? 2 : 4)) box.firstChild.remove();
  setTimeout(() => d.remove(), 3200);
}
