import {ENGINEERING_CELLS} from './aegis-engineering-controls.js';
import {createEngineeringArt} from './aegis-engineering-art.js';
import {CLINIC_POSTS} from './aegis-clinic-posts.js';
import {RADIO_DESK,RADIO_STATION} from './aegis-radio-post.js';
import {attachApartmentPortals} from './aegis-apartment-portals.js';
import {DISTRICT_ENTRIES,wallAroundOpenings} from './hideout-district-layout.js?v=access-v2';
import {createMapInfoPanel} from './world-info-panel.js';
import {createFunctionalProp} from './functional-props.js';
import {createOperationsArt,CLINIC_PARTITIONS,CLINIC_BEDS,OFFICE_DESKS,PLAN_TABLE} from './aegis-operations-art.js?v=clinic-posts-v1';
// AEGIS extension: the original Blender apartment and its stations are retained.
export const AEGIS_WINGS = [
 {id:'command',name:'Commandement AEGIS',side:-1,bounds:[-26.8,-11.35,-11.15,-2.25],entry:{x:-19,z:-3.5}},
 {id:'intel',name:'Renseignement et transmissions',side:-1,bounds:[-26.8,2.25,-11.15,11.35],entry:{x:-19,z:3.5}},
 {id:'medical',name:'Infirmerie',side:1,bounds:[11.15,-11.35,26.8,-2.25],entry:{x:19,z:-3.5}},
 {id:'engineering',name:'Laboratoire et ingénierie',side:1,bounds:[11.15,2.25,26.8,11.35],entry:{x:19,z:3.5}}
];
const gate={z:.45,half:1.3,height:2.65};
const H=3.65;
export const OPERATION_PILLAR_Z=Object.freeze([-10.8,-6.8,-2.3,2.3,6.8,10.8]);
function solid(layout,kind,x,z,w,d,h=H,y=0){layout.colliders.push({kind,x,z,hx:w/2,hz:d/2,height:h,y});}
function architecture(layout,add){
 const wall=(x,z,w,d,h=H,y=0,kind='AEGIS / cloison')=>{solid(layout,kind,x,z,w,d,h,y);add?.('Béton sombre',x,y+h/2,z,w,h,d);};
 for(const side of [-1,1]){
  const x=side*10.9;
  {
   // The adjoining wing has an interior connection at the service corridor.
   const a=gate.z-gate.half,b=gate.z+gate.half;
   wall(x,(-11.7+a)/2,.30,a+11.7);wall(x,(11.7+b)/2,.30,11.7-b);
   wall(x,gate.z,.30,gate.half*2,H-gate.height,gate.height);
  }
  wall(side*27,0,.3,23.4);
  wall(side*19,-11.55,16.2,.3);
  const door=side<0?DISTRICT_ENTRIES.command:DISTRICT_ENTRIES.clinic;
  const limits=side<0?[-27.1,-10.9]:[10.9,27.1];
  for(const [a,b] of wallAroundOpenings(...limits,[door]))wall((a+b)/2,11.55,b-a,.3);
  wall(door.x,11.55,door.width,.3,H-2.65,2.65);
  for(const z of [-2.25,2.25]){
   // Central 3 m doorway in each sector divider.
   wall(side*14.1,z,5.8,.24);wall(side*23.55,z,7.1,.24);
   wall(side*18.5,z,3,.24,H-gate.height,gate.height);
  }
 }
}
function equipment(layout,add){
 const obj=(kind,m,x,z,w,d,h,y=0)=>{solid(layout,kind,x,z,w,d,h,y);add?.(m,x,y+h/2,z,w,h,d,kind);};
 // Keep all circulation paths and room entrances clear of furniture.
 const {x,z,w,d}=RADIO_DESK;
 solid(layout,'AEGIS / plateau transmissions',x,z,d,w,.14,.776);
 for(const shift of [-1.04,1.04])solid(layout,'AEGIS / pied transmissions',x-.09,z+shift,.87,.19,.78,0);
 solid(layout,'AEGIS / écran transmissions',x-.273,z+.20,.154,1.72,.60,1.117);
 obj('AEGIS / table tactique','Acier patiné',PLAN_TABLE.x,PLAN_TABLE.z,PLAN_TABLE.w,PLAN_TABLE.d,PLAN_TABLE.h);
 for(const d of OFFICE_DESKS){
  solid(layout,'AEGIS / bureau assis',d.x,d.z,d.w,d.d,1.159);
  solid(layout,'AEGIS / chaise de bureau',d.x,d.seatZ,.49,.512,1.0);
 }
 for(const x of [-24.7,-13.2])for(const z of [4.7,6.7,8.7,10.25])obj('AEGIS / baie réseau','Cadres anthracite',x,z,.85,.95,2.35);

 for(const p of CLINIC_PARTITIONS)solid(layout,p.id,p.x,p.z,p.w,p.d,p.h);
 for(const b of CLINIC_BEDS)solid(layout,'AEGIS / lit médical',b.x,b.z,b.w,b.d,b.h);
 for(const p of CLINIC_POSTS)solid(layout,'AEGIS / panneau de soins',p.mount.x,p.mount.z+.014,.66,.23,.39,.66);
 obj('AEGIS / armoire médicale','Peinture médicale',25.7,-7.6,.8,4,2.15);
 for(const x of [14.5,18.5,22.5])obj('AEGIS / établi','Acier patiné',x,8.60,3.1,1.15,.98);
 for(const {cell:{x,z,w,d,h}} of ENGINEERING_CELLS)obj('AEGIS / cellule technique','Cadres anthracite',x,z,w,d,h);
 for(const {mount:m} of ENGINEERING_CELLS)solid(layout,'AEGIS / commandes de cellule',m.x-.025,m.z,.295,.602,.34,m.y-.168);
}
export function extendAegisLayout(layout){
 if(layout.aegisRevision)return layout;
 layout.aegisRevision=1;layout.originalBounds={...layout.bounds};
 layout.bounds={x1:-26.7,x2:26.7,z1:-11.25,z2:11.35};
 layout.colliders=layout.colliders.filter(c=>!((c.kind==='Architecture'||c.kind==='Toiture complète')&&Math.abs(Math.abs(c.x)-10.9)<.01&&c.hz>11));
 architecture(layout);equipment(layout);layout.stations.push(RADIO_STATION,...CLINIC_POSTS,...ENGINEERING_CELLS);
 for(const r of AEGIS_WINGS)layout.rooms.push({id:'aegis-'+r.id,name:r.name,bounds:r.bounds});
 return layout;
}
// Remove only the authored exterior side-wall faces. All other Blender primitives,
// UVs, furnishings, roof and panoramic glazing remain unchanged.
export function removeOriginalSideWalls(T,primitives){
 let removed=0;
 for(const p of primitives){
  if(!['Béton sombre','Toiture technique'].includes(p.material))continue;
  const g=p.geometry,a=g.attributes.position,idx=g.index;if(!idx)continue;
  const kept=[];let changed=0;
  for(let i=0;i<idx.count;i+=3){
   const v=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)];
   const side=Math.sign(a.getX(v[0]));
   const wall=v.every(j=>Math.sign(a.getX(j))===side&&Math.abs(Math.abs(a.getX(j))-10.9)<.17&&Math.abs(a.getZ(j))<11.73&&a.getY(j)>=(p.material==='Béton sombre'?-.02:2.07)&&a.getY(j)<=(p.material==='Béton sombre'?2.12:3.69));
   if(wall)changed++;else kept.push(...v);
  }
  if(changed){g.setIndex(new T.BufferAttribute(a.count>65535?new Uint32Array(kept):new Uint16Array(kept),1));removed+=changed;}
 }
 return removed;
}
export function createAegisExpansion(T,layout,materials,{low=false,apartmentDoors}={}){
 const root=new T.Group(),interior=new T.Group();root.name='AEGIS / ailes opérationnelles';interior.name='AEGIS / plafonds';interior.visible=false;root.add(interior);
 const batches=new Map(),geo=new T.BoxGeometry(1,1,1),owned=[],textures=[],extraGeos=[];
 const add=(m,x,y,z,w,h,d,hidden=false)=>{const k=m+'|'+hidden;if(!batches.has(k))batches.set(k,{m,hidden,items:[]});batches.get(k).items.push([x,y,z,w,h,d]);};
 const ghost={colliders:[]};architecture(ghost,add);
 const functionalTemplates=new Map(),functionalGeometries=new Set();
 const functionalKinds={'AEGIS / baie réseau':'servers','AEGIS / établi':'workbench','AEGIS / armoire médicale':'cabinet','AEGIS / cellule technique':'generator','AEGIS / pupitre':'console','AEGIS / console transmissions':'console','AEGIS / table tactique':'desk'};
 equipment(ghost,(m,x,y,z,w,h,d,kind)=>{
  const type=functionalKinds[kind];if(!type){add(m,x,y,z,w,h,d);return;}
  // Front panels face the working aisle. Fit after rotation, not before.
  const yaw=kind==='AEGIS / armoire médicale'||kind==='AEGIS / cellule technique'? -Math.PI/2:
   kind==='AEGIS / baie réseau'?(x<-20?Math.PI/2:-Math.PI/2):
   kind==='AEGIS / établi'||kind==='AEGIS / console transmissions'?Math.PI:0;
  const sideways=Math.abs(Math.sin(yaw))>.5;
  const key=[type,m,w,h,d,yaw].join('/');let template=functionalTemplates.get(key);
  if(!template){
   const model=createFunctionalProp(T,type,{w:sideways?d:w,d:sideways?w:d,h,low,compact:true,M:{steel:materials.get('Acier patiné'),paintedMetal:materials.get(m),dark:materials.get('Cadres anthracite'),black:materials.get('Cuir et joints'),cyan:materials.get('Néon bleu'),white:materials.get('Peinture médicale'),fabric:materials.get('Tissu neutre'),glass:materials.get('Écran sombre'),rubber:materials.get('Cuir et joints')}});
   if(!model){add(m,x,y,z,w,h,d);return;}
   const oriented=new T.Group();oriented.rotation.y=yaw;oriented.add(model);
   const bounds=new T.Box3().setFromObject(oriented),size=bounds.getSize(new T.Vector3()),centre=bounds.getCenter(new T.Vector3());
   if(Math.min(size.x,size.y,size.z)<=0){add(m,x,y,z,w,h,d);return;}
   const fitted=new T.Group();fitted.add(oriented);
   fitted.scale.set(w/size.x,h/size.y,d/size.z);fitted.position.set(-centre.x*fitted.scale.x,-bounds.min.y*fitted.scale.y,-centre.z*fitted.scale.z);
   template=new T.Group();template.add(fitted);functionalTemplates.set(key,template);
   model.traverse(o=>{if(o.isMesh)functionalGeometries.add(o.geometry);});
  }
  const placed=template.clone(true);placed.name=kind+' / équipement détaillé';placed.position.set(x,y-h/2,z);root.add(placed);
 });
 const steel='Acier patiné',frame='Cadres anthracite',metal='Métal brossé',blue='Néon bleu',pink='Néon rose',white='Néon blanc';
 for(const side of [-1,1]){
  // Floor tiles, ceiling beams, structural pillars and continuous corridor lighting.
  for(let x=12;x<=26;x+=2)for(let z=-11;z<=11;z+=2)add('Sol graphite',side*x,-.035,z,1.98,.1,1.98);
  add('Sol graphite',side*10.95,-.035,gate.z,.75,.1,2.6);
  add('Toiture technique',side*19,3.72,0,16.2,.14,23.2,true);
  for(const z of OPERATION_PILLAR_Z){
   for(const x of [11.5,26.45]){add(steel,side*x,1.82,z,.48,3.64,.48);add(frame,side*x,3.38,z,.64,.18,.64);}
   add(steel,side*19,3.48,z,15.3,.24,.35,true);
   add(white,side*19,3.32,z,11,.035,.09,true);
  }
  for(const z of [-1.9,1.9]){add(frame,side*19,.026,z,15.6,.028,.15);add(side<0?pink:blue,side*19,.047,z,15.4,.02,.045);}

  for(const z of [-2.25,2.25]){
   for(const x of [17,20])add(metal,side*x,1.32,z,.15,2.65,.48);
   add(steel,side*18.5,2.73,z,3.15,.16,.48);
  }
 }
 // Command table: raised tactical glass, edge lighting, chairs and console screens.
 add(frame,PLAN_TABLE.x,.941,PLAN_TABLE.z,PLAN_TABLE.w+.016,.094,PLAN_TABLE.d+.016);
 // Fitted consoles supply their own worktop and screen.
 // Network racks now contain their own rails, slots, chassis and LEDs.
 for(const x of [14.5,18.5,22.5]){
  add(frame,x,1.66,10.61,2.65,1.05,.13);
 }
 // The functional generator has its own vents and instrument panel.
 for(const {m,hidden,items} of batches.values()){
  const material=materials.get(m);if(!material)continue;
  const mesh=new T.InstancedMesh(geo,material,items.length),dummy=new T.Object3D();
  items.forEach(([x,y,z,w,h,d],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;mesh.name='AEGIS / '+m;(hidden?interior:root).add(mesh);
 }
 function sign(text,sub,x,y,z,rotation=0,w=3.4,h=.76){
  const board=createMapInfoPanel(T,{title:text,subtitle:sub,sector:'AEGIS / REFUGE',width:w,height:h,style:'physical',wear:.12,low:!!low});
  board.position.set(x,y,z);board.rotation.y=rotation;root.add(board);
  board.traverse(o=>{if(o.isMesh){extraGeos.push(o.geometry);owned.push(o.material);if(o.material.map)textures.push(o.material.map);}});
 }
 sign('AEGIS / COMMAND','VESPER · SECTEUR 01',-18.5,2.98,-2.09,0);
 sign('AEGIS / INTEL','RÉSEAU · SECTEUR 02',-18.5,2.98,2.09,Math.PI);
 sign('AEGIS / MEDICAL','SOINS · SECTEUR 03',18.5,2.98,-2.09,0);
 sign('AEGIS / ENGINEERING','NANO · SECTEUR 04',18.5,2.98,2.09,Math.PI);
 const apartmentPortals=attachApartmentPortals(T,root,materials,apartmentDoors);
 for(const p of apartmentPortals.plan){const {x,y,z,yaw,w,h}=p.plaque;sign(p.d.name.toUpperCase(),'ACCÈS INTÉRIEUR',x,y,z,yaw,w,h);}
 const engineering=createEngineeringArt(T,{low});root.add(engineering.root);
 const ops=createOperationsArt(T,materials,{low});root.add(ops.root);
 return{root,engineering,clinicPosts:ops.clinicPosts,updateOperations:ops.update,setInterior(v){interior.visible=!!v;},snapshot:()=>({apartmentPortals:apartmentPortals.stats,revision:5,engineering:engineering.stats(),operations:ops.snapshot(),functionalTemplates:functionalTemplates.size,rooms:AEGIS_WINGS.length,batches:batches.size,instances:[...batches.values()].reduce((n,b)=>n+b.items.length,0)}),dispose(){root.removeFromParent();ops.dispose();engineering.dispose();apartmentPortals.dispose();geo.dispose();for(const g of functionalGeometries)g.dispose();for(const g of extraGeos)g.dispose();for(const m of owned)m.dispose();for(const t of textures)t.dispose();}};
}
