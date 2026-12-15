// Physics boxes share a metric footprint. Only collisionYaw (or the rotation
// of a walkable surface) rotates it: visual facing alone does not change it.
export const colliderYaw = b => b.collisionYaw ?? b.surfaceYaw ?? 0;
export const solidCollider = b => !b.noCollision && !b.trigger;

export function worldAxisLimits(bounds,axis,radius=0,fallback=null,extent=99){
  const suffix=axis.toUpperCase();
  const low=bounds?.['min'+suffix]??bounds?.min??fallback?.['min'+suffix]??fallback?.min??-extent;
  const high=bounds?.['max'+suffix]??bounds?.max??fallback?.['max'+suffix]??fallback?.max??extent;
  const pad=Math.min(Math.max(0,radius),Math.max(0,(high-low)*.5));
  return [low+pad,high-pad];
}

export function footprintContains(b, x, z, padding = 0) {
  const dx = x - b.x, dz = z - b.z;
  const hx = b.hx + padding, hz = b.hz + padding;
  if (b.shape === 'disc') return dx * dx + dz * dz < hx * hx;
  const yaw = colliderYaw(b);
  if (!yaw) return Math.abs(dx) < hx && Math.abs(dz) < hz;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return Math.abs(dx * c - dz * s) < hx && Math.abs(dx * s + dz * c) < hz;
}

