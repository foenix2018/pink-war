import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {VESPER_AVENUE as V} from './m00-vesper-plan.js';
const specs=[
 {x:-6.05,z:13,l:8.3,dir:-1,st:-45,paint:0xc2cec7},
 {x:-6.05,z:-56,l:4.2,dir:-1,st:-74,paint:0x9b7663},
 {x:-6.05,z:-95,l:5.1,dir:-1,st:-112,paint:0x728a92},
 {x:6.05,z:-119,l:8.3,dir:1,st:-64,paint:0xc8cebc},
 {x:6.05,z:-64,l:4.3,dir:1,st:-33,paint:0x677e89},
 {x:6.05,z:-23,l:4.3,dir:1,st:-10,paint:0xb78a78}
];
const clamp=v=>Math.max(0,Math.min(1,v));
const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
export function vesperVehiclePose(index,frame,seconds,reduced=false,{playable=false}={}){
 const v=specs[index],until=reduced?0:playable?Math.max(0,seconds):Math.min(7,seconds),walk=v.z+v.dir*until*(v.l>6?4.7:5.5);
 const normal=playable?((walk+170)%230+230)%230-170:walk;
 const halted=frame.worldCut*smooth(0,.95,frame.worldCut);
 const change=index%3===0?-.63:index%3===1?.49:.11;
 return {x:v.x+change*halted,z:normal+(v.st-normal)*halted,yaw:(v.dir<0?Math.PI:0)+halted*change*.5,pulse:halted};
}
export function createBlenderVesperTransit(T,root,templates){const models=[],materials=new Set(),geometries=new Set(),textures=new Set(),names=['SHUTTLE_8_3','CAR_4_2','CAR_5_1','SHUTTLE_8_3','CAR_4_3','CAR_4_3'];templates.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])if(m){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});for(const [i,name] of names.entries()){const src=templates.getObjectByName(name);if(!src)throw Error('Modèle Blender Vesper absent : '+name);const group=new T.Group();group.name='Vesper / véhicule civil autonome';const model=src.clone(true);model.position.set(0,0,0);group.add(model);const paint=new Map(),wheels=[];model.traverse(o=>{if(o.isMesh){const tint=m=>{if(!m?.name?.startsWith('VEHICLE_PAINT'))return m;if(!paint.has(m)){const copy=m.clone();copy.color.setHex(specs[i].paint);paint.set(m,copy);materials.add(copy);}return paint.get(m);};o.material=Array.isArray(o.material)?o.material.map(tint):tint(o.material);o.castShadow=false;o.receiveShadow=true;}if(/^WHEEL_(FL|FR|RL|RR)$/.test(o.name))wheels.push(o);});if(!paint.size)throw Error('Carrosserie Blender sans matériau peinture : '+name);root.add(group);models.push({group,wheels,last:null,angle:0});}function update(f,t,reduced,options){for(const [i,m] of models.entries()){const p=vesperVehiclePose(i,f,t,reduced,options);if(m.last&&!reduced){const distance=Math.hypot(p.x-m.last.x,p.z-m.last.z);if(distance<12)m.angle-=distance/.357;for(const w of m.wheels)w.rotation.x=m.angle;}m.last=p;m.group.position.set(p.x,.02,p.z);m.group.rotation.y=p.yaw;}}return {update,count:models.length,dispose(){for(const m of models)m.group.removeFromParent();for(const t of textures)t.dispose();for(const m of materials)m.dispose();for(const g of geometries)g.dispose();}};}
export function createVesperTransit(T,root,{compact=false,templates=null}={}){if(templates)return createBlenderVesperTransit(T,root,templates);
 const models=[],geometries=new Set(),materials=new Set(),temp=new T.Object3D();
 const box=new T.BoxGeometry(1,1,1),axle=new T.CylinderGeometry(1,1,1,compact?10:16,1);
 geometries.add(box);geometries.add(axle);
 const std=(c,r,m=0)=>{const v=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});materials.add(v);return v;};
 const lamp=c=>{const v=new T.MeshBasicMaterial({color:c,toneMapped:false});materials.add(v);return v;};
 const trim=std(0x26373e,.63,.40),rubber=std(0x171d1e,.89,.06),rail=std(0x9eaca5,.35,.72),glass=std(0x263e48,.24,.49),head=lamp(0xffedcc),tail=lamp(0xe56b64),signal=lamp(0x61d6dd);
 function hull(l,w,rt,front=.32){
  const half=l*.5,a=w*.5,cut=Math.min(.38,w*.22);
  const pts=[
   [front*.4,.80,.30,half*.96],[.44,1,.40,half],[1,1,.80,half*.98],[rt, .86,1,half*.83],[rt+.08,.79,.60,half*.75]
  ];
  const xyz=[],idx=[];
  for(const [y,s,depth,z] of pts){
   const b=a*s;
   const band=[[-b+cut,-z], [b-cut,-z], [b,-z+cut*1.1],[b,z-cut*1.18],[b-cut,z],[-b+cut,z],[-b,z-cut],[-b,-z+cut]];
   for(const [x,z] of band)xyz.push(x,y+depth*.04,z);
  }
  for(let n=0;n<pts.length-1;n++)for(let i=0;i<8;i++){
   const j=(i+1)%8,k=n*8;idx.push(k+i,k+j,k+i+8,k+j,k+j+8,k+i+8);
  }
  const i=(pts.length-1)*8;
  for(let j=1;j<7;j++){idx.push(0,j+1,j);idx.push(i,i+j,i+j+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(idx);g.computeVertexNormals();
  // UVs exist to keep the static vehicle batches interoperable with stock geometries.
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(xyz.length/3*2),2));geometries.add(g);return g;
 }
 for(const v of specs){
  const g=new T.Group();g.name='Vesper / véhicule civil autonome';root.add(g);models.push(g);
  const data=new Map(),big=v.l>6,w=big?2.36:1.88,h=big?2.41:1.40;
  const light=big?signal:head;
  const paint=std(v.paint,.30,.34);
  const tile=(m,p,s,geometry=box,rot=[0,0,0])=>{
   if(!data.has(m))data.set(m,[]);
   temp.position.set(...p);temp.scale.set(...s);temp.rotation.set(...rot);temp.updateMatrix();
   data.get(m).push((geometry.index?geometry.toNonIndexed():geometry.clone()).applyMatrix4(temp.matrix));
  };
  tile(paint,[0,.02,0],[1,1,1],hull(v.l,w,h));
  tile(trim,[0,.42,0],[w*.73,.20,v.l*.89]);
  for(const side of [-1,1]){
   const x=side*w*.462;
   for(const z of [-1,1])tile(rubber,[x,.42,z*(v.l*.5-.82)],[.357,.23,.357],axle,[0,0,Math.PI*.5]);
   for(const z of [-1,1])tile(rail,[x+side*.12,.42,z*(v.l*.5-.82)],[.232,.026,.232],axle,[0,0,Math.PI*.5]);
   for(const z of (big?[-2.25,-.76,.76,2.25]:[-.51,.49])){
    tile(glass,[side*w*.442,h*.78,z],[.089,big?.68:.34,big?1.32:.88],box,[0,0,side*.13]);
    tile(rail,[side*w*.456,h*.72,z-.42],[.024,.045,.30]);
   }
   for(const z of [-1,1]){
    tile(z>0?light:tail,[side*w*.334,.72,z*v.l*.479],[.34,.10,.045]);
    tile(trim,[side*w*.362,.52,z*v.l*.485],[.38,.14,.08]);
   }
  }
  tile(glass,[0,h*.82,v.l*.40],[w*.74,big?.71:.37,.10],box,[-.42,0,0]);
  tile(glass,[0,h*.82,-v.l*.40],[w*.68,big?.65:.33,.10],box,[.43,0,0]);
  if(big){
   tile(trim,[0,h+.075,-.12],[1.16,.19,1.71]);
   for(const x of [-.35,.35])tile(signal,[x,h-.28,v.l*.41],[.19,.047,.042]);
  }
  for(const [m,source] of data){
   const r=mergeGeometries(source);source.forEach(q=>q.dispose());if(!r)continue;
   geometries.add(r);g.add(new T.Mesh(r,m));
  }
 }
 function update(f,t,reduced,options){
  for(const [i,g] of models.entries()){
   const p=vesperVehiclePose(i,f,t,reduced,options);
   g.position.set(p.x,.02,p.z);g.rotation.y=p.yaw;
  }
 }
 return{update,count:models.length,dispose(){for(const m of models)m.removeFromParent();for(const m of materials)m.dispose();for(const g of geometries)g.dispose();}};
}
