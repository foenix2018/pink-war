import {createM18Rendu} from './m18-rendu.js';
import {halo,volee,vider,SOLEILS} from './epilogue-actes.js';
import {makeDisarm,disarmAt,disarmWalk,DISARM_CUT} from './m20-disarm.js?v=lylu-visage-8';
import {ease} from './m20-post-credits-rules.js';
import {installPinkWarsSoldier} from './level2-player.js';
export const DIALOGUE_EXTENSION=4.5;
export const MORNING_DURATION=45.4+DIALOGUE_EXTENSION;
export const ROOF_WALK_EXTENSION=1.25;
export const HELMET_REMOVAL_EXTENSION=2.50;
export const ROOF_TOTAL_EXTENSION=ROOF_WALK_EXTENSION+HELMET_REMOVAL_EXTENSION;
// Real-time ramps at the ends only. Never ease the whole shot as if it were a slow-motion clip.
export function morningStoryTime(real){
 const a=1.61,b=a+ROOF_WALK_EXTENSION;
 if(real<b){
  const ramp=.48,slow=(a-ramp*.5)/(b-ramp*.5),x=Math.max(0,real);
  if(x<b-ramp)return x*slow;
  const u=(x-(b-ramp))/ramp;
  return x*slow+(1-slow)*ramp*u*u*u*(1-.5*u);
 }
 const shifted=real-ROOF_WALK_EXTENSION,begin=3.38,end=6.375,span=end-begin;
 if(shifted<begin)return shifted;
 const D=span+HELMET_REMOVAL_EXTENSION;
 if(shifted>=begin+D)return shifted-HELMET_REMOVAL_EXTENSION;
 const x=shifted-begin,ramp=.48,k=(span-ramp)/(D-ramp),a2=Math.min(x,D-x),u=Math.min(1,a2/ramp);
 const edge=k*a2+(1-k)*ramp*(u-u*u*u+.5*u*u*u*u);
 return begin+(x<=D*.5?edge:span-edge);
}
const morningStoryRate=t=>(morningStoryTime(t+.0001)-morningStoryTime(Math.max(0,t-.0001)))/(t<.0001?t+.0001:.0002);
export const MORNING_CREDITS_END=54.8+DIALOGUE_EXTENSION;
export const MORNING_LINES=Object.freeze([
 {at:7.62,to:10.72,who:'LYLU',text:'Tu crois qu’elles ont eu peur ?'},
 {at:12.26,to:13.20,who:'GHJU',text:'Oui.'},
 {at:14.94,to:18.62,who:'LYLU',text:'Alors pourquoi elles l’ont fait ?'},
 {at:20.36,to:26.3,who:'GHJU',text:'Parce qu’elles nous aimaient davantage qu’elles n’avaient peur.'},
 {at:31.05+DIALOGUE_EXTENSION,to:36.0+DIALOGUE_EXTENSION,who:'LYLU',text:'J’aurais juste voulu leur dire merci une dernière fois.'},
 {at:37.70+DIALOGUE_EXTENSION,to:41.30+DIALOGUE_EXTENSION,who:'GHJU',text:'Peut-être qu’elles nous ont entendus.'}
]);
export const WEAPON_INSERT_START=2.91;
export const HELMET_LIFT_INSERT=4.625;
export const FIRST_HELMET_GROUND_INSERT=6.375;
export const DIALOGUE_START=7.02;
export const GHJU_PROFILE_INSERT=20.12;
export const CITY_AERIAL_START=22.5+DIALOGUE_EXTENSION;
export const WALKTHROUGH_START=30.55+DIALOGUE_EXTENSION;
export const STATIC_POSE_AT=7.02;
export const ROOF_STORYBOARD=Object.freeze([
 [0,'boots'],[WEAPON_INSERT_START,'weapon-insert'],[DISARM_CUT,'helmet-grip'],
 [HELMET_LIFT_INSERT,'helmet-lift'],[FIRST_HELMET_GROUND_INSERT,'helmet-floor'],
 [DIALOGUE_START,'dialogue'],[GHJU_PROFILE_INSERT,'ghju-profile'],[CITY_AERIAL_START,'city-aerial'],[WALKTHROUGH_START,'rear-tracking']
].map(Object.freeze));
export function morningShotAt(t){
 return t>=MORNING_DURATION?'credits':ROOF_STORYBOARD.findLast(([at])=>t>=at)?.[1]||'boots';
}
export function dialogueFacing(){return 0;}
export function dialogueCamera(_t,aspect){
 const fit=Math.max(1,1.24/(aspect||1.77));
 return {eye:[.15+2.29*fit,1.79,-1.69-1.50*fit],
  target:[.10,1.508,-1.68],fov:aspect>1.55?12.5:14.0};
}

