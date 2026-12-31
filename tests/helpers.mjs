import assert from 'node:assert/strict';

export function sane(run) {
  assert.ok(Number.isFinite(run.p.x) && Number.isFinite(run.p.y) && Number.isFinite(run.p.hp), 'Godias má neplatné hodnoty');
  for (const e of run.foes) assert.ok(Number.isFinite(e.x) && Number.isFinite(e.y) && Number.isFinite(e.hp), `${e.t} má neplatné hodnoty`);
  for (const s of run.shots) assert.ok(Number.isFinite(s.x) && Number.isFinite(s.y), `${s.kind} letí do neznáma`);
  assert.ok(Number.isFinite(run.gold) && Number.isFinite(run.xp));
}
