import {bevelBox,ball,limb,merge} from './geo.js';
import {WORKSHOP_CHAIR} from './aegis-workshop-placement.js';

export function createWorkshopChair(T,{low=false}={}){
 const root=new T.Group();root.name='Atelier · siège ergonomique / mécano';
 root.position.set(WORKSHOP_CHAIR.x,WORKSHOP_CHAIR.y,WORKSHOP_CHAIR.z);
 root.rotation.y=WORKSHOP_CHAIR.yaw;
 const materials=[
  new T.MeshStandardMaterial({color:0x333a43,metalness:.50,roughness:.48}),
  new T.MeshStandardMaterial({color:0x181d24,roughness:.92}),
  new T.MeshStandardMaterial({color:0x83929a,metalness:.65,roughness:.43}),
  new T.MeshStandardMaterial({color:0x525b66,roughness:.84})];
 const buckets=materials.map(()=>[]);
 const add=(g,i)=>buckets[i].push(g);
 const box=(w,h,d,x,y,z,i,r=.014)=>add(bevelBox(w,h,d,r,1).translate(x,y,z),i);
 // Uneven shell, separate cushioning, front knee relief, fine seams.
 const oval=(x,y,z,rx,ry,rz,i,tilt=0)=>{
  const g=ball([0,0,0],[rx,ry,rz],low?[12,7]:[18,10]);
  g.rotateX(tilt).translate(x,y,z);add(g,i);
 };
 oval(0,.438,-.015,.240,.039,.232,0);
 oval(0,.471,-.026,.226,.041,.218,3,-.05);
 oval(0,.469,-.207,.170,.026,.067,3,-.14);
 // Reclined back with outer shell and split lumbar zone, open below.
 oval(0,.742,.174,.213,.150,.058,0,.165);
 oval(0,.747,.133,.195,.133,.038,3,.165);
 oval(0,.632,.143,.163,.050,.037,3,.12);
 for(const x of [-.126,.126]){
  add(limb([x,.406,.095],[x,.631,.194],.016,.016,8),2);
  add(limb([x,.628,.191],[x*.87,.794,.218],.015,.015,8),0);
 }
 // Pneumatic lift, tilt release and compact five-star base with twin casters.
 add(limb([0,.105,0],[0,.336,0],.039,.032,12),0);
 add(limb([0,.316,0],[0,.428,0],.024,.027,12),2);
 box(.133,.047,.145,0,.407,.013,0);
 add(limb([.094,.405,-.025],[.207,.393,-.025],.010,.010,8),2);
 box(.080,.019,.032,.221,.393,-.025,1,.008);
 for(let i=0;i<5;i++){
  const a=i/5*Math.PI*2+.21,x=Math.sin(a),z=Math.cos(a),r=.269;
  add(limb([x*.03,.123,z*.03],[x*r,.065,z*r],.026,.018,8),0);
  add(limb([x*r,.057,z*r],[x*r,.09,z*r],.013,.014,7),2);
  for(const s of [-1,1]){
   const u=x*r+z*s*.019,v=z*r-x*s*.019;
   add(limb([u-z*.010,.031,v+x*.010],[u+z*.010,.031,v-x*.010],.031,.031,low?8:12),1);
   add(limb([u-z*.011,.031,v+x*.011],[u+z*.011,.031,v-x*.011],.012,.012,8),2);
  }
 }
 const geometries=[];
 for(const [i,parts] of buckets.entries()){
  const g=merge(parts);geometries.push(g);
  for(const p of parts)p.dispose();
  const mesh=new T.Mesh(g,materials[i]);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
 }
 return{root,dispose(){root.removeFromParent();for(const g of geometries)g.dispose();for(const m of materials)m.dispose();}};
}
