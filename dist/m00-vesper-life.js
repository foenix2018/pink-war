import {createHumanActor, loadHumanBody, loadHumanClips} from './human-actor.js?v=melee-1';

// Vesper : passants réalistes (corps Rocketbox, marche Mixamo) à la place des anciens mannequins articulés par sinusoïdes.
// Les trajets, les vitesses et les mises en scène restent ceux du prologue ; seule l'enveloppe change : chaque passant est un
// acteur humain dont la cadence suit la vitesse réelle, et la famille de la veille est debout / accroupie auprès du lit.
const stages=[
 [-1,9.92,12,-32],
 [1,10.05,-5,-42],
 [-1,10.12,-31,5],
 [1,10.40,-24,8],
 [-1,10.31,-13,-54],
 [1,9.98,-60,-22]
];
const WALKERS=['civ_f01','civ_m05','civ_f07','civ_m09','civ_f03','civ_work'];
const FAMILY=['civ_f03','civ_m01'];
export function createVesperLife(T,root,{compact=false,medical=null}={}){
 const group=new T.Group();group.name='Vesper / trajets piétons';root.add(group);
 let disposed=false,performers=[],family=[],last=null;
 const routes=compact?4:stages.length;
 const ids=[...WALKERS.slice(0,routes),...(medical?FAMILY:[])];
 const ready=Promise.all([loadHumanClips(),...ids.map(loadHumanBody)]).then(([clips,...bodies])=>{
  if(disposed)return;
  const make=(id,i,seed)=>{const a=createHumanActor(id,bodies[i],clips,{seed});a.setIntent({armed:false});return a;};
  for(let i=0;i<routes;i++){
   const actor=make(ids[i],i,11+i*5);group.add(actor.root);
   performers.push({actor,route:stages[i]});
  }
  if(medical)for(let k=0;k<FAMILY.length;k++){
   const actor=make(ids[routes+k],routes+k,71+k);actor.root.name=k===0?'Mère / VEILLE-4':'Père / VEILLE-4';medical.add(actor.root);
   family.push({actor,side:k===0?-1:1});
  }
 }).catch(()=>{});
 function update(index,seconds,f,reduced){
  const dt=last===null||seconds===last?0.016:Math.min(.1,Math.max(.001,seconds-last));last=seconds;
  for(const [i,a] of family.entries()){
   const side=a.side;
   a.actor.root.position.set(side*3.59,.01,-9.41+(i===0?0:.32));
   a.actor.root.rotation.y=side*1.38;
   a.actor.setIntent({vx:0,vz:0,crouch:i===0?f.signal>.55:false});
   a.actor.update(dt);
  }
  group.visible=index<4;
  for(const p of performers)p.actor.setActive(group.visible);
  if(!group.visible)return;
  for(const [i,p] of performers.entries()){
   const [side,lane,from,to]=p.route,sign=Math.sign(to-from),distance=Math.abs(to-from);
   const speed=(i%2?.73:1.04)*(1+f.worldCut*.40),shift=(index*3.1+(reduced?0:seconds))*speed;
   const move=shift%distance,turn=f.worldCut*(i%2?-1:1)*.52;
   const r=p.actor.root;
   r.position.set(side*(lane+turn*.42),.012,from+move*sign);
   const yaw=(sign>0?Math.PI:0)+turn;r.rotation.y=yaw;
   const v=reduced?0:speed;
   p.actor.setIntent({vx:-Math.sin(yaw)*v,vz:-Math.cos(yaw)*v,crouch:false});
   p.actor.update(dt);
  }
 }
 return{ready,update,stats:()=>performers.length,dispose(){disposed=true;group.removeFromParent();for(const p of performers)p.actor.dispose();for(const p of family){p.actor.root.removeFromParent();p.actor.dispose();}performers=[];family=[];}};
}
