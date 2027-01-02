// AEGIS Zone B only. Exact render visibility and preparation policy; no
// geometry, material, collision, actor or inventory state is simplified.
import {rdLocal,RD_ORIGIN,RD_HALL,RD_HANGAR} from './aegis-rd-layout.js';
const finite=n=>Number.isFinite(n);
export function rdAtExitApproach(l){return !!l&&l.z>RD_HALL.z0&&RD_HANGAR.z-l.z<4.2&&Math.abs(l.x-RD_HANGAR.x)<RD_HANGAR.width/2+.4;}
/** An R&D visit must never launch a second world. On compact/mobile the
 * prefetch begins only in the actual parking approach, close to an access.
 * An explicit player request owns priority, regardless of the nearby vehicle. */
export function rdDeparturePreparation(local,ordered,{mobile=false,requested=null,foot=false,accessKind=null,ready=()=>false}={}){
 if(requested)return {prepareDecor:true,kind:ready(requested)?null:requested};
 if(foot)return {prepareDecor:true,kind:ready('t01')?null:'t01'};
 const l=local;
 if(!l||!finite(l.x)||!finite(l.z)||!ordered.length)return {prepareDecor:false,kind:null};
 if(!mobile)return {prepareDecor:true,kind:ordered.find(([k])=>!ready(k))?.[0]??null};
 // The research building occupies +X up to z45.6; N07 and its access
 // occupy +X beyond the laboratory. The corridor and far hall are distinct.
 const hall=l.z>=59.9&&l.x>=-32&&l.x<=24&&l.z<=82;
 const parking=l.z>=46&&l.x>=-15&&l.x<12.825&&l.z<59.9||l.z>=39.5&&l.z<46&&l.x>=-15&&l.x<0;
 // In the shared grotto the route to N07 can pass close to a parked T-01.
 // Do not mistake a passing actor for a driver: require the actual vehicle
 // action hotspot and a stopped player there. In the separate hall a short
 // eight-metre preparation radius remains, including the exit on foot.
 if(!hall&&(!parking||!accessKind))return {prepareDecor:false,kind:null};
 const nearest=hall?ordered[0]:ordered.find(([kind])=>kind===accessKind);
 if(!nearest||nearest[1]>(hall?8:3)&&!rdAtExitApproach(l))return {prepareDecor:false,kind:null};
 return {prepareDecor:true,kind:nearest[1]<=(hall?8:3)&&!ready(nearest[0])?nearest[0]:null};
}
const AXIS=['x','y','z'];
const opaque=m=>!!m&&m.visible!==false&&m.colorWrite!==false&&m.side===2&&!m.transparent&&m.opacity===1&&m.depthTest===true&&m.depthWrite===true&&!(m.alphaTest>0)&&!(m.transmission>0)&&!m.displacementMap;
function fixedMesh(o){const g=o.geometry;return o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!o.isBatchedMesh&&!o.castShadow&&!o.customDepthMaterial&&g?.attributes.position&&!Object.keys(g.morphAttributes||{}).length&&g.attributes.position.usage!==35048&&g.attributes.position.usage!==35040&&!o.userData?.heroAuthoring&&[].concat(o.material||[]).every(m=>!m.displacementMap);}
// Planar rectangles are derived from paired, actual opaque Blender triangles.
// A seam or bevel is never filled by inference. The two missing quad corners
// must be opposite: adjacent triangles do not prove complete coverage.
export function nanoWallRectangles(T,walls){
 if(!walls)return [];
 const pairs=new Map(),vertices=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
 const keyRound=n=>Math.round(n*1e5);
 walls.updateWorldMatrix(true,true);
 walls.traverse(o=>{
  const g=o.geometry,p=g?.attributes.position,ix=g?.index;if(!o.isMesh||!p||!ix||!opaque(o.material))return;
  for(let i=0;i<ix.count;i+=3){
   for(let j=0;j<3;j++)vertices[j].fromBufferAttribute(p,ix.getX(i+j)).applyMatrix4(o.matrixWorld);
   for(let axis=0;axis<3;axis++){
    const k=AXIS[axis],u=AXIS[(axis+1)%3],v=AXIS[(axis+2)%3],plane=vertices[0][k];
    if(vertices.some(q=>Math.abs(q[k]-plane)>1e-5))continue;
    const a=Math.min(...vertices.map(q=>q[u])),b=Math.max(...vertices.map(q=>q[u])),c=Math.min(...vertices.map(q=>q[v])),d=Math.max(...vertices.map(q=>q[v]));
    if(b-a<.25||d-c<.25)continue;
    let mask=0;for(const q of vertices){let j=Math.abs(q[u]-a)<1e-5?0:Math.abs(q[u]-b)<1e-5?1:-1;let l=Math.abs(q[v]-c)<1e-5?0:Math.abs(q[v]-d)<1e-5?2:-1;if(j<0||l<0){mask=0;break;}mask|=1<<(j+l);}
    if(![7,11,13,14].includes(mask))continue;
    const signature=[axis,plane,a,b,c,d].map(keyRound).join('/');let e=pairs.get(signature);
    if(!e){e={axis,k,u,v,plane,a,b,c,d,masks:new Set()};pairs.set(signature,e);}e.masks.add(mask);
   }
  }
 });
 const out=[];for(const e of pairs.values())if(e.masks.has(7)&&e.masks.has(14)||e.masks.has(11)&&e.masks.has(13))out.push(e);
 // No seam merging: only individual proven solid quads. A small inward
 // tolerance handles edge contact, perspective precision and bevels.
 return out.map(({masks,...r})=>({...r,a:r.a+.004,b:r.b-.004,c:r.c+.004,d:r.d-.004}));
}
export function rectangleOccludes(rect,eye,box){
 const {k,u,v,plane,a,b,c,d}=rect,begin=eye[k]-plane;
 if(Math.abs(begin)<.05||begin>0&&box.max[k]>=plane-.02||begin<0&&box.min[k]<=plane+.02)return false;
 let minU=Infinity,maxU=-Infinity,minV=Infinity,maxV=-Infinity;
 // Perspective projection of a convex box onto a plane wholly between it
 // and the eye is bounded by the eight projected corners.
 for(const x of [box.min[k],box.max[k]]){
  const t=(plane-eye[k])/(x-eye[k]);if(!(t>0&&t<1))return false;
  minU=Math.min(minU,eye[u]+(box.min[u]-eye[u])*t);maxU=Math.max(maxU,eye[u]+(box.max[u]-eye[u])*t);
  minV=Math.min(minV,eye[v]+(box.min[v]-eye[v])*t);maxV=Math.max(maxV,eye[v]+(box.max[v]-eye[v])*t);
 }
 return minU>=a&&maxU<=b&&minV>=c&&maxV<=d;
}
/** Hide only for the actual render pass, then restore exact state. Tight
 * AABB tests supplement Three's broad bounding spheres. For the sealed N07
 * shell, a real opaque rectangle can also prove an external object invisible.
 * No culling of the diagnostic cabinet, cast shadows, VR, overview or raycasts. */
