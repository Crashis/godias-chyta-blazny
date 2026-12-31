import { fmt, fmtTime, pct, plural } from '../core/util.js';
import { biomeUnlocked, canPay, classLevel, maxHazard } from '../core/save.js';
import { rankOf } from '../core/progress.js';
import { BIOMES, BIOME_IDS, hazardInfo } from '../data/biomes.js';
import { FOES, FOE_IDS, MINIBOSSES, BOSSES } from '../data/foes.js';
import { GEAR, GEAR_IDS, GEAR_MAX, TALENTS, PILLARS, YEAR_REQ, SERVICE_NOTES, gearCost, talentCost, serviceCost } from '../data/gear.js';
import { WEAPONS, WEAPON_IDS, SERVICE_MAX, TAGS } from '../data/weapons.js';
import { CLASSES, CLASS_IDS, CLASS_MAX, CLASS_LEVEL_MODS } from '../data/classes.js';
import { ACHIEVEMENTS, FILE_STEPS, contractDef } from '../data/goals.js';
import { TIPS } from '../data/texts.js';
import { icon } from '../art/items.js';
import { foePortrait } from '../art/foes.js';
import { portrait } from '../art/godias.js';
import { $, $$, buyBtn, meter, modText, pips, price, purse, reward, tagChip } from './bits.js';

export const TABS = [['smena', 'Směna'], ['vybava', 'Skříňka'], ['skoleni', 'Školení'], ['sklad', 'Sklad zbraní'], ['pozice', 'Pozice'], ['nastenka', 'Nástěnka'], ['kartoteka', 'Kartotéka'], ['nastaveni', 'Nastavení']];
export const lookOf = (save, cls = save.cls) => ({ coat: save.gear.plast || 0, boots: save.gear.boty || 0, gloves: save.gear.rukavice || 0, specs: save.gear.bryle || 0, belt: save.gear.opasek || 0, cls: cls === 'osetrovatel' ? '' : cls });

export const pillarHours = (save, p) => TALENTS.filter((t) => t.pillar === p).reduce((n, t) => n + (save.talents[t.id] || 0), 0);
export const canLearn = (save, t) => (save.talents[t.id] || 0) < t.max && pillarHours(save, t.pillar) >= YEAR_REQ[t.year];

const hints = {
  vybava: (s) => GEAR_IDS.some((id) => (s.gear[id] || 0) < GEAR_MAX && canPay(s, gearCost(id, s.gear[id] || 0))),
  skoleni: (s) => TALENTS.some((t) => canLearn(s, t) && canPay(s, talentCost(t, s.talents[t.id] || 0))),
  sklad: (s) => WEAPON_IDS.some((id) => s.weapons[id] === undefined && s.stamps >= WEAPONS[id].cost),
  pozice: (s) => CLASS_IDS.some((id) => s.classes[id] === undefined && s.slippers >= CLASSES[id].cost)
};

