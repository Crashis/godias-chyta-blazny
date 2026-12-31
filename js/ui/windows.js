import { fmt, fmtTime, pct, plural } from '../core/util.js';
import { RARITIES, STAT_CARDS, TAG_CARD_NAMES } from '../data/cards.js';
import { WEAPONS, WEAPON_STATS, OC_LEVELS, TAGS } from '../data/weapons.js';
import { RELIC_BY_ID } from '../data/relics.js';
import { BIOMES, STAGES, MUTATORS } from '../data/biomes.js';
import { CLASSES } from '../data/classes.js';
import { FOES } from '../data/foes.js';
import { contractDef } from '../data/goals.js';
import { VICTORY, DEFEAT } from '../data/texts.js';
import { icon } from '../art/items.js';
import { meter, modText, reward, tagChip } from './bits.js';

const statVal = (stat, v) => (WEAPON_STATS[stat].flat ? `+${v} ${v > 1 ? { count: 'kusy navíc', pierce: 'blázni navíc na ránu', chains: 'přeskoky navíc', bounces: 'odrazy navíc' }[stat] : WEAPON_STATS[stat].name}` : `${pct(v)} ${WEAPON_STATS[stat].name}`);
const cz = (v, d = 2) => v.toLocaleString('cs-CZ', { minimumFractionDigits: d, maximumFractionDigits: d });
const wrap = (i, color, inner, cls = '') => `<button class="recept ${cls}" data-act="pick" data-id="${i}" style="--c:${color}">${inner}<span class="key">${i + 1}</span></button>`;

function levelCard(run, c, i) {
  const r = RARITIES[c.rarity], stamp = `<span class="stampik">${r.name}</span>`;
  if (c.kind === 'weapon') {
    const w = run.weapons.find((x) => x.id === c.weapon), to = w.lvl + (c.rarity >= 4 ? 2 : 1), need = w.ocStep === 0 && w.service >= 6 ? OC_LEVELS[0] - 1 : OC_LEVELS[w.ocStep];
    return wrap(i, r.color, `<div class="top">${icon(c.weapon, 58)}${stamp}</div><h3>${w.d.name}</h3><div class="val">${statVal(c.stat, c.value)}</div>${c.stat2 ? `<div class="val2">${statVal(c.stat2, c.value2)}</div>` : ''}<div class="sub">Úroveň ${w.lvl} → ${to}${need && to >= need ? '<br><b class="next">Potom přijde úprava bez záruky</b>' : need ? `<br>Úprava na úrovni ${need}` : ''}</div>`);
  }
  if (c.kind === 'tag') return wrap(i, r.color, `<div class="top">${tagChip(c.tag)}${stamp}</div><h3>${TAG_CARD_NAMES[c.tag]}</h3><div class="val">${pct(c.value)} obor ${TAGS[c.tag].name}</div><div class="sub">Platí pro: ${run.weapons.filter((w) => w.d.tag === c.tag).map((w) => w.d.name).join(', ')}</div>`);
  const d = STAT_CARDS.find((x) => x.id === c.id);
  return wrap(i, r.color, `<div class="top"><span class="tag" style="--c:#1f1a2e">Godias</span>${stamp}</div><h3>${d.name}</h3><div class="val">${d.flat ? `+${(Math.round(c.value * 100) / 100).toLocaleString('cs-CZ')}` : pct(c.value)} ${d.text}</div><div class="sub">Do konce směny</div>`);
}

const TITLES = { level: ['Povýšení!', 'Vyber si jeden recept.'], weapon: ['Skladové okénko', 'Vezmi si další vybavení. Unést zvládneš čtyři kusy.'], relic: ['Zásilka od maminky', 'Pod trenkami něco je. Jednu věc si nech.'] };

