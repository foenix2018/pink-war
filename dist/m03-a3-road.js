import {Vector3,Float32BufferAttribute,SRGBColorSpace,LinearMipmapLinearFilter,LinearFilter} from './vendor/three.module.min.js';

export const a3RoadFile='a3-goudron-rlh.webp';
export const a3RoadMaterial='Asphalte humide, granulat';
export function a3RoadUV(x,z){return [(x+8)/16,(z+129.02)/152.02];}

export function applyM03A3Road(roots,albedo){
  if(!albedo)return {meshes:0,materials:0};
  albedo.flipY=false;
  albedo.colorSpace=SRGBColorSpace;
  albedo.channel=1;
  albedo.anisotropy=4;
  albedo.minFilter=LinearMipmapLinearFilter;
  albedo.magFilter=LinearFilter;
  albedo.needsUpdate=true;
  const v=new Vector3(),seen=new Set();
  let meshes=0;
  for(const root of roots){
    root.updateMatrixWorld(true);
    root.traverse(o=>{
      if(!o.isMesh)return;
      const materials=(Array.isArray(o.material)?o.material:[o.material]).filter(m=>m?.name===a3RoadMaterial);
      if(!materials.length)return;
      const g=o.geometry,positions=g.getAttribute('position'),uv=new Float32Array(2*positions.count);
      for(let j=0;j<positions.count;j++){
        v.fromBufferAttribute(positions,j).applyMatrix4(o.matrixWorld);
        const [u,w]=a3RoadUV(v.x,v.z);
        uv[j*2]=u;uv[j*2+1]=w;
      }
      g.setAttribute('uv1',new Float32BufferAttribute(uv,2));
      meshes++;
      for(const m of materials){
        if(seen.has(m))continue;seen.add(m);
        // Keep the original metric UVs for the normal map. Only albedo uses
        // the continuous strip; it follows both existing, often separate slabs.
        m.map=albedo;
        m.color.setRGB(.73,.77,.81);
        m.roughness=.92;
        m.metalness=0;
        if(m.normalMap)m.normalScale.set(.27,.27);
        if(m.clearcoat>0)m.clearcoat=0;
        m.needsUpdate=true;
      }
    });
  }
  return {meshes,materials:seen.size};
}
