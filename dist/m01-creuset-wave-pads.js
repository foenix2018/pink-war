const BRIDGE_HEIGHTS=[-6,0,6];
const within=(a,b,limit)=>(a.x-b.x)**2+(a.z-b.z)**2<=limit*limit;

// Deck geometry stays fixed during the mission. Keep its three small rosters
// separate from live occupancy; a busy deck must never spawn onto another one.
export function createCreusetWavePads(world){
 const bridge=BRIDGE_HEIGHTS.map(()=>null);
 const padsFor=(stage,round)=>{
  const raw=world.stations[stage]?.spawns??[];
  const valid=a=>world.canWalk(a.x,a.z,.48,{elevation:a.y??0});
  if(stage!==5)return raw.filter(valid);
  const tier=Math.min(2,Math.floor(round/2));
  return bridge[tier]??=(raw.filter(a=>Math.abs((a.y??0)-BRIDGE_HEIGHTS[tier])<1.5&&valid(a)));
 };
 return (stage,round,player,enemies)=>{
  const libres=padsFor(stage,round).filter(a=>
   (Math.abs(player.elevation-(a.y??0))>2||!within(player,a,3.4))&&
   enemies.every(e=>Math.abs(e.elevation-(a.y??0))>1.8||!within(e,a,1.65)));
  // Une arrivée se voit venir : jamais dans le dos du joueur tant qu'un point plus éloigné est libre.
  const loin=libres.filter(a=>Math.abs(player.elevation-(a.y??0))>2||!within(player,a,9));
  return loin.length?loin:libres;
 };
}