export function choiceWindow(run, q, cutting) {
  let title, sub, cards;
  if (q.type === 'level') {
    [title, sub] = q.bonus ? [q.bonus, 'Karta navíc, aspoň Lepší.'] : q.level ? [`${q.level}. úroveň`, TITLES.level[1]] : ['Něco navíc', 'Úplatky fungují.'];
    cards = q.cards.map((c, i) => levelCard(run, c, i));
  } else if (q.type === 'weapon') {
    [title, sub] = TITLES.weapon;
    cards = q.cards.map((id, i) => { const w = WEAPONS[id]; return wrap(i, TAGS[w.tag].color, `<div class="top">${icon(id, 66)}${tagChip(w.tag)}</div><h3>${w.name}</h3><p>${w.desc}</p><p class="joke">${w.joke}</p>`); });
  } else if (q.type === 'relic') {
    [title, sub] = TITLES.relic;
    cards = q.cards.map((id, i) => { const r = RELIC_BY_ID[id]; return wrap(i, r.rare ? '#cf7a12' : '#23877a', `<div class="top"><span class="em">${r.icon}</span>${r.rare ? '<span class="stampik">Unikát</span>' : ''}</div><h3>${r.name}</h3><p>${r.desc}</p>`); });
  } else {
    title = `${q.weapon.d.name}: úprava bez záruky`; sub = 'Montuje údržbář Lojza. Reklamace se nepřijímají.';
    cards = q.cards.map((o, i) => wrap(i, o.wild ? '#c4302b' : '#2f62b5', `<div class="top">${icon(q.weapon.id, 58)}<span class="stampik">${o.wild ? 'Divoká' : 'Rozumná'}</span></div><h3>${o.name}</h3><p>${o.desc}</p>`));
  }
  if (cutting) cards = cards.map((x) => x.replace('class="recept ', 'class="recept cut ').replace('data-act="pick"', 'data-act="cut"'));
  const tools = [];
  tools.push(`<button class="btn" data-act="reroll" ${run.rerolls ? '' : 'disabled'}>Přehodit (${run.rerolls})</button>`);
  if (q.type === 'level') tools.push(`<button class="btn" data-act="cutmode" ${run.banishes ? '' : 'disabled'}>${cutting ? 'Nevyškrtávat' : `Vyškrtnout (${run.banishes})`}</button>`);
  tools.push(`<button class="btn" data-act="skip">Přeskočit za ${q.type === 'level' ? 12 : 40} stravenek</button>`);
  return `<div class="win"><h2>${title}</h2><p>${cutting ? 'Vyber kartu, která už se v téhle směně nemá objevit.' : sub}</p><div class="recepty">${cards.join('')}</div><div class="tools">${tools.join('')}</div></div>`;
}

export function shopWindow(run, q) {
  const n = STAGES[run.stage + 1];
  return `<div class="paper"><h2>Automat na chodbě</h2><p class="lead">Bere stravenky a občas i něco dá. Co neutratíš, odneseš si do skříňky.</p><div class="gain"><span>${icon('gold', 34)}${fmt(Math.floor(run.gold))}</span><span>${icon('heart', 30)}${Math.ceil(run.p.hp)} / ${run.st.maxHp}</span></div>
  <div class="grid">${q.items.map((s, i) => `<div class="shopitem ${s.sold ? 'sold' : ''}"><h3>${s.it.name}</h3><p>${s.it.desc}</p>${s.sold ? `<b class="next">${s.note || 'Vypadlo to.'}</b>` : `<button class="btn small ${run.gold >= s.cost ? 'main' : ''}" data-act="shop" data-id="${i}" ${run.gold >= s.cost ? '' : 'disabled'}>Vhodit <span class="price"><span>${icon('gold', 20)}${s.cost}</span></span></button>`}</div>`).join('')}</div>
  <div class="foot"><button class="btn main big" data-act="nextstage">Další patro: ${n.name}</button></div></div>`;
}

const buildList = (run) => `<div class="grid">${run.weapons.map((w) => `<div class="up">${icon(w.id, 54)}<div><h3>${w.d.name}</h3><span>Úroveň ${w.lvl}</span></div><p>${modText(w.mods) || 'Zatím bez vylepšení.'}</p>${w.ocs.length ? `<p class="full"><b>Úpravy:</b> ${w.ocs.map((id) => w.d.ocs.find((o) => o.id === id).name).join(', ')}</p>` : ''}</div>`).join('')}</div>`;

export function pauseWindow(run, save) {
  const s = run.st, rows = [['Zdraví', `${Math.ceil(run.p.hp)} / ${s.maxHp}`], ['Obrana', `−${Math.round(s.guard * 100)} % zranění`], ['Samoléčba', `${cz(s.regen, 1)}/s`], ['Pohyb', Math.round(s.speed)], ['Účinek', `×${cz(s.dmg)}`], ['Rychlost zbraní', `×${cz(s.rate)}`], ['Velikost', `×${cz(s.area)}`], ['Trefa do černého', pct(s.crit)], ['Účinek trefy', `×${cz(s.critDmg)}`], ['Štěstí', pct(s.luck)], ['Zkušenosti', `×${cz(s.xp)}`], ['Stravenky', `×${cz((s.gold * run.rewardMult))}`]];
  return `<div class="paper"><h2>Kuřácká pauza</h2><p class="lead">Godias nekouří. Jen stojí venku a dýchá.</p>${run.mutators.length ? `<p><b>Komplikace:</b> ${run.mutators.map((m) => `${MUTATORS[m].name} (${MUTATORS[m].desc})`).join(' ')}</p>` : ''}
  <div class="stats">${rows.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>${buildList(run)}
  ${run.relics.length ? `<h3 class="sec">Nálezy</h3><div class="stats">${run.relics.map((id) => `<div><span>${RELIC_BY_ID[id].icon} ${RELIC_BY_ID[id].name}</span></div>`).join('')}</div>` : ''}
  <div class="setrow" style="margin-top:1rem"><label for="p-music">Hudba</label><input type="range" id="p-music" data-set="music" min="0" max="1" step="0.05" value="${save.settings.music}"><label for="p-sfx">Zvuky</label><input type="range" id="p-sfx" data-set="sfx" min="0" max="1" step="0.05" value="${save.settings.sfx}"></div>
  <div class="foot"><button class="btn main big" data-act="resume">Zpátky na chodbu</button><button class="btn" data-act="giveup">Skončit směnu a odnést kořist</button></div></div>`;
}

