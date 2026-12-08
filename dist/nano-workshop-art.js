import {finishMaterial} from './aegis-material-finishes.js';
import {DOTO_CANVAS,refreshDoto} from './doto-canvas.js';
import {bevelBox,bake,merge} from './geo.js';
import {MODULE_FAMILIES,SUIT_MODULES,WEAPON_PARTS} from './weapon-attachments.js';
import {makeWeaponAttachment} from './weapon-attachment-models.js';
import {drawNanoPlan} from './nano-workshop-panel.js';

export function createNanoWorkshopArt(T,{low=false,finishes,workshopKit}={}){
 const root=new T.Group();root.name='Atelier AEGIS / établi de personnalisation';
 const accent=0x75dfed,materials=[],geometries=new Set(),textures=[];
 const standard=(color,metalness,roughness,other={})=>{
  const m=new T.MeshStandardMaterial({color,metalness,roughness,...other});materials.push(m);return m;
 };
 const metal=standard(0x596573,.74,.36),dark=standard(0x26303d,.58,.58),rubber=standard(0x151d27,.08,.91);
 if(finishes){
  metal.color.setHex(0x91a0ad);finishMaterial(metal,finishes,'brushed');
  dark.map=metal.map;dark.roughness=.62;dark.metalness=.25;
 }
 const glass=standard(0xa6e9fa,.15,.25,{transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide});
 const light=standard(accent,.24,.42,{emissive:accent,emissiveIntensity:.7});
 const liquid=standard(0x48cbeb,.1,.38,{transparent:true,opacity:.45,emissive:0x176577,emissiveIntensity:.55,depthWrite:false});
 const tube=standard(0x3f828e,.15,.44);
 const mesh=(parent,geometry,material,x=0,y=0,z=0)=>{
  geometries.add(geometry);const m=new T.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m;
 };
 const box=(parent,material,w,h,d,x,y,z,r=.012)=>mesh(parent,bevelBox(w,h,d,r,1),material,x,y,z);
 function batchOpaque(group){
  const staticParts=new Map();
  for(const child of group.children)if(child.isMesh&&!child.material.transparent){
   if(!staticParts.has(child.material))staticParts.set(child.material,[]);
   staticParts.get(child.material).push(child);
  }
  for(const [material,children] of staticParts){
   if(children.length<2)continue;
   const baked=children.map(child=>{child.updateMatrix();return bake(child.geometry,child.matrix);});
   mesh(group,merge(baked),material);
   group.remove(...children);
   for(const g of baked)g.dispose();
  }
 }
 const blenderPlacements=[];
 const contacts=new T.CylinderGeometry(.010,.010,.009,6),segments=low?20:32;
 const tank=new T.Group();tank.position.set(5.36,.95,-1.34);tank.name='Réserve nano / cuve graduée';root.add(tank);
 if(workshopKit)blenderPlacements.push(['atelier-cuve',tank]);
 else box(tank,dark,.435,.048,.44,0,.026,0);
 const baseGeo=workshopKit?null:new T.CylinderGeometry(.173,.186,.075,segments);
 const shellGeo=new T.CylinderGeometry(.153,.153,.52,segments,1,true);
 if(baseGeo)mesh(tank,baseGeo,metal,0,.083,0);
 mesh(tank,shellGeo,glass,0,.375,0).renderOrder=3;
 if(baseGeo){mesh(tank,baseGeo,metal,0,.656,0).rotation.z=Math.PI;
 mesh(tank,new T.CylinderGeometry(.109,.13,.06,segments),dark,0,.718,0);}
 const liquidGeo=new T.CylinderGeometry(.141,.141,1,segments);
 const fill=mesh(tank,liquidGeo,liquid,0,.116,0);fill.renderOrder=1;
 if(!workshopKit){
 for(const y of [.123,.606]){
  const ring=mesh(tank,new T.TorusGeometry(.155,.006,5,segments),light,0,y,0);
  ring.rotation.x=Math.PI/2;
 }
 for(const x of [-.116,.116]){
  mesh(tank,new T.CylinderGeometry(.012,.012,.51,10),metal,x,.38,.102);
  for(const z of [-.15,.15])mesh(tank,contacts,metal,x,.054,z);
 }
 for(let i=0;i<6;i++)box(tank,i%2?metal:light,.024+(i%2)*.018,.004,.006,-.074,.190+i*.067,.14,.001);
 const spout=mesh(tank,new T.CylinderGeometry(.041,.045,.086,12),metal,.175,.125,.011);spout.rotation.z=Math.PI/2;
 }
 mesh(root,new T.TubeGeometry(new T.CatmullRomCurve3([
  new T.Vector3(5.56,1.08,-1.33),new T.Vector3(5.72,1,-1.40),new T.Vector3(5.78,.975,-1.65),new T.Vector3(6.99,.98,-1.69),new T.Vector3(7.21,1.09,-1.60)
 ]),low?18:26,.017,7,false),tube);
 const particles=new Float32Array((low?24:48)*3),pointGeometry=new T.BufferGeometry();
 pointGeometry.setAttribute('position',new T.BufferAttribute(particles,3).setUsage(T.DynamicDrawUsage));
 const pMaterial=new T.PointsMaterial({color:0xb1f9ff,size:.018,toneMapped:false,transparent:true,opacity:.86,depthWrite:false,blending:T.AdditiveBlending});
 materials.push(pMaterial);geometries.add(pointGeometry);
 const points=new T.Points(pointGeometry,pMaterial);points.renderOrder=2;
 pointGeometry.boundingSphere=new T.Sphere(new T.Vector3(0,.35,0),.40);tank.add(points);
 batchOpaque(tank);
 let level=0,goal=.08,burst=0,lastTime=0,layoutKey='',displayBalance=0;
 function imageCanvas(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;textures.push(texture);
  return{canvas:c,texture};
 }
 function screen(x,title,family){
  const rack=new T.Group();rack.position.set(x,.95,-1.46);rack.name='Terminal tactile / '+title;rack.userData.nanoWorkshopFamily=family;root.add(rack);
  if(workshopKit)blenderPlacements.push(['atelier-support',rack]);
  else{box(rack,dark,.56,.05,.255,0,.028,-.025);box(rack,metal,.21,.23,.095,0,.117,-.090);}
  const tilt=new T.Group();tilt.position.set(0,.27,-.036);tilt.rotation.x=-.48;rack.add(tilt);
  if(workshopKit)blenderPlacements.push(['atelier-cadre',tilt]);
  else{box(tilt,metal,.59,.36,.065,0,0,0,.026);box(tilt,rubber,.552,.319,.018,0,0,.04,.021);}
  const {canvas,texture}=imageCanvas(low?256:512,low?144:288);
  const display=new T.MeshBasicMaterial({map:texture,toneMapped:false});materials.push(display);
  mesh(tilt,new T.PlaneGeometry(.496,.264),display,0,0,.051);
  if(!workshopKit){
  for(const x of [-.244,.244])for(const y of [-.139,.139]){
   const bolt=mesh(tilt,contacts,metal,x,y,.048);bolt.rotation.x=Math.PI/2;
  }
  box(tilt,light,.088,.007,.004,0,-.146,.053,.001);
  }
  batchOpaque(tilt);batchOpaque(rack);return{canvas,texture,title,family};
 }
 const screens=[screen(6.06,'ARMES','laser'),screen(7.17,'TENUES','suit')];
 const sheet=imageCanvas(440,200),sheetMaterial=standard(0xffffff,.05,.82,{map:sheet.texture});
 const folder=box(root,dark,.59,.021,.34,7.99,.962,-.63,.012);folder.rotation.y=.18;
 const paper=mesh(root,new T.PlaneGeometry(.54,.273),sheetMaterial,7.99,.977,-.63);
 paper.rotation.set(-Math.PI/2,0,.18);
 const stand=new T.Group();stand.position.set(8.82,.95,-.82);stand.name='Berceau de montage des modules';root.add(stand);
 if(workshopKit)blenderPlacements.push(['atelier-berceau',stand]);
 else{
 box(stand,dark,.39,.031,.24,0,.020,0);
 for(const x of [-.107,.107]){
  box(stand,metal,.062,.047,.155,x,.056,0);
  box(stand,rubber,.048,.066,.030,x,.092,-.005);
 }
 }
 const plinth=new T.Group();plinth.position.set(0,.122,0);stand.add(plinth);batchOpaque(stand);
 const authored=workshopKit?.mount(T,root,blenderPlacements,{Graphite:dark,Steel:metal,Blanket:rubber,Accent:light},{low});
 for(const g of authored?.geometries??[])geometries.add(g);
 if(workshopKit)contacts.dispose();
 function select(kind,id,balance){
  goal=balance===0?.025:Math.min(.94,.10+balance/1400);
  const key=kind+'|'+id+'|'+balance;
  if(layoutKey===key)return;
  layoutKey=key;displayBalance=balance;
  const part=id==='standard'?null:(kind==='suit'?SUIT_MODULES:WEAPON_PARTS[kind])[id];
  drawNanoPlan(sheet.canvas,kind,part);sheet.texture.needsUpdate=true;
  plinth.clear();
  if(part){const module=makeWeaponAttachment(id);module.rotation.y=.46;plinth.add(module);}
  paintScreens(balance);
 }
 function paintScreens(balance){
  for(const screen of screens){
   const c=screen.canvas.getContext('2d'),w=screen.canvas.width,h=screen.canvas.height;
   c.fillStyle='#0a2939';c.fillRect(0,0,w,h);c.fillStyle='#17465a';c.fillRect(0,0,w,h*.28);
   c.font='700 '+Math.round(w*.066)+'px '+DOTO_CANVAS;c.fillStyle='#d9f6fc';c.fillText(screen.title,w*.075,h*.19);
   c.font='600 '+Math.round(w*.049)+'px '+DOTO_CANVAS;c.fillText(screen.family==='suit'?'Modules de tenue':'Laser · Viseur · Canon',w*.075,h*.54);
   c.fillStyle='#71e5ee';c.fillText(balance.toLocaleString('fr-FR')+' NP',w*.075,h*.78);
   screen.texture.needsUpdate=true;
  }
 }
 let disposed=false;
 select('laser','standard',0);
 refreshDoto(()=>{if(!disposed)paintScreens(displayBalance);});
 return{root,select,blender:authored?{assemblies:authored.assemblies,batches:authored.batches,triangles:authored.triangles}:null,pulse(){burst=1;},update(time){
  const dt=Math.max(0,Math.min(.1,time-lastTime));lastTime=time;
  level+=(goal-level)*Math.min(1,dt*4);burst=Math.max(0,burst-dt*.72);
  fill.scale.y=Math.max(.002,.48*level);fill.position.y=.125+fill.scale.y/2;
  light.emissiveIntensity=.68+burst*1.12;
  for(let i=0;i<particles.length/3;i++){
   const a=i*2.39996+time*(.8+burst*3),r=.027+(i%7)*.016;
   const y=((i*19%47)/47+time*(.28+burst*.8))%1;
   particles[i*3]=r*Math.cos(a);particles[i*3+1]=.133+y*.47*level;particles[i*3+2]=r*Math.sin(a);
  }
  pointGeometry.attributes.position.needsUpdate=true;
 },dispose(){disposed=true;root.removeFromParent();for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();}};
}
