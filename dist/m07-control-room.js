import {CABLE_MESH} from './m07-control-cables-mesh.js?v=sol-1';
import {buildVeilleTablet} from './m07-veille-tablet.js?v=sol-1';
import {DOCK_MESH} from './m07-control-dock-mesh.js?v=1';
import {buildM07ControlDock} from './m07-control-dock.js?v=lettre-1';
import {buildM07ControlHologram} from './m07-control-hologram.js?v=1';
import {buildM07PanoramicScreens} from './m07-control-panoramic.js?v=2';
import {CONTROL_MESH} from './m07-control-room-mesh.js?v=panorama-2';

export function buildM07ControlRoom(T,root,ch,floor,centreZ,{survey,low=false}={}){
 const p=[],co=[],ix=[];
 const col=new T.Color(),local=new T.Color();
 for(const [j,[vertices,tris,rgb]] of [...CONTROL_MESH,...DOCK_MESH,...CABLE_MESH].entries()){
  const start=p.length/3;col.setHex(rgb);
  for(const [i,[x,y,z]] of vertices.entries()){
   const wear=.91+.105*Math.sin(i*2.15+j*2.87)+.082*Math.cos(z*4.97+y*3.2);
   p.push(ch.x+x,floor+y,centreZ+z);
   local.copy(col).multiplyScalar(wear);co.push(local.r,local.g,local.b);
  }
  for(const tri of tris)for(const i of tri)ix.push(start+i);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(co,3));
 geo.setIndex(ix);geo.computeVertexNormals();geo.computeBoundingSphere();
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({name:'Poste VEILLE · acier, verre mat et papier',vertexColors:true,metalness:.29,roughness:.71,envMapIntensity:0}));
 mesh.name='Poste VEILLE · mobilier hors service';mesh.receiveShadow=true;root.add(mesh);
 const screens=buildM07PanoramicScreens(T,root,ch,floor,centreZ);
 const map=survey?buildM07ControlHologram(T,root,ch,floor,centreZ,survey,{low}):null;
 const tablet=buildVeilleTablet(T,root,ch,floor,centreZ);
 const dock=buildM07ControlDock(T,root,ch,floor,centreZ,screens,map,tablet);
 return {mesh,screens,map,dock,tablet,triangles:ix.length/3};
}
