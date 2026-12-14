import {M07_STRETCHER,fitM07MetricModel} from './m07-evac-metric.js?v=1';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {Assembly} from './geo.js';
import {bankSurfaceSampler} from './m07-cascade-bank.js';

export const COURT_TRIAGE=Object.freeze({
 x:59.78,z:27.06,yaw:.28,hx:M07_STRETCHER.length*.5,hz:M07_STRETCHER.width*.5,height:M07_STRETCHER.height,
 bay:{x1:58.15,x2:67.41,z1:23.86,z2:28.60}
});
export function courtStretcherDatum(terrain){
 const o=COURT_TRIAGE;
 return {x:o.x,z:o.z,y:terrain(o.x,o.z)+.027,yaw:o.yaw};
}
export function courtStretcherCollider(terrain){
 const p=COURT_TRIAGE,d=courtStretcherDatum(terrain);
 return {id:'m07-brancard-cour',kind:'brancard VEILLE',x:d.x,z:d.z,y:d.y,height:p.height,top:d.y+p.height,
  hx:p.hx,hz:p.hz,yaw:d.yaw,ry:-d.yaw,collisionYaw:d.yaw,surface:'metal',navPad:.11,cover:false,shadowTerrain:true};
}
// Four worn corners mark the non-playable parking recess, not instructions
// on the ground, and do not touch the helipad or the long drain at z=29.8.
export function courtTriageMarks(){
 const {x1,x2,z1,z2}=COURT_TRIAGE.bay;
 const parts=[];
 for(const a of [-1,1])for(const b of [-1,1]){
  const x=a<0?x1:x2,z=b<0?z1:z2;
  for(const [d,w] of [[.028,.116],[.20,.127],[.34,.182],[.54,.127],[.704,.236],[.962,.226]]){
   parts.push({x:x-a*(d+w*.5),z,w,d:.087,yaw:.017*Math.sin(x+z+w*17)});
  }
  for(const [d,w] of [[.12,.168],[.31,.203],[.57,.188],[.80,.155]]){
   parts.push({x,z:z-b*(d+w*.5),w:.080,d:w,yaw:.017*Math.sin(x-z+w*17)});
  }
 }
 return parts;
}
export function mountM07CourtTriage(T,scene,terrain,mesh,{low=false,loader=new GLTFLoader()}={}){
 const D=courtStretcherDatum(terrain);
 const root=new T.Group();root.name='VEILLE · brancard de la cour';root.position.set(D.x,D.y,D.z);root.rotation.y=D.yaw;scene.add(root);
 const make=(name,color,metalness=0,roughness=.69)=>new T.MeshStandardMaterial({name,color,metalness,roughness});
 const alu=make('Brancard · aluminium patiné',0x81918e,.69,.42),vinyl=make('Brancard · matelas vinyle',0x284746,.06,.65),rubber=make('Brancard · roues',0x262b29,.09,.82);
 const A=new Assembly(), b=(material,w,h,d,x,y,z)=>{const g=new T.BoxGeometry(w,h,d).translate(x,y,z);A.add(g,material,null,false);g.dispose();};
 b(alu,2.18,.056,.55,0,.834,0);b(vinyl,1.99,.105,.51,0,.908,0);
 for(const x of [-.65,.65])for(const z of [-.276,.276]){
  b(alu,.049,.686,.043,x,.486,z);
  const g=new T.CylinderGeometry(.087,.087,.067,10).rotateX(Math.PI*.5).translate(x,.086,z);A.add(g,rubber,null,false);g.dispose();
 }
 const fallback=new T.Group();A.build(fallback);for(const q of A.items)q.geometry.dispose();fitM07MetricModel(T,fallback,M07_STRETCHER);root.add(fallback);
 const at=bankSurfaceSampler(mesh), marks=courtTriageMarks(),u=[],v=[],c=[],color=new T.Color();
 const geometry=new T.BufferGeometry();
 for(const [i,p] of marks.entries()){
  const a=Math.sin(p.yaw),b=Math.cos(p.yaw),wear=.62+.24*Math.sin(i*2.08)**2;
  color.setRGB(wear,wear*.968,wear*.882);
  for(const k of [0,1,2,0,2,3]){
   const [sx,sz]=[[-1,-1],[-1,1],[1,1],[1,-1]][k];
   const dx=sx*p.w*.50,dz=sz*p.d*.50*(.84+.16*Math.sin(i*3.1+k*.77)**2);
   const x=p.x+dx*b-dz*a,z=p.z+dz*b+dx*a;
   u.push(x,at(x,z)+.041,z);v.push(x*.41,z*.41);c.push(color.r,color.g,color.b);
  }
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(u,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(v,2));
 geometry.setAttribute('color',new T.Float32BufferAttribute(c,3));
 geometry.computeVertexNormals();
 const paint=new T.MeshStandardMaterial({name:'VEILLE · marquage usé du poste de secours',vertexColors:true,roughness:.98,metalness:.02});
 const lines=new T.Mesh(geometry,paint);lines.name='VEILLE · quatre repères latéraux';lines.receiveShadow=true;scene.add(lines);
 let loaded=false;
 const ready=new Promise(resolve=>{
  loader.load('./assets/m07-evac/brancard-veille.glb?v=2',gltf=>{
   const model=gltf.scene;model.updateMatrixWorld(true);
   const bounds=new T.Box3().setFromObject(model);
   if(bounds.isEmpty()){resolve(false);return;}
   fitM07MetricModel(T,model,M07_STRETCHER);
   model.traverse(o=>{if(o.isMesh){o.castShadow=!low;o.receiveShadow=true;}});
   root.add(model);
   fallback.removeFromParent();fallback.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
   for(const m of [alu,vinyl,rubber])m.dispose();loaded=true;resolve(true);
  },undefined,()=>resolve(false));
 });
 return {root,ready,stats:()=>({blender:loaded,marks:marks.length,y:D.y})};
}

// Extinguished lens assemblies and weathered but still identifiable
// chevrons. This treatment is reserved for this one abandoned vehicle.
export function wearM07CourtWreck(root){
 const changed=new Map();
 root.traverse(o=>{
  if(!o.isMesh||!o.material?.color)return;
  const m=o.material,h=m.color.getHex();
  const chevrons=m.map?.isCanvasTexture&&Math.abs((m.clearcoat??0)-.7)<1e-5;
  const lamp=[0x0066c9,0xe3eff8,0xb40c19,0xdc7b15].includes(h);
  if(!chevrons&&!lamp)return;
  if(!changed.has(m)){
   const worn=m.clone();
   worn.name=chevrons?'VEILLE · chevrons jaunis par la cendre':'VEILLE · optique éteinte';
   worn.color.multiplyScalar(chevrons?.62:.39);
   if(chevrons)worn.color.b*=.85;
   worn.roughness=chevrons?.78:.6;worn.clearcoat=.08;worn.clearcoatRoughness=.8;
   if(worn.emissive)worn.emissiveIntensity=0;
   changed.set(m,worn);
  }
  o.material=changed.get(m);
 });
 return changed.size;
}
