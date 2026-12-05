import {ARCHIVES_SKYLIGHTS,ROOMS} from './m01-extension-layout.js';

const SHAPES=Object.freeze({
 registres:{skin:'corrugated',end:'stone',section:[[-1,.05],[-.82,.69],[-.47,1.17],[-.20,1.17],[.06,1.72],[.41,1.67],[.82,.53],[1,.05]]},
 herbiers:{skin:'paintedMetal',end:'stone',section:[[-1,.05],[-.76,.24],[-.39,.67],[-.15,1.03],[.22,1.26],[.55,1.09],[.83,.56],[1,.05]]}
});

export function m01ArchiveWingPlan(rooms=ROOMS){
 const plans=rooms.filter(r=>SHAPES[r.id]).map(room=>{
  const style=SHAPES[room.id],base=room.ceiling+.287,x=(room.x1+room.x2)/2,span=(room.x2-room.x1)*.471;
  return {room,base,skin:style.skin,end:style.end,z1:room.z1+.12,z2:room.z2-.12,
   profile:style.section.map(([u,h])=>[x+u*span,base+h])};
 });
 for(const s of ARCHIVES_SKYLIGHTS)for(const p of plans){
  if(p.profile[0][0]<s.x+s.w/2&&p.profile.at(-1)[0]>s.x-s.w/2&&p.z1<s.z+s.d/2&&p.z2>s.z-s.d/2)throw Error('Écart aux lanternaux');
 }
 return plans;
}

export function attachM01ArchiveWingRoofs(T,{M,add}){
 const plans=m01ArchiveWingPlan();
 let triangles=0;
 for(const {room,base,skin,end,z1,z2,profile} of plans){
  const shape=new T.Shape([[profile[0][0],base],[profile.at(-1)[0],base],...profile.slice().reverse()].map(pt=>new T.Vector2(...pt)));
  const g=new T.ExtrudeGeometry(shape,{depth:z2-z1,steps:1,bevelEnabled:false});
  g.translate(0,0,z1);
  const a=g.attributes.uv;
  for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)/2.45,a.getY(i)/2.45);
  const o=new T.Mesh(g,[M[end],M[skin]]);o.name='N01 / aile des Archives / '+room.label;
  o.receiveShadow=true;o.userData.noWorldShadow=true;add(o);triangles+=g.attributes.position.count/3;
 }
 return {roofs:plans.length,triangles};
}