const PAGES = {
  smena(save, ui) {
    const sel = ui.biome, b = BIOMES[sel], h = ui.hazard, info = hazardInfo(h), top = maxHazard(save, sel);
    const levels = [1, 2, 3, 4, 5];
    if (top > 5) for (let i = Math.max(6, Math.min(top - 3, h - 2)); i <= Math.min(top + 1, Math.max(h + 2, 9)); i++) levels.push(i);
    const gold = info.gold * b.gold;
    return `<h2>Kam dneska?</h2><p class="lead">Čtyři patra, na každém konci těžký případ. Odneseš si všechno, co cestou posbíráš, i když usneš.</p>
    <div class="shift"><div class="pavs">${BIOME_IDS.map((id) => {
      const x = BIOMES[id], open = biomeUnlocked(save, id), best = save.beaten[id] || 0;
      return `<button class="pav" data-act="biome" data-id="${id}" aria-pressed="${id === sel}" ${open ? '' : 'disabled'} style="--a:${x.pal.wallTop};--b:${x.pal.wallFront}"><i></i><b>${x.name}</b><small>${open ? x.sub : `Nejdřív dokonči: ${BIOMES[x.req[0]].name}, stupeň ${x.req[1]}`}</small><em>${best ? `✓ ${best}` : ''}</em></button>`;
    }).join('')}</div>
    <div class="card-in"><h2>${b.name}</h2><p class="lead" style="margin-bottom:.8rem">${b.desc}</p>
      <h3>Stupeň ${h}: ${info.name}</h3>
      <div class="haz">${levels.map((i) => `<button data-act="hazard" data-id="${i}" aria-pressed="${i === h}" ${i <= top ? '' : 'disabled'} aria-label="Stupeň ${i}">${i <= 5 ? i : `+${i - 5}`}</button>`).join('')}</div>
      <p>${info.note}</p>
      <dl class="facts"><div><dt>Blázni vydrží</dt><dd>×${(info.hp * b.power).toLocaleString('cs-CZ', { maximumFractionDigits: 1 })}</dd></div><div><dt>Stravenky</dt><dd>×${gold.toLocaleString('cs-CZ', { maximumFractionDigits: 1 })}</dd></div><div><dt>Razítka</dt><dd>×${info.stamps.toLocaleString('cs-CZ', { maximumFractionDigits: 1 })}</dd></div><div><dt>Na konci čeká</dt><dd>${save.kills[b.boss] ? BOSSES[b.boss].name : 'Někdo velký'}</dd></div></dl>
      <div class="who">${b.foes.map(([f]) => `<canvas data-foe="${f}" title="${save.kills[f] ? FOES[f].name : 'Zatím neznámý'}"></canvas>`).join('')}<canvas class="boss" data-foe="${b.boss}"></canvas></div>
      <button class="btn main big" data-act="start">Píchnout příchod</button></div></div>`;
  },

  vybava(save) {
    return `<h2>Skříňka č. 13</h2><p class="lead">Všechno, co na sebe Godias navleče, mu zůstane napořád. Lepší plášť, lepší směna.</p><div class="grid">${GEAR_IDS.map((id) => {
      const g = GEAR[id], t = save.gear[id] || 0, cur = t ? g.tiers[t - 1] : null, nx = t < GEAR_MAX ? g.tiers[t] : null;
      const extra = g.extra[t + 1] && modText(g.extra[t + 1]);
      return `<article class="up">${icon('g_' + id, 60)}<div><h3>${cur ? cur[0] : `${g.name}: zatím nic`}</h3>${pips(t, GEAR_MAX, true)}</div><p class="joke">${cur ? cur[1] : 'Háček je prázdný a trochu to táhne.'}</p>
      ${t ? `<p class="full">Teď: ${modText(g.per, t)}</p>` : ''}
      ${nx ? `<p class="full"><span class="next">Další: ${nx[0]}</span><br>${modText(g.per)}${extra ? `, navíc ${extra}` : ''}</p><div class="foot"><span>${g.stat[0].toUpperCase() + g.stat.slice(1)}</span>${buyBtn(save, gearCost(id, t), 'gear', 'Koupit', id)}</div>` : '<p class="full next">Lepší už neexistuje. Ptali jsme se.</p>'}</article>`;
    }).join('')}</div>`;
  },

  skoleni(save) {
    return `<h2>Školení BOZP a podobné zážitky</h2><p class="lead">Certifikáty platí na všechny směny a pro všechny pozice. Vyšší ročník se otevře, když máš v oboru dost hodin.</p><div class="pillars">${Object.entries(PILLARS).map(([p, info]) => {
      const hours = pillarHours(save, p);
      return `<section class="pillar"><header><h3>${info.name} <small style="font:400 .95rem var(--text)">${hours} ${plural(hours, 'hodina', 'hodiny', 'hodin')}</small></h3><p>${info.desc}</p></header>${YEAR_REQ.map((req, y) => `<p class="year">${y + 1}. ročník ${hours < req ? `<small>otevře se po ${req} hodinách</small>` : ''}</p>${TALENTS.filter((t) => t.pillar === p && t.year === y).map((t) => {
        const r = save.talents[t.id] || 0, open = hours >= req;
        return `<article class="up ${open ? '' : 'locked'}" style="grid-template-columns:1fr"><div class="row"><h3>${t.name}</h3>${pips(r, t.max)}</div><p>${r ? `Teď ${modText(t.mods, r)}. ` : ''}${r < t.max ? `<span class="next">Po zápisu ${modText(t.mods, r + 1)}</span>` : 'Víc už se naučit nedá.'}</p>${r < t.max && open ? `<div class="foot"><span></span>${buyBtn(save, talentCost(t, r), 'learn', 'Zapsat se', t.id)}</div>` : ''}</article>`;
      }).join('')}`).join('')}</section>`;
    }).join('')}</div>`;
  },

  sklad(save, ui) {
    const own = Object.keys(save.weapons).length;
    const list = WEAPON_IDS.filter((id) => !ui.tag || WEAPONS[id].tag === ui.tag);
    return `<h2>Sklad zbraní <small style="font:400 1rem var(--text)">${own} z ${WEAPON_IDS.length}</small></h2><p class="lead">Odemčené zbraně se ti nabízejí během směny. Servis je zesílí natrvalo.</p>
    <div class="filters"><button class="btn small" data-act="tag" data-id="" aria-pressed="${!ui.tag}">Všechny obory</button>${Object.entries(TAGS).map(([t, x]) => `<button class="btn small" data-act="tag" data-id="${t}" style="${ui.tag === t ? `background:${x.color};color:#fff` : ''}">${x.name}</button>`).join('')}</div>
    <div class="grid">${list.map((id) => {
      const w = WEAPONS[id], r = save.weapons[id], has = r !== undefined;
      if (!has) return `<article class="up locked">${icon(id, 60)}<div><h3>${w.name}</h3>${tagChip(w.tag)}</div><p>${w.desc}</p><div class="foot"><span>Zamčeno ve skladu</span>${buyBtn(save, { stamps: w.cost }, 'unlock', 'Vyzvednout', id)}</div></article>`;
      const note = Object.entries(SERVICE_NOTES).find(([k]) => r < +k);
      return `<article class="up">${icon(id, 60)}<div><h3>${w.name}</h3>${tagChip(w.tag)}</div><p>${w.desc}</p><p class="joke full">${w.joke}</p>
      <div class="full row"><span>Servis ${pct(0.05 * r).replace('+0 %', 'zatím žádný')}${r ? ' účinek' : ''}</span>${pips(r, SERVICE_MAX, true)}</div>
      ${note ? `<p class="full">Na ${note[0]}. úrovni servisu: ${note[1]}.</p>` : ''}
      <details class="full"><summary>Úpravy bez záruky (${w.ocs.length})</summary><ul>${w.ocs.map((o) => `<li><b>${o.name}</b>${o.wild ? ' (divoká)' : ''}: ${o.desc}</li>`).join('')}</ul></details>
      <div class="foot"><span></span>${r < SERVICE_MAX ? buyBtn(save, serviceCost(r), 'service', 'Servis', id) : '<b class="next">Vyladěno na maximum</b>'}</div></article>`;
    }).join('')}</div>`;
  },

  pozice(save) {
    return `<h2>Pracovní pozice</h2><p class="lead">Každá pozice začíná s jinou zbraní a má vlastní velkou akci. Praxe se sbírá odpracovanými směnami.</p><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr))">${CLASS_IDS.map((id) => {
      const c = CLASSES[id], has = save.classes[id] !== undefined, on = save.cls === id, l = classLevel(save.classes[id]);
      return `<article class="cls ${on ? 'on' : ''}"><canvas data-cls="${id}"></canvas><h3>${c.name}</h3><p>${c.desc}</p><ul>${c.perks.map((p) => `<li>${p}</li>`).join('')}<li>Začíná s: ${c.start ? WEAPONS[c.start].name : 'čímkoli'}</li></ul>
      <p class="ultd"><b>${c.ult.name}:</b> ${c.ult.desc}</p>
      <div class="foot">${has ? `<div style="flex:1;min-width:130px"><small>Praxe ${l.lvl}/${CLASS_MAX}${l.lvl ? ` (${modText(CLASS_LEVEL_MODS, l.lvl)})` : ''}</small>${meter(l.need ? l.rest / l.need : 1)}</div>${on ? '<b class="next">Nastoupeno</b>' : `<button class="btn small" data-act="cls" data-id="${id}">Nastoupit</button>`}` : `<span>Volné místo</span>${buyBtn(save, { slippers: c.cost }, 'hire', 'Získat místo', id)}`}</div></article>`;
    }).join('')}</div>`;
  },

  nastenka(save) {
    const done = ACHIEVEMENTS.filter((a) => save.ach[a.id]).length;
    const list = ACHIEVEMENTS.map((a) => ({ a, ok: !!save.ach[a.id], k: Math.min(1, a.value(save) / a.goal) })).sort((x, y) => x.ok - y.ok || y.k - x.k);
    return `<h2>Úkoly od vrchní sestry Jiřiny</h2><p class="lead">Plní se samy během směn. Za každý splněný napíše Jiřina nový.</p><div class="grid">${save.contracts.map((c) => `<div class="task"><b>${contractDef(c.id).text(fmt(c.n))}</b>${meter(c.have / c.n)}<div class="row"><span>${fmt(c.have)} / ${fmt(c.n)}</span>${reward(c)}</div></div>`).join('')}</div>
    <h2 class="sec">Diplomy (${done} z ${ACHIEVEMENTS.length})</h2><div class="grid">${list.map(({ a, ok, k }) => `<div class="dipl ${ok ? 'done' : ''}"><h3>${a.name}</h3><p>${a.desc}</p>${ok ? '<b class="next">Visí na zdi</b>' : `${meter(k)}<div class="row"><span>${fmt(a.value(save))} / ${fmt(a.goal)}</span>${reward(a.reward)}</div>`}</div>`).join('')}</div>`;
  },

  kartoteka(save) {
    const s = save.stats, card = (id, def, boss) => {
      const n = save.kills[id] || 0, step = save.files[id] || 0;
      return `<article class="pat ${boss ? 'boss' : ''}"><canvas data-foe="${id}"></canvas><h3>${n ? def.name : 'Neznámý pacient'}</h3><p>${n ? def.file : 'Spis je prázdný. Nejdřív ho musíš chytit.'}</p><div class="row" style="grid-column:1/-1"><span>Chyceno ${fmt(n)}×</span><span>${!boss && step < FILE_STEPS.length ? `odměna za ${fmt(FILE_STEPS[step])}` : ''}</span></div></article>`;
    };
    return `<h2>Kartotéka pacientů</h2><p class="lead">Za 25, 250, 1 500 a 8 000 chycených od každého druhu dostaneš razítka.</p>
    <div class="stats"><div><span>Chyceno celkem</span><b>${fmt(s.caught)}</b></div><div><span>Odpracované směny</span><b>${fmt(s.runs)}</b></div><div><span>Dokončené směny</span><b>${fmt(s.wins)}</b></div><div><span>Čas ve službě</span><b>${fmtTime(s.time)}</b></div><div><span>Nejdelší kombo</span><b>${fmt(s.bestCombo)}</b></div><div><span>Nejvyšší úroveň</span><b>${fmt(s.bestLevel)}</b></div><div><span>Zbourané zdi</span><b>${fmt(s.walls)}</b></div><div><span>Vypité kafe</span><b>${fmt(s.coffee)}</b></div><div><span>Utracené stravenky</span><b>${fmt(s.spent)}</b></div></div>
    <div class="grid">${FOE_IDS.map((id) => card(id, FOES[id])).join('')}</div><h2 class="sec">Těžké případy</h2><div class="grid">${Object.entries({ ...MINIBOSSES, ...BOSSES }).map(([id, d]) => card(id, d, true)).join('')}</div>`;
  },

  nastaveni(save, ui) {
    const s = save.settings, chk = (id, label) => `<label for="s-${id}">${label}</label><input type="checkbox" id="s-${id}" data-set="${id}" ${s[id] ? 'checked' : ''}>`;
    return `<h2>Nastavení</h2><p class="lead">Hra se ukládá sama do tohoto prohlížeče.</p>
    <div class="setrow"><label for="s-music">Hudba</label><input type="range" id="s-music" data-set="music" min="0" max="1" step="0.05" value="${s.music}"><label for="s-sfx">Zvuky</label><input type="range" id="s-sfx" data-set="sfx" min="0" max="1" step="0.05" value="${s.sfx}">${chk('shake', 'Otřesy obrazu')}${chk('numbers', 'Čísla nad blázny')}${chk('autoPause', 'Pauza při přepnutí okna')}${ui.touch ? chk('full', 'Směna přes celou obrazovku') + chk('buzz', 'Vibrace') + chk('lefty', 'Tlačítka vlevo, pro leváky') : ''}</div>
    <div class="setbtns"><button class="btn" data-act="fullscreen">Celá obrazovka</button><button class="btn" data-act="totitle">Zpět na úvod</button></div>
    <h2 class="sec">Ovládání</h2><p class="lead">${ui.touch ? 'Polož prst kamkoli na obrazovku a táhni, Godias poběží za ním. Skluz a velká akce mají tlačítka v rohu. Zbraně střílejí samy. Přes nabídku prohlížeče si hru přidáš na plochu jako aplikaci, pak jde hrát i bez signálu.' : 'Pohyb: WASD, šipky nebo tažení myší. Skluz: mezerník. Velká akce: E. Karty: 1 až 4, R přehodí. Pauza: Esc. Zbraně střílejí samy, Godias se soustředí na útěk.'}</p>
    <h2 class="sec">Přenos na jiné zařízení</h2><p class="lead">Zkopíruj kód a na druhém zařízení ho vlož sem.</p><textarea id="code" spellcheck="false" aria-label="Kód uložené hry"></textarea>
    <div class="setbtns"><button class="btn" data-act="export">Vytvořit kód</button><button class="btn" data-act="import">Nahrát z kódu</button></div>
    <h2 class="sec">Výpověď</h2><p class="lead">Smaže celý postup v tomto prohlížeči. Vrátit to nejde.</p><button class="btn" data-act="wipe">Smazat postup</button>
    <p class="lead" style="margin-top:1.6rem">Ústav, personál i pacienti jsou vymyšlení. Skutečný je jen Brod, brambory a Hnát na staré radnici.</p>`;
  }
};

