import {EXTENDED_JETPACK_SECONDS} from './armor-progression.js';
import {jetpackFuel,NPS03_PULSE_DURATION} from './locomotion.js';
import {createJetpackAudio} from './jetpack-audio.js';
import {helmetRemoved} from './helmet-state.js';
import {markHeroShown} from './armor-combat.js';
// What GHJU and LYLU can do, in every mission, from the stand through every playable chapter. The physics lives once, in ArenaGame
// (game-logic.js + locomotion.js); each level only has to show and sound it. This module is that shared "show and sound"
// layer, so a new ability is added here and in the engine, never level by level.
export const HERO_CAPABILITIES=Object.freeze({
  jump:'saut (sol, mur)', doubleJump:'tenue 2 : seconde impulsion aérienne', jetpack:`Maintiens le second saut pour voler. Autonomie de base de 2 s en tenues 3 et 4, puis de ${EXTENDED_JETPACK_SECONDS} s en tenues 5 et 6.`,
  mantle:'avancer et sauter devant une caisse ou un obstacle bas pour se hisser', slide:'glissade pieds en avant (accroupi en courant)', crouch:'accroupi', sprint:'sprint', fireAim:'tir + visée du pouce dans le cercle du bouton tir',
  grapple:'tenue 4 : grappin du bras gauche (T, clic droit, bouton) : moteur partagé, hors chapitre 1 (contrôleur propre)',
  arc:'tenue 6 : boule d’énergie électrique du bras gauche (Y, clic molette, bouton ; casque : bouton ARC du poignet puis gâchette gauche), fusil baissé pendant le geste'
});
// Flags every model.animate() call must carry (the body pose, the pack flames and its fuel gauge read them).
export const heroFlightFlags=player=>(markHeroShown(player),{
  airborne:player.grounded===false||!!player.jetpackActive,verticalSpeed:player.verticalSpeed??0,
  ...(player.mantle?{mantle:{progress:player.mantle.progress,yaw:player.mantle.yaw,hands:player.mantle.hands}}:{}),
  slide:!!player.sliding,jetpack:!!player.jetpackActive,jetpackFuel:player.grounded?1:jetpackFuel(player),
  ...(typeof player.doubleJumpEnabled==='boolean'?{jetpackStage:player.jetpackEnabled?3:player.doubleJumpEnabled?2:1}:{}),
  ...(player.nps03Pulse>0&&!player.grounded?{pneumaticPulse:player.nps03Pulse/NPS03_PULSE_DURATION}:{}),
  ...(helmetRemoved()?{bareHead:true}:{}),
  ...(player.suitModule?{suitModule:player.suitModule}:{}),
  // Coup au corps à corps en cours (armor-combat.js le tient à jour) : poing, pied ou crosse visibles sur le héros.
  ...(player.meleeBlow?{melee:player.meleeBlow}:{}),
  // Energy cannon of the left arm: the rifle is lowered and the left hand leaves it (arc-logic.js).
  ...(player.arcActive?{arcArm:true}:{}),
  ...(player.carriedWeapons?{carriedWeapons:player.carriedWeapons,weaponParts:player.weaponParts}:{})
});
// The thruster sound: one instance per level, updated every simulated frame, silenced on pause.
export function createHeroCapabilityAudio(getContext){
  const jet=createJetpackAudio(getContext);
  return {update(game,on=true){jet.update(!!on&&!!game.player.jetpackActive,jetpackFuel(game.player));},stop(){jet.stop();}};
}
