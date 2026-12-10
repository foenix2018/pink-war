// Passage roofs and elevated decks can overlap in plan. Pick the support
// BELOW the actor or fragment, never a ceiling over its trajectory.
export function m12EnemyLanding(game,x,z,ceiling){
 if(!game||![x,z,ceiling].every(Number.isFinite))return null;
 const h=game.surfaceHeight(x,z,game.time,ceiling+.065);
 return Number.isFinite(h)&&h>-48?h:null;
}
