import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const TRUTH_CHAMBER_ASSET=new URL('./assets/m13/truth-chamber.pwm.gz',import.meta.url);
export function truthChamberState(done=[]){
 return done.includes('truth-data')?'archived':done.includes('verite')?'read':'sealed';
}
const COLOURS={
 sealed:[0xe971ab,0x68b4d7],
 read:[0xff9fca,0x84e7ff],
 archived:[0xe78cb7,0x80b9d1]
};
export function createM13TruthChamber(T,parent,mats,fixture,{fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='M13 / deux traces anonymes';group.position.set(fixture.x,fixture.y,fixture.z);parent.add(group);
 const palette={
  dark:new T.MeshStandardMaterial({color:0x394550,roughness:.72,metalness:.27,emissive:0x314251,emissiveIntensity:.23}),
  metal:new T.MeshStandardMaterial({color:0x82919c,roughness:.56,metalness:.42,emissive:0x374a53,emissiveIntensity:.30}),
  sleeve:new T.MeshStandardMaterial({color:0x413735,roughness:.68,metalness:.13}),
  pink:new T.MeshBasicMaterial({color:COLOURS.sealed[0],toneMapped:false}),
  blue:new T.MeshBasicMaterial({color:COLOURS.sealed[1],toneMapped:false})
 };
 if(mats.steel.roughnessMap)palette.metal.roughnessMap=mats.steel.roughnessMap;
 const add=(geometry,material,x=0,y=0,z=0)=>{
  const o=new T.Mesh(geometry,palette[material]);o.position.set(x,y,z);o.name='Chambre / '+material;o.receiveShadow=true;o.userData.noWorldShadow=true;group.add(o);return o;
 };
 const fallback=[[-3.9,'pink'],[3.9,'blue']].flatMap(([x,k])=>[
  add(new T.CylinderGeometry(2.35,2.63,.65,16),'dark',x,1.45,1.05),
  add(new T.CylinderGeometry(1.65,1.65,.12,16),k,x,1.84,1.05),
  add(new T.CylinderGeometry(.13,.13,10.4,8),k,x,7.19,1.05),
  add(new T.CylinderGeometry(2.55,2.32,.62,16),'metal',x,12.67,1.05)
 ]);
 let mode='loading',state='sealed',triangles=0,bytes=0,disposed=false;
 function update(done=[]){
  const next=truthChamberState(done);if(next===state)return;state=next;
  palette.pink.color.setHex(COLOURS[state][0]);palette.blue.color.setHex(COLOURS[state][1]);
 }
 const ready=(async()=>{
  try{
   const r=await fetchImpl(TRUTH_CHAMBER_ASSET,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error('Chambre Vérité indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>7500||packed.length>125000||
      model.primitives.length!==5||new Set(model.primitives.map(a=>a.material)).size!==5||
      model.primitives.some(p=>!Object.hasOwn(palette,p.material))){
    for(const a of model.primitives)a.geometry.dispose();throw Error('Chambre Vérité hors budget');
   }
   for(const p of model.primitives)add(p.geometry,p.material);
   for(const o of fallback){o.geometry.dispose();o.removeFromParent();}
   triangles=model.triangles;bytes=packed.length;mode='blender';return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 return {ready,update,stats:()=>({mode,state,triangles,bytes,batches:group.children.length}),
  dispose(){if(disposed)return;disposed=true;for(const o of [...group.children])o.geometry.dispose();
   for(const m of Object.values(palette))m.dispose();group.removeFromParent();}};
}