export function renderHub(root, save, ui) {
  const rank = rankOf(save.stats.caught), keep = $('.sheet', root), scroll = keep && ui.drawn === ui.tab ? keep.scrollTop : 0;
  const open = new Set($$('details[open]', root).map((d) => d.closest('.up')?.querySelector('h3')?.textContent));
  root.innerHTML = `<header class="bar"><h1>Ústav U Veselé kliky <small>Havlíčkův Brod</small></h1>${purse(save)}</header>
  <aside class="side"><div class="locker"><canvas id="me"></canvas><div class="plate"><b>Godias</b><span>${rank.name}, ${CLASSES[save.cls].name.toLowerCase()}</span></div></div><div class="note">${ui.tip || (ui.tip = TIPS[Math.floor(Math.random() * TIPS.length)])}</div></aside>
  <div class="desk"><nav class="tabs" role="tablist">${TABS.map(([id, name]) => `<button class="tab" role="tab" data-act="tab" data-id="${id}" aria-selected="${id === ui.tab}">${name}${hints[id] && hints[id](save) ? '<span class="dot"></span>' : ''}</button>`).join('')}</nav><section class="sheet" role="tabpanel">${PAGES[ui.tab](save, ui)}</section></div>`;
  $('.sheet', root).scrollTop = scroll;
  ui.drawn = ui.tab;
  const t = $('.tab[aria-selected=true]', root), bar = $('.tabs', root);
  bar.scrollLeft = t.offsetLeft - bar.clientWidth / 2 + t.offsetWidth / 2;
  const pav = $('.pav[aria-pressed=true]', root);
  if (pav) pav.parentNode.scrollLeft = pav.offsetLeft - pav.parentNode.offsetLeft - 60;
  for (const d of $$('details', root)) if (open.has(d.closest('.up')?.querySelector('h3')?.textContent)) d.open = true;
  for (const cv of $$('canvas[data-foe]', root)) foePortrait(cv, cv.dataset.foe, !!save.kills[cv.dataset.foe]);
  for (const cv of $$('canvas[data-cls]', root)) portrait(cv, { ...lookOf(save, cv.dataset.cls), t: 1 }, 0.98);
}
export { price };
