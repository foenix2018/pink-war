import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';
import {createContactShadows} from './contact-shadows.js';
import {watchShadows} from './shadow-options.js';
import {hardwareDisplay} from './hardware-display.js';

export const TRANSFER_URL=new URL('./assets/m13/transfer.pwm.gz',import.meta.url);
export const isM13TransferFixture=id=>/^research-(cab|machine)-(-1|1)$/.test(id);
const typeOf=id=>id.includes('-cab-')?'cab':'pump';
const yawOf=kind=>kind==='pump'?Math.PI:0;

export function createM13Transfer(T,parent,mats,fixtures,{fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / unité de transfert B1';parent.add(group);
 const sites=fixtures.filter(s=>isM13TransferFixture(s.id));
 const palette=Object.fromEntries([
  ['dark','dark',0x596670,.26],['metal','steel',0xa3aeb1,.54],['feed','rust',0x986954,.44]
 ].map(([k,source,c,metalness])=>{
  const m=mats[source].clone();m.color.setHex(c);m.metalness=metalness;m.roughness=1;
  return [k,m];
 }));
 const shell=new T.MeshStandardMaterial({color:0xb0bcc0,roughness:.73,metalness:.18,roughnessMap:mats.concrete?.roughnessMap??null,emissive:0x899aa0,emissiveIntensity:.13});
 const lamp=new T.MeshStandardMaterial({color:0xc2a182,emissive:0xe6a45c,emissiveIntensity:.47,roughness:.5});
 const map=hardwareDisplay(T,'transfer');
 const screen=new T.MeshBasicMaterial({color:map?0xffffff:0x365865,map,toneMapped:false});
 Object.assign(palette,{shell,led:lamp,screen});
 const shade=createContactShadows(T,group,sites.length,{rectangular:true,opacity:.59,name:'Ombres douces / équipements de transfert'});
 shade.mesh.userData.noWorldShadow=true;shade.mesh.material.toneMapped=false;
 const unwatch=watchShadows(on=>{if(on)shade.update(sites.map(s=>({x:s.x,y:s.y+.024,z:s.z,w:s.w*1.22,d:s.d*1.20})));});
 const placement=new T.Object3D();
 const make=(geometry,material,kind,x=0,y=0,z=0)=>{
  const at=sites.filter(s=>typeOf(s.id)===kind),o=new T.InstancedMesh(geometry,palette[material],at.length),yaw=yawOf(kind);
  o.name=kind+' / '+material;group.add(o);
  for(const [i,s] of at.entries()){
   placement.rotation.y=yaw;placement.position.set(s.x+x*Math.cos(yaw)+z*Math.sin(yaw),s.y+y,s.z+z*Math.cos(yaw)-x*Math.sin(yaw));
   placement.updateMatrix();o.setMatrixAt(i,placement.matrix);
  }
  o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.receiveShadow=true;o.userData.noWorldShadow=true;return o;
 };
 const temporary=[
  make(new T.BoxGeometry(3.75,2.50,2.40),'shell','cab',0,1.42),
  make(new T.BoxGeometry(3.48,.21,2.40),'dark','cab',0,.106),
  make(new T.BoxGeometry(3.60,.30,3.35),'dark','pump',0,.15),
  make(new T.BoxGeometry(2.07,1.80,1.92),'shell','pump',0,1.15)
 ];
 function remove(o){o.geometry.dispose();o.dispose?.();o.removeFromParent();}
 let mode='loading',triangles=0,bytes=0,disposed=false,state='veille';
 const ready=(async()=>{
  try{
   const r=await fetchImpl(TRANSFER_URL,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Équipements B1 indisponibles');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),p=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(p.triangles<=0||p.triangles>4000||p.primitives.length!==10||p.primitives.some(q=>{
    const [kind,material]=q.material.split('-');return !['cab','pump'].includes(kind)||!palette[material];
   })){
    for(const q of p.primitives)q.geometry.dispose();throw Error('Équipements B1 hors budget');
   }
   for(const {geometry,material} of p.primitives){const [kind,mat]=material.split('-');make(geometry,mat,kind);}
   make(new T.PlaneGeometry(.436,.248),'screen','pump',.41,1.55,1.301);
   for(const o of temporary)remove(o);
   mode='blender';triangles=p.triangles*2+4;bytes=packed.byteLength;return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 function update(done=[]){
  const next=done.includes('research-data')?'protocole':done.includes('research')?'analyse':'veille';
  if(state===next)return;
  state=next;const c=next==='protocole'?0x83dbc2:next==='analyse'?0x77cbe7:0xe6a45c;
  lamp.color.setHex(c);lamp.emissive.setHex(c);
 }
 return {ready,update,stats:()=>({mode,state,triangles,bytes,batches:group.children.length-1,shadows:shade.mesh.count}),dispose(){
  if(disposed)return;disposed=true;unwatch();shade.dispose();for(const o of [...group.children])remove(o);
  for(const m of Object.values(palette))m.dispose();group.removeFromParent();
 }};
}