// First contact along a finite segment. The y range is left in world space.
export function segmentBox(start, end, b) {
  if (!solidCollider(b)) return null;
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

// Finite circular tube, including its end caps. Clip the segment along
// the axis, then solve the radial quadratic in the plane normal to it.
export function segmentShotTube(from,to,part) {
 const [ax,ay,az]=part.a,[bx,by,bz]=part.b;
 const length=Math.hypot(bx-ax,by-ay,bz-az);
 if(length<1e-8)return null;
 const ux=(bx-ax)/length,uy=(by-ay)/length,uz=(bz-az)/length;
 const sx=from.x-ax,sy=from.y-ay,sz=from.z-az,dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z;
 const sq=sx*ux+sy*uy+sz*uz,dq=dx*ux+dy*uy+dz*uz;
 let lo=0,hi=1;
 if(Math.abs(dq)<1e-10){if(sq<0||sq>length)return null;}
 else {
  const x=-sq/dq,y=(length-sq)/dq;lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));
 }
 if(lo>hi)return null;
 const rx=sx-sq*ux,ry=sy-sq*uy,rz=sz-sq*uz,vx=dx-dq*ux,vy=dy-dq*uy,vz=dz-dq*uz;
 const a=vx*vx+vy*vy+vz*vz,b=rx*vx+ry*vy+rz*vz,c=rx*rx+ry*ry+rz*rz-part.r*part.r;
 if(a<1e-12)return c<=0?lo:null;
 const disc=b*b-a*c;if(disc<0)return null;
 const span=Math.sqrt(disc);
 lo=Math.max(lo,(-b-span)/a);hi=Math.min(hi,(-b+span)/a);
 return lo<=hi?lo:null;
}
// The render beam is a square box rotated from +Y to the segment axis.
export function makeShotBeam(a,b,width,surface='metal') {
 const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,z=(a[2]+b[2])/2;
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],length=Math.hypot(dx,dy,dz);
 const u=dx/length,v=dy/length,w=dz/length;
 const q=1+v;
 const axes=q<1e-8?[[-1,0,0],[0,-1,0],[0,0,1]]:[
  [1-u*u/q,-u,-u*w/q],
  [u,v,w],
  [-u*w/q,-w,1-w*w/q]
 ];
 return {x,y,z,axes,halves:[width/2,length/2,width/2],surface};
}
function beamCoord(point,part,axis) {
 return (point.x-part.x)*axis[0]+(point.y-part.y)*axis[1]+(point.z-part.z)*axis[2];
}
function traceRoundPart(start,end,part){
 const [x,y,z]=part.axes,[rx,ry,rz]=part.halves;
 const px=beamCoord(start,part,x)/rx,pz=beamCoord(start,part,z)/rz,py=beamCoord(start,part,y);
 const dx=beamCoord(end,part,x)/rx-px,dz=beamCoord(end,part,z)/rz-pz,dy=beamCoord(end,part,y)-py;
 let lo=0,hi=1;
 if(Math.abs(dy)<1e-10){if(Math.abs(py)>ry)return null;}
 else{
  const a=(-ry-py)/dy,b=(ry-py)/dy;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
 }
 if(lo>hi)return null;
 const a=dx*dx+dz*dz,b=px*dx+pz*dz,c=px*px+pz*pz-1;
 if(a<1e-12)return c<=0?lo:null;
 const disc=b*b-a*c;if(disc<0)return null;
 const span=Math.sqrt(disc);lo=Math.max(lo,(-b-span)/a);hi=Math.min(hi,(-b+span)/a);
 return lo<=hi?lo:null;
}
function traceShotBeam(start,end,part) {
 if(part.round)return traceRoundPart(start,end,part);
 let lo=0,hi=1;
 for(let i=0;i<3;i++){
  const axis=part.axes[i],half=part.halves[i];
  const p=beamCoord(start,part,axis),q=beamCoord(end,part,axis),d=q-p;
  if(Math.abs(d)<1e-10){if(Math.abs(p)>half)return null;continue;}
  const a=(-half-p)/d,b=(half-p)/d;
  lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
  if(lo>hi)return null;
 }
 return lo;
}
function traceShotSheet(start,end,part){
 const axis=part.along?'z':'x',span=end[axis]-start[axis];
 if(Math.abs(span)<1e-10)return null;
 const t=(part[axis]-start[axis])/span;
 if(t<0||t>1)return null;
 const u=(part.along?(start.x+(end.x-start.x)*t-part.x):(part.z-start.z-(end.z-start.z)*t))/part.span+.5;
 const v=(start.y+(end.y-start.y)*t-part.y)/part.height;
 if(u<0||u>1||v<0||v>1)return null;
 const a=u*part.repeatU,b=v*part.repeatV,near=x=>Math.abs(x*4-Math.round(x*4))<=.098;
 return near(a+b)||near(a-b)?t:null;
}
export function traceShotCollider(start,end,obstacle) {
 if(obstacle.ballistic===false||!solidCollider(obstacle))return null;
 if(!obstacle.shotParts){
  const t=segmentBox(start,end,obstacle);
  return t===null?null:{t,part:obstacle};
 }
 if(segmentBox(start,end,obstacle.shotBounds??obstacle)===null)return null;
 let best=null,near=Infinity;
 for(const part of obstacle.shotParts){
  const t=part.axes?traceShotBeam(start,end,part):part.a?segmentShotTube(start,end,part):part.kind==='shot-sheet'?traceShotSheet(start,end,part):segmentBox(start,end,part);
  if(t!==null&&t<near){near=t;best=part;}
 }
 return best?{t:near,part:best}:null;
}
// Aim previews, visibility and projectile travel use the same surfaces.
export function shotIntersection(start,end,obstacle) {
 if(obstacle.ballistic===false)return null;
 return obstacle.shotParts?(traceShotCollider(start,end,obstacle)?.t??null):segmentBox(start,end,obstacle);
}
export function shotContactNormal(point,part,start) {
 if(part.kind==='shot-sheet')return part.along?{x:0,y:0,z:start?.z<part.z?-1:1}:{x:start?.x<part.x?-1:1,y:0,z:0};
 if(part.axes&&part.round){
  const [u,v,w]=part.axes,[a,b,c]=part.halves,x=beamCoord(point,part,u),y=beamCoord(point,part,v),z=beamCoord(point,part,w);
  const x1=x/a**2,z1=z/c**2,d=Math.hypot(x1,z1),d2=Math.abs(Math.sqrt((x/a)**2+(z/c)**2)-1)*Math.min(a,c);
  if(d<1e-9||Math.abs(Math.abs(y)-b)<d2){const s=Math.sign(y)||1;return{x:v[0]*s,y:v[1]*s,z:v[2]*s};}
  return {x:(u[0]*x1+w[0]*z1)/d,y:(u[1]*x1+w[1]*z1)/d,z:(u[2]*x1+w[2]*z1)/d};
 }
 if(part.axes){
  let best=Infinity,index=0,sign=1;
  for(let i=0;i<3;i++){
   const p=beamCoord(point,part,part.axes[i]),d=Math.abs(Math.abs(p)-part.halves[i]);
   if(d<best){best=d;index=i;sign=Math.sign(p)||1;}
  }
  const [x,y,z]=part.axes[index];return {x:x*sign,y:y*sign,z:z*sign};
 }
 if(!part.a)return collisionNormal(point,part);
 const [ax,ay,az]=part.a,[bx,by,bz]=part.b;
 const length=Math.hypot(bx-ax,by-ay,bz-az),u=[(bx-ax)/length,(by-ay)/length,(bz-az)/length];
 const d=[point.x-ax,point.y-ay,point.z-az],t=d[0]*u[0]+d[1]*u[1]+d[2]*u[2];
 const r=d.map((n,i)=>n-t*u[i]),s=Math.hypot(...r);
 const n=Math.min(Math.abs(t),Math.abs(t-length))<Math.abs(s-part.r)+1e-8
  ?u.map(v=>t<length/2?-v:v):r.map(v=>s>1e-8?v/s:0);
 return {x:n[0],y:n[1],z:n[2]};
}

