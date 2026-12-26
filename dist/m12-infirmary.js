import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {INFIRMARY} from './m12-infirmary-plan.js';
export const INFIRMARY_MODEL=new URL('./assets/m12/infirmary.pwm.gz',import.meta.url);

export function createM12Infirmary(T,parent,mats,{fetchImpl=fetch,photoKit=null}={}){
 const group=new T.Group();group.name='AEGIS / infirmerie · poste de soins';parent.add(group);
 const palette={
  shell:new T.MeshStandardMaterial({color:0x9cad9d,roughness:.67,metalness:.18}),
  steel:new T.MeshStandardMaterial({color:0xb1baba,roughness:.48,metalness:.46}),rubber:mats.rubber,
  lens:new T.MeshBasicMaterial({color:0xd9eee7,toneMapped:false})
 };
 let mode='loading',triangles=0,bytes=0,disposed=false;
 function add(geometry,material,x=0,y=0,z=0){
  const o=new T.Mesh(geometry,palette[material]);
  o.position.set(x,y,z);o.name=group.name+' / '+material;o.userData.noWorldShadow=true;o.receiveShadow=material!=='lens';group.add(o);
  triangles+=(geometry.index?.count??geometry.attributes.position.count)/3;
 }
 function native(){
  const {x,y,z,console:c,lights}=INFIRMARY;
  add(new T.BoxGeometry(c.w-.04,.82,c.d-.03),'shell',x+c.u,y+.50,z+c.v);
  add(new T.BoxGeometry(c.w,.084,c.d),'steel',x+c.u,y+.944,z+c.v);
  add(new T.CylinderGeometry(.104,.108,1.04,12),'steel',x+2.34,y+.53,z-2.23);
  for(const l of lights){
   add(new T.BoxGeometry(.239,.096,1.58),'steel',x+l.u,y+l.h,z+l.v);
   add(new T.BoxGeometry(.177,.018,1.32),'lens',x+l.u,y+l.h-.055,z+l.v);
  }
  mode='native';
 }
 const ready=(async()=>{
  try{
   const res=await fetchImpl(INFIRMARY_MODEL);if(!res.ok)throw Error('Modèle du poste de soins indisponible');
   const packed=new Uint8Array(await res.arrayBuffer());if(disposed)return;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>4200||model.primitives.length!==4||model.primitives.some(p=>!palette[p.material])){
    for(const p of model.primitives)p.geometry.dispose();
    throw Error('Modèle du poste de soins invalide');
   }
   await photoKit?.ready;
   if(disposed){for(const p of model.primitives)p.geometry.dispose();return;}
   if(photoKit)for(const p of model.primitives)if((p.material==='shell'||p.material==='steel')&&p.geometry.attributes.uv)photoKit.bind(palette[p.material],'enamel');
   for(const p of model.primitives)add(p.geometry,p.material);
   mode='blender';bytes=packed.byteLength;
  }catch{if(!disposed)native();}
 })();
 return{group,ready,stats:()=>({mode,triangles,bytes,batches:group.children.length}),dispose(){
  if(disposed)return;disposed=true;
  for(const o of group.children)o.geometry.dispose();
  palette.lens.dispose();palette.shell.dispose();palette.steel.dispose();group.clear();group.removeFromParent();
 }};
}
