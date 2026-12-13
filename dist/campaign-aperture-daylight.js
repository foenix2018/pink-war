import {attachApertureDaylight} from './aperture-daylight.js';
const midpoint=points=>[0,1,2].map(i=>points.reduce((s,p)=>s+p[i],0)/points.length);
const normalized=v=>{const d=Math.hypot(...v);return v.map(x=>x/d);};
// In Three.js the target is not necessarily the origin. Read the actual
// emitter-to-target axis, so translating a directional shadow rig does not rotate it.
export function directionToSun(light){
 const a=light.position,b=light.target?.position??{x:0,y:0,z:0};
 return [a.x-b.x,a.y-b.y,a.z-b.z];
}
export function projectedPane(source,sun,receiver){
 const [sx,sy,sz]=sun;
 if(sy<=0||source.some(p=>p[1]<=receiver))return null;
 return {source,footprint:source.map(([x,y,z])=>{const t=(y-receiver)/sy;return [x-sx*t,receiver,z-sz*t];})};
}
function bounds(o){
 const x=o.x,z=o.z,y=o.y??0,hx=o.hx??o.w/2,hz=o.hz??o.d/2,h=o.height??o.h;
 if(o.trigger||![x,y,z,hx,hz,h].every(Number.isFinite)||h<=0)return null;
 return {lo:[x-hx,y,z-hz],hi:[x+hx,y+h,z+hz]};
}
const compile=blockers=>blockers.map(o=>o.lo?o:bounds(o)).filter(Boolean);
function segmentHits(a,b,box){
 if(!box)return false;
 const {lo,hi}=box;
 let first=0,last=1;
 for(let i=0;i<3;i++){
  const d=b[i]-a[i];
  if(Math.abs(d)<1e-8){if(a[i]<lo[i]||a[i]>hi[i])return false;continue;}
  const t=(lo[i]-a[i])/d,u=(hi[i]-a[i])/d;
  first=Math.max(first,Math.min(t,u));last=Math.min(last,Math.max(t,u));
  if(last<first)return false;
 }
 return last>.0001&&first<.9999;
}
export function daylightBoxHits(a,b,o){return segmentHits(a,b,o.lo?o:bounds(o));}
export function clearAperture(pane,sun,blockers,area,normal=[0,1,0]){
 const middle=midpoint(pane.source),aim=midpoint(pane.footprint),dir=normalized(sun);
 for(const p of pane.footprint)if(p[0]<area.x1+.1||p[0]>area.x2-.1||p[2]<area.z1+.1||p[2]>area.z2-.1)return false;
 return pane.source.every((p,i)=>{
  const a=p.map((v,j)=>.78*v+.22*middle[j]),b=pane.footprint[i].map((v,j)=>.78*v+.22*aim[j]);
  const start=a.map((v,j)=>v+dir[j]*8),stop=b.map((v,j)=>v+normal[j]*.045);
  return !blockers.some(o=>daylightBoxHits(start,stop,o));
 });
}
export function planFoundryDaylight(areas,roofSpans,sun,blockers){
 blockers=compile(blockers);
 const result=[];
 for(const a of areas){
  if(!a.roof||a.id==='cabine')continue;
  for(const {slot} of roofSpans(a)){
   if(!slot||slot[1]-slot[0]<2.1)continue;
   const sourceY=a.roof-.065,z0=slot[0]+.22,z1=slot[1]-.22;
   let selected=null;
   // Stay between actual purlins and never send a volume through a storage
   // rack, raised floor, closed annex, or the adjacent roof.
   for(let x=a.x1+5;x<a.x2-4;x+=3.5){
    const candidates=[[-1.85,-.13],[.13,1.85]].map(([l,r])=>projectedPane(
      [[x+l,sourceY,z0],[x+r,sourceY,z0],[x+r,sourceY,z1],[x+l,sourceY,z1]],sun,.041));
    const panes=candidates.filter(p=>p&&clearAperture(p,sun,blockers,a));
    if(panes.length&&(selected===null||panes.length>selected.length)){selected=panes;if(panes.length===2)break;}
   }
   if(selected)result.push({currentArea:a.id,panes:selected,p:midpoint(selected.flatMap(p=>p.footprint))});
  }
 }
 return result;
}
export function mountDaylightBays(T,root,bays,{low=false,sunDirection,dustStrength,groundStrength,name,radius=30,maxActive=2}={}){
 const mounted=new Map();let active=[];
 function update(camera){
  const pos=camera.position;
  const near=bays.map((b,i)=>({i,b,d:Math.hypot(pos.x-b.p[0],pos.z-b.p[2])}))
   .filter(({b,d})=>d<radius&&pos.y<b.p[1]+21).sort((a,b)=>a.d-b.d).slice(0,maxActive);
  for(const i of active)if(!near.some(n=>n.i===i))mounted.get(i).group.visible=false;
  for(const [i,fx] of mounted){
   const b=bays[i];
   if(!near.some(n=>n.i===i)&&Math.hypot(pos.x-b.p[0],pos.z-b.p[2])>radius+14){fx.dispose();mounted.delete(i);}
  }
  active=near.map(({i,b})=>{
   if(!mounted.has(i))mounted.set(i,attachApertureDaylight(T,root,{low,panes:b.panes,sunDirection,dustStrength,groundStrength,name}));
   const fx=mounted.get(i);fx.group.visible=true;fx.update(camera);return i;
  });
 }
 return {update,stats:()=>({bays:bays.length,active:active.length}),dispose(){for(const fx of mounted.values())fx.dispose();mounted.clear();active=[];}};
}

