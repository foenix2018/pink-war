import {roomCraft} from './m09-room-craft.js';
import {REFUGE_CAMP} from './m12-refuge-shell-plan.js';
import {civilBuildingParts,civilLocalToWorld} from './rigid-civil-buildings.js';

export const replacedRefugeFurnishing=id=>/^(cot-(base|mattress|headrest)-|equipment-rail-|supply-case$|case-recess$|rack-body$)/.test(id);
const gray=0x94a2a9,oil=0x303841,steel=0x607688,green=0x5a8073,blue=0x79aabb,beige=0xb9ae8f,red=0xae544c,yellow=0xc3a662;
export function attachRefugeNightObjects(T,root,plan){
 const kit=roomCraft(T,root,'M12 · objets des survivants',{span:27});
 const neutralCase=(p,x,y,z,w=.44)=>{
  p.shell([x,y+.12,z],[w,.24,.31],steel);p.shell([x,y+.242,z],[w+.03,.045,.33],gray);
  p.box([x,y+.175,z+.164],[w*.3,.053,.019],beige);
  for(const u of [-.26,.26])p.box([x+u*w,y+.144,z+.166],[.04,.073,.023],oil);
 };
 for(const f of plan.furniture){
  const p=kit.mk('Annexe / '+f.room,[f.x,f.y,f.z]);
  if(f.kind==='medical'){
   p.shell([0,.52,0],[.69,.13,1.94],gray);
   for(const u of [-.29,.29])for(const w of [-.73,.73]){
    p.cyl([u,.12,w],[.073,.073,.052],oil,{rz:Math.PI/2});
    p.cyl([u,.342,w],[.036,.045,.388],steel,{rz:u>0?.15:-.15});
   }
   p.shell([0,.64,-.10],[.65,.16,1.62],green);p.shell([0,.748,-.65],[.54,.121,.4],beige,{rx:-.12});
   for(const u of [-.39,.39]){p.box([u,.81,0],[.045,.047,1.26],gray);for(const w of [-.53,.53])p.box([u,.73,w],[.047,.18,.052],steel);}
   p.shell([0,.755,.44],[.57,.081,.54],blue);
   neutralCase(p,.04,.68,.01,.28);
  }else{
   for(const u of [-.73,.73])for(const w of [-.39,.39])p.box([u,.448,w],[.079,.896,.075],steel);
   p.shell([0,.899,0],[1.73,.072,.95],gray);
   if(f.kind==='bench'){
    neutralCase(p,-.39,.94,.068,.62);
    p.cyl([.38,1.055,-.05],[.095,.12,.224],oil,{rz:Math.PI/2});
    p.loop([.48,1.055,-.05],[.082,.021],gray,{rx:Math.PI/2,rz:Math.PI/2});
    for(const u of [.15,.28,.41,.54])p.box([u,.966,.238],[.035,.035,.28],gray,{rz:.07});
   }else if(f.room==='assaut'){
    p.shell([-.17,1.047,-.05],[1.05,.203,.53],oil);
    p.box([-.17,1.155,-.05],[.85,.024,.31],blue,{rx:.14});
    p.cyl([.57,1.04,-.10],[.085,.098,.207],gray);
    p.cyl([.568,1.16,-.1],[.073,.09,.037],oil);
   }else{
    neutralCase(p,.37,.94,-.098,.63);
    for(let i=0;i<3;i++)p.box([-.35,.952+i*.019,.112],[.51,.018,.32],i===2?beige:oil);
    p.box([-.49,1.028,.116],[.088,.025,.146],blue);
   }
  }
 }
 // The shelters already carry collision bodies for each cot and shelf.
 // Rebuild their formerly solid visual blocks without changing either route.
 for(const s of REFUGE_CAMP){
  const parts=civilBuildingParts(s).parts,rot=(s.heading??0)*Math.PI/2;
  for(const f of parts.filter(p=>p.id.startsWith('cot-base-'))){
   const p=kit.mk(s.id+' · brancard '+f.id,civilLocalToWorld(s,f.u,0,f.v),rot),hospital=s.profile==='medical';
   for(const a of [-1,1])for(const b of [-1,1]){
    p.shell([a*.269,.061,b*f.d*.37],[.118,.117,.137],oil);
    p.box([a*.270,.292,b*f.d*.366],[.07,.449,.066],steel);
   }
   p.shell([0,.516,0],[.69,.115,f.d*.94],steel);
   p.shell([0,.620,0],[.678,.14,f.d*.91],hospital?green:gray);
   p.shell([0,.731,-f.d*.28],[.558,.104,f.d*.23],beige);
   p.shell([0,.725,f.d*.167],[.645,.084,f.d*.46],hospital?green:red);
   if(hospital)for(const a of [-1,1]){
    p.box([a*.326,.642,0],[.034,.137,f.d*.78],steel);
    p.box([a*.32,.744,.377],[.047,.139,.064],gray);
   }else{
    p.cyl([0,.783,f.d*.30],[.085,.087,.583],steel,{rz:Math.PI/2});
    p.box([0,.754,f.d*.311],[.045,.115,.134],gray);
   }
  }
  const rack=parts.find(p=>p.id==='rack-body');
  if(rack){
   const p=kit.mk(s.id+' · étagère ouverte',civilLocalToWorld(s,rack.u,0,rack.v-.22),rot);
   p.box([0,.92,0],[rack.w,1.84,.052],oil);
   for(const a of [-1,1])p.box([a*(rack.w/2-.022),.93,.23],[.053,1.86,.494],steel);
  }
  for(const [i,f] of parts.filter(p=>p.id==='supply-case').entries()){
   const p=kit.mk(s.id+' · boîte '+i,civilLocalToWorld(s,f.u,f.y-.146,f.v),rot);
   neutralCase(p,0,0,0,.465);
   p.box([0,.274,0],[.349,.014,.249],i%2?beige:green);
  }
 }
 {
  const p=kit.mk('Entrée · boîte pompier',[-109.4,4,50.93],Math.PI/2);
  p.shell([0,1.00,0],[.51,.46,.149],red);p.shell([0,1.00,.082],[.41,.365,.035],oil);
  p.loop([0,1.0,.102],[.11,.025],gray);
  p.box([0,.993,.112],[.145,.044,.035],red);
 }
 {
  const p=kit.mk('Brèche · mallette de réparation',[-97,11.115,-31]);
  neutralCase(p,0,0,0,.67);p.box([0,.277,0],[.45,.027,.093],yellow);
 }
 {
  const p=kit.mk('Noyau · tiroir de diagnostic',[-50,0,-42.33]);
  p.shell([0,1.52,0],[1.13,.37,.083],oil);
  for(const x of [-.34,-.11,.11,.34]){
   p.box([x,1.56,.055],[.152,.073,.029],blue);
   p.box([x,1.412,.062],[.089,.038,.03],gray);
  }
 }
 for(const z of [-45.77,-47.83]){
  const p=kit.mk('Résonance · abri de triage',[-5.32,16.79,z]);
  p.shell([-.6,.045,0],[.52,.092,.52],beige);
  p.shell([.32,.025,0],[.79,.059,.61],green);
  p.box([.77,.035,-.185],[.15,.072,.13],blue);
 }
 {
  const p=kit.mk('Résonance · banc optique',[15.95,17.04,-46.3],-Math.PI/2);
  p.shell([0,.072,0],[.88,.142,.40],steel);
  for(const x of [-.245,.245]){
   p.cyl([x,.212,0],[.091,.118,.181],gray,{rx:Math.PI/2});
   p.cyl([x,.212,.109],[.061,.067,.041],blue,{rx:Math.PI/2});
  }
  p.box([0,.16,.107],[.19,.084,.093],oil);
 }
 {
  const p=kit.mk('Relais · épissures',[87,12,-32.95]);
  p.shell([0,1.29,0],[.77,.63,.127],steel);
  p.box([0,1.38,.074],[.48,.21,.028],blue);
  for(const u of [-.24,0,.24])p.cyl([u,.943,.075],[.066,.055,.103],gray);
  p.box([0,1.044,.092],[.43,.047,.034],yellow);
 }
 {
  const p=kit.mk('Évacuation · fournitures des civils',[123,5.115,55]);
  neutralCase(p,0,0,0,.59);
  p.shell([.41,.124,.006],[.24,.249,.27],beige);
  p.box([.41,.148,.143],[.083,.16,.023],red);
 }
 return kit.finish();
}
