import { Rng, hypot } from './core/util.js';
import { load, store, wipe, freshSave, exportSave, importSave, loadoutMods, biomeUnlocked, maxHazard, pay } from './core/save.js';
import { settle, fillContracts, grantAchievements } from './core/progress.js';
import { initAudio, sfx, setVolume, playMusic, stopMusic, pauseAudio, TUNE } from './core/audio.js';
import { Run } from './game/run.js';
import { View } from './art/view.js';
import { portrait } from './art/godias.js';
import { BIOMES } from './data/biomes.js';
import { GEAR, GEAR_MAX, TALENT_BY_ID, gearCost, talentCost, serviceCost } from './data/gear.js';
import { WEAPONS, SERVICE_MAX } from './data/weapons.js';
import { CLASSES } from './data/classes.js';
import { TIPS } from './data/texts.js';
import { TitleScene } from './ui/title.js';
import { Hud } from './ui/hud.js';
import { renderHub, lookOf, canLearn } from './ui/hub.js';
import { choiceWindow, shopWindow, pauseWindow, reportWindow, askWindow, storyWindow } from './ui/windows.js';
import { $, toast } from './ui/bits.js';

const STEP = 1 / 60;
const canvas = $('#game'), hubEl = $('#hub'), hudEl = $('#hud'), overlay = $('#overlay'), titleEl = $('#title');
let save = load();
const rng = new Rng((Date.now() ^ (Math.random() * 1e9)) >>> 0);
fillContracts(save, rng);

let mode = 'title', run = null, paused = false, acc = 0, last = 0, win = null, cutting = false, openedAt = 0, endT = 0;
const ui = { tab: 'smena', biome: save.last.biome, hazard: save.last.hazard, tag: '' };
const title = new TitleScene(canvas);
const keys = new Set();
const touchy = matchMedia('(pointer: coarse)');
/** Dotykové ovládání: podle zařízení, nebo podle prvního skutečného dotyku. */
function setTouch(on) { if (ui.touch === on) return; ui.touch = on; document.body.classList.toggle('touch', on); if (mode === 'hub') drawHub(); }
const buzz = (ms) => { if (ui.touch && save.settings.buzz) navigator.vibrate?.(ms); };
let wake = null;
/** Displej při směně nesmí zhasnout. Kde to prohlížeč neumí, nic se nestane. */
async function stayAwake(on) {
  try { if (on) wake = await navigator.wakeLock?.request('screen'); else { await wake?.release(); wake = null; } } catch { wake = null; }
}
function goFull() { const el = document.documentElement; if (ui.touch && save.settings.full && !document.fullscreenElement) el.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {}); }
const persist = () => { if (!store(save)) toast('Postup nejde uložit. Prohlížeč má vypnuté úložiště.'); };

/* ---------- okna ---------- */

function openWin(kind, html) {
  const fresh = win !== kind || kind === 'choice';
  win = kind;
  overlay.innerHTML = html;
  overlay.hidden = false;
  if (fresh) { openedAt = performance.now(); overlay.scrollTop = 0; }
}
function closeWin() { win = null; overlay.hidden = true; overlay.innerHTML = ''; }

function showPending() {
  const q = run.pending();
  if (!q) { closeWin(); return; }
  if (q.type === 'shop') { openWin('shop', shopWindow(run, q)); return; }
  openWin('choice', choiceWindow(run, q, cutting));
}

/* ---------- směna ---------- */

const hud = new Hud(hudEl, (a) => {
  if (!run) return;
  if (a === 'pause') togglePause();
  else run.input[a] = true;
});
const view = new View(canvas, save.settings, {
  sfx,
  toast,
  nurse: (t) => hud.nurse(t),
  combo(n, text) { hud.comboCall(n, text); sfx('levelup'); },
  boss(e) { buzz([60, 50, 60]); hud.banner(e.d.name, e.d.title); sfx('boss'); playMusic(TUNE.boss); },
  bossDown(e) { hud.banner(e.boss ? 'Uklidněn!' : 'Případ uzavřen', 'Sanitka letí. Běž k ní!'); view.fx.shake(14); playMusic(BIOMES[run.biomeId].music); },
  banner: (t, s) => hud.banner(t, s),
  ult: (name) => hud.banner(name, ''),
  event(kind) { if (kind === 'levelup') sfx('levelup'); else if (kind === 'stage') { hud.last.mutk = null; } }
});

const ouch = view.fx.hurt;
view.fx.hurt = (d) => { ouch.call(view.fx, d); buzz(28); };

