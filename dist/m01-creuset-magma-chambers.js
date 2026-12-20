import {magmaChambers} from './m01-creuset-magma-chambers-data.js?v=2';

export function fitMagmaChambers(T,{low,room,stone}){
 const [p,u,c,i,sections]=magmaChambers[low?0:1];
 const decode=x=>Uint8Array.from(atob(x),n=>n.charCodeAt(0)).buffer;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(decode(p)),3));
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array(decode(u)),2));
 g.setAttribute('color',new T.BufferAttribute(new Uint8Array(decode(c)),3,true));
 g.setIndex(new T.BufferAttribute(new Uint16Array(decode(i)),1));
 g.computeVertexNormals();g.computeBoundingSphere();
 const m=stone.clone();m.name='Fonderie · basalte noir de la chambre de magma';
 m.color.setHex(0x737781);m.side=T.DoubleSide;m.vertexColors=true;m.flatShading=true;
 m.metalness=.035;m.roughness=.86;
 if(typeof document!=='undefined'){
  const t=new T.TextureLoader().load(new URL('./assets/creuset/creuset-foundry-basalt.webp',import.meta.url).href);
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;m.map=t;
  m.emissiveMap=t;m.emissive.setHex(0x817772);m.emissiveIntensity=.27;
 }
 const o=new T.Mesh(g,m);o.name='Fonderie · deux chambres de basalte';
 o.userData.sections=sections;o.updateMatrix();o.matrixAutoUpdate=false;room.add(o);
 return {mesh:o,triangles:g.index.count/3,draw:1};
}
