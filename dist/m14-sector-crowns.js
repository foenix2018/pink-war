import {ROOMS} from './m14-layout.js';

// The administrative, research, archive, network and transfer buildings
// are independent of the upper lift, core crown and cinematic machines.
const SECTORS=Object.freeze({
 admin:{skin:'steel',fascia:'dark',direction:'x',section:[[-1,.09],[-.83,.54],[-.53,1.56],[-.17,2.18],[.43,2.28],[.77,1.48],[1,.09]]},
 lab:{skin:'ceramic',fascia:'concrete',direction:'x',section:[[-1,.09],[-.72,.87],[-.41,2.18],[-.06,2.97],[.29,3.10],[.55,2.61],[.80,1.61],[1,.09]]},
 data:{skin:'dark',fascia:'steel',direction:'z',section:[[-1,.09],[-.81,.85],[-.56,1.6],[-.26,1.60],[-.10,2.14],[.41,2.14],[.76,1.30],[1,.09]]},
 locks:{skin:'steel',fascia:'dark',direction:'z',section:[[-1,.09],[-.66,1.06],[-.33,2.55],[-.02,2.55],[.13,1.87],[.37,2.26],[.65,2.02],[1,.09]]},
 transfer:{skin:'paint',fascia:'steel',direction:'x',section:[[-1,.09],[-.80,.65],[-.49,1.48],[-.07,1.67],[.29,1.72],[.50,1.34],[.79,.65],[1,.09]]}
});
export function m14SectorCrownPlan(){
 return ROOMS.map(room=>{
  const style=SECTORS[room.id],alongX=style.direction==='x',s=(alongX?room.w:room.d)*.48,d=(alongX?room.d:room.w)*.475;
  const base=room.height+room.h+.349;
  const toWorld=(u,h,v)=>alongX?[room.x+u,h,room.z+v]:[room.x-v,h,room.z+u];
  return {room,base,span:s,depth:d,toWorld,skin:style.skin,fascia:style.fascia,
   section:style.section.map(([u,h])=>[u*s,base+h])};
 });
}

export function renderM14SectorCrowns(T,root,mats){
 const plans=m14SectorCrownPlan(),buffers=new Map(),owned=[];
 function quad(name,p,uv){
  if(!buffers.has(name))buffers.set(name,{p:[],i:[],uv:[]});
  const b=buffers.get(name),v=b.p.length/3;
  b.p.push(...p.flat());b.uv.push(...uv.flat());b.i.push(v,v+1,v+2,v,v+2,v+3);
 }
 let facets=0;
 for(const {section,toWorld:w,base,depth:d,skin,fascia} of plans){
  const t=2.7;
  for(let i=1;i<section.length;i++){
   const [u,h]=section[i-1],[x,y]=section[i];
   quad(skin,[w(u,h,-d),w(u,h,d),w(x,y,d),w(x,y,-d)],[[u/t,-d/t],[u/t,d/t],[x/t,d/t],[x/t,-d/t]]);
   quad(fascia,[w(u,base,d),w(x,base,d),w(x,y,d),w(u,h,d)],[[u/t,0],[x/t,0],[x/t,(y-base)/t],[u/t,(h-base)/t]]);
   quad(fascia,[w(x,base,-d),w(u,base,-d),w(u,h,-d),w(x,y,-d)],[[x/t,0],[u/t,0],[u/t,(h-base)/t],[x/t,(y-base)/t]]);
   facets++;
  }
  for(const [side,[x,y]] of [[-1,section[0]],[1,section.at(-1)]]){
   const f=d*side;
   quad(fascia,[w(x,base,f),w(x,base,-f),w(x,y,-f),w(x,y,f)],[[f/t,0],[-f/t,0],[-f/t,(y-base)/t],[f/t,(y-base)/t]]);
  }
 }
 let triangles=0;
 for(const [name,b] of buffers){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
  g.setIndex(b.i);g.computeVertexNormals();g.computeBoundingSphere();
  const o=new T.Mesh(g,mats[name]);o.name='N14 / toit de secteur / '+name;
  o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);owned.push(o);triangles+=b.i.length/3;
 }
 return {stats:{buildings:plans.length,facets,triangles,batches:buffers.size},
  dispose(){for(const o of owned){o.removeFromParent();o.geometry.dispose();}}};
}