export function collisionNormal(point, b) {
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
  const feet = entity.elevation || 0, base = colliderBaseAt(b,entity.x,entity.z);
  return feet < base + b.height - .02 && feet + (entity.crouched ? .95 : entity.bodyHeight || 1.8) > base + .001;
}

// Clip a single movement axis so the other axis can still slide along cover.
// An actor touching or spawned inside the expanded footprint may back out
// toward the nearer face, but a movement step never relocates it across a wall.
export function clipWalkAxis(start, end, cross, alongX, radius, b) {
  const centre = alongX ? b.x : b.z, offset = cross - (alongX ? b.z : b.x);
  const hx = b.hx + radius, hz = b.hz + radius, yaw = colliderYaw(b);
  let lo, hi;
  if (b.shape === 'disc') {
    if (Math.abs(offset) >= hx) return end;
    hi = Math.sqrt(hx*hx-offset*offset); lo = -hi;
  } else if (!yaw) {
    if (Math.abs(offset) >= (alongX ? hz : hx) - 1e-8) return end;
    hi = alongX ? hx : hz; lo = -hi;
  } else {
    if (Math.abs(offset) >= hx+hz) return end;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const u = alongX ? -s*offset : c*offset, v = alongX ? c*offset : s*offset;
    const a = alongX ? c : -s, d = alongX ? s : c;
    lo = -Infinity; hi = Infinity;
    if (Math.abs(a) < 1e-9) {
      if (Math.abs(u) >= hx-1e-8) return end;
    } else {
      lo = (-Math.sign(a)*hx-u)/a; hi = (Math.sign(a)*hx-u)/a;
    }
    if (Math.abs(d) < 1e-9) {
      if (Math.abs(v) >= hz-1e-8) return end;
    } else {
      lo = Math.max(lo, (-Math.sign(d)*hz-v)/d);
      hi = Math.min(hi, (Math.sign(d)*hz-v)/d);
    }
    if (lo >= hi) return end;
  }
  lo += centre; hi += centre;
  if (end > start) {
    if (start <= lo) return Math.min(end,lo);
    if (start < (lo+hi)*.5) return start;
  } else if (end < start) {
    if (start >= hi) return Math.max(end,hi);
    if (start > (lo+hi)*.5 && start < hi) return start;
  }
  return end;
}

export function exposedImpact(game,start,end,t,center) {
  const blocked=game.blockedByShot??game.blocked;
  return !blocked.call(game,center,{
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
