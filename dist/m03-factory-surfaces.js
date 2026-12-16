import {Vector3,Float32BufferAttribute,SRGBColorSpace,LinearMipmapLinearFilter,LinearFilter} from './vendor/three.module.min.js';

export const factorySurfaceFile='usine-dalle-grise.webp';
export const factoryFloorName='Usine / béton huilé';
export const factoryFloorUV=(x,z)=>[(x+47.155)/36.16,(z+93.12)/12.12];
const plated=/^Usine \/ (structure anthracite|acier d’usinage|tôle ardoise|acier de rive)$/;
export function applyM03FactorySurfaces(root,{floor,wall,metal},radiance){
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
   if(m.name===factoryFloorName&&floor){
    const g=o.geometry,ps=g.getAttribute('position'),uv=new Float32Array(ps.count*2);
    for(let i=0;i<ps.count;i++){
     v.fromBufferAttribute(ps,i).applyMatrix4(o.matrixWorld);
     const [u,w]=factoryFloorUV(v.x,v.z);uv[i*2]=u;uv[i*2+1]=w;
    }
    g.setAttribute('uv1',new Float32BufferAttribute(uv,2));
    m.map=floor;m.color.setRGB(.38,.41,.42);m.roughness=.86;m.metalness=0;
    if(m.clearcoat>0)m.clearcoat=0;
    m.needsUpdate=true;
   }
   if(seen.has(m))continue;seen.add(m);
   if(m.name==='Usine / gris industriel'&&wall){
    m.map=wall;m.color.multiplyScalar(1.43);m.roughness=.81;m.needsUpdate=true;
   }
   if(plated.test(m.name)&&metal){
    m.map=metal;m.color.multiplyScalar(1.47);m.envMap=radiance;m.envMapIntensity=.54;
    m.roughness=Math.max(.36,m.roughness);m.needsUpdate=true;
   }
  }
 });
}