export function planJanusDaylight(j,sun,blockers){
 blockers=compile(blockers);
 const result=[],ridge=j.x+.42,edgeY=8.40,peak=12.02;
 const span=(j.zFront-j.zBack)/8,area={x1:j.xLeft,x2:j.xRight,z1:j.zBack,z2:j.zFront};
 const slope=x=>edgeY+(peak-edgeY)*(x-j.xLeft)/(ridge-j.xLeft)-.045;
 // Morning light in this chapter is low along the long axis. If it reaches
 // the masonry before the floor, project onto the real back wall instead.
 const rearZ=j.zBack+.151;
 function rearReceiver(source){
  if(sun[2]<=0)return null;
  const footprint=source.map(p=>{const t=(p[2]-rearZ)/sun[2];return [p[0]-sun[0]*t,p[1]-sun[1]*t,rearZ];});
  if(footprint.some(q=>q[0]>7.86||q[0]<j.xLeft+.22||q[1]<.28||q[1]>8.08))return null;
  const p={source,footprint};
  return clearAperture(p,sun,blockers,area,[0,0,1])?p:null;
 }
 for(let i=0;i<8;i++){
  const z=j.zBack+i*span+.22,zz=z+span-.44;
  const panes=[[.39,.60],[.72,.92]].map(([u,v])=>{
   const x=j.xLeft+(ridge-j.xLeft)*u,xx=j.xLeft+(ridge-j.xLeft)*v;
   const source=[[x,slope(x),z],[xx,slope(xx),z],[xx,slope(xx),zz],[x,slope(x),zz]];
   const floor=projectedPane(source,sun,.020);
   return floor&&clearAperture(floor,sun,blockers,area)?floor:rearReceiver(source);
  }).filter(Boolean);
  if(panes.length)result.push({panes,p:midpoint(panes.flatMap(p=>p.footprint))});
 }
 return result;
}

