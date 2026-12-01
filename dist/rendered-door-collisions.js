import {orientedSolid} from './world-collision.js';
// The very same kinematics drive the rendered leaves and their solids.
export const doorEase=value=>{const a=Math.max(0,Math.min(1,Number(value)||0));return a*a*(3-2*a);};
export const doorRolling=style=>['sectional','shutter','grille','gate'].includes(style);
export const doorHinged=style=>['fire','wood','vault'].includes(style);
export function rollingPanelPose(base,h,p){
 const radius=.25,arc=Math.PI*radius/2,travel=base+p*(h+arc+.35),u=Math.max(0,travel-(h+.08));
 if(u===0)return {y:travel,z:0,pitch:0};
 const angle=Math.min(Math.PI/2,u/radius);
 return {y:h+.08+radius*Math.sin(angle),z:-radius*(1-Math.cos(angle))-Math.max(0,u-arc),pitch:-angle};
}
export function doorCollisionParts(d,value){
 const p=doorEase(value),w=d.width,h=d.height,style=d.style||'slide',yaw=d.axis==='x'?0:Math.PI/2,c=Math.cos(yaw),s=Math.sin(yaw),x0=d.axis==='x'?d.centre:d.fixed,z0=d.axis==='x'?d.fixed:d.centre,y0=d.y||0;
 const parts=[],meta={door:d.id,renderedDoor:true,doorPassable:value>=.999,surface:'metal',navPad:.12};
 const box=(id,x,y,z,hx,hy,hz,angle=0,pitch=0,frame=false)=>{
   const m=orientedSolid({x:x0+x*c+z*s,y:y0+y,z:z0-x*s+z*c,hx,hy,hz,yaw:yaw+angle,pitch,...meta,id:'rendered-door-'+d.id+'-'+id,kind:frame?'door-frame':'door-leaf'});
   parts.push(m);
 };
 // Narrow jambs and header, not a box filling the opening above the door.
 for(const q of [-1,1]){
   box('jamb-'+q,q*(w/2+.055),h/2,0,.05,(h+.12)/2,.12,0,0,true);
   box('jamb-outer-'+q,q*(w/2+.18),h/2,.015,.07,(h+.22)/2,.15,0,0,true);
 }
 box('header',0,h+.15,0,(w+.56)/2,.15,.17,0,0,true);
 if(doorRolling(style)){
   const n=Math.max(5,Math.min(10,Math.ceil(h/.48))),ph=h/n;
   for(let k=0;k<n;k++){
     const pose=rollingPanelPose((k+.5)*ph,h,p),C=Math.cos(pose.pitch),S=Math.sin(pose.pitch);
     const panel=(name,x,dy,dz,hx,hy,hz)=>box(k+'-'+name,x,pose.y+dy*C-dz*S,pose.z+dy*S+dz*C,hx,hy,hz,0,pose.pitch);
     if(style==='grille'){
       let j=0;for(let x=-w/2+.06;x<w/2;x+=.22)panel('bar-'+j++,x,0,0,.022,ph/2,.022);
     }else panel('skin',0,0,0,(w-.035+.018)/2,(ph-.022+.018)/2,(.075+.018)/2);
     for(const q of [-1,1])panel('rail-'+q,0,-ph/2+.018,q*.05,(w-.08)/2,.014,.014);
   }
 }else{
   const hinged=doorHinged(style),count=hinged?1:2,lw=w/count;
   for(let i=0;i<count;i++){
     const dir=count===1?1:i?1:-1,angle=hinged?-p*Math.PI/2:0,C=Math.cos(angle),S=Math.sin(angle),baseX=hinged?-w/2+C*w/2:dir*w/4+dir*(lw+.15)*p,baseZ=hinged?-S*w/2:0;
     const leaf=(name,x,y,z,hx,hy,hz)=>box(i+'-'+name,baseX+x*C+z*S,h/2+y,baseZ-x*S+z*C,hx,hy,hz,angle);
     if(style==='glass'){
       leaf('glass',0,0,0,(lw-.16)/2,(h-.18)/2,.0175);
       for(const q of [-1,1]){leaf('stile-'+q,q*(lw/2-.04),0,0,.04,h/2,.06);leaf('rail-'+q,0,q*(h/2-.05),0,lw/2,.05,.06);}
     }else{
       const thick=style==='vault'||style==='lock'?.22:.10;
       leaf('skin',0,0,0,(lw-.025+.018)/2,(h-.025+.018)/2,(thick+.018)/2);
       for(const q of [-1,1]){
         leaf('reinforcement-'+q,0,0,q*(thick/2+.02),lw*.78/2,h*.68/2,.0125);
         leaf('panel-'+q,0,0,q*(thick/2+.04),lw*.72/2,h*.62/2,.0125);
         leaf('kickplate-'+q,0,-h*.37,q*(thick/2+.04),lw*.88/2,.075,.015);
       }
     }
   }
 }
 return parts;
}
const snapshots=new WeakMap();
export function renderedDoorSnapshot(doors){
 const ids=[],parts=[],navParts=[],keys=[],navKeys=[];
 for(const [id,d] of doors){
   if(!d.model)continue;const amount=d.model.root.userData.openAmount??d.open??0,open=amount>=.999;
   ids.push(id);keys.push(id+':'+amount);navKeys.push(id+':'+Number(open));
   let cache=snapshots.get(d);if(!cache||cache.amount!==amount){cache={amount,parts:doorCollisionParts(d.d,amount)};snapshots.set(d,cache);}
   parts.push(...cache.parts);
   if(open)navParts.push(...cache.parts);
   else {const g=d.d;navParts.push({kind:'door-navigation-only',door:id,x:g.axis==='x'?g.centre:g.fixed,z:g.axis==='x'?g.fixed:g.centre,y:g.y||0,hx:g.width/2,hz:.08,height:g.height,collisionYaw:g.axis==='x'?0:Math.PI/2,navPad:.2});}
 }
 return {ids,parts,navParts,stamp:keys.join('|'),navStamp:navKeys.join('|')};
}
export function doorwayOccupied(d,actors=[]){
 const x=d.axis==='x'?d.centre:d.fixed,z=d.axis==='x'?d.fixed:d.centre,y=d.y||0;
 return actors.some(a=>{if(!a||a.hp<=0)return false;const r=a.radius||.55,along=d.axis==='x'?Math.abs(a.x-x):Math.abs(a.z-z),cross=d.axis==='x'?Math.abs(a.z-z):Math.abs(a.x-x),feet=a.elevation||0;return along<d.width/2+r&&cross<r+.7&&feet<y+d.height&&feet+(a.bodyHeight||1.8)>y;});
}

// Special chapter doors use the actual world transform of each authored part.
// Dimensions are in local model space, with no navigation padding in the rays.
export function panelSnapshot(entries){
 const ids=[],parts=[],navParts=[],keys=[],navKeys=[];
 for(const e of entries){
  ids.push(e.id);keys.push(e.id+':'+e.amount);navKeys.push(e.id+':'+Number(e.amount>=.999));
  const open=e.amount>=.999;
  for(const [i,p] of e.parts.entries()){
   const b=orientedSolid({...p,id:'rendered-door-'+e.id+'-'+i,door:e.id,renderedDoor:true,doorPassable:open,kind:p.frame?'door-frame':'door-leaf',surface:'metal',navPad:.12});
   parts.push(b);if(open||p.frame)navParts.push(b);
  }
  if(!open)navParts.push({...e.closed,kind:'door-navigation-only',door:e.id,navPad:.12});
 }
 return {ids,parts,navParts,stamp:keys.join('|'),navStamp:navKeys.join('|')};
}
