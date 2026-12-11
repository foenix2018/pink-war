import { Assembly, bevelBox, limb, matrix } from './geo.js';
import { metricUvs } from './m19bis-front-materials.js';

export function janusLabEnvelopes(rooms){
 return rooms.filter(r=>/^s18-sector-1-[01]$/.test(r.id)).map(r=>{
  const dir=Math.sign(r.door.x-r.x);
  return {...r,dir,prep:r.id.endsWith('-1'),rear:r.x-dir*(r.w/2-.12),finY:r.y+4.4,
   endZ:r.d/2-.12,face:r.door.x-dir*.25,edge:r.x+dir*(r.w/2-.64)};
 });
}

export function renderJanusLabEnvelopes(T,root,rooms,mats,{compact=false,light}={}){
 const group=new T.Group();group.name='M18 / JANUS · parois du laboratoire';root.add(group);
 const batches=new Assembly();
 const surface=(color,roughness,metalness=.06)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const mineral=surface(0x687078,.86,.04),blueSlate=surface(0x545e68,.78,.22);
 const lightPanel=surface(0xb7c4c6,.64,.04),shade=surface(0x929fa4,.67,.06);
 const frame=surface(0x586875,.58,.34),inset=surface(0x363f49,.78,.25);
 const coldLamp=new T.MeshBasicMaterial({color:0xc2e8ff,toneMapped:true});
 const softLamp=new T.MeshBasicMaterial({color:0xeadaad,toneMapped:true});
 const own={mineral,blueSlate,lightPanel,shade,frame,inset,coldLamp,softLamp};
 const scale={mineral:2.08,blueSlate:2.08,shade:2.30};
 function add(k,g,transform=null){
  const m=own[k]??mats[k];
  if(scale[k]){const uv=metricUvs(g,transform,scale[k]);batches.add(uv,m,null,false);uv.dispose();}
  else batches.add(g,m,transform,false);
  g.dispose();
 }
 const box=(k,x,y,z,w,h,d,r=.015)=>add(k,r?bevelBox(w,h,d,Math.min(r,Math.min(w,h,d)/3),1):new T.BoxGeometry(w,h,d),matrix([x,y,z]));
 const bar=(k,a,b,r)=>add(k,limb(a,b,r,r,compact?6:8));
 let panels=0,fixtures=0;
 const plan=janusLabEnvelopes(rooms);
 for(const p of plan){
  const {x,y,z,dir,prep,rear,endZ,finY}=p;
  const wallX=rear+dir*.016,sideZ=endZ-.015;
  const corner=rear+dir*.143;
  // A separate matte finish for each room, flush on top of the old slab.
  const floorWidth=p.w-.266,floorDepth=p.d-.258;
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const k=prep?(i===0&&j===0?'shade':'lightPanel'):'mineral';
   box(k,x+(i-1)*floorWidth/3,y+.064,z+(j-1)*floorDepth/3,floorWidth/3-.013,.012,floorDepth/3-.013,0);
  }
  // Panel joints and metal skirts stop before the true front frame.
  box('inset',rear+dir*.027,y+.178,z,.085,.35,endZ*2-.08,.018);
  box('frame',rear+dir*.065,y+2.10,z,.082,.084,endZ*2-.10,.021);
  for(const s of [-1,1]){
    box('inset',x-dir*.13,y+.178,z+s*(sideZ-.025),p.w-.47,.35,.08,.019);
    box('frame',x-dir*.13,y+2.10,z+s*(sideZ-.047),p.w-.48,.084,.085,.017);
  }
  for(let i=0;i<5;i++){
   const zz=z+(i-2)*1.237;
   for(let j=0;j<2;j++){
    const color=prep?(i+j)%3?'lightPanel':'shade':(i+j)%3?'mineral':'blueSlate';
    box(color,wallX,y+1.224+j*1.854,zz,.059,1.739,1.211,.018);
    panels++;
    if(j===0)for(const d of [-1,1])bar('frame',[wallX+dir*.029,y+1.978,zz+d*.44],[wallX+dir*.048,y+1.978,zz+d*.44],.029);
   }
  }
  for(const s of [-1,1]){
   const zz=z+s*sideZ;
   for(let n=0;n<5;n++){
    const xx=x-dir*.19+(n-2)*1.35;
    for(let j=0;j<2;j++){
     const color=prep?(n===3?'shade':'lightPanel'):(n+j)%3?'mineral':'blueSlate';
     box(color,xx,y+1.223+j*1.853,zz,1.32,1.737,.06,.017);
     panels++;
    }
   }
   for(const h of [2.83,3.019]){
    bar(prep?'frame':'copper',[corner,y+h,z+s*2.88],[x+dir*.42,y+h,z+s*(sideZ-.116)],.039);
    bar(prep?'frame':'copper',[corner,y+h,z+s*2.88],[corner,y+h,z+s*1.51],.039);
   }
   for(const d of [.28,1.58,2.88])box('inset',rear+dir*d,y+2.925,z+s*(sideZ-.112),.17,.392,.11,.015);
   box('frame',corner,y+1.49,z+s*1.93,.222,.63,.57,.047);
   box('inset',corner+dir*.115,y+1.55,z+s*1.93,.069,.29,.46,.017);
   for(let j=0;j<4;j++)box('steel',corner+dir*.151,y+1.45+j*.061,z+s*1.93,.045,.015,.344,.006);
   // Close both ends at a recessed wall sleeve rather than open pipework.
   const wallFeed=z+s*(sideZ-.097);
   box('frame',x+dir*.42,y+2.921,wallFeed,.224,.426,.207,.026);
   for(const h of [2.83,3.019]){
    bar(prep?'frame':'copper',[corner,y+h,z+s*1.51],[rear+dir*.047,y+h,z+s*1.51],.039);
   }
   box('frame',rear+dir*.065,y+2.927,z+s*1.51,.124,.43,.341,.025);
   const v=z+s*1.65;
   bar(prep?'frame':'copper',[corner,y+2.83,v],[corner,y+2.17,v],.031);
   bar(prep?'frame':'copper',[corner,y+2.17,v],[corner,y+1.79,z+s*1.80],.031);
  }
  // Slim raceways bolted to the slab connect the wash lights.
  const lx=x-dir*.58;
  for(const s of [-1,1]){
   const zz=z+s*1.22;
   box('frame',x-dir*.56,finY-.060,zz,5.08,.12,.19,.016);
   for(const xx of [lx-1.39,lx+1.39])box('inset',xx,finY-.17,zz,.27,.25,.26,.032);
   box('frame',lx,finY-.28,zz,2.87,.184,.324,.049);
   box(prep?'coldLamp':'softLamp',lx,finY-.389,zz,2.68,.041,.19,.035);
   fixtures++;
  }
  // One representative emitter per room, from the existing runtime pool.
  light(lx,finY-.70,z+.78,prep?0xe0f3ff:0xe9dfce,prep?42:36,10);
 }
 // Mineral relief borrows only the existing high-pass map, not the outdoor
 // albedo. Kept shallow so the finishes don't turn into jagged dark rock.
 function fitMaps(){
  if(!mats.concrete.normalMap)return;
  for(const m of [mineral,blueSlate,shade]){
   m.normalMap=mats.concrete.normalMap;m.normalScale.setScalar(compact?.10:.135);m.needsUpdate=true;
  }
 }
 batches.build(group);for(const q of batches.items)q.geometry.dispose();batches.items.length=0;
 return {fitMaps,stats:{rooms:plan.length,panels,fixtures,batches:batches.meshes.length,
  triangles:batches.meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)},dispose(){
  group.removeFromParent();for(const m of batches.meshes)m.geometry.dispose();
  for(const m of Object.values(own))m.dispose();
 }};
}
