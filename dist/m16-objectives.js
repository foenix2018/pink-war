export const GATE=Object.freeze({id:'m16-pink-gate',x:-150,y:12,z:79.4,width:5.9,height:3.0,depth:.34});
export const gatePiers=()=>[-1,1].map(q=>({id:GATE.id+'-pier-'+q,kind:'sas PINK',x:GATE.x+q*(GATE.width/2+.24),z:GATE.z,y:GATE.y,hx:.24,hz:.43,height:3.71,navPad:.08}));
export const gatePanel=()=>({id:GATE.id,kind:'sas PINK verrouillé',x:GATE.x,z:GATE.z,y:GATE.y,hx:GATE.width/2,hz:GATE.depth/2,height:GATE.height,navPad:.12});
const distBetween=(x,z,a,b)=>{
 const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));
 return Math.hypot(x-a.x-t*dx,z-a.z-t*dz);
};
export function planStations({interactions,guides,trails,obstacles,ground,chapter=16}){
 const segments=[...guides,...trails.map(r=>r.points.map(([x,z])=>({x,z})))].flatMap(p=>p.slice(1).map((b,i)=>[p[i],b]));
 const stations=[],solids=[];
 const safe=(x,y,z,ring)=>![...obstacles,...solids].some(c=>c.y<y+1.85&&c.y+c.height>y+.10&&Math.hypot(Math.max(0,Math.abs(c.x-x)-c.hx),Math.max(0,Math.abs(c.z-z)-c.hz))<ring);
 for(const it of interactions){
  // The synchronisation is still automatic, but it has a recognisable paired console.
  const tests=[1.55,1.85,2.1,2.35].flatMap(r=>[0,8,2,14,6,10,4,12,1,3,5,7,9,11,13,15].map(i=>{
   const yaw=i*Math.PI/8,dx=Math.sin(yaw),dz=Math.cos(yaw);
   const x=it.x-r*dx,z=it.z-r*dz,y=ground(x,z);
   return {x,z,y,yaw,face:{x:x+dx*1.22,z:z+dz*1.22}};
  }));
  const c=tests.find(({x,z,y,face})=>Math.abs(it.y-y)<.15&&Math.abs(ground(face.x,face.z)-y)<.12&&safe(x,y,z,.54)&&safe(face.x,y,face.z,.53)&&segments.every(([a,b])=>distBetween(x,z,a,b)>1.18));
  if(!c)throw new Error('Station M'+chapter+' sans emplacement : '+it.id);
  stations.push({...it,...c});
  solids.push({id:'m'+chapter+'-console-'+it.id,kind:'console de mission',x:c.x,z:c.z,y:c.y,hx:.31,hz:.34,height:1.75,navPad:.10});
 }
 return {stations,solids};
}
export function usesStation(p,s){
 const dx=p.x-s.x,dz=p.z-s.z;
 return Math.abs(p.elevation-s.y)<1.25&&Math.hypot(dx,dz)<1.95&&dx*Math.sin(s.yaw)+dz*Math.cos(s.yaw)>.19;
}
