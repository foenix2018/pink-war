// Local fictional surveillance interaction for Vesper. Does not alter weapons,
// targeting, projectile behaviour, enemy models, or the shared game AI.
import {segmentBox} from './world-collision.js';
const limiter=(n,a,b)=>Math.max(a,Math.min(b,n));
const tau=Math.PI*2;
const angleDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export const SCAN_RANGE=9,SCAN_HALF=.14;
export function sweepAngle(e,t){return (e.yaw||0)+Math.PI+Math.sin(t*1.25+(e.id%7)*.4)*1.12;}
export function scanOrigin(e){return{x:e.x,y:e.elevation+.26,z:e.z};}
export function readSweep(game,e){
 if(!e||e.hp<=0||e.arrivalPending||(e.stunnedUntil||0)>game.time||e.crashStartedAt!=null)return null;
 const a=scanOrigin(e),p=game.player,t=game.time,angle=sweepAngle(e,t);
 const dx=p.x-a.x,dz=p.z-a.z,range=Math.hypot(dx,dz),target={x:p.x,y:p.elevation+(p.crouched?.78:1.28),z:p.z};
 const contact=Math.abs(p.elevation-(e.homeHeight??12))<1.6&&range<SCAN_RANGE&&range>.65&&Math.abs(angleDiff(Math.atan2(dx,dz),angle))<SCAN_HALF&&!game.blocked(a,target);
 return {id:e.id,origin:a,angle,range:SCAN_RANGE,contact};
}
export function createLocalScan(game,onAlarm){
 let exposure=0,last=null,locked=false,state=null,alarmed=false;
 return {
  reset(){exposure=0;last=null;locked=false;state=null;alarmed=false;},
  update(e){
   const t=game.time,dt=last===null?0:limiter(t-last,0,.12);last=t;
   state=readSweep(game,e);
   exposure=limiter(exposure+(state?.contact?dt:-(dt*.72)),0,1.05);
   if(exposure>=1&&!locked){locked=true;alarmed=true;onAlarm();}
   if(exposure<.12)locked=false;
   if(!state){exposure=0;locked=false;}
  },
  quiet(){return !state?.contact&&exposure<.42;},
  snapshot(){return {beam:state,exposure,locked,alarmed,quiet:this.quiet()};}
 };
}
// Beam VFX only: a tiny dynamic line batch, clips to the existing rendered
// collision layout. No new mesh/model, shadow, texture or source light.
export function createM11ScanVFX(T,scene){
 const rays=7,positions=new Float32Array(rays*6),colors=new Float32Array(rays*6),geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
 geom.setAttribute('color',new T.BufferAttribute(colors,3));
 for(let k=0;k<rays;k++)colors.set([1,.10,.08,.72,.025,.02],k*6);
 const mat=new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.58,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending});
 const lines=new T.LineSegments(geom,mat);lines.name='S-19 · balayage rouge de surveillance Vesper';lines.frustumCulled=false;lines.visible=false;scene.add(lines);
 let last=-Infinity,angle=0;
 function clip(a,b,game){
  let nearest=1;
  for(const o of game.obstacles){const h=segmentBox(a,b,o);if(h!==null&&h>.015&&h<nearest)nearest=h;}
  return{x:a.x+(b.x-a.x)*nearest,y:a.y+(b.y-a.y)*nearest,z:a.z+(b.z-a.z)*nearest};
 }
 return {
  update(scan,game,t){
   const beam=scan?.beam;lines.visible=!!beam;if(!beam)return;
   if(t-last<.065)return;
   last=t;angle=beam.angle;const a=beam.origin;
   mat.opacity=scan.locked?.90:scan.exposure>.25?.75:.54;
   for(let i=0;i<rays;i++){
    const shift=(i/(rays-1)-.5)*2*SCAN_HALF,r=2+(SCAN_RANGE-2)*i/(rays-1),dir=angle+shift;
    const x=a.x+Math.sin(dir)*r,z=a.z+Math.cos(dir)*r;
    let gy=game.surfaceHeight(x,z,game.time,a.y+.15);
    if(!Number.isFinite(gy)||gy<a.y-8)gy=a.y-4;
    const b=clip(a,{x,y:gy+.045,z},game);
    positions.set([a.x,a.y,a.z,b.x,b.y,b.z],i*6);
   }
   geom.attributes.position.needsUpdate=true;
  },
  stats:()=>({visible:lines.visible,rays:lines.visible?rays:0,angle}),
  dispose(){scene.remove(lines);geom.dispose();mat.dispose();}
 };
}
