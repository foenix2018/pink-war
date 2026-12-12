import {automaticStage} from './campaign-zone-progression.js';
import {objectiveKind} from './physical-objectives.js';
import {segmentBox,solidCollider,footprintContains,colliderBaseAt} from './world-collision.js';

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
 // Consider the actual back plate, not an axis-aligned point near a wall.
 // Three horizontal probes require enough continuous material for its fasteners.
 const supportAt=({x,y,z,dx,dz})=>{
  const targets=obstacles.filter(c=>solidCollider(c)&&!c.slope&&c.height>=1.55&&
   !/rail|garde|tree|arbre|gate-closed|chapter-door/.test(c.kind||'')&&
   Math.abs(c.x-x)<c.hx+1.25&&Math.abs(c.z-z)<c.hz+1.25&&c.y<=y+.94&&c.y+c.height>=y+1.43);
  for(const body of targets){
   const gaps=[-.225,0,.225].map(s=>{
    const a={x:x+dz*s,y:y+1.15,z:z-dx*s},b={x:a.x-dx*.37,y:a.y,z:a.z-dz*.37};
    return segmentBox(a,b,body);
   });
   if(gaps.every(t=>t!==null&&t>=.60)&&Math.max(...gaps)-Math.min(...gaps)<.13)return body;
  }
  return null;
 };
 const clearBody=(x,y,z,ring)=>![...obstacles,...solids].some(c=>{
  const low=colliderBaseAt(c,x,z);
  return solidCollider(c)&&low<y+1.78&&low+c.height>y+.16&&footprintContains(c,x,z,ring);
 });
 const safe=(x,y,z,ring)=>![...obstacles,...solids].some(c=>c.y<y+1.85&&c.y+c.height>y+.10&&Math.hypot(Math.max(0,Math.abs(c.x-x)-c.hx),Math.max(0,Math.abs(c.z-z)-c.hz))<ring);
 for(const it of interactions){
  if(automaticStage(chapter,it.id)){stations.push({...it,automatic:true,face:{x:it.x,z:it.z},yaw:0});continue;}
  // The synchronisation is still automatic, but it has a recognisable paired console.
  const angles=[0,8,2,14,6,10,4,12,1,3,5,7,9,11,13,15];
  const candidate=(x,z,i)=>{
   const yaw=i*Math.PI/8,dx=Math.sin(yaw),dz=Math.cos(yaw),y=ground(x,z);
   return {x,z,y,yaw,dx,dz,face:{x:x+dx*1.22,z:z+dz*1.22}};
  };
  const tests=[1.55,1.85,2.1,2.35].flatMap(r=>angles.map(i=>candidate(it.x-r*Math.sin(i*Math.PI/8),it.z-r*Math.cos(i*Math.PI/8),i)));
  // Leave the waypoint and checkpoint in place. Choose a wall or machine with
  // a clear same-height operator position, preferably close to the route.
  let mounted=null;
  if(it.mountAgainst||['breaker','valve'].includes(objectiveKind(it))){
   const nearby=obstacles.filter(o=>(!it.mountAgainst||o.kind===it.mountAgainst.kind&&Math.abs(o.x-it.mountAgainst.x)<.03)&&solidCollider(o)&&!o.slope&&o.height>=1.55&&
    !/rail|garde|tree|arbre|gate-closed|chapter-door/.test(o.kind||'')&&o.y<=it.y+.94&&o.y+o.height>=it.y+1.43&&
    Math.hypot(Math.max(0,Math.abs(o.x-it.x)-o.hx),Math.max(0,Math.abs(o.z-it.z)-o.hz))<8.9);
   const options=[];
   for(const body of nearby){
    const theta=body.collisionYaw??body.surfaceYaw??0,c=Math.cos(theta),s=Math.sin(theta);
    for(const [u,v,w] of [[1,0,body.hz],[-1,0,body.hz],[0,1,body.hx],[0,-1,body.hx]]){
     const edge=u?body.hx:body.hz,along=Math.max(0,w-.32);
     for(const slip of [-along,-along/2,0,along/2,along]){
      const lx=u*(edge+.297)+v*slip,lz=v*(edge+.297)+u*slip;
      const x=body.x+lx*c+lz*s,z=body.z-lx*s+lz*c,y=ground(x,z);
      const dx=u*c+v*s,dz=v*c-u*s,yaw=Math.atan2(dx,dz),face={x:x+dx*1.22,z:z+dz*1.22};
      const d=Math.hypot(x-it.x,z-it.z);
      if(d>8.9||(it.mountAgainst&&dx*it.mountAgainst.dx+dz*it.mountAgainst.dz<.99)||Math.abs(it.y-y)>.14||Math.abs(ground(face.x,face.z)-y)>.12||
        segments.some(([a,b])=>distBetween(x,z,a,b)<1.36)||
        !clearBody(x,y,z,.14)||!clearBody(face.x,y,face.z,.53)||!clearBody(x+dx*.69,y,z+dz*.69,.28)||
        !supportAt({x,y,z,dx,dz}))continue;
      options.push({x,y,z,dx,dz,yaw,face,mount:'wall',d});
     }
    }
   }
   options.sort((a,b)=>it.mountAgainst?Math.abs(a.z-it.mountAgainst.z)-Math.abs(b.z-it.mountAgainst.z):a.d-b.d);mounted=options[0];
  }
  const c=mounted||(!it.mountAgainst&&tests.find(({x,z,y,face})=>Math.abs(it.y-y)<.15&&Math.abs(ground(face.x,face.z)-y)<.12&&safe(x,y,z,.54)&&safe(face.x,y,face.z,.53)&&segments.every(([a,b])=>distBetween(x,z,a,b)>1.18)));
  if(!c)throw new Error('Station M'+chapter+' sans emplacement : '+it.id);
  stations.push({...it,...c});
  const id='m'+chapter+'-console-'+it.id;
  solids.push(c.mount?{id,kind:'commande murale',x:c.x+c.dx*.045,z:c.z+c.dz*.045,y:c.y+.88,hx:.32,hz:.225,
   collisionYaw:c.yaw,height:.64,navPad:.07}:{id,kind:'console de mission',x:c.x,z:c.z,y:c.y,hx:.31,hz:.34,height:1.75,navPad:.10});
 }
 return {stations,solids};
}
export function usesStation(p,s){
 const dx=p.x-s.x,dz=p.z-s.z;
 return Math.abs(p.elevation-s.y)<1.25&&Math.hypot(dx,dz)<1.95&&dx*Math.sin(s.yaw)+dz*Math.cos(s.yaw)>.19;
}
