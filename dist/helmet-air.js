// Air irrespirable (Creuset) : sans casque, le héros s'étouffe et perd de la santé jusqu'à l'avoir remis.
export const CHOKE=Object.freeze({grace:2,every:1,damage:7});
export function createHelmetAir(){
 let next=null;
 return{
  reset(){next=null;},
  /** Rend 'alerte' au moment où la tête devient nue, 'douleur' à chaque perte de santé, sinon null. */
  tick(game,bare){
   const p=game?.player;
   if(!bare||!p||game.state!=='playing'||!(p.hp>0)){next=null;return null;}
   if(next===null){next=game.time+CHOKE.grace;return 'alerte';}
   if(game.time<next)return null;
   next=game.time+CHOKE.every;
   // Ni bouclier ni invulnérabilité n'arrêtent le manque d'air.
   if(p.hp<=CHOKE.damage){p.shieldDeployed=false;game.damage(1000,null,{pierceInvulnerability:true});}
   else{p.hp-=CHOKE.damage;game.lastDamage=game.time;game.regenerating=false;game.event('damage',{hp:p.hp,shield:p.shield,absorbed:0,lost:CHOKE.damage,from:null});}
   return 'douleur';
  }
 };
}