export function reportWindow(r, rep, quote) {
  const total = r.weapons.reduce((s, w) => s + w.done, 0) || 1;
  const news = [
    ...(rep.rank ? [`Povýšení v hodnosti: <b>${rep.rank}</b>`] : []),
    ...(rep.clsLevel ? [`${CLASSES[r.cls].name}: praxe na stupni <b>${rep.clsLevel}</b>`] : []),
    ...rep.unlocked.map((b) => `${BIOMES[b].name}: odemčen stupeň <b>${r.hazard + 1}</b>`),
    ...Object.entries(BIOMES).filter(([, b]) => rep.unlocked.length && b.req && b.req[0] === r.biome && b.req[1] === r.hazard).map(([, b]) => `Nový pavilon: <b>${b.name}</b>`),
    ...rep.contracts.map((c) => `Jiřina odškrtla: <b>${contractDef(c.id).text(fmt(c.n))}</b> ${reward(c)}`),
    ...rep.ach.map((a) => `Diplom: <b>${a.name}</b> ${reward(a.reward)}`),
    ...rep.files.map((f) => `Spis doplněn: <b>${FOES[f.id] ? FOES[f.id].name : 'těžký případ'}</b> ${reward(f)}`)
  ];
  return `<div class="paper report"><span class="verdict ${r.win ? 'ok' : ''}">${r.win ? 'SCHVÁLENO' : 'ZAMÍTNUTO'}</span><h2>Hlášení o směně</h2><p class="lead">${quote || (r.win ? VICTORY[r.biome] : DEFEAT[Math.floor(Math.random() * DEFEAT.length)])}</p>
  <div class="gain"><span>${icon('gold', 34)}+${fmt(r.gold)}</span><span>${icon('stamp', 34)}+${fmt(r.stamps)}</span>${r.slippers ? `<span>${icon('slipperGold', 34)}+${r.slippers}</span>` : ''}</div>
  <dl class="sums"><div><dt>Pavilon</dt><dd>${BIOMES[r.biome].name}</dd></div><div><dt>Dokončená patra</dt><dd>${r.stages} ze 4</dd></div><div><dt>Chyceno</dt><dd>${fmt(r.caught)}</dd></div><div><dt>Nejdelší kombo</dt><dd>${fmt(r.bestCombo)}</dd></div><div><dt>Úroveň</dt><dd>${r.level}</dd></div><div><dt>Čas</dt><dd>${fmtTime(r.time)}</dd></div></dl>
  ${news.length ? `<ul class="news">${news.map((n) => `<li>${n}</li>`).join('')}</ul>` : ''}
  <h3 style="margin:.9rem 0 .4rem">Kdo odvedl práci</h3><div class="share">${r.weapons.slice().sort((a, b) => b.done - a.done).map((w) => `${icon(w.id, 30)}<span>${WEAPONS[w.id].name} (${w.lvl})</span>${meter(w.done / total)}<b>${Math.round((w.done / total) * 100)} %</b>`).join('')}</div>
  <div class="foot"><button class="btn main big" data-act="tohub">Do šatny</button><button class="btn" data-act="again">Hned další směnu</button></div></div>`;
}

export const askWindow = (title, text, yes, act) => `<div class="paper" style="max-width:520px"><h2>${title}</h2><p class="lead">${text}</p><div class="foot"><button class="btn main" data-act="${act}">${yes}</button><button class="btn" data-act="close">Nechat být</button></div></div>`;
export const storyWindow = (title, text, btn) => `<div class="paper" style="max-width:620px"><h2>${title}</h2>${text}<div class="foot"><button class="btn main big" data-act="close">${btn}</button></div></div>`;
export { plural };