function startRun() {
  if (!biomeUnlocked(save, ui.biome) || ui.hazard > maxHazard(save, ui.biome)) return;
  save.last = { biome: ui.biome, hazard: ui.hazard };
  persist();
  view.look = lookOf(save);
  goFull(); stayAwake(true);
  const cfg = { biome: ui.biome, hazard: ui.hazard, cls: save.cls, base: loadoutMods(save), weapons: { ...save.weapons }, seed: rng.int(1, 2 ** 31), fx: view.fx };
  view.reset();
  hud.begin(null);
  hudEl.hidden = false; hubEl.hidden = true; titleEl.hidden = true;
  closeWin();
  const holder = { p: { x: 0, y: 0 } };
  view.run = holder;
  run = new Run(cfg);
  view.resize();
  view.attach(run);
  hud.run = run;
  mode = 'run'; paused = false; acc = 0; endT = 0; cutting = false;
  keys.clear(); stick.id = null; hud.stick(false);
  playMusic(BIOMES[run.biomeId].music);
  if (!save.stats.runs) toast(ui.touch ? 'Polož prst kamkoli a táhni. Síťka máchá sama.' : 'Běhej pomocí WASD nebo šipek. Síťka máchá sama.', 'good');
}

function togglePause(force) {
  if (mode !== 'run' || !run || run.over) return;
  if (win && win !== 'pause' && win !== 'ask') return;
  paused = force ?? !paused;
  if (paused) openWin('pause', pauseWindow(run, save)); else closeWin();
}

function endRun() {
  const r = run.over, report = settle(save, r, rng);
  persist();
  if (r.win && biomeUnlocked(save, ui.biome) && report.unlocked.length && r.hazard < 5) ui.hazard = r.hazard;
  hud.stick(false); stayAwake(false); buzz(r.win ? [30, 40, 30, 40, 90] : 160);
  sfx(r.win ? 'win' : 'lose');
  stopMusic();
  const finale = r.win && r.biome === 'mars' && !save.seen.finale;
  if (finale) { save.seen.finale = 1; persist(); }
  openWin('report', reportWindow(r, report, ''));
  if (finale) ui.after = storyWindow('Pokoj číslo 13', '<p class="lead" style="font-size:1.1rem">Ráno Godias odemkl skříňku a našel v ní druhou jmenovku. Stálo na ní: <b>Godias, pokoj 13</b>. Chvíli na ni koukal. Potom si ji připnul vedle té první.</p><p>„Dvě jmenovky,“ řekl si, „to jsou dva obědy.“ A šel domů.</p><p class="next" style="margin-top:.8rem">Konec hlavního příběhu. Stupně 1 až 5 a nekonečné přesčasy čekají dál.</p>', 'Dva obědy zní dobře');
}

function toHub() {
  mode = 'hub'; run = null; paused = false;
  hudEl.hidden = true; titleEl.hidden = true; hubEl.hidden = false;
  ui.tip = TIPS[rng.int(0, TIPS.length - 1)];
  closeWin();
  if (ui.after) { openWin('story', ui.after); ui.after = null; }
  playMusic(TUNE.hub);
  drawHub();
}
function drawHub() {
  if (!biomeUnlocked(save, ui.biome)) ui.biome = 'prijem';
  ui.hazard = Math.max(1, Math.min(ui.hazard, maxHazard(save, ui.biome)));
  renderHub(hubEl, save, ui);
}
function toTitle() {
  mode = 'title'; hubEl.hidden = true; hudEl.hidden = true; titleEl.hidden = false;
  titleEl.innerHTML = `<h1 class="smalt">Godias chytá blázny</h1><div class="title-row"><button class="btn main big" data-act="enter">${save.stats.runs ? 'Zpátky do práce' : 'Nastoupit na noční'}</button><span class="cp">č. p. 13</span></div><p class="title-tip">${save.stats.runs ? TIPS[rng.int(0, TIPS.length - 1)] : 'Dveře na příjmu jsou dokořán a Napoleon má plán. Všichni Napoleoni.'}</p>`;
}

/* ---------- nákupy v šatně ---------- */

function bought(ok) {
  if (!ok) { sfx('nope'); return; }
  sfx('buy');
  for (const a of grantAchievements(save)) toast(`Diplom: ${a.name}`, 'good');
  persist();
  drawHub();
}

