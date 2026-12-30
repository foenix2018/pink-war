// Le nez du GLB regarde vers -X. Les pales ont leur pivot propre et la
// rampe pivote sur le seuil. Repères communs à la soute, au hangar et au vol.
export const RAMP_CLOSED=Math.PI/2,RAMP_OPEN=-.499;
const names=['Rotor_AV_G','Rotor_AV_D','Rotor_AR_G','Rotor_AR_D'];
export function rigGoeland(root){
 const get=name=>{
  const node=root.getObjectByName(name);
  if(!node)throw Error('Shaheen incomplet • '+name);
  return node;
 };
 const rotors=names.map(get),ramp=get('Rampe'),hold=get('Soute');
 for(const name of ['Cellule','Gaby','Cara','Treuil','Seuil'])get(name);
 root.name='Shaheen';
 root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.userData.noWorldShadow=true;}});
 function open(fraction){
  const u=Math.min(1,Math.max(0,fraction));
  ramp.rotation.z=RAMP_CLOSED+(RAMP_OPEN-RAMP_CLOSED)*u;hold.visible=u>0;
 }
 function spin(angle){
  for(let i=0;i<4;i++)rotors[i].rotation.y=(i===0||i===3)?angle:-angle;
 }
 open(0);
 return {root,rotors,ramp,hold,open,spin};
}

export async function fetchGoeland(){
 try{
  const {root}=await readBlenderAsset(new URL('./assets/aegis-rd/goeland.glb.gz?v=1',import.meta.url));
  return rigGoeland(root);
 }catch(error){
  console.warn('Shaheen • modèle de secours actif',error);
  return null;
 }
}
export async function readBlenderAsset(url){
 const r=await fetch(url);if(!r.ok)throw Error('Maillage indisponible ('+r.status+')');
 let bytes=await r.arrayBuffer();
 const magic=new Uint8Array(bytes,0,Math.min(3,bytes.byteLength));
 if(magic[0]===31&&magic[1]===139){
  if(typeof DecompressionStream==='function')bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  else{const {gunzipSync}=await import('./vendor/fflate.module.js');const decoded=gunzipSync(new Uint8Array(bytes));bytes=decoded.buffer.slice(decoded.byteOffset,decoded.byteOffset+decoded.byteLength);}
 }
 if(bytes.byteLength<20||new DataView(bytes).getUint32(0,true)!==0x46546c67||new DataView(bytes).getUint32(8,true)!==bytes.byteLength)throw Error('GLB invalide');
 const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
 const byteLength=bytes.byteLength;const asset=await new GLTFLoader().parseAsync(bytes,new URL('.',url).href),root=asset.scene;bytes=null;
 return {root,byteLength};
}

// Le fichier historique de l'île fournit aussi le harnais avec son éclairage
// précalculé. Il reste dans le repère des cascades, indépendant de la coque.
export async function loadGoelandFlight(T,rendu){
 const [zone,craft]=await Promise.all([rendu.zone('drone'),fetchGoeland()]);
 const harness=zone.pieces.get('harnais');
 if(!craft||!harness||harness.parent!==zone.group)return zone;
 const {root}=craft;
 root.rotation.y=-Math.PI/2;
 root.scale.setScalar(.81);
 // L'ancrage ventral du treuil rejoint l'élingue existante à y = 10 cm.
 root.position.y=.1-.81*root.getObjectByName('Treuil').position.y;
 for(const child of [...zone.group.children])if(child!==harness)zone.group.remove(child);
 zone.group.add(root);
 zone.pieces=new Map([['harnais',harness]]);
 zone.goeland=craft;
 zone.box.setFromObject(zone.group);
 zone.triangles=0;
 zone.group.traverseVisible(o=>{if(o.isMesh)zone.triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});
 return zone;
}

// Sur la doublure PW18, les pales sont dessinées dans le repère de la coque.
const legacy=[[-3.1,-2.7,1],[3.1,-2.7,-1],[-3.1,2.9,-1],[3.1,2.9,1]];
export function spinGoeland(zone,angle){
 if(zone.goeland)return zone.goeland.spin(angle);
 for(let i=0;i<legacy.length;i++){
  const p=zone.pieces.get('rotor-'+(i+1));if(!p)continue;
  const [x,z,s]=legacy[i],a=angle*s,c=Math.cos(a),q=Math.sin(a);
  p.rotation.y=a;p.position.set(x-(x*c+z*q),0,z-(-x*q+z*c));
 }
}
