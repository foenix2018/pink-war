import {Vector3,Float32BufferAttribute,SRGBColorSpace,LinearMipmapLinearFilter,LinearFilter} from './vendor/three.module.min.js';

export const freightSurfaceFiles={freightQuay:'gare-quai-joints.webp',freightRoad:'gare-goudron-raccord.webp'};
export const freightQuayUV=(x,z)=>[(x+16.55)/27.51,(z+218.5)/49];
export const freightRoadUV=(x,z)=>[(x+8.59)/13.12,(z+169.5)/17];
const plated=/^Gare \/ (acier des rails|acier carbone|tôle ardoise du train|acier satiné de protection)$/;
export function applyM03FreightSurfaces(root,textures,radiance){
 if(!root)return;
 const pairs={
  'Gare / dalle de quai jointée':{tex:textures.freightQuay,uv:freightQuayUV,color:[.40,.43,.45],roughness:.83},
  'Gare / goudron usé du raccord':{tex:textures.freightRoad,uv:freightRoadUV,color:[.73,.77,.81],roughness:.92}
 };
 for(const {tex} of Object.values(pairs)){
  if(!tex)continue;
  tex.channel=1;tex.colorSpace=SRGBColorSpace;tex.flipY=false;tex.minFilter=LinearMipmapLinearFilter;tex.magFilter=LinearFilter;tex.anisotropy=4;tex.needsUpdate=true;
 }
 const v=new Vector3(),seen=new Set();
 root.updateMatrixWorld(true);
 root.traverse(o=>{
  if(!o.isMesh)return;
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(!m)continue;
   const pair=pairs[m.name];
   if(pair?.tex){
    const g=o.geometry,ps=g.getAttribute('position'),uv=new Float32Array(ps.count*2);
    for(let i=0;i<ps.count;i++){
     v.fromBufferAttribute(ps,i).applyMatrix4(o.matrixWorld);
     const [u,w]=pair.uv(v.x,v.z);uv[i*2]=u;uv[i*2+1]=w;
    }
    g.setAttribute('uv1',new Float32BufferAttribute(uv,2));
    m.map=pair.tex;m.color.setRGB(...pair.color);m.roughness=pair.roughness;m.metalness=0;
    if(m.clearcoat>0)m.clearcoat=0;
    m.needsUpdate=true;
   }
   if(seen.has(m))continue;seen.add(m);
   if(m.name==='Gare / béton de quai'&&textures.wall){
    m.map=textures.wall;m.color.multiplyScalar(1.43);m.roughness=.81;m.needsUpdate=true;
   }
   if(m.name==='Gare / ballast compacté'&&textures.wall){
    m.map=textures.wall;m.color.setRGB(.137,.133,.125);m.roughness=.93;m.needsUpdate=true;
   }
   if(m.name==='Gare / asphalte humide'&&textures.roadGround){
    m.map=textures.roadGround;m.color.setRGB(.67,.70,.73);m.roughness=.94;m.needsUpdate=true;
   }
   if(plated.test(m.name)&&textures.metal){
    m.map=textures.metal;m.color.multiplyScalar(1.54);m.envMap=radiance;m.envMapIntensity=.49;
    m.roughness=Math.max(.36,m.roughness);m.needsUpdate=true;
   }
   if((m.name==='Gare / vitrage feuilleté bleuté'||m.name==='Gare / vitre de régulation')&&m.isMeshPhysicalMaterial){
    m.envMap=radiance;m.envMapIntensity=.38;m.needsUpdate=true;
   }
  }
 });
}
