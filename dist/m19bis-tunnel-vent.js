import {TUNNEL_VENT_MESH} from './m19bis-tunnel-vent-mesh.js';

export const EXTRACTION_SITES=Object.freeze([
 {x:22.10,y:2.55,z:-307.48},
 {x:22.10,y:2.55,z:-310.91},
 {x:22.10,y:2.55,z:-314.38},
].map(Object.freeze));
export const EXTRACTION_MAX_X=22.72;
export const extractionSpeed=(t,position,i)=>(i===1?-1:1)*(.64*t+1.55*position)+i*.86;

// Decorative extraction bank on the west wall; not a new interactable.
export function addTunnelExtraction(T,root,{add,box,rod,ring,mats,low}){
 const x=22.19,y=4.37,zStart=-305.12,zEnd=-315.66;
 const sleeves=[zStart,-308.57,-312.46,zEnd];
 for(let i=1;i<sleeves.length;i++){
  rod('jacket',[x,y,sleeves[i-1]+.015],[x,y,sleeves[i]-.015],i===2?.391:.381);
  ring('jacketDark',.399,.047,x,y,sleeves[i-1]);
 }
 ring('jacketDark',.399,.047,x,y,zEnd);
 // Recessed end and return elbows terminate in sealed wall plates.
 for(const z of [zStart,zEnd]){
  rod('jacket',[21.66,y,z],[x,y,z],.333);
  box('dark',[21.713,y,z],[.147,.83,.88],0,.049);
 }
 const mesh=([positions,indices])=>{
  const g=new T.BufferGeometry(),uv=new Float32Array(positions.length/3*2);
  for(let i=0;i<positions.length/3;i++){uv[i*2]=(positions[i*3+2]+positions[i*3])*.9;uv[i*2+1]=positions[i*3+1]*.9;}
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();return g;
 };
 const blades=mesh(TUNNEL_VENT_MESH.rotor);
 return EXTRACTION_SITES.map((p,i)=>{
  const {x:cx,y:cy,z}=p;
  for(const [key,data] of Object.entries(TUNNEL_VENT_MESH)){
   if(key==='rotor')continue;
   const g=mesh(data);g.translate(cx,cy,z);add(g,key);
  }
  const rotor=new T.Mesh(blades,mats.benchSteel);
  rotor.name='06 / rotor mural '+(i+1);rotor.position.set(cx,cy,z);root.add(rotor);
  // Raised branch collar and wall saddles physically tie the fan to the collector.
  rod('jacket',[x,cy+.72,z],[x,y-.05,z],.278,.322);
  ring('iron',.301,.043,x,cy+.88,z,[Math.PI/2,0,0]);
  ring('iron',.329,.039,x,y-.25,z,[Math.PI/2,0,0]);
  for(const s of [-1,1]){
   box('dark',[21.74,cy,z+s*.74],[.18,1.81,.16],0,.016);
   rod('iron',[21.75,cy-.84,z+s*.69],[cx+.09,cy-.78,z+s*.69],.060);
   rod('iron',[21.73,y+.54,z+s*.55],[x+.18,y+.31,z+s*.55],.054);
  }
  // Motor isolation box and conduit, never across a cell opening.
  const cz=z+.98;
  box('coal',[21.84,cy-.68,cz],[.31,.39,.30],0,.03);
  rod('dark',[21.88,cy-.53,cz],[21.88,y-.12,cz],.026);
  rod('dark',[21.88,y-.12,cz],[x,y-.12,cz-.21],.026);
  if(!low||i!==1)box('workWhite',[22.43,cy+.95,z-.58],[.071,.046,.53],0,0);
  return rotor;
 });
}
