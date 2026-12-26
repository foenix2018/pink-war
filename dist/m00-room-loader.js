// Real Blender-exported assets only. Missing asset/contract is a visible load error: never substitute primitive geometry.
const ROOT=new URL('./assets/m00/',import.meta.url);
const NAMES=['lobby','apartment','lab'];
let manifest;
async function readManifest(){if(!manifest){const r=await fetch(new URL('m00-rooms.json',ROOT),{cache:'no-cache'});if(!r.ok)throw new Error('Dossier Blender M00 indisponible ('+r.status+')');const m=await r.json();if(!NAMES.every(id=>m.zones?.[id]?.asset&&m.zones[id].bounds?.min?.length===3&&m.zones[id].bounds?.max?.length===3&&Array.isArray(m.zones[id].colliders)))throw new Error('Contrat de navigation Blender incomplet');manifest=m;}return manifest;}
export function makeRoomCollision(data,doorOpen=()=>0){
 const {min,max}=data.bounds,bounds={minX:min[0],maxX:max[0],minZ:min[2],maxZ:max[2]};
 const staticList=data.colliders.filter(c=>c.min[1]<1.7&&c.max[1]>.19),doors=(data.dynamicColliders||[]).filter(c=>c.min[1]<1.7&&c.max[1]>.19);
 const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
 const boxes=()=>[...staticList,...doors.map(c=>{const f=doorOpen(),x=c.name?.includes('LIFT_L')?-1:1,dist=Math.max(c.max[0]-c.min[0],.85)+.12;return {...c,min:[c.min[0]+x*f*dist,c.min[1],c.min[2]],max:[c.max[0]+x*f*dist,c.max[1],c.max[2]]};})];
 const free=(x,z,r=.27)=>Number.isFinite(x)&&Number.isFinite(z)&&x>=bounds.minX+r&&x<=bounds.maxX-r&&z>=bounds.minZ+r&&z<=bounds.maxZ-r&&!boxes().some(c=>{const dx=x-clamp(x,c.min[0],c.max[0]),dz=z-clamp(z,c.min[2],c.max[2]);return dx*dx+dz*dz<r*r;});
 return {bounds,free,updateDynamic(){},dynamicDepth:()=>0,stats:()=>({meshes:staticList.length,polygons:staticList.length*12,buckets:0,dynamic:doors.length})};
}
function release(scene){const g=new Set(),m=new Set(),t=new Set(),images=new Set();scene.traverse(o=>{if(o.geometry)g.add(o.geometry);for(const q of Array.isArray(o.material)?o.material:[o.material])if(q){m.add(q);for(const a of Object.values(q))if(a?.isTexture)t.add(a);}});for(const x of t){if(typeof x.source?.data?.close==='function')images.add(x.source.data);x.dispose();}for(const x of images)x.close();for(const x of g)x.dispose();for(const x of m)x.dispose();scene.clear();}
export async function createBlenderRoom(T,id,{compact=false}={}){
 const m=await readManifest(),data=m.zones[id];if(!data)throw new Error('Scène M00 inconnue');
 const scene=new T.Scene();scene.background=new T.Color(0x161b22);let retired=false;const environment=new T.TextureLoader().load(new URL('./assets/cc0/vesper-morning-sky.webp',import.meta.url).href,t=>{if(retired)t.dispose();},undefined,()=>{});environment.mapping=T.EquirectangularReflectionMapping;environment.colorSpace=T.SRGBColorSpace;scene.environment=environment;scene.environmentIntensity=id==='apartment'?.55:.35;const camera=new T.PerspectiveCamera(65,1.8,.06,110);
 const url=new URL(data.asset.replace(/^dist\/assets\/m00\//,'').replace(/^assets\/m00\//,''),ROOT);if(!url.href.startsWith(ROOT.href))throw new Error('Actif hors dossier M00');
 const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');const model=await new GLTFLoader().loadAsync(url.href);scene.add(model.scene);
 let open=0;const dynamic=(data.dynamicColliders||[]).map(c=>{const mesh=model.scene.getObjectByName(c.name);if(!mesh)throw new Error('Porte Blender absente : '+c.name);return {mesh,x:mesh.position.x,dir:c.name.includes('LIFT_L')?-1:1,dist:Math.max(c.max[0]-c.min[0],.85)+.12};});
 const lamps=[];scene.traverse(o=>{if(o.isLight)lamps.push(o);if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
 if(!lamps.length){
  const hem=new T.HemisphereLight(id==='apartment'?0xffe6c6:0xd9e8ff,0x394553,.65);scene.add(hem);
  const key=new T.DirectionalLight(id==='apartment'?0xffd5a5:0xc9dfff,.72);key.position.set(1,7,3);scene.add(key);
  // Reuse authored Blender lighting anchors; local spot lights preserve contrast with a bounded mobile budget.
  const anchors=(data.lights||[]).slice(0,compact?3:6);for(const a of anchors){const color=new T.Color(...a.rgb),light=new T.SpotLight(color,Math.max(4,Math.min(52,Math.sqrt(a.watts)*2.1)),Math.max(6,a.width*2.7),Math.PI*.35,.72,2);light.position.fromArray(a.at);light.target.position.fromArray(a.target);scene.add(light,light.target);}
 }
 else if(compact){for(const [i,l] of lamps.entries())if(i>=9)l.visible=false;}
 return {scene,camera,data,collision:makeRoomCollision(data,()=>open),setLift(value){open=Math.max(0,Math.min(1,value));for(const d of dynamic)d.mesh.position.x=d.x+d.dir*d.dist*open;},dispose(){retired=true;environment.dispose();scene.environment=null;release(model.scene);scene.clear();}};
}
