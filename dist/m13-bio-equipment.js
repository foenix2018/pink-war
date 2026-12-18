import {hardwareDisplay} from './hardware-display.js';
import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const BIO_EQUIPMENT_URL=new URL('./assets/m13/bio-equipment.pwm.gz',import.meta.url);
export const BIO_EQUIPMENT_IDS=Object.freeze({
 desk:Object.freeze(['bio-console','bio-console-east']),
 pump:Object.freeze(['bio-pump','bio-pump-west'])
});
export const isM13BioEquipment=id=>Object.values(BIO_EQUIPMENT_IDS).some(ids=>ids.includes(id));

export function createM13BioEquipment(T,parent,mats,fixtures,{fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / équipements d’analyse du BIO-LAB';parent.add(group);
 const palette=Object.fromEntries([
  ['trim','dark',0x535f68,.22],['steel','steel',0xacb7bd,.49],['shell','steel',0xaebabb,.12]
 ].map(([k,source,c,metalness])=>{
  const m=mats[source].clone();m.color.setHex(c);m.metalness=metalness;m.roughness=1;
  m.emissive.setHex(c);m.emissiveIntensity=k==='shell'?.21:.12;
  return [k,m];
 }));
 palette.glow=new T.MeshStandardMaterial({color:0x65bad1,emissive:0x49b8dd,emissiveIntensity:.46,roughness:.43});
 palette.cable=new T.MeshStandardMaterial({color:0x633f2e,roughness:.8,metalness:.1});
 const screen=hardwareDisplay(T,'lab');
 palette.display=new T.MeshBasicMaterial({color:screen?0xffffff:0x16465b,map:screen,toneMapped:false});
 let mode='loading',triangles=0,bytes=0,disposed=false;
 function add(kind,geometry,mat,x=0,y=0,z=0){
  if(mat==='display'){
   const p=geometry.attributes.position,uv=geometry.attributes.uv;
   // Display face spans the beveled inset, not the world-aligned steel UVs.
   for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+.855)/.73,1-(p.getZ(i)+.2464)/.2128);
  }
  const sites=fixtures.filter(s=>BIO_EQUIPMENT_IDS[kind].includes(s.id));
  if(!sites.length){geometry.dispose();return;} // Une sous-sélection ne doit jamais allouer de tampon GPU vide.
  const o=new T.InstancedMesh(geometry,palette[mat],sites.length);
  o.name=kind+' / '+mat;
  const transform=new T.Matrix4();
  for(const [i,s] of sites.entries())o.setMatrixAt(i,transform.makeTranslation(s.x+x,s.y+y,s.z+z));
  o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.receiveShadow=true;o.userData.noWorldShadow=true;group.add(o);
 }
 function fallback(){
  for(const x of [-.99,.99])add('desk',new T.BoxGeometry(.115,.87,.96),'trim',x,.435);
  add('desk',new T.BoxGeometry(2.36,.1,1.16),'shell',0,.91);
  add('desk',new T.BoxGeometry(.82,.19,.28),'steel',-.49,1.06,-.2);
  add('pump',new T.BoxGeometry(1.70,1.78,1.54),'shell',0,.89);
  for(const x of [-.62,.62])add('pump',new T.CylinderGeometry(.13,.13,.86,8),'steel',x,2.18);
  mode='native';
 }
 const ready=(async()=>{
  try{
   const r=await fetchImpl(BIO_EQUIPMENT_URL,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Équipements BIO-LAB indisponibles');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),p=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(p.triangles<=0||p.triangles>2400||p.primitives.length!==10||p.primitives.some(q=>{
    const [kind,mat]=q.material.split('-');return !BIO_EQUIPMENT_IDS[kind]||!palette[mat];
   })){
    for(const q of p.primitives)q.geometry.dispose();throw Error('Équipements BIO-LAB hors budget');
   }
   for(const {geometry,material} of p.primitives){const [kind,mat]=material.split('-');add(kind,geometry,mat);}
   mode='blender';triangles=group.children.reduce((sum,o)=>sum+o.count*(o.geometry.index?.count??o.geometry.attributes.position.count)/3,0);
   bytes=packed.byteLength;return true;
  }catch{if(!disposed)fallback();return false;}
 })();
 return {ready,stats:()=>({mode,triangles,bytes,batches:group.children.length}),dispose(){
  if(disposed)return;disposed=true;for(const o of group.children){o.geometry.dispose();o.dispose?.();}
  for(const m of Object.values(palette))m.dispose();group.clear();group.removeFromParent();
 }};
}
