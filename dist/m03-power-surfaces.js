import {Vector3,Float32BufferAttribute,SRGBColorSpace,LinearMipmapLinearFilter,LinearFilter} from './vendor/three.module.min.js';

export const powerSurfaceFile='poste-dalle-grise.webp';
export const powerFloorName='Poste / béton humide sombre';
export const powerFloorUV=(x,z)=>[(x+25.95)/15.10,(z+76.275)/12.25];
const plated=/^Poste \/ (zinc des châssis|acier peint gris olive|acier vert ardoise|acier noirci|métal corrodé)$/;
export function applyM03PowerSurfaces(root,{floor,wall,metal},radiance){
 if(!root)return;
 if(floor){
  floor.colorSpace=SRGBColorSpace;floor.flipY=false;floor.channel=1;
  floor.minFilter=LinearMipmapLinearFilter;floor.magFilter=LinearFilter;floor.anisotropy=4;floor.needsUpdate=true;
 }
 const v=new Vector3(),seen=new Set();
 root.updateMatrixWorld(true);
 root.traverse(o=>{
  if(!o.isMesh)return;
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(!m)continue;
   if(m.name===powerFloorName&&floor){
    const g=o.geometry,ps=g.getAttribute('position'),uv=new Float32Array(ps.count*2);
    for(let i=0;i<ps.count;i++){
     v.fromBufferAttribute(ps,i).applyMatrix4(o.matrixWorld);
     const [u,w]=powerFloorUV(v.x,v.z);uv[i*2]=u;uv[i*2+1]=w;
    }
    g.setAttribute('uv1',new Float32BufferAttribute(uv,2));
    m.map=floor;m.color.setRGB(.37,.40,.42);m.roughness=.81;m.metalness=0;
    if(m.clearcoat>0)m.clearcoat=0;
    m.needsUpdate=true;
   }
   if(seen.has(m))continue;seen.add(m);
   if(m.name==='Poste / béton coffré gris'&&wall){
    m.map=wall;m.color.multiplyScalar(1.43);m.roughness=.81;m.needsUpdate=true;
   }
   if(plated.test(m.name)&&metal){
    m.map=metal;m.color.multiplyScalar(1.47);m.envMap=radiance;m.envMapIntensity=.43;
    m.roughness=Math.max(.46,m.roughness);m.needsUpdate=true;
   }
  }
 });
}
