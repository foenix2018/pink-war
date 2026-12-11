import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {compactFixedVertices} from './fixed-vertex-packing.js';

// Scenery in the final Vesper shot. The inert cabinet is one object in a
// disused street; it is not the source of the transmission or a new objective.
export const INERT_BOX={x:11.43,z:-15.6};
export function attachVesperSignalDecor(T,ruins,{compact=false}={}){
 const group=new T.Group();ruins.add(group);group.name='Vesper / éléments du dernier tableau';
 const palette={slate:0x657277,stone:0x8c9185,dark:0x303f40,weather:0x6c795f,
  board:0x6c5a51,fern:0x526944,green:0x6b794a,copper:0x8a6b55};
 const materials=Object.fromEntries(Object.entries(palette).map(([m,c])=>[m,new T.MeshStandardMaterial({color:c,roughness:.83,metalness:m==='slate'?.19:.03})]));
 const batches=new Map(),fixed=[];
 function add(k,g,x,y,z,ry=0){if(ry)g.rotateY(ry);g.translate(x,y,z);const flat=g.index?g.toNonIndexed():g;if(flat!==g)g.dispose();if(!batches.has(k))batches.set(k,[]);batches.get(k).push(flat);}
 const b=(m,x,y,z,w,h,d)=>add(m,new T.BoxGeometry(w,h,d),x,y,z);
 const {x,z}=INERT_BOX;
 b('stone',x,.103,z,.808,.192,.673);
 b('slate',x,.802,z,.670,1.221,.579);
 b('dark',x-.355,1.086,z,.044,.392,.491);
 b('weather',x-.382,1.103,z,.018,.261,.393);
 b('slate',x-.366,.548,z,.041,.412,.493);
 b('dark',x-.396,.587,z+.13,.016,.111,.047);
 b('copper',x+.181,1.460,z,.172,.074,.425);
 // Paving overgrowth follows kerbs and old drain covers.
 for(const side of [-1,1]) for(let i=0;i<(compact?9:13);i++){
  const zz=-5.15-i*.976,xx=side*(9.62+(i%5)*.136);
  b('dark',xx,.021,zz,.342+i%3*.050,.034,.412);
  for(let j=0;j<4;j++)add(j%2?'fern':'green',
   new T.IcosahedronGeometry(.064+(j%3)*.035,0).scale(.59,1.55,.93),
   xx+side*.138+j*.072,.095+j%3*.053,zz+.121*Math.sin(j*2.32+i),j*.31);
 }
 for(const [xx,zz] of [[-11.28,-19.09],[10.78,-12.63],[11.27,-22.79]]){
  add('board',new T.BoxGeometry(.091,1.006,1.080),xx,.56,zz,.166);
  add('board',new T.BoxGeometry(.074,.131,1.179),xx+.076,.48,zz+.076,.133);
  add('stone',new T.DodecahedronGeometry(.247,0).scale(1.0,.38,1.28),xx-.322,.096,zz+.317,.33);
 }
 for(const [k,g] of batches){
  const geom=mergeGeometries(g);g.forEach(p=>p.dispose());compactFixedVertices(T,geom);fixed.push(geom);
  const a=new T.Mesh(geom,materials[k]);a.receiveShadow=true;group.add(a);
 }
 return {group,stats:()=>({inert:1,draws:fixed.length}),dispose(){group.removeFromParent();fixed.forEach(g=>g.dispose());Object.values(materials).forEach(m=>m.dispose());}};
}
