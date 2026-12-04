export const LAB_BLUE=0xb6ddf7;
export const LAB=Object.freeze({x:-13,y:26,z:-113.4,width:13.6,depth:9,ceiling:8.1});
export const BLUE_PODS=Object.freeze([-2.32,2.32].map((dx,i)=>Object.freeze({
 id:'child-'+(i+2),label:i?'CARLA':'GABRIELLE',x:LAB.x+dx,y:LAB.y,z:LAB.z-.6,w:2.08,d:1.75,h:3.15,material:'child-pod'
})));
const {x,z,y,width,depth,ceiling}=LAB;
const part=(id,px,pz,w,d,h,kind,y0=y)=>Object.freeze({id,x:px,z:pz,y:y0,w,d,h,kind});
export const LAB_STAIRS=Object.freeze([-1,1].map(side=>Object.freeze({
 side,x:x+side*4.44,front:z+3.60,back:z-2.27,width:1.39,total:4.37,count:22
})));
export const LAB_STEPS=Object.freeze(LAB_STAIRS.flatMap(stair=>Array.from({length:stair.count},(_,i)=>{
 const length=(stair.front-stair.back)/stair.count,top=(i+1)*stair.total/stair.count;
 return part('marche-'+stair.side+'-'+i,stair.x,stair.front-(i+.5)*length,stair.width,length,.15,'steel',y+top-.15);
})));
export const LAB_STRUCTURE=Object.freeze([
 part('back',x,z-depth/2,width,.24,ceiling,'concrete'),
 part('side-west',x-width/2,z,.24,depth,ceiling,'concrete'),
 part('side-east',x+width/2,z,.24,depth,ceiling,'concrete'),
 part('front-west',x-4.95,z+depth/2,3.7,.24,ceiling,'concrete'),
 part('front-east',x+4.95,z+depth/2,3.7,.24,ceiling,'concrete'),
 part('lintel',x,z+depth/2,6.2,.25,3.15,'steel',y+ceiling-3.15),
 part('ceiling',x,z,width,depth,.18,'concrete',y+ceiling),
 part('diagnostics',x,z-.66,.70,1.04,1.80,'steel'),
 part('bench',x-6.15,z+.58,.99,2.30,1.02,'steel'),
 part('desk-east',x+6.15,z+.58,.99,2.30,1.02,'steel'),
 ...[-1,1].flatMap(side=>[
  part('passerelle-'+side,x+side*6.01,z-.12,1.30,8.48,.20,'steel',y+4.17),
  part('passerelle-palier-'+side,x+side*5.18,z-3.31,2.96,2.09,.20,'steel',y+4.17),
  part('garde-corps-'+side,x+side*5.36,z+.955,.065,6.36,1.08,'steel',y+4.37),
  part('garde-corps-palier-'+side,x+side*3.70,z-3.31,.065,2.09,1.08,'steel',y+4.37),
  part('garde-corps-extremite-'+side,x+side*6.01,z+4.12,1.30,.065,1.08,'steel',y+4.37)
 ])
]);
const hasDeck=s=>s.id.startsWith('passerelle')||s.id.startsWith('marche');
export const LAB_COLLISIONS=Object.freeze([...LAB_STRUCTURE,...LAB_STEPS].map(s=>Object.freeze({
 id:'m15-blue-lab-'+s.id,kind:s.id==='ceiling'?'toiture':'laboratoire encapsulation',
 x:s.x,z:s.z,y:s.y,hx:s.w/2,hz:s.d/2,height:s.h,navPad:.08,surface:s.kind==='concrete'?'concrete':'metal',
 ...(hasDeck(s)?{walkableSurface:true,groundSurface:true}:{}),
})));
const floors=[...LAB_STRUCTURE.filter(hasDeck),...LAB_STEPS];
export function blueLabSurfaces(px,pz){
 if(Math.abs(px-x)>width/2||Math.abs(pz-z)>depth/2)return [];
 return floors.filter(f=>Math.abs(px-f.x)<=f.w/2+.001&&Math.abs(pz-f.z)<=f.d/2+.001)
  .map(f=>({id:'m15-blue-lab-'+f.id,height:f.y+f.h,surface:'metal'}));
}
