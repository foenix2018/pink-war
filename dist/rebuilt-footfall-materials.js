// Feet material and acoustic room classification from the existing Blender zone plans.
// No changes to the render geometry, collision or objective progression.
import {CREUSET_TABLIERS,CREUSET_ARENE} from './m01-creuset-plan.js';
import {transitSurface} from './m02bis-transit.js';
const between=(v,a,b)=>v>=a&&v<=b;
const inside=(p,x0,x1,z0,z1)=>between(p.x,x0,x1)&&between(p.z,z0,z1);
const N1_ROADS=new Set(['cour','rue','ilot','viaduc']);
export function m01FootfallMaterial(zone,p){
 if(zone==='serre'&&inside(p,114.50,118.46,-18.25,-15.39))return 'metal';
 if(N1_ROADS.has(zone))return 'tarmac';
 if(zone==='boutique')return 'stone';
 return 'concrete';
}
export function m01AcousticRoom(zone,p){
 if(zone==='station')return Math.abs(p.x)<1.97?'corridor':'compact';
 if(zone==='a3')return inside(p,109.88,120.78,-98.53,-95.31)?'compact':'outdoor';
 if(zone==='archives')return p.z<-65.36?'outdoor':'hall';
 if(zone==='serre')return inside(p,114.50,118.46,-18.25,-15.39)?'compact':'hall';
 if(zone==='hangar')return 'hall';
 if(zone==='annexe'||zone==='boutique')return 'compact';
 return 'outdoor';
}
export function m02FootfallMaterial(zone,p){
 if(inside(p,40.2,46,88,96))return 'metal';
 if(zone==='radio')return inside(p,30.2,33.8,81.65,83.55)?'carpet':'wood';
 if(zone==='marche')return [84.05,93.95].some(z=>Math.abs(p.z-z)<.15)?'metal':'stone';
 if(zone==='rueN'||zone==='rueS'){
  const deck=transitSurface(p.x,p.z);
  if(deck!=null&&deck>.085&&Math.abs((p.elevation||0)-deck)<.24)return 'metal';
  return Math.abs(p.x)>8.6?'stone':'tarmac';
 }
 if(zone==='coffre'&&[-32,-28,-24.2].some(x=>Math.abs(p.x-x)<.29)&&Array.from({length:7},(_,i)=>-93.5+i*1.2).some(z=>Math.abs(p.z-z)<.29))return 'metal';
 if(zone==='cour')return p.z>-69.6?'concrete':'stone';
 if(zone==='tour')return 'stone';
 return 'concrete';
}
export function m02AcousticRoom(zone,p){
 if(inside(p,40.2,46,88,96))return 'compact';
 if(zone==='arrivee')return 'corridor';
 if(zone==='radio'||zone==='soins')return 'compact';
 if(zone==='cour')return p.z>-69.6?'corridor':'outdoor';
 if(['marche','tour','quai','coffre'].includes(zone))return 'hall';
 return 'outdoor';
}
export const i2FootfallMaterial=zone=>zone===2?'metal':'concrete';
export const i2AcousticRoom=zone=>['outdoor','hall','corridor','compact','corridor'][zone]||'outdoor';
export const creusetAcousticRoom=stage=>['corridor','compact','hall','hall','compact','hall','hall','corridor'][stage]||'hall';

// Creuset original Blender plans: treads, five insulated foundry bridges,
// central grate, three bridge decks, circular grates, and exit lift.
export function creusetFootfallMaterial(stage,p){
 const {x,z}=p;
 if(stage===0)return Math.abs(x)<=2.7&&(between(z,8,24)||between(z,32,50))?'metal':'concrete';
 if(stage===2)return Math.abs(x)<=.62&&between(z,96,145.7)?'metal':'concrete';
 if(stage===3)return (inside(p,21.6,26.05,150,164.05)||CREUSET_TABLIERS.some(b=>inside(p,...b)))?'metal':'concrete';
 if(stage===5)return between(z,218.1,247.9)?'metal':'concrete';
 if(stage===6){const r=Math.hypot(x-CREUSET_ARENE.x,z-CREUSET_ARENE.z);return between(r,13.4,14.6)||between(r,29.4,30.6)?'metal':'concrete';}
 if(stage===7)return inside(p,-2.1,2.1,367.41,371.50)?'metal':'concrete';
 return 'concrete';
}
