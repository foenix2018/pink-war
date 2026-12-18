import {isGabHabitArea} from './aegis-gab-habits.js';
export const GAB_IDLE_DELAY=46,GAB_IDLE_COOLDOWN=132;
const lines=[
 'Pause tactique ou panne d’inspiration ? On fait quoi ensuite ?',
 'Tu veux souffler un peu, ou on prépare la suite ?',
 'Alors, séance de sport ou pause canapé ? Dans les deux cas, je supervise.',
 'Je parie que tu réfléchis à un plan. Tu veux qu’on vérifie ton équipement ?'
];
export function gabTalkTarget(player,robot,yaw,blocked=()=>false){
 if(!robot?.visible||robot.mode!=='ready'||!isGabHabitArea(player))return null;
 const dx=robot.x-player.x,dz=robot.z-player.z,d=Math.hypot(dx,dz);
 if(d<.08||d>2.20||(-(dx*Math.sin(yaw)+dz*Math.cos(yaw))/d)<.48)return null;
 if(blocked({x:player.x,y:(player.elevation||0)+1.15,z:player.z},
  {x:robot.x,y:robot.rest?.61:robot.sitting?1.00:1.04,z:robot.z}))return null;
 return {id:'gab-assistante',gab:true,name:'GAB-1',action:'Parler à GAB-1',x:robot.x,z:robot.z,y:0};
}
export function createGabDialogue({request=()=>false,notify=()=>{},cancel=()=>{}}={}){
 let idle=0,clock=0,next=0,asked=false,pending=false,question=null,last=0;
 function activity(){
  idle=0;asked=false;
  if(pending){pending=false;cancel();}
 }
 function tick(dt,{eligible=false,active=false,busy=false,player=null}={}){
  if(!eligible)return;
  clock+=Math.max(0,Math.min(dt,.25));
  if(active){activity();return;}
  if(busy||pending||asked||clock<next)return;
  idle+=Math.max(0,Math.min(dt,.25));
  if(idle<GAB_IDLE_DELAY)return;
  if(request(player,()=>{if(!pending)return;pending=false;question=lines[last++%lines.length];notify(question);})){
   pending=true;asked=true;next=clock+GAB_IDLE_COOLDOWN;
  }else idle=GAB_IDLE_DELAY-9;
 }
 function respond(value){
  pending=false;question=null;asked=true;idle=0;
  if(value==='pause')return 'Compris. Même les batteries ont besoin de souffler.';
  if(value==='équipement')return 'On peut vérifier tes tenues et tes armes. Je m’en charge si tu veux.';
  return 'Je reste dans le coin. Tu me fais signe quand tu es prêt.';
 }
 return {tick,activity,suspend(){idle=0;if(pending){pending=false;cancel();}},question:()=>question,respond};
}
export function queueGabMaintenance({offer,run,repair,valid=()=>true,pulse=()=>{},report=()=>{}}){
 if(!offer?.count||!offer.affordable)return false;
 return run({
  onStart:pulse,
  onFinish:()=>{
   const fresh=valid()?offer.read():null;
   if(!fresh||fresh.count!==offer.count||fresh.cost!==offer.cost||!fresh.affordable){
    report({ok:false,message:'Le devis a changé. Aucun nano dépensé.'});return;
   }
   report(repair());
  }
 });
}
