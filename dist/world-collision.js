// Physics boxes share a metric footprint. Only collisionYaw (or the rotation
// of a walkable surface) rotates it: visual facing alone does not change it.
export const colliderYaw = b => b.collisionYaw ?? b.surfaceYaw ?? 0;
export const solidCollider = b => !b.noCollision && !b.trigger;

// Composite colliders are unions of authored solids in world coordinates.
// The parent is metadata, NEVER a filled envelope.
export function* solidParts(obstacles){
  for(const b of obstacles||[]){if(!solidCollider(b))continue;
    if(Array.isArray(b.parts))yield* solidParts(b.parts);else yield b;
  }
}
export function orientedSolid({x,y,z,hx,hy,hz,yaw=0,pitch=0,...meta}){
  const c=Math.abs(Math.cos(pitch)),s=Math.abs(Math.sin(pitch)),ey=hy*c+hz*s,ez=hy*s+hz*c;
  return {...meta,x,z,y:y-ey,hx,hz:ez,height:2*ey,collisionYaw:yaw,collisionPitch:pitch,obbCenterY:y,obbHalfY:hy,obbHalfZ:hz};
}
function localOBB(p,b){
  const a=colliderYaw(b),c=Math.cos(a),s=Math.sin(a),q=b.collisionPitch||0,C=Math.cos(q),S=Math.sin(q);
  const x=p.x-b.x,z=p.z-b.z,u=x*c-z*s,v=x*s+z*c,y=p.y-b.obbCenterY;
  return [u,y*C+v*S,-y*S+v*C];
}
function orientedHit(start,end,b){
  const a=localOBB(start,b),d=localOBB(end,b),hs=[b.hx,b.obbHalfY,b.obbHalfZ];let lo=0,hi=1;
  for(let i=0;i<3;i++){const delta=d[i]-a[i],h=hs[i];if(Math.abs(delta)<1e-10){if(Math.abs(a[i])>h)return null;continue;}
    const p=(-h-a[i])/delta,q=(h-a[i])/delta;lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));if(lo>hi)return null;}
  return lo;
}
// The tilt of a rolling door is not an invisible upright wall. Slice its
// local Y/Z rectangle at the actor's real vertical interval.
function horizontalSlice(b,entity){
  if(b.obbHalfY===undefined||!entity)return b;
  const c=Math.cos(b.collisionPitch||0),s=Math.sin(b.collisionPitch||0),poly=[];
  for(const [yy,zz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    const y=yy*b.obbHalfY,z=zz*b.obbHalfZ;poly.push([b.obbCenterY+y*c-z*s,y*s+z*c]);
  }
  const clip=(points,level,above)=>{const out=[];for(let i=0;i<points.length;i++){
    const a=points[i],d=points[(i+1)%points.length],ia=above?a[0]>=level:a[0]<=level,id=above?d[0]>=level:d[0]<=level;
    if(ia)out.push(a);if(ia!==id){const t=(level-a[0])/(d[0]-a[0]);out.push([level,a[1]+(d[1]-a[1])*t]);}
  }return out;};
  const feet=entity.elevation||0,head=feet+(entity.crouched?.95:entity.bodyHeight||1.8);
  const slice=clip(clip(poly,feet+.001,true),head-.001,false);if(!slice.length)return null;
  const lo=Math.min(...slice.map(p=>p[1])),hi=Math.max(...slice.map(p=>p[1])),mid=(lo+hi)/2,yaw=colliderYaw(b);
  return {...b,x:b.x+Math.sin(yaw)*mid,z:b.z+Math.cos(yaw)*mid,hz:(hi-lo)/2};
}
export function expandForBody(b,radius=0,halfHeight=0){
  if(Array.isArray(b.parts))return {...b,hx:b.hx+radius,hz:b.hz+radius,y:(b.y||0)-halfHeight,height:b.height+2*halfHeight,partBounds:false,parts:b.parts.map(p=>expandForBody(p,radius,halfHeight))};
  if(b.obbHalfY!==undefined){const q=b.collisionPitch||0,c=Math.abs(Math.cos(q)),s=Math.abs(Math.sin(q));
    return orientedSolid({...b,x:b.x,y:b.obbCenterY,z:b.z,hx:b.hx+radius,hy:b.obbHalfY+halfHeight*c+radius*s,hz:b.obbHalfZ+radius*c+halfHeight*s,yaw:colliderYaw(b),pitch:q});
  }
  return {...b,hx:b.hx+radius,hz:b.hz+radius,y:(b.y||0)-halfHeight,height:b.height+2*halfHeight};
}
export function nearbyDoorBlocks(obstacles,start,end,distance=3){
  const length=Math.hypot(end.x-start.x,end.y-start.y,end.z-start.z);if(length<.1)return false;
  return obstacles.some(b=>b.door&&!b.doorPassable&&b.kind!=='door-frame'&&(()=>{const t=segmentBox(start,end,b);return t!==null&&t*length<=distance;})());
}


export function footprintContains(b,x,z,padding=0){
  if(!solidCollider(b))return false;
  if(Array.isArray(b.parts))return b.parts.some(p=>footprintContains(p,x,z,padding));
  const dx=x-b.x,dz=z-b.z,yaw=colliderYaw(b),c=Math.cos(yaw),s=Math.sin(yaw);
  if(b.shape==='disc')return dx*dx+dz*dz<(b.hx+padding)**2;
  const u=Math.abs(dx*c-dz*s),v=Math.abs(dx*s+dz*c);
  if(padding<=0)return u<b.hx+padding&&v<b.hz+padding;
  return Math.hypot(Math.max(0,u-b.hx),Math.max(0,v-b.hz))<padding;
}

// First contact along a finite segment. The y range is left in world space.
export function segmentBox(start, end, b) {
  if (!solidCollider(b)) return null;
  if(Array.isArray(b.parts)){if(b.partBounds&&segmentBox(start,end,{...b,parts:undefined})===null)return null;let best=null;for(const p of b.parts){const t=segmentBox(start,end,p);if(t!==null&&(best===null||t<best))best=t;}return best;}
  if(b.obbHalfY!==undefined)return orientedHit(start,end,b);
  let x = start.x - b.x, z = start.z - b.z, dx = end.x - start.x, dz = end.z - start.z;
  const yaw = colliderYaw(b), reach = yaw ? b.hx+b.hz : 0;
  if (Math.min(x,x+dx)>(reach||b.hx)||Math.max(x,x+dx)<-(reach||b.hx)
    ||Math.min(z,z+dz)>(reach||b.hz)||Math.max(z,z+dz)<-(reach||b.hz))return null;
  if (yaw) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    [x,z] = [x*c-z*s,x*s+z*c];
    [dx,dz] = [dx*c-dz*s,dx*s+dz*c];
  }
  const y = b.y || 0, slope=b.slope||0, fromY=start.y-z*slope, toY=end.y-(z+dz)*slope;
  if (Math.max(fromY,toY) < y || Math.min(fromY,toY) > y+b.height) return null;
  let lo = 0, hi = 1;
  const dy=toY-fromY;
  if (Math.abs(dy) >= 1e-10) {
    const a = (y-fromY)/dy, c = (y+b.height-fromY)/dy;
    lo = Math.max(lo, Math.min(a,c)); hi = Math.min(hi, Math.max(a,c));
  }
  if (b.shape === 'disc') {
    const a = dx*dx + dz*dz, edge = x*x + z*z - b.hx*b.hx;
    if (a < 1e-12) return edge <= 0 && lo <= hi ? lo : null;
    const projection = x*dx + z*dz, discriminant = projection*projection - a*edge;
    if (discriminant < 0) return null;
    const span = Math.sqrt(discriminant);
    lo = Math.max(lo, (-projection-span)/a);
    hi = Math.min(hi, (-projection+span)/a);
    return lo <= hi ? lo : null;
  }
  if (Math.abs(dx) < 1e-10) {
    if (Math.abs(x) > b.hx) return null;
  } else {
    const a = (-b.hx-x)/dx, c = (b.hx-x)/dx;
    lo = Math.max(lo, Math.min(a,c)); hi = Math.min(hi, Math.max(a,c));
  }
  if (Math.abs(dz) < 1e-10) {
    if (Math.abs(z) > b.hz) return null;
  } else {
    const a = (-b.hz-z)/dz, c = (b.hz-z)/dz;
    lo = Math.max(lo, Math.min(a,c)); hi = Math.min(hi, Math.max(a,c));
  }
  return lo <= hi ? lo : null;
}