const ACTS = {
  enter: () => toHub(),
  tab(id) { ui.tab = id; sfx('click'); drawHub(); },
  biome(id) { ui.biome = id; ui.hazard = Math.min(maxHazard(save, id), Math.max(1, Math.min(5, save.beaten[id] || 1))); sfx('click'); drawHub(); },
  hazard(id) { ui.hazard = +id; sfx('click'); drawHub(); },
  start: () => { sfx('buy'); startRun(); },
  tag(id) { ui.tag = id; drawHub(); },
  gear(id) {
    const t = save.gear[id] || 0;
    const ok = t < GEAR_MAX && pay(save, gearCost(id, t));
    if (ok) { save.gear[id] = t + 1; toast(`${GEAR[id].tiers[t][0]}. Sedí jako ulité.`, 'good'); }
    bought(ok);
  },
  learn(id) { const t = TALENT_BY_ID[id], r = save.talents[id] || 0, ok = canLearn(save, t) && pay(save, talentCost(t, r)); if (ok) save.talents[id] = r + 1; bought(ok); },
  unlock(id) { const ok = save.weapons[id] === undefined && pay(save, { stamps: WEAPONS[id].cost }); if (ok) { save.weapons[id] = 0; toast(`${WEAPONS[id].name} je tvoje. Podepiš to dvakrát.`, 'good'); } bought(ok); },
  service(id) { const r = save.weapons[id], ok = r < SERVICE_MAX && pay(save, serviceCost(r)); if (ok) save.weapons[id] = r + 1; bought(ok); },
  hire(id) { const ok = save.classes[id] === undefined && pay(save, { slippers: CLASSES[id].cost }); if (ok) { save.classes[id] = 0; save.cls = id; } bought(ok); },
  cls(id) { if (save.classes[id] === undefined) return; save.cls = id; persist(); sfx('click'); drawHub(); },
  fullscreen() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => toast('Tenhle prohlížeč celou obrazovku nepovolil.')); },
  totitle: () => toTitle(),
  export() { const t = $('#code'); t.value = exportSave(save); t.select(); navigator.clipboard?.writeText(t.value).then(() => toast('Kód je ve schránce.', 'good'), () => toast('Kód je v políčku, zkopíruj ho ručně.')); },
  import() {
    try { ui.incoming = importSave($('#code').value); } catch { toast('Tenhle kód nejde přečíst. Zkopíruj ho celý.'); sfx('nope'); return; }
    openWin('ask', askWindow('Nahrát postup z kódu?', `Kód obsahuje ${ui.incoming.stats.caught} chycených bláznů. Současný postup v tomto prohlížeči přepíše.`, 'Přepsat a nahrát', 'doimport'));
  },
  doimport() { save = ui.incoming; ui.incoming = null; fillContracts(save, rng); applySettings(); persist(); closeWin(); drawHub(); toast('Postup je nahraný.', 'good'); },
  wipe() { openWin('ask', askWindow('Smazat celý postup?', 'Zmizí výbava, zbraně, diplomy i zlatý plášť. Vrátit to nejde.', 'Smazat všechno', 'dowipe')); },
  dowipe() { wipe(); save = freshSave(); fillContracts(save, rng); ui.biome = 'prijem'; ui.hazard = 1; applySettings(); persist(); closeWin(); drawHub(); },
  close() { closeWin(); if (mode === 'run' && paused) openWin('pause', pauseWindow(run, save)); },

  pick(id) { if (early()) return; const q = run.pending(); if (run.choose(+id)) { sfx(q.type === 'oc' || q.type === 'relic' ? 'rare' : 'card'); showPending(); } },
  cut(id) { if (run.banish(+id)) { cutting = false; sfx('stamp'); showPending(); } },
  cutmode() { cutting = !cutting; showPending(); },
  reroll() { if (run.reroll()) { sfx('paper'); showPending(); } else sfx('nope'); },
  skip() { if (early()) return; if (run.skip()) { cutting = false; sfx('gold'); showPending(); } },
  shop(id) { const s = run.buy(+id); sfx(s ? 'buy' : 'nope'); if (s && run.queue.length > 1) run.queue.push(run.queue.shift()); showPending(); },
  nextstage() { if (early()) return; run.leaveShop(); sfx('buy'); closeWin(); },
  resume: () => togglePause(false),
  giveup() { openWin('ask', askWindow('Skončit směnu?', 'Stravenky i razítka z téhle směny ti zůstanou, ale směna se počítá jako nedokončená.', 'Skončit směnu', 'dogiveup')); },
  dogiveup() { paused = false; closeWin(); run.giveUp(); endT = 1; },
  tohub: () => toHub(),
  again: () => { ui.after = null; startRun(); }
};
/** Chrání před nechtěným klepnutím ve chvíli, kdy karty vyskočí. */
const early = () => performance.now() - openedAt < 260;

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  initAudio();
  ACTS[b.dataset.act]?.(b.dataset.id);
});
document.addEventListener('input', (e) => {
  const k = e.target.dataset?.set;
  if (!k) return;
  save.settings[k] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value;
  applySettings(); persist();
});
function applySettings() { document.body.classList.toggle('lefty', !!save.settings.lefty); view.set = save.settings; setVolume(save.settings.sfx, save.settings.music); }

/* ---------- ovládání ---------- */

