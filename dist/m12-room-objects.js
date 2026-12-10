import {drawM12AnnexCot,drawM12CampCot,drawM12RackFrame,drawM12RackCase} from './m12-shelter-furniture.js';
import {roomCraft} from './m09-room-craft.js';
import {REFUGE_CAMP} from './m12-refuge-shell-plan.js';
import {civilBuildingParts,civilLocalToWorld} from './rigid-civil-buildings.js';
import {gray,oil,steel,green,blue,beige,red,yellow,neutralCase,drawM12AnnexTable} from './m12-annex-tables.js';

export const replacedRefugeFurnishing=id=>/^(cot-(base|mattress|headrest)-|equipment-rail-|supply-case$|case-recess$|rack-body$)/.test(id);
function campCot(kit,s,f,rot){
 const p=kit.mk(s.id+' · brancard '+f.id,civilLocalToWorld(s,f.u,0,f.v),rot);
 drawM12CampCot(p,f,s.profile==='medical');
}
export function attachNativeTriageCots(T,root){
 const kit=roomCraft(T,root,'M12 · brancards de secours',{span:27});
 const s=REFUGE_CAMP.find(x=>x.id==='m12-triage');
 for(const f of civilBuildingParts(s).parts.filter(p=>p.id.startsWith('cot-base-')))campCot(kit,s,f,0);
 return kit.finish();
}
export function attachRefugeNightObjects(T,root,plan,{nativeTriage=true}={}){
 const kit=roomCraft(T,root,'M12 · objets des survivants',{span:27});
 for(const f of plan.furniture){
  const p=kit.mk('Annexe / '+f.room,[f.x,f.y,f.z]);
  if(f.kind==='medical')drawM12AnnexCot(p);
  else drawM12AnnexTable(p,f);
 }
 // The shelters already carry collision bodies for each cot and shelf.
 // Rebuild their formerly solid visual blocks without changing either route.
 for(const s of REFUGE_CAMP){
  const parts=civilBuildingParts(s).parts,rot=(s.heading??0)*Math.PI/2;
  if(nativeTriage||s.id!=='m12-triage')
   for(const f of parts.filter(p=>p.id.startsWith('cot-base-')))campCot(kit,s,f,rot);
  const rack=parts.find(p=>p.id==='rack-body');
  if(rack){
   const p=kit.mk(s.id+' · étagère ouverte',civilLocalToWorld(s,rack.u,0,rack.v-.22),rot);
   drawM12RackFrame(p,rack);
  }
  for(const [i,f] of parts.filter(p=>p.id==='supply-case').entries()){
   const p=kit.mk(s.id+' · boîte '+i,civilLocalToWorld(s,f.u,f.y-.146,f.v),rot);
   drawM12RackCase(p,i);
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
  p.shell([0,.103,0],[.67,.201,.30],oil);
  p.shell([0,.216,0],[.675,.066,.307],steel);
  p.box([0,.182,.153],[.61,.011,.016],gray);
  for(const u of [-.222,.222]){
   p.box([u,.154,.164],[.071,.093,.027],gray);
   p.box([u,.159,.178],[.050,.043,.018],oil);
   p.box([u*1.35,.220,0],[.070,.048,.213],gray);
  }
  for(const u of [-.102,.102])p.box([u,.130,.180],[.041,.033,.052],oil);
  p.box([0,.132,.209],[.219,.034,.029],oil);
  p.box([0,.253,-.016],[.30,.011,.114],yellow);
  for(const u of [-.30,.30])p.cyl([u,.206,-.149],[.034,.034,.079],gray,{rx:Math.PI/2});
 }
 {
  const p=kit.mk('Évacuation · fournitures des civils',[123,5.115,55]);
  neutralCase(p,0,0,0,.59);
  p.shell([.41,.124,.006],[.24,.249,.27],beige);
  p.box([.41,.148,.143],[.083,.16,.023],red);
 }
 return kit.finish();
}
