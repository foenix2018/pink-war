import {createContactShadows} from './contact-shadows.js';
import {getShadowMode,shadowsEnabled} from './shadow-options.js';
import {SHADOW_REACH} from './shadow-reach-policy.js';
import {MARKET_PROPS,STREET_PROPS} from './m02bis-world.js?v=usages-1-sas-lateral-1';
import {M02_SERVICE_FURNITURE} from './m02bis-service-furniture.js?v=usages-1';
import {m02bisReboundWalls} from './m02bis-structure.js';
import {towerBlocks} from './m02bis-tower.js?v=usages-1';
import {TRANSIT_BLOCKS,transitSurface} from './m02bis-transit.js?v=transit-1-sas-lateral-1';

const box=(x,z,hx,hz,height,kind='cover')=>({x,z,hx,hz,height,kind});
const feet=(xs,zs,hx=.15,hz=hx)=>xs.flatMap(x=>zs.map(z=>box(x,z,hx,hz,.22)));
const arrival=[
 ...[[14.46,81.79],[16.66,81.79],[18.86,81.79],[14.46,87.17],[25.80,87.20],[25.80,81.81]].flatMap(([x,z])=>[
   box(x,z,.43,.98,.79),box(x+.81,z-.75,.20,.23,.74),...feet([x-.32,x+.32],[z-.82,z+.79],.085,.11)
 ]),
 box(22,83.61,.80,.36,.78),box(22.26,80.41,1.20,.36,.9),box(23.73,89.47,.65,.31,.98),
 ...[16.4,23.44,31,35.88].map(x=>box(x,93.69,.34,.15,1.02)),M02_SERVICE_FURNITURE.clinic,
 box(30.23,87.42,.74,.69,.88),...feet([29.59,30.88],[86.87,87.97],.105,.085),
 box(32,81.59,1.68,.65,.97),...feet([30.48,33.52],[81.12,82.08],.06,.07),M02_SERVICE_FURNITURE.radio
];
const lampPosts=[71.4,53,36.8,20.8,5.4,-12.1,-28.3].flatMap(z=>[-9.41,9.41].map(x=>box(x,z,.13,.13,4.8)));
// The wall-mounted reader is not a standing floor fixture.
const transit=TRANSIT_BLOCKS.map((part,i)=>({...part,height:[7.2,9.05,7.31,2.96,0,1.94,1.94][i]})).filter(b=>b.height>0);
const late=towerBlocks(true,true,true);
const tower=late.filter(b=>b.kind!=='door'&&Math.abs(b.x)<=14);
const vault=late.filter(b=>b.x< -14);
const dock=late.filter(b=>b.x>14);
export const M02_GROUNDING_SECTORS=Object.freeze({
 arrival:arrival.filter(b=>b.x<28||b.z>=90),radio:arrival.filter(b=>b.x>=28&&b.z<90),
 market:MARKET_PROPS,street:[...STREET_PROPS,...lampPosts],transit,tower,vault,dock
});

export function m02GroundShadowSurface(x,z,maxY){
 const deck=transitSurface(x,z,0);
 if(deck!==null&&deck<=maxY){
  // The visual bridge top is 3 mm higher than the controller.
  return deck>=11.999?12.003:deck;
 }
 // Real curb height from the street/transit slabs, not from capsule collision.
 if(maxY>=.055&&x>=-12.1&&x<=-.4&&z>=47.71&&z<=58.29)return .055;
 const curb=z>=-42.48?.053:.043;
 if(maxY>=curb&&Math.abs(x)>7.72&&Math.abs(x)<13.31&&z<79.7&&z>-60.5)return curb;
 return 0;
}
const distanceTo=(b,p)=>Math.hypot(Math.max(0,Math.abs(b.x-p.x)-b.hx),Math.max(0,Math.abs(b.z-p.z)-b.hz));
// Long perimeter runs are clipped to the local draw footprint rather than
// discarded or stretched into one faint halo covering the whole street.
function splitRun(b){
 const axis=b.hx>b.hz?'x':'z',half=axis==='x'?'hx':'hz';
 if(b[half]<=7)return [b];
 const segments=Math.ceil(b[half]/6),size=b[half]/segments;
 return Array.from({length:segments},(_,i)=>({...b,[axis]:b[axis]-b[half]+size*(2*i+1),[half]:size}));
}
const fixtures=Object.values(M02_GROUNDING_SECTORS).flat().flatMap(splitRun);
const staticBudget=64,actorBudget=28;

// Give each anchored item a narrow footprint, even if its display mesh is
// merged with the other pieces in the GLB. This is separate from projection.
export function m02FixtureShadow(b,floor=m02GroundShadowSurface){
 const {x,z,hx,hz}=b,y=floor(x,z,.18);
 const pad=b.height<=.28?.095:Math.max(.18,Math.min(.36,b.height*.20));
 let w=2*(hx+pad),d=2*(hz+pad);
 for(let n=0;n<3;n++){
  const staysOnSurface=[-1,1].every(s=>[-1,1].every(t=>Math.abs(floor(x+s*w*.475,z+t*d*.475,.18)-y)<.032));
  if(staysOnSurface)return {x,z,y:y+.014,w,d};
  // Keep the length parallel to a wall but trim across a raised curb.
  if(w<d)w*=.76;else d*=.76;
 }
 return null;
}

