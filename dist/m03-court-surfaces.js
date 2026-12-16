import {Vector3,Float32BufferAttribute,SRGBColorSpace,RepeatWrapping,LinearMipmapLinearFilter,LinearFilter} from './vendor/three.module.min.js';

const entries={
  'Cour / béton ruisselant':'floor',
  'Cour / béton coffré gris':'wall',
  'Cour / tôle ardoise':'metal',
  'Cour / acier carbone':'metal',
  'Cour / acier bleui':'metal',
  'A3 / acier galvanisé':'metal',
  'A3 / acier noirci':'metal',
  'A3 / acier peint ardoise':'metal',
  'A3 / acier sablé de plancher':'metal',
  'A3 / acier inox brossé':'metal',
  'A3 / béton vieilli':'wall'
};
export const courtSurfaceFiles={floor:'cour-dalle-grise.webp',wall:'cour-beton-coffre.webp',metal:'cour-tole-usee.webp'};

export function applyM03CourtSurfaces(root,textures) {
  const seen=new Set(),v=new Vector3();
  if(!root)return {counts:{floor:0,wall:0,metal:0}};
  const counts={floor:0,wall:0,metal:0};
  root.updateMatrixWorld(true);
  for(const [type,tex] of Object.entries(textures)){
    if(!tex)continue;
    tex.colorSpace=SRGBColorSpace;
    tex.flipY=false;
    tex.anisotropy=4;
    tex.minFilter=LinearMipmapLinearFilter;
    tex.magFilter=LinearFilter;
    if(type==='floor')tex.channel=1;
    else tex.wrapS=tex.wrapT=RepeatWrapping;
    tex.needsUpdate=true;
  }
  root.traverse(o=>{
    if(!o.isMesh)return;
    const mats=Array.isArray(o.material)?o.material:[o.material];
    for(const m of mats){
      const kind=entries[m?.name],tex=textures[kind];
      if(!kind||!tex)continue;
      if(kind==='floor'){
        const g=o.geometry,positions=g.getAttribute('position');
        const uv=new Float32Array(2*positions.count);
        for(let i=0;i<positions.count;i++){
          v.fromBufferAttribute(positions,i).applyMatrix4(o.matrixWorld);
          uv[i*2]=(v.x-31.265)/23.93;
          uv[i*2+1]=(v.z+25.335)/11.87;
        }
        g.setAttribute('uv1',new Float32BufferAttribute(uv,2));
      }
      if(seen.has(m))continue;seen.add(m);
      m.map=tex;
      if(kind==='floor'){
        m.color.setRGB(.37,.40,.41);
        m.roughness=.76;
        // The separate puddle meshes retain their existing water material.
        if(m.clearcoat>0)m.clearcoat=.08;
      }else{
        m.color.multiplyScalar(kind==='wall'?1.56:m.name.startsWith('A3 /')?1.19:1.64);
        m.roughness=Math.max(m.roughness,kind==='wall'?.75:m.name==='A3 / acier inox brossé'?.42:.54);
      }
      m.needsUpdate=true;
      counts[kind]++;
    }
  });
  return {counts};
}
