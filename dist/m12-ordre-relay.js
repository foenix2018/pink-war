import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
export const RELAY_MODEL=new URL('./assets/m12/ordre-relay.pwm.gz',import.meta.url);

export function createOrdreRelay(T,parent,mats,{fetchImpl=fetch}={}){
 const group=new T.Group();group.name='ORDRE / relais blindé';parent.add(group);
 const make=(color,roughness,metalness,ambient)=>new T.MeshStandardMaterial({
  color,roughness,metalness,map:mats.steel.map??null,emissive:ambient,emissiveIntensity:.23
 });
 const palette={skin:make(0x77919e,.77,.31,0x40525d),frame:make(0x52656f,.81,.39,0x334049),
  dark:make(0x32404a,.88,.15,0x283642),metal:make(0xb7c4c7,.59,.55,0x596a76),
  signal:new T.MeshBasicMaterial({color:0xb54b74,toneMapped:false})};
 let mode='loading',powered=true,triangles=0,bytes=0,disposed=false;
 function add(geometry,material,x=0,y=0,z=0){
  const mesh=new T.Mesh(geometry,palette[material]);mesh.position.set(x,y,z);
  mesh.name=group.name+' / '+material;mesh.receiveShadow=material!=='signal';
  mesh.userData.noWorldShadow=true;group.add(mesh);
  triangles+=(geometry.index?.count??geometry.attributes.position.count)/3;return mesh;
 }
 function native(){
  const profile=new T.Shape();
  [[-2.34,-1.62],[-2.10,-1.86],[2.10,-1.86],[2.34,-1.62],[2.34,1.62],[2.10,1.86],[-2.10,1.86],[-2.34,1.62]]
   .forEach(([x,z],i)=>i?profile.lineTo(x,-z):profile.moveTo(x,-z));profile.closePath();
  add(new T.ExtrudeGeometry(profile,{depth:3.88,bevelEnabled:true,bevelThickness:.092,bevelSize:.082,bevelSegments:1,steps:1}),'skin',87,12.10,-35).rotateX(-Math.PI/2);
  add(new T.CylinderGeometry(.44,.67,1.68,12),'frame',87,16.91,-35.38);
  const a=new T.Vector3(.21,.74,.641).normalize(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),a),
   c=new T.Vector3(87,17.65,-35.04),focus=c.clone().addScaledVector(a,1.93);
  const dish=[[.14,-.095],[1.14,.11],[1.70,.36],[2.25,.78],[2.21,.85],[1.70,.47],[1.14,.225],[.14,.02],[.14,-.095]].map(([r,h])=>new T.Vector2(r,h));
  add(new T.LatheGeometry(dish,24),'metal',...c.toArray()).quaternion.copy(q);
  add(new T.CylinderGeometry(.17,.18,.35,10),'frame',...focus.toArray()).quaternion.copy(q);
  add(new T.CylinderGeometry(.13,.13,.055,10),'signal',...focus.clone().addScaledVector(a,.20).toArray()).quaternion.copy(q);
  for(let i=0;i<3;i++){
   const yaw=.33+i*Math.PI*2/3,b=new T.Vector3(Math.cos(yaw)*2.02,.72,Math.sin(yaw)*2.02).applyQuaternion(q).add(c),
    d=focus.clone().sub(b);
   add(new T.CylinderGeometry(.052,.052,d.length(),6),'frame',...b.clone().addScaledVector(d,.5).toArray()).quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
  }
  for(const x of [85.6,87,88.4]){
   add(new T.BoxGeometry(1.09,2.52,.11),'frame',x,13.94,-33.08);
   add(new T.BoxGeometry(.37,.055,.025),'signal',x,14.61,-33.01);
  }
  mode='native';
 }
 const ready=(async()=>{
  try{
   const res=await fetchImpl(RELAY_MODEL);if(!res.ok)throw Error('Modèle du relais indisponible');
   const packed=new Uint8Array(await res.arrayBuffer());if(disposed)return;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>4200||model.primitives.length!==5||model.primitives.some(p=>!palette[p.material])){
    for(const p of model.primitives)p.geometry.dispose();
    throw Error('Modèle du relais non valide');
   }
   for(const p of model.primitives)add(p.geometry,p.material);
   mode='blender';bytes=packed.byteLength;
  }catch{if(!disposed)native();}
 })();
 return{group,ready,setPowered(value){powered=!!value;palette.signal.color.setHex(powered?0xb54b74:0x303743);},
  stats:()=>({mode,powered,triangles,bytes,batches:group.children.length}),
  dispose(){if(disposed)return;disposed=true;for(const m of Object.values(palette))m.dispose();for(const o of group.children)o.geometry.dispose();group.clear();group.removeFromParent();}
 };
}
