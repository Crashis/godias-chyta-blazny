import { hypot } from '../js/core/util.js';

const VALUE = { dmg: 5, rate: 5, count: 8, area: 4, crit: 3, critDmg: 2, pierce: 4, chains: 4, bounces: 3, dur: 2.5, speed: 1.5, kb: 0.5, maxHp: 3, armor: 3, regen: 3, xp: 2.5, luck: 1.5, magnet: 2 };

/** Ovládá Godiase jako průměrný hráč: uhýbá davu, sbírá, plní úkoly, utíká do sanitky. skill 0–1 přidává chyby. */
export function drive(run, skill = 0.7) {
  const p = run.p, inp = run.input;
  run.botT = (run.botT || 0) - 1;
  if (run.botT > 0) return;
  run.botT = Math.round(10 - skill * 6);
  let vx = 0, vy = 0, close = 0;
  for (const e of run.foes) {
    if (e.dead || e.hidden || e.asleep > 0) continue;
    const dx = p.x - e.x, dy = p.y - e.y, d = hypot(dx, dy) || 1;
    const R = 150 + e.r;
    if (d < R) { const k = ((R - d) / R) ** 2 * (e.boss || e.mini ? 6 : 2.2); vx += (dx / d) * k; vy += (dy / d) * k; if (d < 60) close++; }
  }
  for (const s of run.foeShots) {
    const dx = p.x - s.x, dy = p.y - 14 - s.y, d = hypot(dx, dy) || 1;
    if (d < 130 && dx * s.vx + dy * s.vy > 0) { const v = hypot(s.vx, s.vy); const side = dx * s.vy - dy * s.vx > 0 ? 1 : -1; vx += (s.vy / v) * side * 1.3 * skill; vy += (-s.vx / v) * side * 1.3 * skill; }
  }
  for (const z of run.zones) if (z.own === 'foe') {
    const dx = p.x - z.x, dy = p.y - z.y, d = hypot(dx, dy) || 1;
    if (d < z.r + 40) { vx += (dx / d) * 2.4 * skill; vy += (dy / d) * 2.4 * skill; }
  }
  let goal = null, w = 0.55;
  if (run.ambulance) { goal = run.ambulance; w = 1.5; }
  else if (run.supply && !run.supply.done && run.phase === 'hunt') { goal = run.supply; w = 1; }
  else {
    let bd = 420;
    for (const o of run.pickups) { const d = hypot(o.x - p.x, o.y - p.y); if (d < bd) { bd = d; goal = o; } }
    if (!goal && run.objective && !run.objective.done) goal = run.objective.items.find((o) => !o.done);
  }
  if (goal) { const dx = goal.x - p.x, dy = goal.y - p.y, d = hypot(dx, dy) || 1; if (d > 20) { vx += (dx / d) * w; vy += (dy / d) * w; } }
  else { const a = run.time * 0.4; vx += Math.cos(a) * 0.4; vy += Math.sin(a) * 0.4; }
  const l = hypot(vx, vy);
  if (l > 0.05) { inp.x = vx / l; inp.y = vy / l; } else { inp.x = inp.y = 0; }
  if (close >= 3 && run.rng.chance(0.25 * skill)) inp.dash = true;
  if (p.ult >= 100 && (close > 3 || run.boss)) inp.ult = true;
}

export function decide(run) {
  const q = run.pending();
  if (!q) return;
  if (q.type === 'shop') {
    if (run.p.hp < run.st.maxHp * 0.6) { const i = q.items.findIndex((s) => s.it.heal && !s.sold && s.cost <= run.gold); if (i >= 0) run.buy(i); }
    for (let i = 0; i < q.items.length; i++) if (!q.items[i].sold && !q.items[i].it.heal && !q.items[i].it.lottery && run.gold >= q.items[i].cost * 1.6) { run.buy(i); if (run.pending() !== q) break; }
    if (run.queue[0] === q) {
      if (run.queue.length > 1) { run.queue.push(run.queue.shift()); return; }
      run.leaveShop();
    }
    return;
  }
  if (q.type !== 'level') { run.choose(run.rng.int(0, q.cards.length - 1)); return; }
  let best = 0, bs = -1;
  q.cards.forEach((c, i) => {
    const stat = c.kind === 'weapon' ? c.stat : c.kind === 'tag' ? 'dmg' : c.id;
    let s = (VALUE[stat] || 1) * [1, 1.5, 2.2, 3.2, 4.8][c.rarity];
    if (c.kind === 'weapon') s *= 1.25 + run.weapons.find((w) => w.id === c.weapon).lvl * 0.05;
    if (s > bs) { bs = s; best = i; }
  });
  run.choose(best);
}

export function play(run, { skill = 0.7, dt = 1 / 30, maxTime = 1500, onStage } = {}) {
  let stage = -1;
  while (!run.over && run.time < maxTime) {
    let guard = 0;
    while (run.queue.length && !run.over && guard++ < 200) decide(run);
    if (run.stage !== stage) { stage = run.stage; onStage && onStage(run); }
    drive(run, skill);
    run.step(dt);
  }
  return run.over;
}