export function collisionNormal(point, b) {
  if(Array.isArray(b.parts)){const hit=b.parts.find(p=>segmentBox(point,point,p)!==null);return hit?collisionNormal(point,hit):{x:0,y:1,z:0};}
  if(b.obbHalfY!==undefined){
    const p=localOBB(point,b),h=[b.hx,b.obbHalfY,b.obbHalfZ],i=[0,1,2].sort((a,c)=>Math.abs(Math.abs(p[a])-h[a])-Math.abs(Math.abs(p[c])-h[c]))[0],n=[0,0,0];n[i]=p[i]<0?-1:1;
    const q=b.collisionPitch||0,y=n[1]*Math.cos(q)-n[2]*Math.sin(q),z=n[1]*Math.sin(q)+n[2]*Math.cos(q),a=colliderYaw(b),c=Math.cos(a),s=Math.sin(a);
    return {x:n[0]*c+z*s,y,z:-n[0]*s+z*c};
  }
  const base = b.y || 0, dx = point.x-b.x, dz = point.z-b.z;
  const yaw = colliderYaw(b), c = Math.cos(yaw), s = Math.sin(yaw);
  const x = dx*c-dz*s, z = dx*s+dz*c;
  let side, normal;
  if (b.shape === 'disc') {
    const r = Math.hypot(dx,dz);
    side = Math.abs(r-b.hx);
    normal = {x:r ? dx/r : 1,y:0,z:r ? dz/r : 0};
  } else if (Math.abs(Math.abs(x)-b.hx) <= Math.abs(Math.abs(z)-b.hz)) {
    side = Math.abs(Math.abs(x)-b.hx);
    const dir = x < 0 ? -1 : 1;
    normal = {x:c*dir,y:0,z:-s*dir};
  } else {
    side = Math.abs(Math.abs(z)-b.hz);
    const dir = z < 0 ? -1 : 1;
    normal = {x:s*dir,y:0,z:c*dir};
  }
  const slope=b.slope||0, y=point.y-base-z*slope;
  const bottom=Math.abs(y),top=Math.abs(y-b.height);
  if(Math.min(bottom,top)>=side)return normal;
  const length=Math.hypot(1,slope),direction=bottom<top?-1:1;
  return {x:-s*slope*direction/length,y:direction/length,z:-c*slope*direction/length};
}

