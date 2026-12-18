import {BUILDINGS} from './m12-layout.js';

// Existing near-map blocks only, not the distant Vesper skyline or the
// three visitable care shelters. Keep the existing floor, wall and aperture envelopes.
const FACILITY_STYLE=['gate','service','civic','service','gate','control','control','vault',
 'civic','service','control','service','hangar','hangar'];
const SHAPES=Object.freeze({
 gate:{skin:'steel',wall:'concrete',points:[[-.5,.06],[-.34,.74],[-.15,1],[.22,.93],[.44,.39],[.5,.06]]},
 service:{skin:'steel',wall:'dark',points:[[-.5,.06],[-.32,.56],[-.07,1],[.24,.79],[.5,.06]]},
 civic:{skin:'white',wall:'concrete',points:[[-.5,.06],[-.42,.22],[-.28,.68],[-.08,.94],[.13,1],[.32,.74],[.45,.31],[.5,.06]]},
 control:{skin:'dark',wall:'steel',points:[[-.5,.06],[-.33,.66],[-.25,1],[.16,1],[.41,.63],[.5,.06]]},
 vault:{skin:'steel',wall:'dark',points:[[-.5,.06],[-.40,.54],[-.21,1],[.26,.89],[.47,.31],[.5,.06]]},
 hangar:{skin:'steel',wall:'concrete',points:[[-.5,.06],[-.35,.49],[-.24,.90],[.10,1],[.34,.62],[.5,.06]]},
});
export function refugeFacilityCrownPlan(){
 return BUILDINGS.map(([x,z,y,w,d,h],i)=>{
  const style=FACILITY_STYLE[i],shape=SHAPES[style],base=y+h-.018;
  const scale=Math.min(2.48,Math.max(.92,w*.235))*(i%2?.87:1);
  // Orient the fold independently of the façade's untouched signage.
  const forward=(style==='gate'||style==='vault')&&d>w,mirror=i%3===1;
  const width=forward?d:w,depth=forward?w:d;
  const section=shape.points.map(([u,f])=>[u*width*(mirror?-.96:.96),base+f*scale]).sort((a,b)=>a[0]-b[0]);
  const reach=depth*.473;
  const world=(u,height,v)=>forward?[x-v,height,z+u]:[x+u,height,z+v];
  return {i,x,z,y,w,d,h,style,base,section,reach,world,skin:shape.skin,wall:shape.wall};
 });
}

// A small set of indexed meshes sharing the existing PBR materials, with
// metric UVs. No primitive boxes, new lights or additional texture downloads.
export function renderRefugeFacilityCrowns(T,root,mats,{include=()=>true}={}){
 const plans=refugeFacilityCrownPlan().filter(include),buffers=new Map();
 function quad(material,p,uv){
  if(!buffers.has(material))buffers.set(material,{p:[],uv:[],i:[]});
  const b=buffers.get(material),v=b.p.length/3;
  b.p.push(...p.flat());b.uv.push(...uv.flat());b.i.push(v,v+1,v+2,v,v+2,v+3);
 }
 let facets=0;
 for(const {section,world,base,reach,skin,wall} of plans){
  for(let i=1;i<section.length;i++){
   const [u,h]=section[i-1],[x,y]=section[i],t=2.2;
   quad(skin,[world(u,h,-reach),world(u,h,reach),world(x,y,reach),world(x,y,-reach)],
     [[u/t,-reach/t],[u/t,reach/t],[x/t,reach/t],[x/t,-reach/t]]);
   quad(wall,[world(u,base,reach),world(x,base,reach),world(x,y,reach),world(u,h,reach)],
     [[u/t,0],[x/t,0],[x/t,(y-base)/t],[u/t,(h-base)/t]]);
   quad(wall,[world(x,base,-reach),world(u,base,-reach),world(u,h,-reach),world(x,y,-reach)],
     [[x/t,0],[u/t,0],[u/t,(h-base)/t],[x/t,(y-base)/t]]);
   facets++;
  }
  for(const [side,[x,y]] of [[-1,section[0]],[1,section.at(-1)]]){
   const f=-side*reach,t=2.2;
   quad(wall,[world(x,base,-f),world(x,base,f),world(x,y,f),world(x,y,-f)],
    [[-f/t,0],[f/t,0],[f/t,(y-base)/t],[-f/t,(y-base)/t]]);
  }
 }
 let triangles=0;
 for(const [name,b] of buffers){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
  g.setIndex(b.i);g.computeVertexNormals();g.computeBoundingSphere();
  const o=new T.Mesh(g,mats[name]);o.name='N12 / toitures du refuge / '+name;
  o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);triangles+=b.i.length/3;
 }
 return {buildings:plans.length,facets,triangles,batches:buffers.size};
}
