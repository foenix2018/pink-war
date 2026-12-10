import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {SHUTTLE} from './m12-evac-shuttle-plan.js';
export const SHUTTLE_MODEL=new URL('./assets/m12/evac-shuttle.pwm.gz',import.meta.url);
export function createM12Shuttle(T,root,mats,{fetchImpl=fetch}={}){
 const group=new T.Group();group.name='AEGIS / navette sanitaire C-07R';root.add(group);
 const make=(color,roughness,metalness,texture,emissive,emissiveIntensity)=>new T.MeshStandardMaterial({
  color,roughness,metalness,map:texture?.map??null,emissive,emissiveIntensity});
 const kit={
  shell:make(0xc8cbc0,.67,.26,mats.steel,0x596777,.16),
  metal:make(0x899aa3,.63,.37,mats.steel,0x4c5a68,.14),
  dark:make(0x394751,.85,.10,mats.steel,0x293f4d,.18),
  glass:make(0x467c9a,.31,.41,null,0x31526d,.32),
  red:make(0x864949,.75,.22,mats.steel,0x65443e,.19),
  lamp:new T.MeshBasicMaterial({color:0xe9bf7c,toneMapped:false})
 };
 let disposed=false,mode='loading',triangles=0,bytes=0;
 function native(){
  const place=(g,m,a,b,c)=>{
   const o=new T.Mesh(g,kit[m]);o.position.set(SHUTTLE.x+a,SHUTTLE.y+b,SHUTTLE.z+c);group.add(o);return o;
  };
  const path=new T.Shape();[[-.67,-4.13],[.67,-4.13],[1.68,-1.34],[1.76,1.7],[1.4,4.14],
   [-1.4,4.14],[-1.76,1.7],[-1.68,-1.34]].forEach(([x,z],i)=>i?path.lineTo(x,-z):path.moveTo(x,-z));
  path.closePath();
  const hull=place(new T.ExtrudeGeometry(path,{depth:1.55,bevelEnabled:true,bevelSegments:1,bevelThickness:.14,bevelSize:.06,steps:1}),'shell',0,.82,0);
  hull.rotateX(-Math.PI/2);
  const c=place(new T.SphereGeometry(1,12,8),'glass',0,2.19,-2.05);c.scale.set(1.09,.46,1.14);
  for(const s of [-1,1]){
   const g=new T.LatheGeometry([[.91,-.20],[1.22,-.29],[1.31,-.1],[1.28,.17],[1.08,.27],[.91,.16],[.91,-.2]].map(a=>new T.Vector2(...a)),16);
   place(g,'shell',s*4.48,2.18,.15);
   place(new T.BoxGeometry(2.84,.30,1.65),'metal',s*2.97,2.10,.15);
   place(new T.CylinderGeometry(.104,.104,5.48,8),'metal',s*1.48,.16,0).rotateX(Math.PI/2);
   for(const z of [-2.27,2.23])place(new T.CylinderGeometry(.11,.14,.81,8),'dark',s*1.48,.50,z);
  }
  mode='native';
 }
 const ready=(async()=>{
  try{
   const res=await fetchImpl(SHUTTLE_MODEL);if(!res.ok)throw Error('Modèle de navette indisponible');
   const packed=new Uint8Array(await res.arrayBuffer());if(disposed)return;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>5500||model.primitives.length!==6||model.primitives.some(p=>!kit[p.material])){
    for(const p of model.primitives)p.geometry.dispose();
    throw Error('Navette non valide');
   }
   for(const p of model.primitives){
    const o=new T.Mesh(p.geometry,kit[p.material]);o.name=group.name+' / '+p.material;
    o.userData.noWorldShadow=true;o.receiveShadow=true;group.add(o);
   }
   mode='blender';triangles=model.triangles;bytes=packed.byteLength;
  }catch{if(!disposed)native();}
 })();
 return{ready,stats:()=>({mode,triangles,bytes,batches:group.children.length}),
  dispose(){if(disposed)return;disposed=true;for(const o of group.children)o.geometry.dispose();
   for(const m of Object.values(kit))m.dispose();group.clear();group.removeFromParent();}};
}
