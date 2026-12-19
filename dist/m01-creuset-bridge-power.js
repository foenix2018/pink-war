import {buildBridgeLampGeometry} from './m01-creuset-bridge-lamps.js?v=1';

// Select existing railing uprights, keeping the housings outside of the walking lane.
function pickUprights(rails){
 const output=[];
 rails.forEach(([left,right],lane)=>{
  const candidates=[];
  [left,right].forEach((rail,side)=>{
   for(let j=1;j<rail.length;j++){
    const [u,v]=rail[j-1],[U,V]=rail[j],du=U-u,dv=V-v,span=Math.hypot(du,dv),posts=Math.ceil(span/19);
    for(let k=0;k<posts;k++){
     const a=u+du*k/posts,b=v+dv*k/posts;
     if(a>856&&a<1005)candidates.push({u:a,v:b,du,dv,side,lane});
    }
   }
  });
  const targets=lane===1?[866,908,950,992]:[869,906,947,987];
  targets.forEach((u,i)=>{
   const chosen=candidates.filter(p=>p.side===i%2).sort((a,b)=>Math.abs(a.u-u)-Math.abs(b.u-u))[0];
   if(chosen&&!output.includes(chosen))output.push(chosen);
  });
 });
 return output;
}
export function attachBridgePower(T,{low,rooms,wx,wz,m,bridgeRails,bridgeDeckHeight}){
 const points=pickUprights(bridgeRails);
 const {housing,lens}=buildBridgeLampGeometry(T,{low});
 const metal=m.steel.clone();
 metal.color.setHex(0xffffff);metal.vertexColors=Boolean(housing.attributes.color);
 metal.roughness=.68;
 const mellow=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false,vertexColors:Boolean(lens.attributes.color)});
 const holder=new T.InstancedMesh(housing,metal,points.length);
 const diff=new T.InstancedMesh(lens,mellow,points.length);
 holder.name='Passerelles · protections des balises';
 diff.name='Passerelles · diffuseurs des trois hauteurs';
 rooms[5].add(holder,diff);
 const dummy=new T.Object3D();
 points.forEach(({u,v,du,dv,side,lane},i)=>{
  const angle=Math.atan2(du,dv)+(side===0?Math.PI:0);
  // The rear clamps touch the original upright; the lens sits in front of it.
  dummy.position.set(wx(v)-Math.sin(angle)*.10,bridgeDeckHeight(lane,u)+.59,wz(u)-Math.cos(angle)*.10);
  dummy.rotation.y=angle;
  dummy.updateMatrix();
  holder.setMatrixAt(i,dummy.matrix);diff.setMatrixAt(i,dummy.matrix);
 });
 holder.instanceMatrix.needsUpdate=true;diff.instanceMatrix.needsUpdate=true;
 holder.computeBoundingSphere();diff.computeBoundingSphere();
 const off=new T.Color(0x302a2a),on=new T.Color(0xffcc98);
 let mask=-1;
 function set(n){
  const next=(1<<Math.max(0,Math.min(3,n)))-1;
  if(mask===next)return false;
  points.forEach(({lane},i)=>{
   const bit=1<<(2-lane);
   if(mask===-1||((next^mask)&bit))diff.setColorAt(i,next&bit?on:off);
  });
  mask=next;diff.instanceColor.needsUpdate=true;
  return true;
 }
 set(0);
 diff.instanceColor.setUsage(T.DynamicDrawUsage);
 const tris=g=>(g.index?.count??g.attributes.position.count)/3;
 return {draw:2,triangles:(tris(housing)+tris(lens))*points.length,set,
  mask:()=>mask,uploads:()=>diff.instanceColor.version,lamps:points.length};
}
