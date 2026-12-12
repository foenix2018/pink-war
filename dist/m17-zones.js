// Niveau 17 · décors Blender des neuf zones (d'après la planche « Le soulèvement des hommes »).
// Les modèles sont construits par art/m17/build.py ; une maille par matériau et par zone.
// Le plan (collisions, emprises) est synchrone ; les modèles se chargent autour du joueur.
import {ZONES} from './m17-zones-data.js?v=zones-2';
import {REFINEMENT} from './m17-refinement-data.js?v=detail-1';
const refinements=new Map(REFINEMENT.map(z=>[z.zone,z]));
import {fetchPinkBinary} from './pink-binary-payload.js';

const H=22,LINK=7,REACH=36,WALL=6;
const EXIT_DIR={front:[0,1],right:[1,0],left:[-1,0]};

// Emprise d'une zone construite : son secteur, ses fronts bâtis, et la rue qui mène à la suivante.
function footprints(z){
 const [cx,cz]=z.center,[fx,fz]=z.forward,rx=-fz,rz=fx,out=[{x1:cx-H-WALL,x2:cx+H+WALL,z1:cz-H-WALL,z2:cz+H+WALL}];
 const e=EXIT_DIR[z.exit];
 if(e){
  const dx=rx*e[0]+fx*e[1],dz=rz*e[0]+fz*e[1],a=H,b=H+(z.link??REACH),w=LINK+WALL;
  const xs=[cx+dx*a,cx+dx*b],zs=[cz+dz*a,cz+dz*b];
  out.push(Math.abs(dx)>.5?{x1:Math.min(...xs),x2:Math.max(...xs),z1:cz-w,z2:cz+w}:{x1:cx-w,x2:cx+w,z1:Math.min(...zs),z2:Math.max(...zs)});
 }
 return out;
}
const AREAS=ZONES.map(z=>({zone:z.zone,sector:z.sector,rects:footprints(z)}));
export const BUILT_SECTORS=ZONES.map(z=>z.sector);
export function zoneAt(x,z){for(const a of AREAS)if(a.rects[0].x1+WALL<=x&&x<=a.rects[0].x2-WALL&&a.rects[0].z1+WALL<=z&&z<=a.rects[0].z2-WALL)return a.zone;return 0;}
/** Vrai si le point appartient au décor d'une zone reconstruite : l'ancien décor y est retiré. */
export function zoneOwns(x,z){for(const a of AREAS)for(const r of a.rects)if(x>=r.x1&&x<=r.x2&&z>=r.z1&&z<=r.z2)return true;return false;}
/** Collisions des zones, au format du plan de niveau (même géométrie que le modèle). */
export function zoneColliders(floorY){
 const out=[];
 for(const z of ZONES)z.colliders.forEach((c,i)=>out.push({id:'m17-zone'+z.zone+'-'+i,kind:c.kind,x:c.x,z:c.z,y:floorY+c.y,hx:c.w/2,hz:c.d/2,height:c.h,navPad:.12}));
 return out;
}

/** Masque l'ancien décor dans l'emprise des zones construites (maillages et instances). */
export function retireLegacyInZones(T,root,keep){
 root.updateMatrixWorld(true);
 const box=new T.Box3(),c=new T.Vector3(),m=new T.Matrix4(),zero=new T.Matrix4().makeScale(0,0,0),p=new T.Vector3();
 let meshes=0,instances=0;
 (function walk(o){
  if(keep(o))return;
  if(o.isInstancedMesh){
   let changed=false;
   for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);p.setFromMatrixPosition(m);
    if(zoneOwns(p.x,p.z)){o.setMatrixAt(i,zero);changed=true;instances++;}
   }
   if(changed){o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere?.();}
  }else if(o.isMesh){
   box.setFromObject(o);box.getCenter(c);
   if(box.max.x-box.min.x<120&&box.max.z-box.min.z<120&&zoneOwns(c.x,c.z)){o.visible=false;meshes++;}
  }
  for(const child of o.children)walk(child);
 })(root);
 return {meshes,instances};
}