export function createRDViewBudget(T,root,room=null,scene=null){
 const items=[],walls=room?.getObjectByName('NANO_Walls'),rects=nanoWallRectangles(T,walls);
 const roomBox=room?new T.Box3().setFromObject(room):null;
 const projection=new T.Matrix4(),frustum=new T.Frustum(),eye=new T.Vector3(),hidden=[],lightSphere=new T.Sphere();
 const lights=[];scene?.traverse(o=>{if(o.isPointLight&&!o.castShadow&&!o.parent?.name?.startsWith('Lampes de réserve'))lights.push(o);});
 root.updateWorldMatrix(true,true);
 root.traverse(o=>{
  if(!fixedMesh(o)||o.frustumCulled===false)return;
  const g=o.geometry,attribute=g.attributes.position;g.computeBoundingBox();if(!g.boundingBox||g.boundingBox.isEmpty())return;
  let inRoom=false;for(let p=o;p;p=p.parent)if(p===room){inRoom=true;break;}
  items.push({o,g,attribute,version:attribute.version,triangle:(g.index?.count??attribute.count)/3,inRoom,box:new T.Box3().copy(g.boundingBox).applyMatrix4(o.matrixWorld),matrix:o.matrixWorld.elements.slice()});
 });
 let offscreen=0,behindWall=0,triangles=0,maskedLights=0,active=false;
 const restore=()=>{for(const o of hidden)o.visible=true;hidden.length=0;};
 function hide(camera,enabled=true){
  restore();active=!!(enabled&&camera?.isPerspectiveCamera&&!camera.isArrayCamera);offscreen=behindWall=triangles=maskedLights=0;
  if(!active)return ()=>{};
  try{
  camera.updateWorldMatrix(true,false);root.updateWorldMatrix(true,true);
  projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(projection,camera.coordinateSystem,camera.reversedDepth);eye.setFromMatrixPosition(camera.matrixWorld);
  const l=rdLocal(eye.x,eye.z),height=eye.y-RD_ORIGIN.y;
  const inN07=!!roomBox&&l.x>18.42&&l.x<31.12&&l.z>35.09&&l.z<57.90&&height>.10&&height<5.4;
  for(const item of items){
   const {o,g,attribute,version,triangle,inRoom,box,matrix}=item;
   if(!o.visible||!o.parent||o.castShadow||o.geometry!==g||g.attributes.position!==attribute||attribute.version!==version)continue;
   let parent=o.parent,visible=true;while(parent){if(!parent.visible){visible=false;break;}if(parent===root)break;parent=parent.parent;}if(!visible||parent!==root)continue;
   const world=o.matrixWorld.elements;let changed=false;for(let i=0;i<16;i++)if(matrix[i]!==world[i]){changed=true;break;}
   if(changed){box.copy(g.boundingBox).applyMatrix4(o.matrixWorld);for(let i=0;i<16;i++)matrix[i]=world[i];}
   // Matrices and both bounds are real, including moving rigid parts. Never
   // mask geometry that has been edited, morphed, or assigned to a shadow.
   const off=!frustum.intersectsBox(box);
   const covered=!off&&inN07&&!inRoom&&!roomBox.intersectsBox(box)&&rects.some(rect=>rectangleOccludes(rect,eye,box));
   if(off||covered){hidden.push(o);o.visible=false;triangles+=triangle;if(off)offscreen++;else behindWall++;}
  }
  // Three point lights have a finite physical cutoff. A sphere outside
  // the actual camera frustum lights no visible fragment. Keep the existing
  // fixed-count light budget (the caller fills these slots with zero lights).
  for(const light of lights){
   if(!light.parent||!light.visible||light.castShadow||!(light.distance>0))continue;
   let on=true;for(let p=light.parent;p;p=p.parent)if(!p.visible){on=false;break;}if(!on)continue;
   light.getWorldPosition(lightSphere.center);lightSphere.radius=light.distance;
   if(light.intensity===0||!frustum.intersectsSphere(lightSphere)){hidden.push(light);light.visible=false;maskedLights++;}
  }
  return restore;
  }catch(error){restore();active=false;console.warn('AEGIS / budget de visibilité ignoré',error);return ()=>{};}
 }
 return {hide,stats:()=>({active,candidates:items.length,opaqueRects:rects.length,offscreen,behindWall,triangles,maskedLights})};
}
