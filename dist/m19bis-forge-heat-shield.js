import {FORGE_SHIELD_MESH} from './m19bis-forge-shield-mesh.js';

// Visual tray shielding only. The east side remains open and no piece enters the playable decks.
export const heatShieldPose=(v,floor)=>({x:v.x-v.r*1.02,z:v.z+.96,y:floor,scale:v.r/3.3});
export function dressForgeHeatShield(T,v,floor,{add,rod,box}){
 const {x,y,z,scale:s}=heatShieldPose(v,floor),p=(u,h,depth)=>[x+u*s,y+h*s,z+depth*s];
 let triangles=0;
 for(const [key,[positions,indices]] of Object.entries(FORGE_SHIELD_MESH)){
  const g=new T.BufferGeometry(),pts=new Float32Array(positions.length),uv=new Float32Array(positions.length/3*2);
  for(let i=0;i<positions.length;i+=3){
   pts.set(p(positions[i],positions[i+1],positions[i+2]),i);
   uv[i/3*2]=positions[i+2]*.7;uv[i/3*2+1]=positions[i+1]*.7;
  }
  g.setAttribute('position',new T.BufferAttribute(pts,3));
  g.setAttribute('uv',new T.BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();add(g,key);
  triangles+=indices.length/3;
 }
 // Real floor ties and overhead ties back into the service bank, all west of the tray.
 for(const side of [-1,1]){
  rod('iron',p(-.97,.23,side*1.91),p(-1.83,.08,side*2.01),.073);
  rod('skin',p(-.99,2.52,side*1.93),p(-2.78,3.52,side*2.02),.088);
  box('gold',p(.94,.49,side*2.155),[.043,.18*s,.115*s],0,.01);
 }
 return triangles;
}