export function planNorthlights(room,roofPlan,lantern,sun,blockers){
 blockers=compile(blockers);
 const result=[];
 for(const window of roofPlan(room).panes){
  const {eave,top,ridge}=lantern(room,window),base=window.z1,z=base+(ridge-base)*.69,zz=ridge-.13;
  const slope=v=>eave+(top-eave)*(v-base)/(ridge-base)-.026;
  const panes=[];
  for(let x=window.x1+2.2;x<window.x2-3;x+=5){
   const xx=x+2.7;
   const candidate=projectedPane([[x,slope(z),z],[xx,slope(z),z],[xx,slope(zz),zz],[x,slope(zz),zz]],sun,.026);
   if(candidate&&clearAperture(candidate,sun,blockers,room))panes.push(candidate);
  }
  for(const p of panes)result.push({panes:[p],p:midpoint(p.footprint)});
 }
 return result;
}

export function planMemoryDaylight(room,roofPlan,sun,blockers){
 blockers=compile(blockers);
 const result=[],{profile,steps}=roofPlan(room);
 const area={x1:room.x-room.w/2,x2:room.x+room.w/2,z1:steps[0],z2:steps.at(-1)};
 for(let i=0;i<steps.length-1;i++){
  const z=steps[i]+.30,zz=steps[i+1]-.30;
  const panes=[3,4].map(j=>{
   const a=profile[j],b=profile[j+1];
   const cut=f=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f-.057];
   const lo=cut(.12),hi=cut(.88);
   return projectedPane([[...lo,z],[...hi,z],[...hi,zz],[...lo,zz]],sun,room.height+.075);
  }).filter(p=>p&&clearAperture(p,sun,blockers,area));
  if(panes.length)result.push({panes,p:midpoint(panes.flatMap(p=>p.footprint))});
 }
 return result;
}
export function planGardenDaylight(platforms,sun,blockers){
 blockers=compile(blockers);
 const result=[],tau=2*Math.PI;
 for(const p of platforms.filter(p=>['research','pavilion','core'].includes(p.id))){
  const core=p.id==='core',rx=p.r*(core?.98:.83),rz=p.r*(core?.98:.70),cy=core?p.z:p.z-3;
  const h=core?43:p.r*.65,cols=core?36:22,rows=core?12:8;
  const point=(j,k)=>{const a=j*Math.PI/(2*rows),b=k*tau/cols;
   return [p.x+rx*Math.cos(a)*Math.cos(b),p.y+h*Math.sin(a)-.06,cy+rz*Math.cos(a)*Math.sin(b)];
  };
  const area={x1:p.x-p.r,x2:p.x+p.r,z1:p.z-p.r,z2:p.z+p.r};
  const daylight=[];
  for(let j=2;j<rows-2;j++)for(let k=0;k<cols;k++){
   if(!core&&j===3&&(k<2||k>=9&&k<12||k>=19&&k<21))continue; // real louvres
   const m=point(j+.5,k+.5),nx=(m[0]-p.x)/rx**2,ny=(m[1]-p.y)/h**2,nz=(m[2]-cy)/rz**2;
   if(nx*sun[0]+ny*sun[1]+nz*sun[2]<=0)continue; // far side faces away from the sky source
   const source=[point(j+.12,k+.11),point(j+.88,k+.11),point(j+.88,k+.89),point(j+.12,k+.89)];
   const pane=projectedPane(source,sun,p.y+.065);
   if(pane&&!pane.footprint.some(q=>Math.hypot((q[0]-p.x)/rx,(q[2]-cy)/rz)>.91)&&clearAperture(pane,sun,blockers,area)){
    daylight.push({panes:[pane],p:midpoint(pane.footprint)});
   }
  }
  // Restrict openings to a few clearly separated walkable receivers, not
  // a carpet of projected cells on every surface of the dome.
  const selected=[];
  for(const a of daylight.sort((a,b)=>Math.hypot(a.p[0]-p.x,a.p[2]-p.z)-Math.hypot(b.p[0]-p.x,b.p[2]-p.z))){
   if(selected.every(b=>Math.hypot(a.p[0]-b.p[0],a.p[2]-b.p[2])>4)){selected.push(a);if(selected.length===4)break;}
  }
  result.push(...selected.map(x=>({...x,currentArea:p.id})));
 }
 return result;
}