// A single shaped pool projects the furnishings from the lamps already in
// the level. Unlike a full shadow map it does not draw the eight GLBs again.
function localEmitter(b,lamps){
 let best=Infinity,chosen=null;
 const floor=m02GroundShadowSurface(b.x,b.z,.18);
 for(const l of lamps){
  if(!l.visible||l.intensity<=3)continue;
  const {x,y,z}=l.position,dy=y-floor,dist=Math.hypot(x-b.x,z-b.z);
  if(dy<1.6||dist>=Math.min(l.distance||12,12))continue;
  const score=(dist*dist+dy*dy)/Math.min(l.intensity,55);
  if(score<best){best=score;chosen=l.position;}
 }
 return chosen;
}
export function m02FixtureProjection(b,lamp){
 if(!lamp||b.kind==='wall'||b.height<=.28||b.hx>3||b.hz>3)return null;
 const y=m02GroundShadowSurface(b.x,b.z,.18);
 const h=Math.min(b.height*.81,1.52),rise=Math.max(1.2,lamp.y-y-h*.40);
 const dx=b.x-lamp.x,dz=b.z-lamp.z,dist=Math.hypot(dx,dz);
 if(dist<.09)return null;
 const reach=Math.min(2.15,dist*h/rise),ux=dx/dist,uz=dz/dist;
 const pad=.18+Math.min(.20,h*.14),cross=Math.hypot(b.hx*uz,b.hz*ux)*2;
 const along=Math.hypot(b.hx*ux,b.hz*uz)*2;
 const x=b.x+ux*reach*.42,z=b.z+uz*reach*.42;
 const w=Math.min(5,along+reach+pad*2),d=Math.min(4,cross+pad*2);
 for(const s of [-1,0,1])for(const t of [-1,1]){
  const a=x+s*ux*w*.43+t*uz*d*.46,c=z+s*uz*w*.43-t*ux*d*.46;
  if(Math.abs(m02GroundShadowSurface(a,c,.18)-y)>.031)return null;
 }
 return {x,z,y:y+.011,w,d,yaw:Math.atan2(-uz,ux)};
}

export function m02BodyShadow(body){
 const x=body.x,z=body.z,y=body.elevation??0;
 if(![x,y,z].every(Number.isFinite)||body.hp<=0||body.pendingArrival||body.arrival?.active)return null;
 const surface=m02GroundShadowSurface(x,z,y+.11),gap=Math.max(0,y-surface);
 if(gap>.31)return null; // No tight footprint suspended beneath a jumping actor.
 let w=body.crouched?.78:.66,d=.67;
 if(body.elite){w*=1.24;d*=1.2;}
 if(['brute','bulwark'].includes(body.form)){w*=1.33;d*=1.28;}
 const pitchZ=(m02GroundShadowSurface(x,z+.20,y+.42)-m02GroundShadowSurface(x,z-.20,y+.42))/.40;
 if(surface>.10&&Math.abs(pitchZ)>.65)return null; // leave tread projection to the world shadow
 return {x,z,y:surface+.018,w,d};
}

export function createM02Grounding(T,scene){
 const lamps=scene.children.filter(o=>o.isPointLight);
 let decor=null,actors=null,projection=null,last=null,then=-Infinity,lastActor=-Infinity;
 function update(focus,enemies,time,stage){
  if(!shadowsEnabled()){last=null;return;}
  if(!decor){
   decor=createContactShadows(T,scene,staticBudget,{rectangular:true,opacity:.22,name:'N2 · assises'});
   projection=createContactShadows(T,scene,42,{rectangular:true,opacity:.37,name:'N2 · projections depuis les lampes'});
   actors=createContactShadows(T,scene,actorBudget,{opacity:.44,name:'N2 · appuis au sol'});
  }
  const mode=getShadowMode();
  if(!last||last.mode!==mode||last.stage!==stage||Math.hypot(last.x-focus.x,last.z-focus.z)>2.0||Math.abs(last.elevation-focus.elevation)>1.4||time<then){
   then=time;last={...focus,stage,mode};
   const boxes=fixtures.concat(m02bisReboundWalls({...focus,y:focus.elevation},stage).flatMap(splitRun));
   const seen=new Set(),poses=[],cast=[];
   for(const b of boxes.filter(b=>distanceTo(b,focus)<SHADOW_REACH+3).sort((a,b)=>distanceTo(a,focus)-distanceTo(b,focus))){
    const key=[b.x,b.z,b.hx,b.hz].join(':');
    if(seen.has(key))continue;seen.add(key);
    const pose=m02FixtureShadow(b);
    if(pose)poses.push(pose);
    if(cast.length<42){
     const projected=m02FixtureProjection(b,localEmitter(b,lamps));
     if(projected)cast.push(projected);
    }
    if(poses.length>=staticBudget)break;
   }
   decor.update(poses);projection.update(cast);
  }
  if(time<lastActor||time-lastActor>=.061||actors.mesh.count===0){
   lastActor=time;
   const near=[focus,...enemies].filter(b=>Math.hypot(b.x-focus.x,b.z-focus.z)<SHADOW_REACH+1);
   actors.update(near.map(m02BodyShadow).filter(Boolean));
  }
 }
 return {update,stats:()=>({fixtures:decor?.mesh.count??0,actors:actors?.mesh.count??0,projections:projection?.mesh.count??0,budget:[staticBudget,actorBudget]}),
  dispose(){decor?.dispose();actors?.dispose();projection?.dispose();}};
}
