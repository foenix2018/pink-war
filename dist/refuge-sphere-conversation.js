// The three companion characters exchange short holographic moods in the refuge.
// This is an ambient character routine, independent of navigation, damage and equipment.
export function sphereRestHours(now=new Date()){
 const m=now.getHours()*60+now.getMinutes();
 return m>=22*60||m<7*60||m>=13*60&&m<14*60;
}
const TURNS=Object.freeze([{id:'gaby',mood:'message',seconds:1.55},{id:'leo',mood:'inquiet',seconds:1.55},{id:'cara',mood:'message',seconds:1.50},{id:'gaby',mood:'joie',seconds:1.35}]);
export function createRefugeSphereConversation(){
 let next=0,until=0,cooldown=0,restUntil=0,nearTime=0,running=false,complete=0;
 function stop({say,clear}={}){if(running)clear?.();running=false;next=0;until=0;nearTime=0;}
 function step(dt,{time=0,now=new Date(),active=false,player=null,leo=null,ready=false,say,clear,requestCharge}={}){
  const atNight=sphereRestHours(now);
  const close=player&&leo&&Math.abs(player.elevation||0)<.85&&Math.hypot(player.x,player.z-7.3)<5.4&&leo.loaded&&leo.visible&&!['charge','sleep','land','return'].includes(leo.phase)&&Math.hypot(leo.x,leo.z-7.3)<(running?4.0:3.15)&&Math.hypot(leo.x-player.x,leo.z-player.z)>.48;
  if(!active||!ready||!close||atNight){if(running){stop({clear});cooldown=time+45;}nearTime=0;return;}
  if(time<restUntil||time<cooldown)return;
  if(!running){
   nearTime+=Math.max(0,Math.min(.1,dt));
   if(nearTime<1.6)return;
   running=true;next=0;until=time;nearTime=0;
  }
  if(time<until)return;
  if(next>=TURNS.length){
   stop({clear});requestCharge?.();restUntil=time+26;cooldown=time+170;complete++;return;
  }
  const cue=TURNS[next++];say?.(cue.id,cue.mood);until=time+cue.seconds;
 }
 return{step,stop,isResting:(time,now=new Date())=>sphereRestHours(now)||time<restUntil,snapshot:()=>({running,next,restUntil,cooldown,complete})};
}
