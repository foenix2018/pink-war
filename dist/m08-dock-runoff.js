import {QUAY_POOL_MARKS} from './m08-quay-apron.js?v=1';
export const QUAI_DRAINS=Object.freeze([[10,49],[17,74],[65,47],[80,77]].map(p=>Object.freeze(p)));
export function runoffRipple(index,time,reduced) {
 const a=reduced ? .31+(index%3)*.17 : ((time*.71+index*.417)%1+1)%1;
 return {radius:.10+.315*a, lateral:(index%3-1)*.52,scale:.48};
}
export function attachDockRunoff(T,root,{low}){
 const group=new T.Group();group.name='M08 / ruissellement du quai';root.add(group);
 const p=new T.Object3D(),g=new T.RingGeometry(.87,1,8,1,.20,4.82);g.rotateX(-Math.PI/2);
 const material=new T.MeshBasicMaterial({color:0xbacbe5,transparent:true,opacity:.30,depthWrite:false,toneMapped:false});
 const per=low?3:5,poolPer=low?1:2,maximum=QUAI_DRAINS.length*per+QUAY_POOL_MARKS.length*poolPer,m=new T.InstancedMesh(g,material,maximum);group.add(m);m.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const rim=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0x5d6570,roughness:.65,metalness:.61}),QUAI_DRAINS.length*4);
 for(const [i,[x,z]] of QUAI_DRAINS.entries())for(let j=0;j<4;j++){
  const side=j%2===0?-1:1,span=j<2;
  p.position.set(span?x:x+side*1.35,.007,span?z+side*.242:z);
  p.scale.set(span?2.75:.04,.013,span?.035:.45);p.updateMatrix();rim.setMatrixAt(i*4+j,p.matrix);
 }
 rim.computeBoundingSphere();group.add(rim);
 function update(t,eye){
  let visible=0;
  for(const [i,[x,z]] of QUAI_DRAINS.entries()){
   if(!eye||Math.hypot(eye.x-x,eye.z-z)>24)continue;
   for(let j=0;j<per;j++){
    const a=runoffRipple(i*per+j,t,!!motion?.matches);
    p.position.set(x+a.lateral,.022,z+(.30+(j%2)*.08)*(i%2?-1:1));p.rotation.y=j*.85;
    p.scale.set(a.radius,1,a.radius*a.scale);p.updateMatrix();m.setMatrixAt(visible++,p.matrix);
   }
  }
  for(const [i,s] of QUAY_POOL_MARKS.entries()){
   if(!eye||Math.hypot(s.x-eye.x,s.z-eye.z)>17.4)continue;
   for(let j=0;j<poolPer;j++){
    const a=runoffRipple(i*poolPer+j+35,t*1.14,!!motion?.matches);
    p.position.set(s.x+(j-.48)*s.r*.30,.033,s.z+(i%2?.032:-.029));
    p.rotation.y=(i*1.4+j*.88)%6.28;
    const r=Math.min(s.d*.74,a.radius*.71);
    p.scale.set(r,1,r*a.scale);p.updateMatrix();m.setMatrixAt(visible++,p.matrix);
   }
  }
  m.count=visible;m.visible=visible>0;m.instanceMatrix.needsUpdate=true;if(visible)m.computeBoundingSphere();
 }
 return {update,stats:()=>({sources:QUAI_DRAINS.length,activeRipples:m.count,poolSources:QUAY_POOL_MARKS.length,maximumRipples:maximum,maximumDrawCalls:2})};
}
