import {Vector3,Float32BufferAttribute,SRGBColorSpace,LinearMipmapLinearFilter,LinearFilter} from './vendor/three.module.min.js';

export const interSurfaceFile='echangeur-goudron-rlh.webp';
export const interFloorName='Échangeur / goudron usé voie basse';
export const westPadFile='abords-dalle-service.webp';
export const westPadUV=(x,z)=>[(x+33.045)/13.93,(z+146.095)/13.67];
export const interFloorUV=(x,z)=>[(x+15.64)/23.64,(z+163.05)/49.15];
const plated=/^Échangeur \/ (acier carbone|acier des glissières|zinc piqué de rive|citerne acier usé)$/;
export function applyM03InterSurfaces(root,{floor,wall,metal,westPad},radiance){
 if(!root)return;
 for(const tex of [floor,westPad]){
  if(!tex)continue;
  tex.colorSpace=SRGBColorSpace;tex.flipY=false;tex.channel=1;
  tex.minFilter=LinearMipmapLinearFilter;tex.magFilter=LinearFilter;tex.anisotropy=4;tex.needsUpdate=true;
 }
 const v=new Vector3(),seen=new Set();
 root.updateMatrixWorld(true);
 root.traverse(o=>{
  if(!o.isMesh)return;
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(!m)continue;
   const pad=m.name==='Abords / dalle de service grise';
   const mapped=pad?westPad:m.name===interFloorName?floor:null;
   if(mapped){
    const g=o.geometry,ps=g.getAttribute('position'),uv=new Float32Array(ps.count*2);
    for(let i=0;i<ps.count;i++){
     v.fromBufferAttribute(ps,i).applyMatrix4(o.matrixWorld);
     const [u,w]=(pad?westPadUV:interFloorUV)(v.x,v.z);uv[i*2]=u;uv[i*2+1]=w;
    }
    g.setAttribute('uv1',new Float32BufferAttribute(uv,2));
    m.map=floor;m.color.setRGB(.73,.77,.81);m.roughness=.92;m.metalness=0;
    if(m.clearcoat>0)m.clearcoat=0;
    m.needsUpdate=true;
   }
   if(seen.has(m))continue;seen.add(m);
   if(/^Échangeur \/ béton (coffré gris|cassé)$/.test(m.name)&&wall){
    m.map=wall;m.color.multiplyScalar(1.43);m.roughness=.81;m.needsUpdate=true;
   }
   if((plated.test(m.name)||/^Abords \/ (acier peint ardoise|zinc à grain fin)$/.test(m.name))&&metal){
    m.map=metal;m.color.multiplyScalar(1.47);m.envMap=radiance;m.envMapIntensity=.48;
    m.roughness=Math.max(.36,m.roughness);m.needsUpdate=true;
   }
  }
 });
}
