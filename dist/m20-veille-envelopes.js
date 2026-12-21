import {loadWatchRoofSkins} from './m20-watch-roof-skins.js?v=blender-enveloppes-1';
import {Assembly} from './geo.js';
export function lastWatchRoof(r){
 const id=Number(r.id.split('-')[1]),base=r.height+r.h+.496;
 const forms={
  1:[[-.47,0],[-.31,1.63],[-.23,1.86],[.04,3.8],[.31,2.50],[.46,0]],
  2:[[-.46,0],[-.34,2.55],[-.16,2.75],[-.05,1.51],[.17,2.91],[.36,2.36],[.46,0]],
  4:[[-.43,0],[-.275,1.85],[-.14,2.20],[.16,2.21],[.30,1.16],[.43,0]],
  5:[[-.44,0],[-.34,2.41],[-.16,3.48],[.05,3.79],[.22,3.03],[.36,1.46],[.44,0]],
 };
 if(!forms[id])return null;
 return {id,base,z1:r.z-r.d*.445,z2:r.z+r.d*.445,points:forms[id].map(([u,Y])=>[r.x+u*r.w,base+Y])};
}
export function attachLastWatchRoofs(T,root,rooms,mats,{compact=false,loader=null}={}){
 const group=new T.Group();group.name='M20 / architecture de la Dernière Veille';root.add(group);
 const model=new Assembly();const parts=new Map(),plain=new T.BoxGeometry(1,1,1);
 function patch(m,Q){
  if(!parts.has(m))parts.set(m,[]);
  for(const i of Q.length===3?[0,1,2]:[0,1,2,0,2,3])parts.get(m).push(...Q[i]);
 }
 const sectors=[];
 for(const r of rooms){
  const plan=lastWatchRoof(r);if(!plan)continue;
  const {id,points,z1,z2,base}=plan;sectors.push(id);
  for(let i=0;i<points.length-1;i++){
   const [[a,A],[b,B]]=points.slice(i,i+2),front=[[a,base,z2],[b,base,z2],[b,B,z2],[a,A,z2]];
   const mat=id===4?'ivory':id===5?'aegis':'steel';
   patch(mat,[[a,A,z1],[a,A,z2],[b,B,z2],[b,B,z1]]);
   if(A===base)front.pop();else if(B===base)front.splice(2,1);
   patch('dark',front);patch('dark',front.map(([x,y])=>[x,y,z1]).reverse());
   if(!compact||i%2===0){
    const g=plain.clone().scale(.10,.095,z2-z1+.12).translate(a,A+.043,(z1+z2)/2);
    model.add(g,mats.steel,undefined,false);g.dispose();
   }
   if(id===5&&Math.min(A,B)>base+2.35){
    for(const s of [-1,1]){
     const z=s>0?z2:z1,y=Math.min(A,B)-.67,r=[ [a+.24,y,z+s*.018],[b-.24,y,z+s*.018],[b-.24,y+.19,z+s*.056],[a+.24,y+.19,z+s*.056] ];
     patch('warm',s>0?r:r.reverse()); // no projected light, no gameplay glow or sound.
    }
   }
  }
 }
 plain.dispose();
 for(const [m,p] of parts){
  const u=[],g=new T.BufferGeometry();
  for(let i=0;i<p.length;i+=3)u.push((p[i]+p[i+2])/2.3,p[i+1]/2.2);
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();
  model.add(g,mats[m],undefined,false);g.dispose();
 }
 model.build(group,{name:group.name});for(const item of model.items)item.geometry.dispose();model.items.length=0;
 const kit=loader?loadWatchRoofSkins(root,group,loader):null;
 return {ready:kit?.ready,loaded:()=>!!kit?.loaded(),stats:{sectors,batches:group.children.length},
  dispose(){kit?.dispose();for(const m of group.children)m.geometry.dispose();group.removeFromParent();}};
}
