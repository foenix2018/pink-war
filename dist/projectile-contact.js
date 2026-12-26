// Some authored enemies participate in shot tests without being ArenaGame actors.
// Keep that distinction for scoring, mission callbacks, and all damage rules.
function missionForm(hit) {
  if (!hit) return null;
  if (hit.guardId != null) return 'trooper';
  if (hit.i3?.ennemi) return hit.i3.ennemi.T?.humain ? 'trooper' : 'machine';
  if (hit.prime) return 'prime';
  if (hit.entry?.spec) return 'turret';
  if (/^(rec0[34]|bastion)(-|$)/.test(hit.id)) return hit.id.split('-')[0];
  if (/(^|-)vigie(-|$)/.test(hit.id)) return 'sensor';
  return null;
}

// Presentation only. A body has no wall plane. Eject plasma back through the
// entry side of its hit volume, even with a wall behind it in room-scale XR.
export function projectileContact(b, target, zone, prop, normal) {
  const form = !b.hostile && (target ? (target.defenceTurret ? 'turret' : target.form || 'machine') : missionForm(prop));
  const direction = {x:b.vx, y:b.vy, z:b.vz};
  if (!form) return {normal, direction};
  const speed = Math.hypot(b.vx,b.vy,b.vz);
  if (speed > 0) normal = {x:-b.vx/speed, y:-b.vy/speed, z:-b.vz/speed};
  if (prop) zone = prop.id === 'prime-shield' ? 'shield' : prop.zone || 'torso';
  return {normal, direction, zone, targetId:target?.id ?? prop?.visualTargetId, targetForm:form, targetScale:target?.roomScale ?? 1};
}

export function isEnemyLaserHit(e) {
  return e.type === 'impact' && !!(e.enemy || e.targetForm) && !e.hostile && e.zone !== 'shield'
    && !e.launcher && !e.splash && e.weapon !== 'arc' && e.weapon !== 'eclipse'
    && (e.weapon !== 'aurora' || e.reflected === true);
}