// Finitions : cartes CC0 et teintes par nom de matériau Blender.
const SETS={
 pierre:'./assets/m17/sandstone_blocks_08',paves:'./assets/m17/cobblestone_floor_03',bois:'./assets/m17/wood_planks_dirt',
 marbre:'./assets/m17/marble_01',trottoir:'./assets/cc0-m17/pavement_05',
 brique:'./assets/m17/red_brick_03',beton:'./assets/m17/concrete_floor_worn_001',
};
const FINISH={
 'Pierre haussmannienne':{set:'pierre',color:0xe6e0d6,repeat:1},
 'Pierre ocre':{set:'pierre',color:0xcbc0ae,repeat:1},
 'Pierre sombre':{set:'pierre',color:0x77736c,repeat:1},
 'Pavés mouillés':{set:'paves',color:0x8d8b88,rough:.58,repeat:1.2,env:.82},
 'Trottoir':{set:'trottoir',color:0x9a958e,rough:.6,repeat:1},
 'Bordure granit':{set:'pierre',color:0x8a8783,repeat:2},
 'Bois caisse':{set:'bois',color:0xc4a27e,repeat:1.4},
 'Menuiserie':{set:'bois',color:0x6b4a31,repeat:1},
 'Marbre':{set:'marbre',color:0xe8e2d8,repeat:.6},
 'Gravats':{set:'pierre',color:0xa49a8e,repeat:2},
 'Béton barrière':{set:'pierre',color:0xc9c4bc,repeat:3},
 'Enseignes':{atlas:true},
 'Enseignes lumineuses':{atlas:true,glow:.55},
 'Pochoir rose':{atlas:true,color:0xd01a6e},
 'Écran rose':{atlas:true,glow:1.3},
 'Flaque':{color:0x292f35,rough:.15,metal:.02,env:1.16},
 'Brique':{set:'brique',color:0xd8c8bd,repeat:1},
 'Béton sol':{set:'beton',color:0x9c9a96,rough:.5,repeat:1,env:.6},
 'Dallage':{set:'marbre',color:0xd4cdc2,rough:.45,repeat:1,env:.55},
 'Vitrail atlas':{atlas:true,glow:1.1},
};

