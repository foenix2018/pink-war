import * as T from './vendor/three.webgpu.min.js';
import {bevelBox,turned} from './geo.js';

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
export function makeWeaponAttachment(id){
 if(templates.has(id))return templates.get(id).clone(true);
 const m=materials(),root=new T.Group();root.name=id;
 const put=(geo,mat,x=0,y=0,z=0)=>{const mesh=new T.Mesh(geo,m[mat]);mesh.position.set(x,y,z);root.add(mesh);return mesh;};
 const block=(mat,w,h,d,x,y,z,r=.003)=>put(bevelBox(w,h,d,r,1),mat,x,y,z);
 const bolt=(x,y,z)=>{const screw=put(new T.CylinderGeometry(.003,.003,.003,6), 'nickel',x,y,z);screw.rotation.z=Math.PI/2;};
 const collar=(mat,r,depth,z)=>put(turned([[r-.004,z-depth/2],[r,z-depth/2+.002],[r,z+depth/2-.002],[r-.004,z+depth/2],[r-.007,z+depth/2],[r-.007,z-depth/2],[r-.004,z-depth/2]],18),mat);
 if(id==='extended'){
  block('graphite',.057,.115,.116,0,-.035,0,.009);
  block('alloy',.067,.024,.126,0,-.082,0,.006);
  block('nickel',.047,.012,.059,0,.026,-.010);
  for(const s of [-1,1]){
   block('alloy',.008,.065,.090,s*.027,-.03,0);
   for(let j=0;j<4;j++)block('rubber',.003,.058,.004,s*.032,-.032,-.028+j*.018,.001);
   block('signal',.003,.006,.013,s*.033,-.006,.034,.001);
   bolt(s*.034,-.071,.048);bolt(s*.034,-.071,-.048);
  }
 }else{
  const deep=id==='survey',span=deep?.112:.066,r=deep?.032:.029;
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
 }
 templates.set(id,root);return root.clone(true);
}