export function bodyOverlapsHeight(entity, b) {
  if(!solidCollider(b))return false;
  if(Array.isArray(b.parts))return b.parts.some(p=>bodyOverlapsHeight(entity,p));
  if(b.obbHalfY!==undefined)return horizontalSlice(b,entity)!==null;
  const feet = entity.elevation || 0, base = colliderBaseAt(b,entity.x,entity.z);
  return feet < base + b.height - .02 && feet + (entity.crouched ? .95 : entity.bodyHeight || 1.8) > base + .001;
}

// Clip a single movement axis so the other axis can still slide along cover.
// An actor touching or spawned inside the expanded footprint may back out
// toward the nearer face, but a movement step never relocates it across a wall.
export function clipWalkAxis(start,end,cross,alongX,radius,b,entity=null){
  if(!solidCollider(b))return end;
  if(Array.isArray(b.parts)){for(const p of solidParts(b.parts))if(!entity||bodyOverlapsHeight(entity,p))end=clipWalkAxis(start,end,cross,alongX,radius,p,entity);return end;}
  b=horizontalSlice(b,entity);if(!b)return end;
  const centre=alongX?b.x:b.z,offset=cross-(alongX?b.z:b.x),yaw=colliderYaw(b),c=Math.cos(yaw),s=Math.sin(yaw);
  let lo=Infinity,hi=-Infinity;
  const include=(a,d)=>{if(a<d){lo=Math.min(lo,a);hi=Math.max(hi,d);}};
  if(b.shape==='disc'){
    const r=b.hx+radius;if(Math.abs(offset)>=r)return end;const edge=Math.sqrt(r*r-offset*offset);include(-edge,edge);
  }else{
    // Line in the rotated rectangle's local plane: two strips and four
    // corner circles form the exact rounded Minkowski footprint of a body.
    const u=alongX?-s*offset:c*offset,v=alongX?c*offset:s*offset,a=alongX?c:-s,d=alongX?s:c;
    const rect=(hx,hz)=>{let l=-Infinity,h=Infinity;for(const [p,q,k] of [[u,a,hx],[v,d,hz]]){
      if(Math.abs(q)<1e-10){if(Math.abs(p)>=k-1e-9)return;continue;}
      const t=(-k-p)/q,j=(k-p)/q;l=Math.max(l,Math.min(t,j));h=Math.min(h,Math.max(t,j));if(l>=h)return;
    }include(l,h);};
    rect(b.hx+radius,b.hz);rect(b.hx,b.hz+radius);
    if(radius>0)for(const x of [-b.hx,b.hx])for(const z of [-b.hz,b.hz]){
      const U=u-x,V=v-z,projection=U*a+V*d,disc=projection*projection-(U*U+V*V-radius*radius);
      if(disc>0){const edge=Math.sqrt(disc);include(-projection-edge,-projection+edge);}
    }
  }
  if(lo>=hi)return end;
  lo+=centre;hi+=centre;
  if(end>start){if(start<=lo)return Math.min(end,lo);if(start<(lo+hi)*.5)return start;}
  else if(end<start){if(start>=hi)return Math.max(end,hi);if(start>(lo+hi)*.5&&start<hi)return start;}
  return end;
}