export function attachM17Zones(T,scene,{floorY=12,compact=false,low=false,fetchImpl=globalThis.fetch,onZone=null,details=true}={}){
 const root=new T.Group();root.name='M17 / zones Blender';root.position.y=floorY;scene.add(root);
 const loader=new T.TextureLoader(),texCache=new Map(),matCache=new Map(),loaded=new Map(),pending=new Map();
 const textures=[];
 const lights=Array.from({length:low?0:compact?2:4},()=>{const l=new T.PointLight(0xffb36b,0,14,2);scene.add(l);return l;});
 // Reflets : le ciel couvert du niveau sert de carte d'environnement aux seules matières des zones.
 let envMap=null;
 if(!low){envMap=loader.load(new URL('./assets/cc0-m17-env/ciel-couvert-paris.webp',import.meta.url).href);envMap.mapping=T.EquirectangularReflectionMapping;envMap.colorSpace=T.SRGBColorSpace;textures.push(envMap);}
 function tex(path,srgb){
  if(texCache.has(path))return texCache.get(path);
  const t=loader.load(path);t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=compact?2:8;
  texCache.set(path,t);textures.push(t);return t;
 }
 const size='512';
 function material(src){
  const name=src.name;
  if(matCache.has(name))return matCache.get(name);
  const f=FINISH[name]||{},m=new T.MeshStandardMaterial({name,side:T.DoubleSide});
  m.color.setRGB(src.color.r,src.color.g,src.color.b);m.roughness=src.roughness??.8;m.metalness=src.metalness??0;
  if(src.emissive&&(src.emissive.r+src.emissive.g+src.emissive.b)>0){m.emissive.copy(src.emissive);m.emissiveIntensity=Math.min(4,src.emissiveIntensity||1);}
  if(f.set){
   const base=SETS[f.set];
   m.map=tex(base+'_diff_'+size+'.jpg',true);
   if(!low){m.normalMap=tex(base+'_nor_'+size+'.jpg',false);m.normalScale=new T.Vector2(.62,.62);}
   m.roughnessMap=tex(base+'_rough_'+size+'.jpg',false);m.roughness=f.rough??1;
   if(f.color!==undefined)m.color.setHex(f.color);
  }
  if(f.atlas){
   m.map=tex('./assets/m17/m17-enseignes.png?v=2',true);m.alphaTest=.45;m.roughness=.78;m.metalness=0;
   if(f.color!==undefined)m.color.setHex(f.color);else m.color.setHex(0xffffff);
   if(f.glow){m.emissive.setHex(0xffffff);m.emissiveMap=m.map;m.emissiveIntensity=f.glow;}
  }
  if(!f.set&&!f.atlas&&f.color!==undefined){m.color.setHex(f.color);m.roughness=f.rough??m.roughness;m.metalness=f.metal??m.metalness;}
  if(envMap&&!f.atlas){m.envMap=envMap;m.envMapIntensity=f.env??(m.metalness>.3?.7:.35);}
  matCache.set(name,m);return m;
 }
 // Géométries recopiées dans l'instance de three du chapitre (le chargeur GLB embarque la sienne).
 function copyGeometry(g){
  const out=new T.BufferGeometry();
  for(const k of ['position','normal','uv']){const a=g.getAttribute(k);if(a)out.setAttribute(k,new T.BufferAttribute(new Float32Array(a.array),a.itemSize));}
  if(g.index)out.setIndex(new T.BufferAttribute(g.index.array.slice(),1));
  out.computeBoundingSphere();out.computeBoundingBox();return out;
 }
 async function load(z,detail=false){
  const url=new URL('./assets/m17/'+(detail?'finition-':'zone-')+z.zone+'.glb.gz?v='+z.bytes,import.meta.url);
  const [{GLTFLoader},bytes]=await Promise.all([import('./vendor/s19-gltf-loader.js'),
   fetchPinkBinary(url,{fetchImpl,expectedBytes:z.bytes,valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70})]);
  const {scene:glb}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),new URL('.',url).href);
  const group=new T.Group();group.name=(detail?'Finitions Blender / ':'Zone ')+z.zone;let triangles=0;
  glb.updateMatrixWorld(true);
  glb.traverse(o=>{
   if(!o.isMesh)return;
   const g=copyGeometry(o.geometry);g.applyMatrix4(new T.Matrix4().fromArray(o.matrixWorld.elements));
   const mesh=new T.Mesh(g,material(o.material));mesh.name=o.name;mesh.receiveShadow=true;mesh.castShadow=false;
   mesh.matrixAutoUpdate=false;mesh.updateMatrix();group.add(mesh);triangles+=(g.index?g.index.count:g.attributes.position.count)/3;
   o.geometry.dispose?.();
  });
  group.userData.triangles=triangles;return group;
 }
 function want(index){
  const keep=compact?1:2,set=new Set();
  for(let k=-keep;k<=keep;k++){const z=ZONES[index+k];if(z)set.add(z.zone);}
  return set;
 }
 let current=-1,lightClock=0,wanted=new Set();
 const retryAt=new Map(),finishes=new Map(),finishPending=new Map();
 function disposeGroup(group){group.removeFromParent();group.traverse(o=>o.geometry?.dispose());}
 function ensure(index,all=false){
  wanted=all?new Set(ZONES.map(z=>z.zone)):want(index);
  for(const z of ZONES){
   if(!wanted.has(z.zone)||loaded.has(z.zone)||pending.has(z.zone)||(retryAt.get(z.zone)??0)>Date.now())continue;
   pending.set(z.zone,load(z).then(group=>{
    if(disposed||!wanted.has(z.zone)){disposeGroup(group);return;}
    loaded.set(z.zone,group);root.add(group);onZone?.(z.zone,group);
    const f=details&&refinements.get(z.zone);
    if(f&&!finishPending.has(z.zone))finishPending.set(z.zone,load(f,true).then(layer=>{
      if(disposed||!wanted.has(z.zone)||!loaded.has(z.zone)){disposeGroup(layer);return;}
      finishes.set(z.zone,layer);loaded.get(z.zone).add(layer);
    }).catch(error=>console.warn('Finitions 17, zone '+z.zone,error)).finally(()=>finishPending.delete(z.zone)));
   }).catch(error=>{retryAt.set(z.zone,Date.now()+5000);console.error('Zone '+z.zone+' du niveau 17 indisponible',error);}).finally(()=>pending.delete(z.zone)));
  }
  for(const [n,group] of loaded)if(!wanted.has(n)){disposeGroup(group);loaded.delete(n);finishes.delete(n);}
 }
 let disposed=false;
 function nearestIndex(x,z){
  let best=0,d=Infinity;
  ZONES.forEach((s,i)=>{const e=Math.hypot(x-s.center[0],z-s.center[1]);if(e<d){d=e;best=i;}});
  return best;
 }
 let overview=false;
 function update(x,z,dt=1/60,{all=false}={}){
  const i=nearestIndex(x,z);
  if(i!==current||all!==overview){current=i;overview=all;ensure(i,all);}
  else if(ZONES.some(z=>wanted.has(z.zone)&&!loaded.has(z.zone)&&!pending.has(z.zone)&&(retryAt.get(z.zone)??0)<=Date.now()))ensure(i,all);
  lightClock-=dt;
  if(lights.length&&lightClock<=0){
   lightClock=.5;
   const near=ZONES.flatMap(s=>loaded.has(s.zone)?[...s.lights,...(finishes.has(s.zone)?refinements.get(s.zone)?.lights??[]:[])]:[]).map(l=>({l,d:Math.hypot(l.x-x,l.z-z)})).sort((a,b)=>a.d-b.d);
   lights.forEach((p,k)=>{const n=near[k];if(!n){p.intensity=0;return;}p.position.set(n.l.x,n.l.y+floorY,n.l.z);p.color.setHex(n.l.color);p.distance=n.l.distance;p.intensity=18*n.l.power;});
  }
 }
 async function whenReady(x,z,{all=false,includeDetails=false}={}){update(x,z,0,{all});await Promise.all([...pending.values()]);if(includeDetails)await Promise.all([...finishPending.values()]);}
 return {root,update,whenReady,
  stats:()=>({loaded:[...loaded.keys()],pending:[...pending.keys()],refined:[...finishes.keys()],triangles:[...loaded.values()].reduce((n,g)=>n+g.userData.triangles,0)+[...finishes.values()].reduce((n,g)=>n+g.userData.triangles,0),materials:matCache.size}),
  dispose(){disposed=true;for(const g of loaded.values())g.traverse(o=>o.geometry?.dispose());loaded.clear();finishes.clear();wanted.clear();for(const m of matCache.values())m.dispose();for(const t of textures)t.dispose();lights.forEach(l=>l.removeFromParent());root.removeFromParent();}};
}
