// The small objective arrow: a bearing relative to where the player looks, and a distance. Nothing else.
// Zero heading looks down −Z, as in the movement code; a positive bearing turns the arrow clockwise on screen.
export function arrowGuidance(player, target, heading = 0) {
  if (!player || !target || ![player.x, player.z, target.x, target.z, heading].every(Number.isFinite)) return null;
  const dx = target.x - player.x, dz = target.z - player.z, distance = Math.hypot(dx, dz);
  const toward = Math.atan2(-dx, -dz), angle = Math.atan2(Math.sin(toward - heading), Math.cos(toward - heading));
  return { bearing: distance < .35 ? 0 : -angle * 180 / Math.PI, route: Math.ceil(distance) + ' m', distance, title: target.label || '', at: { x: target.x, z: target.z, y: target.y } };
}
// The next place the mission wants the player at: the first main-path interaction that can be used now (the order of
// the list is the order of the mission, so the arrow does not hop between devices). Optional readings never lead.
export function nextInteraction(interactions, mission) {
  if (!interactions || !mission?.available) return null;
  const done = new Set(mission.done || []);
  return interactions.find(i => !i.log && !done.has(i.id) && mission.available(i.id)) || null;
}
// Les niveaux sans guide propre passent par le routeur de la partie en cours (grille de navigation de game-logic) :
// la flèche indique le prochain passage (porte, couloir) quand un mur coupe la ligne droite, jamais le mur.
let router = null;
export const setGuideRouter = fn => { router = typeof fn === 'function' ? fn : null; };
export const levelArrow = (interactions, mission, player, heading) => {
  const target = nextInteraction(interactions, mission);
  if (!target) return null;
  const goal = { x: target.x, z: target.z, y: target.y, label: target.label };
  let step = null;
  try { step = router && Math.abs((target.y || 0) - (player.elevation || 0)) < 1.4 ? router(player, goal) : null; } catch { step = null; }
  const g = arrowGuidance(player, step || goal, heading);
  if (!g) return null;
  const total = Math.hypot(goal.x - player.x, goal.z - player.z);
  return step ? { ...g, route: Math.ceil(Math.max(total, step.length || 0)) + ' m', title: goal.label || g.title } : g;
};
