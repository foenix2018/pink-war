// Combat au corps à corps : la caméra suit l'ennemi frappé. Une seule fonction pour tous les niveaux, appelée une fois par image sur le cap
// de la vue : `yaw = meleeCameraYaw(game, yaw, dt)`. Elle ne fait rien hors d'un coup, dans un casque VR, ni quand le joueur regarde ailleurs.
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const MELEE_CAMERA = Object.freeze({
  tenue: .9,        // secondes de suivi après le dernier coup
  chute: .35,       // l'ennemi tombé, la vue reste sur lui un instant
  marge: .07,       // en dessous de cet écart (4°), la vue ne bouge pas : pas de tremblement
  raideur: 7, vitesse: 4.6,   // rattrapage (1/s) et vitesse maximale (rad/s)
  geste: .9, repos: .8        // au-delà de `geste` rad/s donnés par le joueur, il reprend la main pendant `repos` secondes
});
/** Ennemi suivi par la caméra (armor-combat.js le désigne à chaque coup). */
export function focusMelee(game, target) {
  if (!target) return;
  const f = game.meleeFocus;
  if (f?.target === target) { f.at = game.time; return; }
  game.meleeFocus = { target, at: game.time, x: target.x, z: target.z, mort: null, rate: f?.rate || 0, dernier: f?.dernier ?? null, libre: f?.libre ?? -1 };
}
export function meleeCameraYaw(game, yaw, dt) {
  const f = game?.meleeFocus, k = MELEE_CAMERA; if (!f || !(dt > 0)) return yaw;
  const p = game.player, now = game.time, e = f.target, vivant = e.dummy || e.hp > 0;
  if (vivant) { f.x = e.x; f.z = e.z; } else f.mort ??= now;
  if (game.state !== 'playing' || game.xrInput || now < f.at || now - f.at > k.tenue || (f.mort != null && now - f.mort > k.chute)) { game.meleeFocus = null; return yaw; }
  // Le joueur garde toujours la priorité : un vrai geste de regard suspend le suivi.
  if (f.dernier != null && Math.abs(wrap(yaw - f.dernier)) > k.geste * dt) { f.libre = now + k.repos; }
  const dx = f.x - p.x, dz = f.z - p.z;
  if (now < f.libre || Math.hypot(dx, dz) < .35) { f.rate = 0; f.dernier = yaw; return yaw; }
  const ecart = wrap(Math.atan2(-dx, -dz) - yaw), reste = Math.sign(ecart) * Math.max(0, Math.abs(ecart) - k.marge);
  // Départ et arrivée doux : la vitesse elle-même est lissée, et la vue ne dépasse jamais l'ennemi.
  const voulue = Math.max(-k.vitesse, Math.min(k.vitesse, reste * k.raideur));
  f.rate += (voulue - f.rate) * (1 - Math.exp(-dt * 14));
  const pas = Math.sign(f.rate) === Math.sign(reste) ? Math.sign(reste) * Math.min(Math.abs(f.rate * dt), Math.abs(reste)) : 0;
  return f.dernier = yaw + pas;
}
