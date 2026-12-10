import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {m12BridgePlan} from './m12-bridge-structure-plan.js';

export const BRIDGE_SUPPORTS_MODEL=new URL('./assets/m12/bridge-supports.pwm.gz',import.meta.url);

export function createM12BridgeStructure(T,parent,mats,{fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='AEGIS / structure porteuse des passerelles';parent.add(group);
 const palette=Object.fromEntries([
  ['galv','steel',0x6a7981,.20,.045],['zinc','steel',0x88999d,.23,.06],['concrete','concrete',0x7d7770,.04,.055]
 ].map(([k,source,c,metalness,ambient])=>{
  const m=mats[source].clone();m.color.setHex(c);m.metalness=metalness;m.roughness=.85;
  m.emissive.setHex(c);m.emissiveIntensity=ambient;return [k,m];
 }));
 const plan=m12BridgePlan();let disposed=false,mode='loading',triangles=0,bytes=0;
 function add(o){o.receiveShadow=true;o.userData.noWorldShadow=true;group.add(o);}
 function fallback(){
  const nodes={galv:[],concrete:[]},obj=new T.Object3D(),Y=new T.Vector3(0,1,0);
  const mid=(p,q)=>p.map((a,i)=>(a+q[i])*.5),down=(p,h)=>[p[0],p[1]-h,p[2]];
  const draw=(m,p,q,w,d)=>{const dir=new T.Vector3(...q).sub(new T.Vector3(...p));if(dir.lengthSq()<.0001)return;
   obj.position.set(...mid(p,q));obj.scale.set(w,dir.length(),d);obj.quaternion.setFromUnitVectors(Y,dir.normalize());obj.updateMatrix();nodes[m].push(obj.matrix.clone());};
  for(const s of plan.spans){
   for(const [p,q] of s.sides){
    draw('galv',down(p,.2),down(q,.2),.37,.32);
    draw('galv',down(p,s.depth+.26),down(q,s.depth+.26),.29,.24);
    const k=mid(p,q);
    draw('galv',down(p,s.depth+.23),down(k,.2),.18,.18);
    draw('galv',down(k,.2),down(q,s.depth+.23),.18,.18);
   }
   for(const i of [0,1])draw('galv',down(s.sides[0][i],.23),down(s.sides[1][i],.23),.28,.27);
  }
  for(const p of plan.piers){
   draw('concrete',[p.x,p.foot,p.z],[p.x,p.top-.35,p.z],1.90,1.56);
   draw('galv',down(p.saddle[0],.25),down(p.saddle[1],.25),.65,.42);
  }
  for(const [key,matrices] of Object.entries(nodes)){
   const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),palette[key],matrices.length);
   for(const [i,m] of matrices.entries())mesh.setMatrixAt(i,m);
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();triangles+=matrices.length*12;add(mesh);
  }
  mode='native';
 }
 const ready=(async()=>{
  try{
   const r=await fetchImpl(BRIDGE_SUPPORTS_MODEL,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Ossature indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>10800||model.primitives.length!==3||model.primitives.some(p=>!palette[p.material])){
    for(const p of model.primitives)p.geometry.dispose();
    throw Error('Ossature invalide');
   }
   for(const {geometry,material} of model.primitives)add(new T.Mesh(geometry,palette[material]));
   mode='blender';triangles=model.triangles;bytes=packed.byteLength;
  }catch{if(!disposed)fallback();}
 })();
 return {ready,stats:()=>({mode,triangles,bytes,batches:group.children.length,spans:plan.spans.length,piers:plan.piers.length}),
  dispose(){if(disposed)return;disposed=true;for(const o of group.children){o.geometry.dispose();o.dispose?.();}
   for(const m of Object.values(palette))m.dispose();group.clear();group.removeFromParent();}};
}