const MOVE_KEYS = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
addEventListener('keydown', (e) => {
  if (e.target.matches?.('textarea,input') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (mode !== 'run' || !run) { if (e.code === 'Escape' && win) closeWin(); return; }
  if (e.code === 'Escape' || (e.code === 'KeyP' && !e.repeat)) { if (win === 'ask') ACTS.close(); else togglePause(); return; }
  if (win === 'choice') {
    const n = +(e.code.match(/^(?:Digit|Numpad)(\d)$/) || [])[1];
    if (n && !e.repeat) { const q = run.pending(); if (q && n <= q.cards.length) ACTS[cutting ? 'cut' : 'pick'](n - 1); } else if (e.code === 'KeyR' && !e.repeat) ACTS.reroll();
  }
  if (MOVE_KEYS[e.code]) { keys.add(e.code); if (!win) e.preventDefault(); }
  if (win) return;
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) run.input.dash = true; }
  else if ((e.code === 'KeyE' || e.code === 'KeyQ') && !e.repeat) run.input.ult = true;
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

const stick = { id: null, x: 0, y: 0, dx: 0, dy: 0 };
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') setTouch(true); }, true);
canvas.addEventListener('pointerdown', (e) => {
  initAudio();
  if (mode !== 'run' || win || stick.id !== null) return;
  stick.id = e.pointerId; stick.x = e.clientX; stick.y = e.clientY; stick.dx = stick.dy = 0;
  try { canvas.setPointerCapture(e.pointerId); } catch { /* ukazatel už mezitím zmizel */ }
  hud.stick(true, stick.x, stick.y);
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId !== stick.id) return;
  let dx = e.clientX - stick.x, dy = e.clientY - stick.y;
  const l = hypot(dx, dy), max = 48;
  if (l > max) { stick.x += (dx / l) * (l - max) * 0.6; stick.y += (dy / l) * (l - max) * 0.6; dx *= max / l; dy *= max / l; }
  stick.dx = dx / max; stick.dy = dy / max;
  hud.stick(true, stick.x, stick.y, dx, dy);
});
const release = (e) => { if (e.pointerId === stick.id) { stick.id = null; stick.dx = stick.dy = 0; hud.stick(false); } };
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);
document.addEventListener('contextmenu', (e) => { if (mode === 'run') e.preventDefault(); });

function readInput() {
  let x = 0, y = 0;
  for (const k of keys) { x += MOVE_KEYS[k][0]; y += MOVE_KEYS[k][1]; }
  if (stick.id !== null && hypot(stick.dx, stick.dy) > 0.18) { x = stick.dx; y = stick.dy; }
  run.input.x = x; run.input.y = y;
}

/* ---------- smyčka ---------- */

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (save.settings.autoPause) togglePause(true); pauseAudio(true); } else { pauseAudio(false); if (mode === 'run' && !run?.over) stayAwake(true); }
});
addEventListener('resize', () => { if (mode === 'run') view.resize(); else sizeTitle(); });
function sizeTitle() { const d = Math.min(1.5, window.devicePixelRatio || 1); canvas.width = Math.round(innerWidth * d); canvas.height = Math.round(innerHeight * d); }

let meT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000 || 0);
  last = now;
  if (mode === 'title') { title.draw(dt, lookOf(save)); return; }
  if (mode === 'hub') { meT += dt; const me = $('#me'); if (me) portrait(me, { ...lookOf(save), t: meT }, 0.9); return; }
  if (!run) return;
  const frozen = paused || !!win;
  if (!frozen && !run.over) {
    readInput();
    acc += dt;
    for (let n = 0; acc >= STEP && n < 4; n++) {
      acc -= STEP;
      run.step(STEP);
      if (run.over) { endT = run.over.win ? 0.9 : 1.6; break; }
      if (run.queue.length) { cutting = false; showPending(); break; }
    }
    if (acc > STEP * 4) acc = 0;
    view.tune(dt);
  } else acc = 0;
  view.draw(frozen ? 0 : dt, frozen);
  hud.update(run, dt);
  if (run.over && win !== 'report') { endT -= dt; if (endT <= 0) endRun(); }
}

for (const g of ['gesturestart', 'dblclick']) document.addEventListener(g, (e) => e.preventDefault(), { passive: false });
touchy.addEventListener?.('change', (e) => setTouch(e.matches));
setTouch(touchy.matches);
applySettings();
sizeTitle();
toTitle();
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  // první návštěva proběhne bez workeru, takže už stažené soubory uložíme odsud
  const files = () => ['./', ...new Set(performance.getEntriesByType('resource').map((r) => r.name).filter((u) => u.startsWith(location.origin) && !u.includes('sw.js')))];
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(() => caches.open('godias-1')).then((c) => c.addAll(files())).catch(() => {}));
}
document.fonts.load('800 20px Grandstander', 'Čeština').catch(() => {}).finally(() => requestAnimationFrame(frame));
if (new URLSearchParams(location.search).has('dev')) window.__hra = { get run() { return run; }, get save() { return save; }, view, ui, acts: ACTS, drawHub, showPending };
