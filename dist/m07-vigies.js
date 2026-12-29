import {trackArmorTarget} from './armor-contact.js';

// Perchoirs ancrés à la maçonnerie, Y du palier en altitude absolue.
export const posts=[
 {room:'moulin',x:8.25,y:5.24,z:-21.89,dx:0,dz:1,end:'vanne'},
 {room:'centre',x:61,y:6.42,z:-19.16,dx:0,dz:1,end:'journal'},
 {room:'cour',x:79,y:4.41,z:14,dx:-1,dz:0,end:'liaison'}
];

export function installWatch(T,root,models){
 const ray=new T.Raycaster(),hits=[];
 const nets=posts.map(site=>{
  const devices=['camera','turret'].map((type,i)=>{
   const node=models[type].clone(),offset=i? .75:-.75;
   node.position.set(site.x+site.dz*offset,site.y+.26,site.z-site.dx*offset);
   node.rotation.y=Math.atan2(site.dx,site.dz);
   root.add(node);
   return {type,node,health:i?135:55};
  });
  return {site,devices,ready:0,lock:null};
 });
 function bind(game,scene,notice){
  for(const n of nets)for(const d of n.devices)trackArmorTarget(scene,{id:d.node.uuid},d.node);
  const vigie=game.campaignPropTarget,impact=game.onCampaignPropImpact;
  game.campaignPropTarget=(a,b,near,bullet)=>{
   if(bullet?.hostile||bullet?.partner||bullet?.companion)return null;
   let best=vigie?.(a,b,near,bullet)??null;
   if(best)near=best.t;
   ray.ray.origin.copy(a);
   const length=ray.ray.direction.subVectors(b,a).length();
   if(length<1e-7)return best;
   ray.ray.direction.multiplyScalar(1/length);
   for(const {devices} of nets)for(const d of devices){
    if(d.health<=0)continue;
    const {x,y,z}=d.node.position;
    if(Math.abs(x-a.x)>Math.abs(a.x-b.x)+1.2||Math.abs(z-a.z)>Math.abs(a.z-b.z)+1.2)continue;
    if(Math.abs(y-a.y)>Math.abs(a.y-b.y)+1.4)continue;
    // Le canon et la lentille suivent la véritable rotation de la tête.
    d.node.updateWorldMatrix(true,true);
    ray.far=length*near;hits.length=0;
    ray.intersectObject(d.node,true,hits);
    if(!hits.length)continue;
    const t=hits[0].distance/length;
    if(t<near){best={t,device:d,visualTargetId:d.node.uuid};near=t;}
   }
   return best;
  };
  game.onCampaignPropImpact=(hit,info)=>{
   if(!hit.device)return impact?.(hit,info);
   const d=hit.device,{bullet,at}=info;
   d.health-=game.projectileDamageOf?.(bullet,at)??bullet.damage;
   game.event('hit',{...at,playerSource:true,defense:true});
   if(d.health<=0){
    d.node.rotation.x=.72;
    d.node.getObjectByName('feu').visible=false;
    notice(d.type==='camera'?'ORDRE · CAMÉRA COUPÉE':'ORDRE · TOURELLE NEUTRALISÉE',1.5);
   }
  };
 }
 function reset(){
  for(const n of nets){
   n.ready=0;n.lock=null;
   for(const [i,d] of n.devices.entries()){
    d.health=i?135:55;
    d.node.rotation.set(0,Math.atan2(n.site.dx,n.site.dz),0);
    d.node.getObjectByName('feu').visible=true;
   }
  }
 }
 function update(game,mission,notice){
  const p=game.player,t=game.time;
  for(const n of nets){
   const {site:s,devices:[cam,gun]}=n;
   const dx=p.x-s.x,dz=p.z-s.z,range=Math.hypot(dx,dz);
   if(range>31){n.lock=null;continue;}
   const completed=s.end==='journal'?mission.reads:mission.done;
   const enabled=!completed.includes(s.end)&&game.state==='playing';
   for(const d of n.devices)d.node.getObjectByName('feu').visible=enabled&&d.health>0;
   if(!enabled||cam.health<=0||gun.health<=0){n.lock=null;continue;}
   const eye={x:p.x,y:p.elevation+(p.crouched ? .73 : 1.3),z:p.z};
   const origin=d=>({x:d.node.position.x,y:s.y+.74,z:d.node.position.z});
   const from=origin(gun);
   if(range>13||dx*s.dx+dz*s.dz<range*.36||game.blockedByShot(origin(cam),eye)||game.blockedByShot(from,eye)){
    n.lock=null;
    cam.node.rotation.y=Math.atan2(s.dx,s.dz)+.61*Math.sin(t*.72);
    continue;
   }
   for(const d of n.devices){
    const v=origin(d);
    d.node.rotation.set(Math.min(.67,Math.atan2(v.y-eye.y,range)),Math.atan2(eye.x-v.x,eye.z-v.z),0,'YXZ');
   }
   if(t<n.ready)continue;
   if(!n.lock){
    n.lock={eye,until:t+1.25};
    game.event('sensor-alert',{...origin(cam),id:s.room,form:'sensor'});
    notice('ORDRE · TIR VERROUILLÉ',1.1);
   }else if(t>=n.lock.until){
    const target=n.lock.eye;
    game.event('turret-shot',{...from,id:s.room,form:'bastion',weapon:'bastion-pulse',discharge:'bastion',beamTo:target});
    if(Math.hypot(target.x-eye.x,target.y-eye.y,target.z-eye.z)<.65)game.damage(7,from,{at:eye});
    n.ready=t+3.1;n.lock=null;
   }
  }
 }
 return {bind,update,reset,snapshot:()=>nets.map(n=>({room:n.site.room,hp:n.devices.map(d=>d.health),locked:!!n.lock}))};
}
