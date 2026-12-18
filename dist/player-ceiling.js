import {colliderBaseAt,footprintContains,solidCollider} from './world-collision.js';

export const CEILING_SKIN=.018;
const headContacts=[[0,0],[1,0],[-1,0],[0,1],[0,-1]];
const excluded=/(?:sky|skydome|skyline|nuage|cloud|horizon|fog|brume|weather|rain|pluie|smoke|fumée|halo|bloom|glow|lens.?flare|light.?beam|sun.?ray|éclairage|shadow|ombre|muzzle|projectile|water|rivière|cascade|foliage|feuillage|vegetation|végétation|particle|particule|billboard|overlay|^hud|^fps|^viewmodel)/i;
const cell=8;
function eligible(o){
 if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.geometry?.attributes.position)return false;
 const mats=Array.isArray(o.material)?o.material:[o.material];
 return mats.some(m=>m&&m.visible!==false&&m.colorWrite!==false&&m.blending!==2&&
   (!m.transparent||m.depthWrite||/glass|verre|vitre|verrière/i.test(o.name+' '+m.name)));
}
function active(o,root,checkVisibility=true){
 for(let p=o;p;p=p.parent){
  if((checkVisibility&&!p.visible)||p.isCamera||p.isSkinnedMesh||p.userData?.noPlayerCollision||
     p.userData?.noCeilingCollision||excluded.test(p.name))return false;
  if(p===root)return true;
 }
 return false;
}

// Only queried in flight (or on a stance change). Static bounds shortlist
// nearby meshes; the actual triangles, not a room rectangle, decide clearance.
export function createSceneCeilingProbe(T,scene){
 let grid=new Map(),big=[],indexedAt=-Infinity;
 const now=()=>globalThis.performance?.now?.()??Date.now();
 const bounds=new T.Box3(),mesh=new T.Mesh(undefined,new T.MeshBasicMaterial({side:T.DoubleSide}));
 mesh.matrixAutoUpdate=false;
 const ray=new T.Raycaster(),normal=new T.Vector3(),normalMatrix=new T.Matrix3(),hits=[];
 const key=(x,z)=>x+':'+z;
 function refresh(){
  grid=new Map();big=[];indexedAt=now();
  scene.updateMatrixWorld(true);
  scene.traverse(o=>{
   if(!eligible(o)||!active(o,scene,false))return;
   const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
   bounds.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
   if(bounds.isEmpty()||bounds.max.x-bounds.min.x<.34||bounds.max.z-bounds.min.z<.34)return;
   const b=bounds.clone(),minx=Math.floor(b.min.x/cell),maxx=Math.floor(b.max.x/cell),
         minz=Math.floor(b.min.z/cell),maxz=Math.floor(b.max.z/cell),entry={o,b};
   if((maxx-minx+1)*(maxz-minz+1)>160){big.push(entry);return;}
   for(let ix=minx;ix<=maxx;ix++)for(let iz=minz;iz<=maxz;iz++){
    const k=key(ix,iz),a=grid.get(k);if(a)a.push(entry);else grid.set(k,[entry]);
   }
  });
 }
 function sample(list,x,z,lo,hi){
  let nearest=hi,found=false;
  ray.ray.origin.set(x,lo,z);ray.ray.direction.set(0,1,0);ray.near=0;
  for(const {o,b} of list){
   if(b.max.y<lo||b.min.y>nearest||x<b.min.x||x>b.max.x||z<b.min.z||z>b.max.z||!active(o,scene))continue;
   mesh.geometry=o.geometry;mesh.matrixWorld.copy(o.matrixWorld);
   normalMatrix.getNormalMatrix(o.matrixWorld);
   ray.far=nearest-lo+1e-6;hits.length=0;mesh.raycast(ray,hits);
   for(const hit of hits){
    // Ignore walls and nearly vertical ribs; slopes and glass can be ceilings.
    if(hit.point.y>nearest||!hit.face||Math.abs(normal.copy(hit.face.normal).applyNormalMatrix(normalMatrix).y)<.28)continue;
    nearest=hit.point.y;found=true;
   }
  }
  return found?nearest:Infinity;
 }
 function ceiling(x,z,lo,hi,r=.25){
  if(!Number.isFinite(x+z+lo+hi)||hi<lo)return Infinity;
  if(now()-indexedAt>1600)refresh();
  let nearest=Infinity;
  for(const [a,b] of headContacts){
   const px=x+a*r,pz=z+b*r,above=Math.min(hi,nearest);
   const nearby=grid.get(key(Math.floor(px/cell),Math.floor(pz/cell)))??[];
   nearest=Math.min(nearest,sample(nearby,px,pz,lo,above));
   nearest=Math.min(nearest,sample(big,px,pz,lo,Math.min(hi,nearest)));
  }
  return nearest;
 }
 ceiling.invalidate=()=>{indexedAt=-Infinity;};
 return ceiling;
}

export function clipAscent(fromFeet,toFeet,{x,z,bodyHeight=1.8,radius=.25,obstacles=[],probe}={}){
 if(!(toFeet>fromFeet))return toFeet;
 const bottom=fromFeet+bodyHeight-CEILING_SKIN*1.5,top=toFeet+bodyHeight+CEILING_SKIN;
 let lowest=Infinity;
 for(const b of obstacles){
  if(!solidCollider(b)||!footprintContains(b,x,z,radius))continue;
  const y=colliderBaseAt(b,x,z);
  if(y>=bottom&&y<=top&&y<lowest)lowest=y;
 }
 const visual=probe?.(x,z,bottom,Math.min(top,lowest),radius)??Infinity;
 const limit=Math.min(lowest-bodyHeight,visual-bodyHeight-CEILING_SKIN);
 return Math.max(fromFeet,Math.min(toFeet,limit));
}

export function stopAtCeiling(p){
 p.verticalSpeed=0;p.jetpackArmed=false;p.jetpackActive=false;p.nps03Pulse=0;
}
