import {Assembly} from './geo.js';
export function uprisingRoofPlan(r){
 const base=r.height+r.h+.355;
 const shape={
  'sector-3':[[-.48,0],[-.40,1.27],[-.27,2.95],[-.08,4.14],[.10,4.28],[.28,3.54],[.43,1.6],[.48,0]],
  'sector-4':[[-.46,0],[-.39,2.68],[-.20,3.26],[.08,5.08],[.25,4.62],[.40,2.94],[.46,0]],
  'sector-5':[[-.47,0],[-.34,2.67],[-.27,.41],[-.12,2.94],[-.04,.47],[.13,3.22],[.21,.45],[.36,2.72],[.46,0]]
 };
 const depth=r.id==='sector-4'?.37:.46;
 return {profile:shape[r.id].map(([t,y])=>[r.x+t*r.w,base+y]),z1:r.z-r.d*depth,z2:r.z+r.d*depth,base,id:r.id};
}
export function attachUprisingRoofs(T,root,rooms,mats,{compact=false}={}){
 const group=new T.Group();group.name='M17 / abri, relais et gare';root.add(group);
 const model=new Assembly();const slab=new T.BoxGeometry(1,1,1);
 function add(ge,key){model.add(ge,mats[key],undefined,false);ge.dispose();}
 function plate(key,polys){
  const pos=[],uv=[];
  for(const rows of polys)for(const i of rows.length===3?[0,1,2]:[0,1,2,0,2,3]){
   const [x,y,z]=rows[i];pos.push(x,y,z);uv.push((x+z)/2.8+y*.19,y/2.1+z*.35);
  }
  if(!pos.length)return;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(g,key);
 }
 const outcomes=[];
 for(const r of rooms){
  const {id,profile,z1,z2,base}=uprisingRoofPlan(r),surfaces=[],lights=[],ends=[],vent=[];
  for(let i=0;i<profile.length-1;i++){
   const [[a,A],[b,B]]=profile.slice(i,i+2),front=[[a,base,z2],[b,base,z2],[b,B,z2],[a,A,z2]];
   const panel=[[a,A,z1],[a,A,z2],[b,B,z2],[b,B,z1]];
   if(id==='sector-5'&&i%2===1)lights.push(panel);else surfaces.push(panel);
   if(A===base)front.pop();else if(B===base)front.splice(2,1);
   ends.push(front,front.map(([x,y])=>[x,y,z1]).reverse());
   if(id==='sector-4'&&Math.min(A,B)>base+2&&b-a>1.3)for(const s of [-1,1]){
    const z=s>0?z2+.012:z1-.012,y=Math.min(A,B)-.67,length=b-a-.44;
    for(let k=0;k<(compact?2:4);k++){
     const v=y+k*.104,poly=[[a+.22,v,z],[a+.22+length,v,z],[a+.22+length,v+.048,z+s*.108],[a+.22,v+.048,z+s*.108]];
     vent.push(s>0?poly:poly.reverse());
    }
   }
   if(!compact||i%2===0)add(slab.clone().scale(.097,.084,z2-z1+.14).translate(a,A+.037,(z1+z2)/2),'steel');
  }
  plate(id==='sector-3'?'ceramic':id==='sector-4'?'paint':'steel',surfaces);
  plate('concrete',ends);plate('glass',lights);plate('steel',vent);
  outcomes.push({id,panels:surfaces.length+lights.length});
 }
 slab.dispose();model.build(group,{name:group.name});for(const item of model.items)item.geometry.dispose();model.items.length=0;
 return {stats:{rooms:outcomes,batches:group.children.length},dispose(){for(const m of group.children)m.geometry.dispose();group.removeFromParent();}};
}