export function walkthroughCamera(t,aspect,reduced=false){
 // The ninth board stays a rear view. Move gently towards the gap, never
 // through it: faces stay out of view and both shoulders remain in frame.
 const fit=Math.max(1,1.21/(aspect||1.77)),p=reduced?0:ease(WALKTHROUGH_START,42.4+DIALOGUE_EXTENSION,t);
 return {eye:[-.075+.155*p,1.55+.05*p,.88+(fit-1)*1.87-.34*p],
  target:[.07,1.14,-8],fov:35+5*(fit-1)};
}
export function ghjuProfileCamera(t,aspect,reduced=false,focus=[-.49,1.64,-1.73]){
 const fit=Math.max(1,1.21/(aspect||1.77)),p=reduced?0:ease(GHJU_PROFILE_INSERT,CITY_AERIAL_START,t);
 return {eye:[focus[0]+1.53*fit-.12*p,focus[1]+.030,focus[2]-.51*fit],
  target:[focus[0]-.022,focus[1]-.116,focus[2]-.035],fov:15.5+3*(fit-1)};
}

export function morningAt(t){
 const city=t<MORNING_DURATION,credit=t>=MORNING_DURATION,up=ease(37.8+DIALOGUE_EXTENSION,MORNING_DURATION,t);
 return {city,credit,signal:city&&t>3.9&&t<7.02,dialogue:MORNING_LINES.find(l=>t>=l.at&&t<l.to)||null,
  black:Math.max(1-ease(.44,1.65,t),ease(42.4+DIALOGUE_EXTENSION,MORNING_DURATION,t)),title:credit&&t>=46.3+DIALOGUE_EXTENSION&&t<53.8+DIALOGUE_EXTENSION,done:t>=MORNING_CREDITS_END,
  retract:up};
}
// Navettes et métro cuits avec la ville : seule leur place change. [départ, vitesse, course] le long de x.
const TRAFIC=Object.freeze({navette0:[-34,3.2,150],navette1:[46,-4.1,170],navette2:[-90,5.2,210],navette3:[18,-2.3,120]});
// Le disque du soleil est montré 15° plus près de l'axe que la lumière cuite : il entre dans le cadre du dernier plan.
const SOLEIL_VU=Object.freeze([-.367,.20,-.909]);
const METRO=Object.freeze({depart:26.6,vitesse:9.5});
export function createFirstMorning(T,{compact=false,reduced=false,gear={},cue=()=>{},renderer=null,onDispose=()=>{}}={}){
 const scene=new T.Scene();scene.name='Vesper / la ville blessée mais vivante';scene.background=new T.Color(0xb98a7e);scene.fog=new T.FogExp2(0xbd8f86,.0036);
 // Toit et ville modélisés et éclairés dans Blender ; ici, seuls les deux héros reçoivent une lampe, celle du même soleil.
 const out=new T.Group();scene.add(out);const R=createM18Rendu(T,out,{compact,dossier:'epilogue',renderer,niveaux:compact});
 const sun=new T.DirectionalLight(0xffc592,2.2),direction=new T.Vector3(...SOLEILS.toit).normalize();sun.position.copy(direction).multiplyScalar(26);sun.target.position.set(0,0,-1.2);sun.castShadow=true;
 sun.shadow.mapSize.setScalar(compact?1024:2048);Object.assign(sun.shadow.camera,{left:-4.6,right:4.6,top:4.6,bottom:-4.6,near:4,far:44});sun.shadow.bias=-.0004;sun.shadow.normalBias=.022;sun.shadow.radius=3;scene.add(sun,sun.target);
 const dawn=halo(T,SOLEIL_VU,{taille:130,force:.95,couleur:0xffc98a}),birds=volee(T,compact?11:19);scene.add(dawn.sprite,birds.mesh);
 let disposed=false,photo=false,pieces={},players=[],actions=[],t=0,realTime=0,st=morningAt(0),plan='',plante=0;
 const decor=(async()=>{
  const toit=await R.zone('toit'),ville=await R.zone('vesper');if(disposed)return;
  scene.environment=toit.env;scene.environmentIntensity=toit.KE;pieces=Object.fromEntries(ville.pieces);
  await R.poserCiel(scene,{fichier:'ciel',intensite:1});photo=true;
 })();
 const actors=Promise.allSettled(['ghju','lylu'].map(async (id,i)=>{
  const g=await installPinkWarsSoldier(T,scene,id);
  try{
   g.model.setLevel(gear[id]||1);
   await Promise.all([g.model.shadowUnit.gear.ready,g.model.shadowUnit.suit.ready]);
   if(disposed){g.dispose();return;}
   const act=await makeDisarm(T,scene,g,i);
   if(disposed){act.dispose();g.dispose();return;}
   g.model.root.visible=true;g.model.root.name='Vesper / '+id.toUpperCase();
   players[i]=g;actions[i]=act;
  }catch(error){g.dispose();console.warn('Vesper / personnage indisponible',id,error);}
 }));
 const impactPlayed=[false,false],gesture=[];
 const poseLocked=[false,false];
 function tick(dt,camera){
  realTime=Math.min(MORNING_CREDITS_END+ROOF_TOTAL_EXTENSION,realTime+Math.max(0,dt||0));
  t=Math.min(MORNING_CREDITS_END,morningStoryTime(realTime));st=morningAt(t);
  if(t<1.65)st.black=1-ease(.44,1.65,realTime); // Keep the fade independent of the slower feet.
  const shot=morningShotAt(t);
  out.visible=st.city;
  if(camera){
   const fit=Math.max(1,Math.min(1.7,1.18/(camera.aspect||1.7)));
   if(shot==='boots'){
    const z=(disarmWalk(t,0).z+disarmWalk(t,1).z)*.5;
    camera.position.set(.03,.095,z+1.26*fit);camera.fov=43+4*(fit-1);camera.lookAt(0,.255,z-.095);
   }else if(shot==='weapon-insert'){
    const point=actions[1]?.weaponInsert()||{x:1.40,z:-1.17,y:.10};
    camera.position.set(.18,.263,point.z+1.65*fit);
    camera.fov=51+4*(fit-1);camera.lookAt(.075,.39,point.z-.40);
   }else if(shot==='helmet-grip'||shot==='helmet-lift'){
    const lift=shot==='helmet-lift',p=reduced?0:ease(HELMET_LIFT_INSERT,5.6,t);
    camera.position.set(lift?.030:.015,lift?1.67+.067*p:1.58,-1.68+(lift?2.12:2.17)*fit);
    camera.fov=(lift?39:36)+5*(fit-1);
    camera.lookAt(.018,lift?1.71+.055*p:1.57,-1.72);
   }else if(shot==='helmet-floor'){
    const point=actions[1]?.helmetInsert()||{x:.86,y:.21,z:-1.49},p=reduced?0:ease(FIRST_HELMET_GROUND_INSERT,DIALOGUE_START,t);
    camera.position.set(point.x+(.50-.07*p)*fit,point.y+.091,point.z+.64*fit);camera.fov=42;
    camera.lookAt(point.x-.22,point.y+.020,point.z-.13);
   }else if(shot==='city-aerial'){
    const p=reduced?.30:ease(CITY_AERIAL_START,WALKTHROUGH_START,t);
    // recul au-dessus du toit : les deux silhouettes d'abord, puis la ville entière, ses grues et ses blessures
    camera.position.set(3.1+6.4*p,3.3+13.2*p,5.6+15.8*p);
    camera.fov=50+4*(fit-1);camera.lookAt(.4-5.5*p-(camera.aspect<1?1.6+7.5*p:0),.6-6.6*p,-9-30*p);
   }else if(shot==='ghju-profile'){
    const face=players[0]?.model?.actor?.bone('Head');
    const fp=face?face.getWorldPosition(new T.Vector3()).add(new T.Vector3(-.01,.108,-.023)).toArray():undefined;
    const frame=ghjuProfileCamera(t,camera.aspect,reduced,fp);
    camera.position.fromArray(frame.eye);camera.fov=frame.fov;camera.lookAt(...frame.target);
   }else if(shot==='rear-tracking'){
    const frame=walkthroughCamera(t,camera.aspect,reduced);
    camera.position.fromArray(frame.eye);camera.fov=frame.fov;camera.lookAt(...frame.target);
   }else if(shot==='dialogue'){
    const frame=dialogueCamera(t,camera.aspect,reduced);
    camera.position.fromArray(frame.eye);camera.fov=frame.fov;camera.lookAt(...frame.target);
   }
  }
  if(camera){camera.updateProjectionMatrix();camera.updateMatrixWorld(true);}
  for(const [i,p] of players.entries()){
   if(!p)continue;const m=p.model,s=i?1:-1;const root=m.root;
   root.visible=st.city;
   if(!st.city)continue;
   if(poseLocked[i]){
    actions[i]?.tickFace(t,st.dialogue);
    if(shot==='rear-tracking')root.position.x=s*.405;
    if(i===0&&shot==='rear-tracking'&&players[1]&&actions[0]){
     players[1].model.root.position.x=.405;
     const shoulder=players[1].model.actor.bone('LeftArm').getWorldPosition(new T.Vector3()).add(new T.Vector3(-.017,.027,.037));
     const contact=ease(35.62+DIALOGUE_EXTENSION,36.73+DIALOGUE_EXTENSION,t);if(contact>0){actions[0].touchShoulder(shoulder,contact);m.actor.skeleton.update();}
    }
    continue;
   }
   const moment=Math.min(t,STATIC_POSE_AT),walk=disarmWalk(moment,i),action=disarmAt(moment,i);
   const elapsed=Math.max(.001,Math.min(dt||.016,.05));
   root.position.set(s*.49,.071,walk.z);root.rotation.y=s*dialogueFacing(moment);
   m.animate(realTime,walk.moving,0,0,0,elapsed,{unarmed:action.released,preview:!action.released,jetpackStage:1,velocity:{x:0,z:-walk.speed*morningStoryRate(realTime)}});
   if(m.shadowUnit.cape?.anchor)m.shadowUnit.cape.anchor.visible=false;
   if(actions[i]){
    gesture[i]=actions[i].tick(moment,st.dialogue);
    if(gesture[i].landed&&!impactPlayed[i]){impactPlayed[i]=true;cue({name:'drop',pan:s*.40});}
   }
   m.actor?.skeleton?.update();
   // Once the helmets are lowered, freeze the whole pose, not just the head.
   // The following frames update only facial morphs; no idle or hand IK.
   if(t>=STATIC_POSE_AT)poseLocked[i]=true;
  }
  if(!st.city)actions.forEach(act=>act.hide());
  for(const [nom,[x,v,L]] of Object.entries(TRAFIC))if(pieces[nom]){const f=((x+v*t+L)%(2*L)+2*L)%(2*L)-L;pieces[nom].position.x=f-x;}
  if(pieces.metro)pieces.metro.position.x=Math.max(0,t-METRO.depart)*METRO.vitesse;
  // Les héros ne bougent plus après les casques posés : leur ombre est gardée, sauf au changement de plan et quand GHJU tend la main.
  const geste=t<STATIC_POSE_AT+.15||t>35.5+DIALOGUE_EXTENSION&&t<36.9+DIALOGUE_EXTENSION;sun.shadow.autoUpdate=geste;if(shot!==plan||t<plante+.2){sun.shadow.needsUpdate=true;if(shot!==plan){plan=shot;plante=t;}}
  birds.mesh.visible=shot==='city-aerial'||shot==='rear-tracking';if(birds.mesh.visible)birds.suivre(t-CITY_AERIAL_START,[-46,9,-64],[52,17,-38],22);
  if(camera){dawn.suivre(camera);if(compact)R.eloigner(camera.position,{pres:7,loin:24});}
  return st;
 }
 return {scene,ready:Promise.all([actors,decor]),tick,stats:()=>({time:realTime,storyTime:t,actors:players.filter(Boolean).length,faces:actions.filter(a=>a.hasFace).length,poseLocked:poseLocked.filter(Boolean).length,helmetsGrounded:actions.map(a=>a.helmetGrounded),helmetContact:actions.map(a=>a.helmetContact),shot:morningShotAt(t),walk:players.map((_,i)=>disarmWalk(t,i)),disarm:gesture,photo,traffic:Object.keys(pieces).length,decor:[...R.zones.keys()],city:st.city,credits:st.credit,done:st.done}),dispose(){
  if(disposed)return;disposed=true;actions.forEach(a=>a?.dispose());players.forEach(g=>g?.dispose());vider(out);R.dispose();dawn.dispose();birds.dispose();sun.shadow.map?.dispose();scene.environment=null;onDispose();
 }};
}
