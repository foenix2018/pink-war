// Keep only positions the hero actually reached with extra side clearance,
// in the current objective. A rescue cannot skip a locked gate or objective.
export function createStationEscape(){
 let trail=[],currentStage=null,timer=0;
 function setStage(stage){if(stage!==currentStage){currentStage=stage;trail=[];timer=0;}}
 return {
  tick(dt,{player,stage,clear,grounded,requested,moved}){
   setStage(stage);
   if(grounded&&clear(player.x,player.z,.42)){
    const prior=trail.at(-1);
    if(!prior||Math.hypot(player.x-prior.x,player.z-prior.z)>.72){
     trail.push({x:player.x,z:player.z});if(trail.length>16)trail.shift();
    }
   }
   if(!clear(player.x,player.z,.29))return this.find({player,stage,clear});
   const trapped=grounded&&requested&&!moved&&
    [0,1,2,3,4,5,6,7].every(i=>!clear(player.x+.22*Math.cos(i*Math.PI/4),player.z+.22*Math.sin(i*Math.PI/4),.29));
   timer=trapped?timer+dt:0;
   return timer>=.85?this.find({player,stage,clear}):null;
  },
  find({player,stage,clear}){
   setStage(stage);
   return [...trail].reverse().find(p=>Math.hypot(p.x-player.x,p.z-player.z)>.55&&clear(p.x,p.z,.34))??null;
  }
 };
}
