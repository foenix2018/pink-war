// Gold V3. Deliberate continuous hold, not a click or an elapsed timer.
export const RELEASE_SECONDS=2.2;
export function createReleaseGate(){
 let progress=0,armed=false,released=false;
 const reset=()=>{progress=0;armed=false;released=false;};
 return {reset,get progress(){return progress/RELEASE_SECONDS;},get released(){return released;},
  step({ready,down,dt=0}){
   if(released)return true;
   if(!ready){reset();return false;}
   if(!down){progress=0;armed=true;return false;}
   if(!armed)return false;
   progress=Math.min(RELEASE_SECONDS,progress+Math.max(0,Math.min(.10,Number(dt)||0)));
   if(progress>=RELEASE_SECONDS-1e-8){progress=RELEASE_SECONDS;released=true;}
   return released;
  }};
}
