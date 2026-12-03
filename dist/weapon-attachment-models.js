import * as T from './vendor/three.webgpu.min.js';
import {bevelBox,turned,limb,loft,bake,merge} from './geo.js';
import {WEAPON_PARTS,SUIT_MODULES} from './weapon-attachments.js';

let finishes;
function materials(){
 return finishes??={
  alloy:new T.MeshStandardMaterial({color:0x54616b,roughness:.43,metalness:.65}),
  graphite:new T.MeshStandardMaterial({color:0x1d242a,roughness:.62,metalness:.4}),
  rubber:new T.MeshStandardMaterial({color:0x0e1114,roughness:.91,metalness:.06}),
  nickel:new T.MeshStandardMaterial({color:0x9ca5a5,roughness:.4,metalness:.71}),
  glass:new T.MeshPhysicalMaterial({color:0x65b0bb,transparent:true,opacity:.23,depthWrite:false,roughness:.12,metalness:.32,side:T.DoubleSide}),
  signal:new T.MeshStandardMaterial({color:0x65c1bb,emissive:0x1ab798,emissiveIntensity:.75,roughness:.37})
 };
}
const templates=new Map();
const classic=new Set(['prism','pulse','extended']);
export function makeWeaponAttachment(id){
 if(!Object.values(WEAPON_PARTS).some(parts=>Object.hasOwn(parts,id))&&!Object.hasOwn(SUIT_MODULES,id)){
  for(const parts of [...Object.values(WEAPON_PARTS),SUIT_MODULES]){const alias=Object.keys(parts).find(k=>parts[k].label===id);if(alias){id=alias;break;}}
 }
 if(templates.has(id))return templates.get(id).clone(true);
 const kind=Object.keys(WEAPON_PARTS).find(key=>id!=='standard'&&Object.hasOwn(WEAPON_PARTS[key],id));
 const part=kind?WEAPON_PARTS[kind][id]:SUIT_MODULES[id];
 if(!part)throw new Error('Accessoire inconnu · '+id);
 const m={...materials(),signal:new T.MeshStandardMaterial({color:part.color,emissive:part.color,emissiveIntensity:.7,roughness:.36})},root=new T.Group();
 root.name=part.label;root.userData.module=id;
 const put=(geo,mat,x=0,y=0,z=0)=>{const mesh=new T.Mesh(geo,m[mat]);mesh.position.set(x,y,z);root.add(mesh);return mesh;};
 const block=(mat,w,h,d,x,y,z,r=.003)=>put(bevelBox(w,h,d,r,1),mat,x,y,z);
 const bolt=(x,y,z)=>{const screw=put(new T.CylinderGeometry(.003,.003,.003,6), 'nickel',x,y,z);screw.rotation.z=Math.PI/2;};
 const collar=(mat,r,depth,z)=>put(turned([[r-.004,z-depth/2],[r,z-depth/2+.002],[r,z+depth/2-.002],[r-.004,z+depth/2],[r-.007,z+depth/2],[r-.007,z-depth/2],[r-.004,z-depth/2]],18),mat);
 if(id==='pulse'){
  // A sealed sci-fi energy capsule: tapered elliptical shell and twin glowing channels.
  const body=put(loft([[-.05,.021,.022],[-.038,.033,.031],[.025,.032,.030],[.043,.021,.022]],10),'graphite',0,-.013,0);
  body.rotation.y=Math.PI/2;
  for(const sign of [-1,1]){
   const fin=put(limb([sign*.024,-.042,-.030],[sign*.029,.013,.030],.012,.008,6),'alloy');fin.rotation.z=sign*.05;
   put(limb([sign*.028,-.039,-.026],[sign*.034,.007,.024],.0035,.0035,6),'signal');
  }
  block('alloy',.057,.011,.058,0,-.049,0,.005);
  block('rubber',.042,.016,.050,0,.019,.004,.006);
 }else if(id==='prism'){
  const outline=new T.Shape(),opening=new T.Path();
  for(let i=0;i<6;i++){
   const a=Math.PI/3*i;outline[i?'lineTo':'moveTo'](Math.cos(a)*.045,Math.sin(a)*.034);
   const v=-a;opening[i?'lineTo':'moveTo'](Math.cos(v)*.034,Math.sin(v)*.026);
  }
  outline.closePath();opening.closePath();outline.holes.push(opening);
  const frame=()=>new T.ExtrudeGeometry(outline,{depth:.006,bevelEnabled:false});
  put(frame(),'alloy',0,0,-.022);put(frame(),'graphite',0,0,.019);
  for(const x of [-.043,.043]){
   put(limb([x,0,-.021],[x,0,.022],.005,.004,5),'alloy');
   put(limb([x*.68,-.026,-.019],[x*.68,-.026,.018],.004,.003,5),'signal');
  }
  block('graphite',.066,.013,.052,0,-.039,0,.006);
  const pane=new T.CircleGeometry(.024,6);pane.scale(1.38,1,1);put(pane,'glass',0,0,.019);
 }else if(kind==='laser'){
  block('graphite',.055,.019,.053,-.017,0,.020);
  block('alloy',.033,.031,.064,0,0,.008,.006);
  collar('nickel',.013,.018,-.028);collar('rubber',.014,.012,.030);
  put(new T.CircleGeometry(.0075,20),'signal',0,0,-.038).rotation.y=Math.PI;
  for(const z of [-.012,.013,.028])block('rubber',.005,.015,.006,.016,0,z,.001);
  const beam=new T.Mesh(new T.CylinderGeometry(.0006,.0011,part.beam,6),new T.MeshBasicMaterial({color:part.color,transparent:true,opacity:.38,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}));
  beam.name='Guide laser';beam.rotation.x=Math.PI/2;beam.position.z=-.039-part.beam/2;beam.visible=false;root.add(beam);
 }else if(kind==='barrel'){
  const r=.024,len=part.length;
  put(turned([[.015,0],[r-.002,-.004],[r,-.017],[r,-len+.009],[r-.003,-len],[.013,-len],[.013,-len+.010]],20),'graphite');
  for(const z of [-.009,-len+.014])collar('alloy',r+.002,.010,z);
  collar('signal',r+.001,.005,-len+.024);
  for(const x of [-1,1])for(let i=0;i<Math.floor(len*52);i++)
   block('nickel',.004,.012,.008,x*r,0,-.024-i*.011,.001);
 }else if(kind==='magazine'){

  block('graphite',.057,.115,.116,0,-.035,0,.009);
  block('alloy',.067,.024,.126,0,-.082,0,.006);
  block('nickel',.047,.012,.059,0,.026,-.010);
  for(const s of [-1,1]){
   block('alloy',.008,.065,.090,s*.027,-.03,0);
   for(let j=0;j<4;j++)block('rubber',.003,.058,.004,s*.032,-.032,-.028+j*.018,.001);
   block('signal',.003,.006,.013,s*.033,-.006,.034,.001);
   bolt(s*.034,-.071,.048);bolt(s*.034,-.071,-.048);
  }
  root.scale.y=.74+.26*part.capacity/1.25;
 }else if(kind==='optic'){
  const deep=part.magnification>=2,span=deep?.112:.066,r=part.radius+.005;
  block('graphite',.061,.012,span,0,-.047,0);
  block('alloy',.070,.010,span*.7,0,-.041,0);
  if(deep){
   put(turned([[.021,-.077],[.032,-.068],[.032,-.036],[.025,-.025],[.025,.030],[.031,.043],[.031,.071],[.025,.075]],20),'graphite');
   collar('alloy',r,.018,-.065);collar('rubber',r+.002,.022,.063);
   for(let j=0;j<16;j++){const a=j*Math.PI/8,o=block('rubber',.006,.005,.021,Math.sin(a)*r,Math.cos(a)*r,.062,.001);o.rotation.z=-a;}
   const turret=put(new T.CylinderGeometry(.012,.014,.014,14),'nickel',0,.028,-.010);turret.rotation.y=.4;
  }else{
   for(const s of [-1,1]){
    const wall=block('alloy',.007,.056,.031,s*.029,0,0);wall.rotation.z=s*.08;
    block('graphite',.012,.013,.047,s*.027,-.034,-.003);
   }
   block('graphite',.064,.008,.035,0,.029,0);
   block('rubber',.024,.013,.017,0,-.034,.029);
  }
  put(new T.CircleGeometry(deep?.025:.023,24),'glass',0,0,deep?.063:.003);
  for(const s of [-1,1]){bolt(s*.035,-.042,-.015);bolt(s*.035,-.042,.016);}
  block('signal',.004,.003,.013,.035,-.031,.017,.001);
 }else{
  block('graphite',.080,.106,.036,0,0,0,.009);
  block('alloy',.073,.089,.009,0,0,-.020,.006);
  block('rubber',.085,.020,.041,0,-.035,-.002,.004);
  for(let i=0;i<4;i++)block('signal',.030,.0035,.004,0,.026-i*.013,-.025,.001);
  for(const x of [-.028,.028])for(const y of [-.03,.033])bolt(x,y,-.023);
 }
 const groups=new Map();
 for(const child of classic.has(id)?[]:[...root.children]){
  if(child.name==='Guide laser')continue;
  if(!groups.has(child.material))groups.set(child.material,[]);
  groups.get(child.material).push(child);
 }
 for(const [material,parts] of groups){
  if(parts.length<2)continue;
  const baked=parts.map(node=>{node.updateMatrix();return bake(node.geometry,node.matrix);});
  root.add(new T.Mesh(merge(baked),material));
  for(const node of parts){node.removeFromParent();node.geometry.dispose();}
  for(const geometry of baked)geometry.dispose();
 }
 templates.set(id,root);return root.clone(true);
}
