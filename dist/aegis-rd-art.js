import {createRDResearch} from './aegis-rd-research.js?v=rd-lod-1';
import {createRDAirlock} from './aegis-rd-airlock.js';
import {RD_ORIGIN,rdPoint,rdLabPoint,rdLocal} from './aegis-rd-layout.js?v=rd3';
// The entire wing comes from the same Blender-authored GLB. No placeholder
// geometry is invented; if the asset is absent, the old aperture stays closed.
export async function loadAegisRD(T,{low=false}={}){
 const url=new URL('./assets/aegis-rd/aile-rd.glb.gz?v=rd-cavern-z2-armors',import.meta.url);
 const r=await fetch(url);if(!r.ok)throw Error('AEGIS R&D indisponible ('+r.status+')');
 let bytes=await r.arrayBuffer();
 const magic=new Uint8Array(bytes,0,Math.min(3,bytes.byteLength));
 if(magic[0]===31&&magic[1]===139){
  if(typeof DecompressionStream==='function')bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  else{const {gunzipSync}=await import('./vendor/fflate.module.js');const decoded=gunzipSync(new Uint8Array(bytes));bytes=decoded.buffer.slice(decoded.byteOffset,decoded.byteOffset+decoded.byteLength);}
 }
 if(bytes.byteLength<20||new DataView(bytes).getUint32(0,true)!==0x46546c67||new DataView(bytes).getUint32(8,true)!==bytes.byteLength)throw Error('GLB R&D invalide');
 const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
 const byteLength=bytes.byteLength;const asset=await new GLTFLoader().parseAsync(bytes,new URL('.',url).href),root=asset.scene;bytes=null;
 root.name='AEGIS / deuxième grotte Blender — R&D';root.position.set(RD_ORIGIN.x,RD_ORIGIN.y,RD_ORIGIN.z);root.rotation.y=RD_ORIGIN.yaw;
 const doorNodes={};for(const id of ['A','B'])for(const side of ['L','R']){const name='RD_Door_'+id+'_'+side;doorNodes[name]=root.getObjectByName(name);}
 const airlock=createRDAirlock(doorNodes),statusMaterials={a:[],b:[]};
 for(const id of ['a','b']){
  const node=root.getObjectByName('RD_Indicator_'+id.toUpperCase());if(!node)throw Error('AEGIS R&D : voyant Blender absent');
  node.traverse(o=>{if(!o.isMesh)return;const src=Array.isArray(o.material)?o.material:[o.material],ms=src.map(m=>{const c=m.clone();if(c.emissive)statusMaterials[id].push(c);return c;});o.material=Array.isArray(o.material)?ms:ms[0];});
 }
 const updateDoorStatus=()=>{const s=airlock.snapshot();for(const id of ['a','b'])for(const m of statusMaterials[id]){const color=s[id].open>.96?'#55e9c2':s.pending===id||s[id].requested!==s[id].open?'#ffbf6a':'#ee283e';m.emissive.set(color);m.color?.set(color);}};

 root.userData.toujoursVu=true;root.userData.planqueVivant=true;
 let meshes=0,triangles=0;const indicators=[];
 root.traverse(o=>{if(o.isMesh){
  meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;o.castShadow=false;o.receiveShadow=!low;o.userData.noWorldShadow=true;
  const pulse=/^04.*Signal.?nanites/i.test(o.name)?0:/^05.*(Diode.?témoin|Signal.?nanites)/i.test(o.name)?1:null;
  if(pulse!==null){
   const src=Array.isArray(o.material)?o.material:[o.material];
   const mats=src.map(m=>{const c=m.clone();if(c.emissive&&c.emissiveIntensity>0)indicators.push({m:c,base:c.emissiveIntensity,phase:pulse?Math.PI:0});return c;});
   o.material=Array.isArray(o.material)?mats:mats[0];
  }
 }});
 // A constant pair of inexpensive, shadowless pools. Only active when the
 // chamber can be seen, no effect on the existing refuge lighting budget.
 const lights=new T.Group();lights.name='AEGIS / éclairage local R&D';lights.userData.toujoursVu=true;
 for(const [x,z,c,intensity,radius] of [[0,14,0xc0e6fa,17,14],[-6,38,0xc4e8df,24,16],[6,38,0xffd8bb,20,16]]){
  const q=z===14?rdPoint(x,z,3.8):rdLabPoint(x,z,3.8),l=new T.PointLight(c,intensity,radius,2);l.position.set(q.x,q.y,q.z);lights.add(l);
 }
 const research=createRDResearch(T,{low});
 const stats=()=>({loaded:true,meshes,triangles,bytes:byteLength,visible:root.visible,animatedMaterials:indicators.length,airlock:airlock.snapshot(),research:research.snapshot()});
 return {root,lights,stats,airlock,research,update(p,wide=false,t=0){
  const l=rdLocal(p.x,p.z);root.visible=wide||(l.z>-15&&l.z<55&&Math.abs(l.x)<25&&Math.abs((p.elevation??p.y??0)-RD_ORIGIN.y)<7);
  lights.visible=root.visible&&(!wide||l.z>0);if(root.visible)updateDoorStatus();
  if(root.visible&&l.z>24)for(const {m,base,phase} of indicators)m.emissiveIntensity=base*(.91+.09*Math.sin(t*1.25+phase));
 }};
}
