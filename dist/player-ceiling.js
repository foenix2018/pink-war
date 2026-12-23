import {colliderBaseAt,footprintContains,solidCollider} from './world-collision.js';

export const CEILING_SKIN=.018;
const headContacts=[[0,0],[1,0],[-1,0],[0,1],[0,-1]];
const excluded=/(?:sky|skydome|skyline|nuage|cloud|horizon|fog|brume|weather|rain|pluie|smoke|fumée|halo|bloom|glow|lens.?flare|light.?beam|sun.?ray|éclairage|shadow|ombre|muzzle|projectile|water|rivière|cascade|foliage|feuillage|vegetation|végétation|particle|particule|billboard|overlay|^hud|^fps|^viewmodel)/i;
const cell=8;
// Maillages de plus de 40 triangles : un rayon vertical ne peut toucher que les triangles dont la projection au sol
// contient le point. Grille de 2 m construite une fois par maillage (refaite si sa matrice change) ; sans elle, chaque
// pas de vol testait tous les triangles du maillage (≈ 9 ms par appel sur la ligne 9 : le jetpack faisait ramer le jeu).
// Au-delà de 20 000 triangles, cases de 1 m : quatre fois moins de triangles à examiner par essai.
const TRI_MIN=40,TRI_CELL=2,TRI_FINE=20000,TRI_WIDE=48;
const triKey=(x,z)=>x*65536+z;
// Sommets lus directement dans leur tableau, déjà en coordonnées du monde. Repli sur les accesseurs de three.js
// pour les attributs normalisés (positions compressées) ou une matrice non affine.
function worldReader(o){
 const pos=o.geometry.attributes.position,q=o.geometry.userData.pw,e=o.matrixWorld.elements,inter=pos.isInterleavedBufferAttribute;
 const array=inter?pos.data.array:pos.array,stride=inter?pos.data.stride:pos.itemSize,first=inter?pos.offset:0;
 // Décor Blender compact (decor-compact.js) : un cran de 16 bits vaut `pas` mètres depuis l'origine `lo` de la zone.
 if(q)return (i,v)=>{i*=4;return v.set(q.lo[0]+array[i]*q.pas[0],q.lo[1]+array[i+1]*q.pas[1],q.lo[2]+array[i+2]*q.pas[2]).applyMatrix4(o.matrixWorld);};
 if(pos.normalized||!array||e[3]!==0||e[7]!==0||e[11]!==0||e[15]!==1)
  return (i,v)=>v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
 const [a,b,c,,d,f,g,,h,j,k,,l,m,n]=e;
 return (i,v)=>{const s=first+i*stride,x=array[s],y=array[s+1],z=array[s+2];v.x=a*x+d*y+h*z+l;v.y=b*x+f*y+j*z+m;v.z=c*x+g*y+k*z+n;return v;};
}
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
 const triIndexes=new WeakMap(),va=new T.Vector3(),vb=new T.Vector3(),vc=new T.Vector3();
 const sameMatrix=(a,b)=>{for(let i=0;i<16;i++)if(a[i]!==b[i])return false;return true;};
 function triangleIndex(o){
  const g=o.geometry,pos=g.attributes.position,count=g.index?g.index.count:pos.count;
  if(count<TRI_MIN*3&&!g.userData.pw||g.drawRange.start!==0||g.drawRange.count<count)return null;
  let e=triIndexes.get(o);
  if(e&&e.geometry===g&&e.count===count&&sameMatrix(e.matrix,o.matrixWorld.elements))return e;
  const cells=new Map(),wide=[],m=o.matrixWorld,ids=g.index?.array,size=count>TRI_FINE*3?TRI_CELL/2:TRI_CELL,read=worldReader(o);
  for(let t=0;t<count;t+=3){
   read(ids?ids[t]:t,va);read(ids?ids[t+1]:t+1,vb);read(ids?ids[t+2]:t+2,vc);
   const x0=Math.floor(Math.min(va.x,vb.x,vc.x)/size),x1=Math.floor(Math.max(va.x,vb.x,vc.x)/size);
   const z0=Math.floor(Math.min(va.z,vb.z,vc.z)/size),z1=Math.floor(Math.max(va.z,vb.z,vc.z)/size);
   if((x1-x0+1)*(z1-z0+1)>TRI_WIDE){wide.push(t);continue;}
   for(let ix=x0;ix<=x1;ix++)for(let iz=z0;iz<=z1;iz++){const k=triKey(ix,iz),a=cells.get(k);if(a)a.push(t);else cells.set(k,[t]);}
  }
  e={geometry:g,count,matrix:Array.from(m.elements),cells,wide,size,read,ids};triIndexes.set(o,e);return e;
 }
 // Même résultat que Mesh.raycast en double face pour un rayon vertical montant (plafond le plus bas au-dessus de lo).
 function ceilingOf(o,index,x,z,lo,limit){
  let best=Infinity;
  const {read,ids,size}=index,list=index.cells.get(triKey(Math.floor(x/size),Math.floor(z/size)));
  for(const source of [list,index.wide]){
   if(!source)continue;
   for(const t of source){
    read(ids?ids[t]:t,va);read(ids?ids[t+1]:t+1,vb);
    read(ids?ids[t+2]:t+2,vc);
    // Point dans le triangle projeté sur le sol (coordonnées barycentriques en x, z).
    const d=(vb.z-vc.z)*(va.x-vc.x)+(vc.x-vb.x)*(va.z-vc.z);
    if(Math.abs(d)<1e-12)continue;
    const l1=((vb.z-vc.z)*(x-vc.x)+(vc.x-vb.x)*(z-vc.z))/d,l2=((vc.z-va.z)*(x-vc.x)+(va.x-vc.x)*(z-vc.z))/d,l3=1-l1-l2;
    if(l1<-1e-9||l2<-1e-9||l3<-1e-9)continue;
    const y=l1*va.y+l2*vb.y+l3*vc.y;
    if(y<lo||y>limit||y>=best)continue;
    // Murs et nervures presque verticaux ignorés ; pentes et verre restent des plafonds.
    const ex=vb.x-va.x,ey=vb.y-va.y,ez=vb.z-va.z,fx=vc.x-va.x,fy=vc.y-va.y,fz=vc.z-va.z;
    const nx=ey*fz-ez*fy,ny=ez*fx-ex*fz,nz=ex*fy-ey*fx,len=Math.hypot(nx,ny,nz);
    if(!len||Math.abs(ny/len)<.28)continue;
    best=y;
   }
  }
  return best;
 }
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
   const index=triangleIndex(o);
   if(index){const y=ceilingOf(o,index,x,z,lo,nearest);if(y<=nearest){nearest=y;found=true;}continue;}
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
