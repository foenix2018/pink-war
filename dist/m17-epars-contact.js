import {shadowOverlay} from './shadow-reach-policy.js';
import {watchShadows} from './shadow-options.js';
// Soft contact marks under the authored objects. One instanced draw; no shadow camera.
export const EPARS_CONTACTS=Object.freeze([
 [-153.42,133.96,3.22,4.29,.24],[-152.88,131.20,3.01,3.94,-.20],
 [-152.58,126.17,2.74,3.08,.15],[-150.59,118.66,3.0,3.28,.13],
 [-138.59,118.6,3.19,3.53,-.07],[-139.48,125.64,2.13,1.70,.04],
 [-151.92,129.14,2.19,1.02,.09],[-141.69,120.18,2.34,1.47,-.12],
 [-148.10,120.19,2.48,1.40,.12],[-136.95,128.95,1.77,1.77,.07],
]);
export const ATELIERS_CONTACTS=Object.freeze([
 [-151.15,64.49,1.34,1.34,.04],[-138.30,64.25,1.34,1.34,-.03],
 [-151.65,37.35,1.38,1.42,.10],[-149.43,59.83,1.28,1.43,.2],
 [-149.60,62.52,1.16,2.45,.12],[-153.05,62.25,1.45,5.5,.0],
 [-136.95,63.925,1.45,3.8,.0],[-137.70,54.0,1.08,1.64,.06],
]);
export function createEparsContacts(T,root,rows=EPARS_CONTACTS){
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=c.height=64;
 const ctx=c.getContext('2d');if(!ctx)return null;
 const g=ctx.createRadialGradient(32,32,1,32,32,32);
 g.addColorStop(0,'rgba(19,15,17,.84)');g.addColorStop(.5,'rgba(19,15,17,.54)');g.addColorStop(1,'rgba(19,15,17,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const geometry=new T.PlaneGeometry(1,1);geometry.rotateX(-Math.PI/2);
 const material=new T.MeshBasicMaterial({map,transparent:true,opacity:.69,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const batch=new T.InstancedMesh(geometry,shadowOverlay(material),rows.length);batch.name='Épars / ombres de contact des objets';batch.renderOrder=2;batch.visible=false;root.add(batch);
 const dummy=new T.Object3D();
 rows.forEach(([x,z,w,d,yaw],i)=>{
  dummy.position.set(x,rows===ATELIERS_CONTACTS ? .106 : .088,z);dummy.rotation.set(0,yaw,0);dummy.scale.set(w,1,d);dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);
 });
 batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere?.();
 return {show(v){batch.visible=v;},dispose(){batch.removeFromParent();batch.dispose?.();geometry.dispose();material.dispose();map.dispose();}};
}

// Authored Zone 3 geometry, baked from several overcast light rays and contact rays.
export const AEGIS_SHADOW_FOOTPRINT=Object.freeze({xMin:-94,zMin:19,xMax:-46,zMax:71,y:.103});
export const ABRI_SHADOW_FOOTPRINT=Object.freeze({xMin:-80,zMin:-57,xMax:-60,zMax:-13,y:.084});
export function createAegisShadows(T,root,options){return createZoneBakedShadows(T,root,AEGIS_SHADOW_FOOTPRINT,'aegis-shadows.png?v=2','Place AEGIS',options);}
export function createAbriShadows(T,root,options){return createZoneBakedShadows(T,root,ABRI_SHADOW_FOOTPRINT,'abri-shadows.png?v=8','Abri des civils',options);}
const RELAIS_SHADOW_FOOTPRINT=Object.freeze({xMin:-12.5,zMin:-47.5,xMax:32.5,zMax:-13,y:.088});
export function createRelaisShadows(T,root,options){return createZoneBakedShadows(T,root,RELAIS_SHADOW_FOOTPRINT,'relais-shadows.png?v=3','Relais des insurgés',options);}
export const FRET_SHADOW_FOOTPRINT=Object.freeze({xMin:-12,zMin:-151,xMax:30,zMax:-93,y:.084});
export function createFretShadows(T,root,options){return createZoneBakedShadows(T,root,FRET_SHADOW_FOOTPRINT,'fret-shadows.png?v=2','Gare de fret',options);}
export const ORDRE_SHADOW_FOOTPRINT=Object.freeze({xMin:83,zMin:-137,xMax:127,zMax:-93,y:.103});
export function createOrdreShadows(T,root,options){return createZoneBakedShadows(T,root,ORDRE_SHADOW_FOOTPRINT,'carrefour-shadows.png?v=8','Carrefour ORDRE',options);}
const RESISTANCE_SHADOW_FOOTPRINT=Object.freeze({xMin:83,zMin:-47,xMax:127,zMax:-3,y:.103});
export function createResistanceShadows(T,root,options){return createZoneBakedShadows(T,root,RESISTANCE_SHADOW_FOOTPRINT,'resistance-shadows.png?v=2','Place de la résistance',options);}
const HELIX_SHADOW_FOOTPRINT=Object.freeze({xMin:93,zMin:43,xMax:117,zMax:87,y:.103});
export function createHelixShadows(T,root,options){return createZoneBakedShadows(T,root,HELIX_SHADOW_FOOTPRINT,'helix-shadows.png?v=4','Sortie HELIX',options);}
function createZoneBakedShadows(T,root,b,asset,label,{compact=false}={}){
 const geometry=new T.PlaneGeometry(b.xMax-b.xMin,b.zMax-b.zMin);
 const material=new T.MeshBasicMaterial({transparent:true,opacity:compact?.94:.78,
  depthWrite:false,toneMapped:false,alphaTest:.016});
 const mesh=new T.Mesh(geometry,shadowOverlay(material));
 mesh.name=label+' / ombres pré-calculées';
 mesh.rotation.x=-Math.PI/2;
 mesh.position.set((b.xMin+b.xMax)/2,b.y,(b.zMin+b.zMax)/2);
 mesh.renderOrder=3;mesh.visible=false;
 root.add(mesh);
 let active=false,enabled=false,map=null,request=null,disposed=false;
 const refresh=()=>{mesh.visible=!!(active&&enabled&&map&&!disposed);};
 const unwatch=watchShadows(value=>{enabled=value;refresh();});
 function show(value){
  active=value;
  if(active&&!request){
   request=new T.TextureLoader().loadAsync(new URL('./assets/m17/'+asset,import.meta.url).href)
    .then(tex=>{if(disposed){tex.dispose();return;}tex.colorSpace=T.SRGBColorSpace;map=tex;
               material.map=map;material.needsUpdate=true;refresh();})
    .catch(error=>{console.warn(label+' / ombres indisponibles',error);});
  }
  refresh();
 }
 return {show,ready:()=>request??Promise.resolve(),stats:()=>({ready:!!map,active:mesh.visible,draws:mesh.visible?1:0}),
  dispose(){disposed=true;unwatch();mesh.removeFromParent();geometry.dispose();material.dispose();map?.dispose();}};
}
