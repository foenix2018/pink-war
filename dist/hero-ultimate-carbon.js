import {fitFieldPlates} from './hero-field-plates.js';
import * as T from './vendor/three.webgpu.min.js';
import {parsePWM} from './blender-models.js';
import {batchHeroArmor} from './hero-armor-batches.js';
import {suitStage} from './armor-progression.js';

// Tenue 6 « Ultimate Carbon » (tools/blender/ultimate_carbon.py) : plaques de carbone segmentées projetées sur l'armure
// réelle en pose de liaison, épaulières à l'insigne Shadow Unit, harnais et poches. Une pièce par os porteur ; une fois
// chargées, elles sont fusionnées par matière en maillages skinnés rigides (même méthode que l'armure Shadow), donc
// quelques appels de dessin seulement, et elles suivent exactement les os animés.
export const ULTIMATE_STAGE=6;
export const ULTIMATE_PIECES=Object.freeze([
 ['uc_chest','Spine2'],['uc_abdomen','Spine1'],['uc_arm_R','RightArm'],['uc_arm_L','LeftArm'],['uc_forearm_R','RightForeArm'],['uc_forearm_L','LeftForeArm'],
 ['uc_thigh_R','RightUpLeg'],['uc_thigh_L','LeftUpLeg'],['uc_shin_R','RightLeg'],['uc_shin_L','LeftLeg']
].map(Object.freeze));
const BASE=new URL('./assets/heroes/',import.meta.url).href;
export const ULTIMATE_TILE=.24;
const files=new Map(),textures=new Map();
const fileOf=name=>{if(!files.has(name))files.set(name,fetch(BASE+name+'.pwm').then(r=>{if(!r.ok)throw Error(name+' '+r.status);return r.arrayBuffer();}));return files.get(name);};
function textureOf(name,srgb=true){
 if(!textures.has(name))textures.set(name,new Promise((resolve,reject)=>new T.TextureLoader().load(BASE+name,t=>{t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;resolve(t);},undefined,reject)));
 return textures.get(name);
}
async function defaultLoad(loadHeroTexture){
 const texture=loadHeroTexture?(name,srgb=true)=>loadHeroTexture(BASE+name,{srgb}):textureOf;
 const pieces=await Promise.all(ULTIMATE_PIECES.map(([name])=>fileOf(name).then(b=>parsePWM(T,b))));
 const [map,normalMap,roughnessMap]=await Promise.all([texture('uc_carbon_diff.jpg'),texture('uc_carbon_nor.jpg',false),texture('uc_carbon_rough.jpg',false)]);
 return {pieces,maps:{map,normalMap,roughnessMap}};
}
// Metric box projection: the weave keeps its real 24 cm tile on every plate.
export function carbonUV(geometry,tile=ULTIMATE_TILE){
 const p=geometry.attributes.position,n=geometry.attributes.normal,uv=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));const [u,v]=ax>=ay&&ax>=az?[p.getZ(i),p.getY(i)]:ay>=az?[p.getX(i),p.getZ(i)]:[p.getX(i),p.getY(i)];uv[i*2]=u/tile;uv[i*2+1]=v/tile;}
 geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
}
// LED (demande du 19 décembre 2026 : « des lumières type LED sur la combi ») : les liserés lumineux (uc_glow) ne sont plus
// des rubans pleins mais des rangées de cellules LED (cellule 1,6 cm, intervalle 0,7 cm), taillées dans leurs propres
// triangles, donc exactement sur les plaques. Les cellules paires et impaires utilisent deux matières jumelles qui
// clignotent en opposition (balayage doux) : aucune lumière dynamique, deux appels de dessin au plus.
export const LED=Object.freeze({cell:.016,gap:.007,period:1.7,low:.5,high:1.45});
export function ledCells(geometry,{cell=LED.cell,gap=LED.gap}={}){
 const g=geometry.index?geometry.toNonIndexed():geometry,p=g.attributes.position,n=g.attributes.normal,tris=p.count/3,key=i=>Math.round(p.getX(i)*1e4)+','+Math.round(p.getY(i)*1e4)+','+Math.round(p.getZ(i)*1e4);
 const parent=new Int32Array(tris).map((_,i)=>i),find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;},seen=new Map();
 for(let t=0;t<tris;t++)for(let k=0;k<3;k++){const id=key(t*3+k),o=seen.get(id);if(o===undefined)seen.set(id,t);else{const a=find(o),b=find(t);if(a!==b)parent[a]=b;}}
 const comps=new Map();for(let t=0;t<tris;t++){const r=find(t);if(!comps.has(r))comps.set(r,[]);comps.get(r).push(t);}
 const out=[{pos:[],nor:[]},{pos:[],nor:[]}];let cells=0;
 for(const list of comps.values()){
  const c=list.map(t=>[0,1,2].reduce((s,k)=>[s[0]+p.getX(t*3+k)/3,s[1]+p.getY(t*3+k)/3,s[2]+p.getZ(t*3+k)/3],[0,0,0])),m=[0,1,2].map(a=>c.reduce((s,v)=>s+v[a],0)/c.length);
  // Principal axis by power iteration on the covariance of the triangle centroids.
  const cov=[[0,0,0],[0,0,0],[0,0,0]];for(const v of c)for(let a=0;a<3;a++)for(let b=0;b<3;b++)cov[a][b]+=(v[a]-m[a])*(v[b]-m[b]);
  let ax=[1,.7,.4];for(let it=0;it<24;it++){const nx=cov.map(r=>r[0]*ax[0]+r[1]*ax[1]+r[2]*ax[2]),l=Math.hypot(...nx)||1;ax=nx.map(x=>x/l);}
  const s=c.map(v=>(v[0]-m[0])*ax[0]+(v[1]-m[1])*ax[1]+(v[2]-m[2])*ax[2]),lo=Math.min(...s),step=cell+gap;let nCells=new Set();
  list.forEach((t,i)=>{const q=s[i]-lo,idx=Math.floor(q/step);if(q-idx*step>cell)return;nCells.add(idx);const dst=out[idx%2];
   for(let k=0;k<3;k++){dst.pos.push(p.getX(t*3+k),p.getY(t*3+k),p.getZ(t*3+k));dst.nor.push(n?n.getX(t*3+k):0,n?n.getY(t*3+k):1,n?n.getZ(t*3+k):0);}});
  cells+=nCells.size;
 }
 const make=o=>{if(!o.pos.length)return null;const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(o.pos,3));b.setAttribute('normal',new T.Float32BufferAttribute(o.nor,3));
  b.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(o.pos.length/3*2),2));return b;};
 return {even:make(out[0]),odd:make(out[1]),cells};
}
// Rangées de LED posées sur les plaques de carbone : chaque point est lancé en rayon depuis l'axe du corps vers l'extérieur
// (repère de liaison, l'avant est -Z) et prend la face EXTERNE la plus éloignée du carbone, +2 mm : aucune LED ne flotte
// ni ne s'enfonce dans la plaque. Les rangées évitent les liserés d'origine (flancs de cuisse, avant du tibia).
export const LED_ROWS=Object.freeze({
 uc_chest:{rows:[{from:[-.045,1.28,0],to:[-.045,1.44,0],n:9},{from:[.045,1.28,0],to:[.045,1.44,0],n:9}],dir:[0,0,-1]},
 uc_abdomen:{rows:[{from:[-.09,1.15,0],to:[.09,1.15,0],n:7}],dir:[0,0,-1]},
 uc_thigh_R:{rows:[{from:[.105,.70,-.01],to:[.105,.87,-.01],n:9}],dir:[0,0,-1]},uc_thigh_L:{rows:[{from:[-.105,.70,-.01],to:[-.105,.87,-.01],n:9}],dir:[0,0,-1]},
 uc_shin_R:{rows:[{from:[.085,.27,-.02],to:[.085,.56,-.02],n:11}],dir:[0,0,-1]},uc_shin_L:{rows:[{from:[-.085,.27,-.02],to:[-.085,.56,-.02],n:11}],dir:[0,0,-1]},
 uc_forearm_R:{rows:[{from:[.285,1.20,.01],to:[.305,1.07,.01],n:6}],dir:[0,0,-1]},uc_forearm_L:{rows:[{from:[-.285,1.20,.01],to:[-.305,1.07,.01],n:6}],dir:[0,0,-1]},
 uc_arm_R:{rows:[{from:[.205,1.42,.03],to:[.235,1.31,.03],n:5}],dir:[0,0,-1]},uc_arm_L:{rows:[{from:[-.205,1.42,.03],to:[-.235,1.31,.03],n:5}],dir:[0,0,-1]}
});
export function ledRows(name,carbonGeometry,spec=LED_ROWS[name]){
 if(!spec||!carbonGeometry)return {even:null,odd:null,count:0};
 const mesh=new T.Mesh(carbonGeometry,new T.MeshBasicMaterial({side:T.DoubleSide})),ray=new T.Raycaster(),dir=new T.Vector3(...spec.dir).normalize(),out=[{pos:[],nor:[]},{pos:[],nor:[]}];let count=0;
 for(const row of spec.rows){
  const a=new T.Vector3(...row.from),b=new T.Vector3(...row.to),along=b.clone().sub(a).normalize();
  for(let i=0;i<row.n;i++){
   const origin=a.clone().lerp(b,row.n>1?i/(row.n-1):.5);ray.set(origin,dir);ray.far=.45;
   const hits=ray.intersectObject(mesh,false).filter(h=>h.face&&h.face.normal.dot(dir)>.15);if(!hits.length)continue;
   const hit=hits[hits.length-1],n=hit.face.normal.clone().normalize(),t=along.clone().sub(n.clone().multiplyScalar(along.dot(n))).normalize(),bi=new T.Vector3().crossVectors(n,t).normalize();
   const m=new T.Matrix4().makeBasis(t,bi,n).setPosition(hit.point.clone().addScaledVector(n,.002));
   const box=new T.BoxGeometry(.015,.0055,.0032).applyMatrix4(m).toNonIndexed(),dst=out[i%2];
   dst.pos.push(...box.attributes.position.array);dst.nor.push(...box.attributes.normal.array);box.dispose();count++;
  }
 }
 mesh.material.dispose();
 const make=o=>{if(!o.pos.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(o.nor,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(o.pos.length/3*2),2));return g;};
 return {even:make(out[0]),odd:make(out[1]),count};
}
export function ultimateMaterials(profile){
 const blue=!!profile?.masculine||profile?.id==='lylu',accent=blue?0x3fa8ff:0xff1f8f;
 return {
  // The key art: charcoal carbon plates, wet and scuffed (the map carries the weave, scratches and wet patches).
  uc_carbon:new T.MeshStandardMaterial({name:'Ultimate Carbon / plaques',color:blue?0xc2c6ce:0xcab8c4,metalness:.55,roughness:1}),
  uc_edge:new T.MeshStandardMaterial({name:'Ultimate Carbon / arêtes',color:0x0c0e12,metalness:.62,roughness:.42}),
  uc_glow:new T.MeshBasicMaterial({name:'Ultimate Carbon / liserés',color:accent,toneMapped:false}),
  uc_glow2:new T.MeshBasicMaterial({name:'Ultimate Carbon / liserés LED (cellules impaires)',color:accent,toneMapped:false}),
  uc_emblem:new T.MeshStandardMaterial({name:'Ultimate Carbon / insigne',color:accent,emissive:accent,emissiveIntensity:.3,metalness:.25,roughness:.62}),
  uc_strap:new T.MeshStandardMaterial({name:'Ultimate Carbon / sangles',color:0x141519,metalness:.05,roughness:.9}),
  uc_pouch:new T.MeshStandardMaterial({name:'Ultimate Carbon / poches',color:blue?0x1c1e23:0x221c21,metalness:.05,roughness:.86}),
  uc_metal:new T.MeshStandardMaterial({name:'Ultimate Carbon / boucles',color:0x5b616a,metalness:.85,roughness:.34})
 };
}

