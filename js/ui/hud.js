import { clamp, fmt, fmtTime } from '../core/util.js';
import { xpNeed, ULT_MAX } from '../game/run.js';
import { BIOMES, MUTATORS } from '../data/biomes.js';
import { RELIC_BY_ID } from '../data/relics.js';
import { icon } from '../art/items.js';
import { drawFoe, NURSE_LOOK } from '../art/foes.js';
import { $ } from './bits.js';

/** Vrstva nad hrou. Do DOM sahá, jen když se hodnota opravdu změní. */
export class Hud {
  constructor(root, act) {
    this.root = root;
    root.innerHTML = `<div class="xp"><i></i></div><div class="lv"></div>
    <div class="hp"><div class="hpbar"><i></i><b></b></div><div class="loot"><span>${icon('gold', 24)}<span id="h-g"></span></span><span>${icon('stamp', 24)}<span id="h-s"></span></span></div><div class="obj"></div></div>
    <div class="clock"><b></b><span></span><div class="muts"></div></div><div class="boss" hidden><span></span><small></small><div><i></i></div></div>
    <div class="caught"></div><button class="pausebtn" aria-label="Pauza"></button>
    <div class="combo" hidden><b></b><span></span></div><div class="radio" hidden><canvas width="120" height="120"></canvas><div><b>Vrchní sestra Jiřina</b><span></span></div></div>
    <div class="kit"><div class="rel"></div><div class="arms"></div></div>
    <div class="acts"><button class="act dash" aria-label="Skluz">${icon('dash', 40)}<kbd>mezerník</kbd></button><button class="act ult" aria-label="Velká akce">${icon('megafon', 46)}<kbd>E</kbd></button></div><div class="stick" hidden><i></i></div>`;
    this.el = {};
    for (const [k, s] of Object.entries({ xp: '.xp i', lv: '.lv', hp: '.hpbar i', hpt: '.hpbar b', g: '#h-g', s: '#h-s', obj: '.obj', time: '.clock b', stage: '.clock span', muts: '.muts', boss: '.boss', bn: '.boss span', bt: '.boss small', bb: '.boss div i', caught: '.caught', combo: '.combo', cb: '.combo b', cs: '.combo span', radio: '.radio', rt: '.radio span', rel: '.rel', arms: '.arms', dash: '.act.dash', ult: '.act.ult', stick: '.stick', knob: '.stick i' })) this.el[k] = $(s, root);
    this.last = {};
    $('.pausebtn', root).addEventListener('click', () => act('pause'));
    for (const [k, name] of [['dash', 'dash'], ['ult', 'ult']]) this.el[k].addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); act(name); });
    const c = $('.radio canvas', root).getContext('2d');
    c.scale(1.72, 1.72); c.translate(35, 76); c.lineJoin = c.lineCap = 'round';
    drawFoe(c, 'babicka', 0, NURSE_LOOK);
  }

  set(k, v, fn) { if (this.last[k] === v) return; this.last[k] = v; fn(v); }
  text(k, v) { this.set(k, v, (x) => { this.el[k].textContent = x; }); }
  width(k, v) { this.set(k, Math.round(clamp(v, 0, 1) * 500) / 5, (x) => { this.el[k].style.width = `${x}%`; }); }

  begin(run) {
    this.last = {};
    this.el.radio.hidden = true; this.el.combo.hidden = true; this.el.boss.hidden = true;
    this.run = run;
  }

  update(run, dt) {
    const p = run.p, st = run.st, e = this.el;
    this.width('xp', run.xp / xpNeed(run.level));
    this.text('lv', `Úroveň ${run.level}`);
    this.width('hp', p.hp / st.maxHp);
    this.set('low', p.hp / st.maxHp < 0.3, (v) => e.hp.classList.toggle('low', v));
    this.text('hpt', `${Math.ceil(p.hp)} / ${st.maxHp}`);
    this.text('g', fmt(Math.floor(run.gold)));
    this.text('s', fmt(Math.round(run.stamps)));
    this.text('caught', `Chyceno ${fmt(run.tally.caught)}`);
    this.text('time', run.phase === 'hunt' ? fmtTime(run.sd.dur - run.t + 0.99) : run.phase === 'boss' ? 'Těžký případ' : 'Do sanitky!');
    this.text('stage', `${BIOMES[run.biomeId].name}, ${run.stage + 1}. ${run.biome.unit || 'patro'}, ${run.sd.name.toLowerCase()}`);
    this.set('mutk', `${run.stage}:${run.mutators.join()}`, () => { e.muts.innerHTML = run.mutators.map((m) => `<em title="${MUTATORS[m].desc}">${MUTATORS[m].name}</em>`).join(''); });
    const o = run.objective;
    this.set('objk', o ? `${run.stage}${o.id}${o.have}${o.done}` : '', () => { e.obj.textContent = !o ? '' : o.done ? `Hotovo: ${o.def.name}` : `${o.def.text} (${o.have}/${o.need})`; e.obj.classList.toggle('ok', !!(o && o.done)); });
    const b = run.boss;
    this.set('bossOn', b ? b.id : 0, () => { e.boss.hidden = !b; if (b) { e.bn.textContent = b.d.name; e.bt.textContent = b.d.title; } });
    if (b) this.width('bb', b.hp / b.max);
    this.set('armk', run.weapons.map((w) => w.id + w.lvl + '.' + w.ocs.length).join(), () => { e.arms.innerHTML = run.weapons.map((w) => `<div class="arm" title="${w.d.name}">${icon(w.id, 38)}${w.ocs.length ? `<u>${'★'.repeat(w.ocs.length)}</u>` : ''}<b>${w.lvl}</b></div>`).join(''); });
    this.set('relk', run.relics.length, () => { e.rel.innerHTML = run.relics.map((r) => `<span title="${RELIC_BY_ID[r].name}: ${RELIC_BY_ID[r].desc}">${RELIC_BY_ID[r].icon}</span>`).join(''); });
    this.set('ultk', Math.floor(p.ult), (v) => { e.ult.style.setProperty('--k', `${(v / ULT_MAX) * 100}%`); e.ult.classList.toggle('ready', v >= ULT_MAX); });
    this.set('dashk', p.charges, (v) => e.dash.classList.toggle('empty', v < 1));
    if (run.combo >= 10) {
      e.combo.hidden = false; this.text('cb', `×${run.combo}`);
      this.set('cop', Math.round(clamp(run.comboT / 0.9, 0.25, 1) * 10), (v) => { e.combo.style.opacity = v / 10; });
    } else if (!e.combo.hidden) { e.combo.hidden = true; e.cs.textContent = ''; }
    if (this.radioT > 0 && (this.radioT -= dt) <= 0) e.radio.hidden = true;
  }

  comboCall(n, text) { this.el.cs.textContent = text; this.el.combo.classList.remove('pop'); void this.el.combo.offsetWidth; this.el.combo.classList.add('pop'); }
  nurse(text) { this.el.rt.textContent = text; this.el.radio.hidden = false; this.radioT = 4.5 + text.length * 0.035; }
  banner(title, sub = '') {
    this.root.querySelectorAll('.banner').forEach((x) => x.remove());
    const d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span');
    d.className = 'banner'; b.textContent = title; s.textContent = sub; d.append(b, s);
    this.root.append(d);
    setTimeout(() => d.remove(), 2700);
  }
  stick(on, x, y, dx = 0, dy = 0) { this.el.stick.hidden = !on; if (on) { this.el.stick.style.left = `${x}px`; this.el.stick.style.top = `${y}px`; this.el.knob.style.transform = `translate(${dx}px,${dy}px)`; } }
}
