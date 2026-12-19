import {rackParts} from './m07-cave-rack-meshes.js?v=1';

const mark=(x,z)=>{const a=Math.sin(x*12.9898+z*78.233)*43758.5453;return a-Math.floor(a);};
function coatTexture(T){
 const size=128, data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const g=mark(x,y), pit=g>.978?25:0;
  const v=192+34*g+17*Math.sin(y*.74)*Math.sin(x*.042+y*.21)-pit;
  const j=(y*size+x)*4;
  data[j]=v;data[j+1]=v;data[j+2]=v;data[j+3]=255;
 }
 const t=new T.DataTexture(data,size,size);t.wrapS=t.wrapT=T.RepeatWrapping;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 return t;
}

export function buildM07CaveRack(T,scene,chamber,floor){
 const rack=new T.Group();
 rack.name='Grotte · baie de synchronisation';
 rack.position.set(chamber.x+2.4,floor,chamber.z-2.6);
 const coat=coatTexture(T);
 const mats={
  structure:new T.MeshStandardMaterial({name:'Acier peint · grain et piqûres',vertexColors:true,map:coat,roughness:.63,metalness:.48}),
  insert:new T.MeshStandardMaterial({name:'Joints et gaines mat',vertexColors:true,roughness:.91,metalness:.08}),
  signal:new T.MeshBasicMaterial({name:'Témoins de fonctionnement RVB',vertexColors:true})
 };
 const c=new T.Color(), shade=new T.Color();
 for(const [layer,parts] of Object.entries(rackParts)){
  const position=[],color=[],uv=[],index=[];
  for(const [j,[vertices,faces,rgb]] of parts.entries()){
   const offset=position.length/3;
   c.setHex(rgb);
   for(const [i,[x,y,z]] of vertices.entries()){
    position.push(x,y,z);
    if(layer==='structure')uv.push((x+z*.91)*3.1+j*.311,y*3.1+j*.217);
    const wear=layer==='structure'? .91+.12*mark(i,j)+.045*Math.sin(x*5.2+y*7.7+z*2.7):1;
    shade.copy(c).multiplyScalar(wear);color.push(shade.r,shade.g,shade.b);
   }
   for(const face of faces)for(const i of face)index.push(i+offset);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
  if(uv.length)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(index);geo.computeVertexNormals();geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,mats[layer]);mesh.name=layer;mesh.receiveShadow=layer!=='signal';
  rack.add(mesh);
 }
 scene.add(rack);
 return rack;
}