export function exposedImpact(game,start,end,t,center) {
  return !game.blocked(center,{
    x:start.x+(end.x-start.x)*t,
    y:start.y+(end.y-start.y)*t,
    z:start.z+(end.z-start.z)*t,
  });
}

export function colliderBaseAt(b,x,z) {
  if(!b.slope)return b.y||0;
  const yaw=colliderYaw(b);
  return (b.y||0)+((x-b.x)*Math.sin(yaw)+(z-b.z)*Math.cos(yaw))*b.slope;
}

export function slabCollision(x,z,y,hx,hz,height,extra={}) {
  return {kind:'dalle',x,z,y:y-height,hx,hz,height,walkableSurface:true,surface:'concrete',...extra};
}

export function rampCollision(a,b,halfWidth,thickness=.24) {
  const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
  return slabCollision((a[0]+b[0])/2,(a[2]+b[2])/2,(a[1]+b[1])/2,halfWidth,length/2,thickness,
    {kind:'rampe solide',collisionYaw:Math.atan2(dx,dz),slope:(b[1]-a[1])/length,surface:'metal'});
}

export function railCollision(a,b,height=1.14) {
  const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
  return {kind:'garde-corps',x:(a[0]+b[0])/2,z:(a[2]+b[2])/2,y:(a[1]+b[1])/2,
    hx:.13,hz:length/2+.025,height,slope:(b[1]-a[1])/length,
    collisionYaw:Math.atan2(dx,dz),surface:'metal',navPad:.2};
}

// Visit each boundary of the mesh's X/Z grid, including its triangle
// diagonals. Height is affine between boundaries, so an intervening ridge
// cannot be skipped even when both endpoints are in the air.
export function heightfieldHit(start,end,height,{min,step}) {
  if(!Number.isFinite(start.x)||!Number.isFinite(start.y)||!Number.isFinite(start.z)
    ||!Number.isFinite(end.x)||!Number.isFinite(end.y)||!Number.isFinite(end.z))return null;
  const dx=end.x-start.x,dz=end.z-start.z,dy=end.y-start.y;
  const nextGridLine=(at,d,origin)=>{
    if(Math.abs(d)<1e-9)return Infinity;
    const cell=(at-origin)/step;
    const boundary=(d>0?Math.floor(cell+1e-9)+1:Math.ceil(cell-1e-9)-1)*step+origin;
    return (boundary-at)/d;
  };
  let x=nextGridLine(start.x,dx,min),z=nextGridLine(start.z,dz,min);
  let diagonal=nextGridLine(start.x+start.z,dx+dz,2*min);
  const stepX=step/Math.abs(dx),stepZ=step/Math.abs(dz),stepDiagonal=step/Math.abs(dx+dz);
  let previous=0,gap=start.y-height(start.x,start.z)+.0001;
  if(gap<0)return 0;
  for(;;){
    const t=Math.min(1,x,z,diagonal);
    const nextGap=start.y+dy*t-height(start.x+dx*t,start.z+dz*t)+.0001;
    if(nextGap<0)return previous+(t-previous)*gap/(gap-nextGap);
    if(t===1)return null;
    if(x<=t+1e-9)x+=stepX;
    if(z<=t+1e-9)z+=stepZ;
    if(diagonal<=t+1e-9)diagonal+=stepDiagonal;
    previous=t;gap=nextGap;
  }
}

export function vehicleFootprintHits(body,b){
 if(!solidCollider(b)||b.walkableSurface)return false;
 if(Array.isArray(b.parts))return b.parts.some(p=>vehicleFootprintHits(body,p));
 const actor={x:body.x,z:body.z,elevation:body.y||0,bodyHeight:body.height};
 if(!bodyOverlapsHeight(actor,b))return false;
 b=horizontalSlice(b,actor);if(!b)return false;
 const a=colliderYaw(body),q=colliderYaw(b),A=[[Math.cos(a),-Math.sin(a)],[Math.sin(a),Math.cos(a)]],B=[[Math.cos(q),-Math.sin(q)],[Math.sin(q),Math.cos(q)]],dx=b.x-body.x,dz=b.z-body.z;
 if(b.shape==='disc'){const u=Math.abs(dx*A[0][0]+dz*A[0][1]),v=Math.abs(dx*A[1][0]+dz*A[1][1]);return Math.hypot(Math.max(0,u-body.hx),Math.max(0,v-body.hz))<b.hx;}
 const projection=(axes,sizes,axis)=>axes.reduce((v,p,i)=>v+sizes[i]*Math.abs(p[0]*axis[0]+p[1]*axis[1]),0);
 return [...A,...B].every(axis=>Math.abs(dx*axis[0]+dz*axis[1])<projection(A,[body.hx,body.hz],axis)+projection(B,[b.hx,b.hz],axis));
}