export function attachUltimateCarbon(model,profile,{load=defaultLoad,loadHeroTexture,onReady=()=>{}}={}){
 const M=ultimateMaterials(profile),groups=[],geometries=[];
 const accentColor=M.uc_glow.color.clone();
 function ledPulse(odd){const t=(typeof performance!=='undefined'?performance.now():Date.now())/1000,w=.5+.5*Math.sin(2*Math.PI*t/LED.period+(odd?Math.PI:0)),level=LED.low+(LED.high-LED.low)*w;
  (odd?M.uc_glow2:M.uc_glow).color.copy(accentColor).multiplyScalar(level);}
 let batches=[],stage=suitStage(model.equipmentLevel),loaded=false,disposed=false,triangles=0,ledCount=0;
 const api={
  get ledCells(){return ledCount;},
  get loaded(){return loaded;},get visible(){return loaded&&stage>=ULTIMATE_STAGE;},get batches(){return batches;},get triangles(){return triangles;},materials:M,
  // Downloaded on demand: chapters and heroes below outfit 6 never fetch the carbon pieces.
  get ready(){return pending||Promise.resolve(false);},preload:()=>start(),
  sync(level=model.equipmentLevel){stage=suitStage(level);if(stage>=ULTIMATE_STAGE)start();for(const b of batches)b.visible=api.visible;},
  snapshot(){return{loaded,visible:api.visible,batches:batches.length,drawn:batches.filter(b=>b.visible).length,triangles,pieces:groups.length};},
  dispose(){disposed=true;for(const b of batches){b.removeFromParent();b.geometry.dispose();}for(const g of groups)g.removeFromParent();for(const g of geometries)g.dispose();for(const m of Object.values(M))m.dispose();}
 };
 let pending=null;
 const start=()=>pending??=load(loadHeroTexture).then(({pieces,maps})=>{
  if(disposed)return false;
  Object.assign(M.uc_carbon,maps);M.uc_carbon.normalScale.set(.4,.4);M.uc_carbon.color.setHex(0xfafaff);M.uc_carbon.metalness=.22;M.uc_carbon.emissive.setHex(0x161821);M.uc_carbon.needsUpdate=true;
  // Author in the rig's bind pose, batch, then give the animator its pose back.
  const bones=model.actor.bones,data=model.actor.data.bones,pose=bones.map(b=>({p:b.position.clone(),q:b.quaternion.clone()}));
  for(let i=0;i<bones.length;i++){bones[i].position.fromArray(data[i].p);bones[i].quaternion.fromArray(data[i].q);}
  model.root.updateMatrixWorld(true);
  try{
   ULTIMATE_PIECES.forEach(([name,boneName],k)=>{
    const bone=model.actor.bone(boneName),index=bones.indexOf(bone),g=new T.Group();g.name='Ultimate Carbon / '+name;
    new T.Matrix4().fromArray(data[index].inverse).decompose(g.position,g.quaternion,g.scale);bone.add(g);groups.push(g);
    for(const prim of pieces[k].primitives){
     if(prim.material==='uc_glow'){const led=ledCells(prim.geometry);ledCount+=led.cells;
      for(const [geo,mat,tag] of [[led.even,M.uc_glow,'LED A'],[led.odd,M.uc_glow2,'LED B']]){if(!geo)continue;geometries.push(geo);const mesh=new T.Mesh(geo,mat);mesh.name=g.name+' / '+tag;g.add(mesh);triangles+=geo.attributes.position.count/3;}
      continue;}
     carbonUV(prim.geometry);geometries.push(prim.geometry);const mesh=new T.Mesh(prim.geometry,M[prim.material]||M.uc_carbon);mesh.name=g.name+' / '+prim.material;g.add(mesh);triangles+=prim.triangles;}
    {const carbon=pieces[k].primitives.find(p=>p.material==='uc_carbon'),rows=ledRows(name,carbon?.geometry);ledCount+=rows.count;
     for(const [geo,mat,tag] of [[rows.even,M.uc_glow,'rangée LED A'],[rows.odd,M.uc_glow2,'rangée LED B']]){if(!geo)continue;geometries.push(geo);const mesh=new T.Mesh(geo,mat);mesh.name=g.name+' / '+tag;g.add(mesh);triangles+=geo.attributes.position.count/3;}}
    triangles+=fitFieldPlates(g,name.slice(3),6,profile,M,geometries);
   });
   model.root.updateMatrixWorld(true);
   const rendered=batchHeroArmor(model,groups);batches=rendered.batches;
   // Same render layers as the hero (the nano-forge cylinders preview each hero on its own layer).
   for(const b of batches){b.name=b.name.replace('Shadow VII','Ultimate Carbon');b.userData.ultimateCarbon=true;b.castShadow=!b.material.isMeshBasicMaterial;b.layers.mask=model.root.layers.mask;
    // LED : les cellules paires / impaires respirent en opposition. Cadencé au rendu (aucune horloge à câbler dans les aperçus).
    if(b.material===M.uc_glow||b.material===M.uc_glow2){const odd=b.material===M.uc_glow2;b.onBeforeRender=()=>ledPulse(odd);}}
  }finally{
   for(let i=0;i<bones.length;i++){bones[i].position.copy(pose[i].p);bones[i].quaternion.copy(pose[i].q);}
   model.root.updateMatrixWorld(true);
  }
  loaded=true;api.sync(stage);onReady(api);return true;
 }).catch(error=>{if(typeof window!=='undefined')console.warn('Ultimate Carbon indisponible',error);return false;});
 if(stage>=ULTIMATE_STAGE)start();
 return api;
}
