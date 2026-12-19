import {solidCollider,footprintContains,colliderBaseAt,segmentBox,worldAxisLimits,collisionNormal} from './world-collision.js';
import {NOX_CLIMB} from './hero-climb-nox-data.js';

const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
const smooth=v=>(v=clamp(v),v*v*(3-2*v));
const prop=/\b(?:caisses?|crates?|containers?|conteneurs?|jersey|barriers?|barrière|concrete.?block|blocks?|bloc|tires?|pneus?)\b/i;
const r=.32, margin=.025, h=1.8;
const physical=b=>solidCollider(b)&&!b.walkableSurface&&!b.slope&&!b.stairBody&&!b.liftId&&!b.liftGateId;
// Tout élément solide d'au moins 1 m se grimpe (plus seulement les caisses et barrières), sauf ce qui ferme un passage :
// portes, sas, portails, grilles, ascenseurs et tout obstacle marqué `mantle:false`, `gate`, `door` ou `locked`.
// Les chapitres « legacy » (13) gardent la liste d'origine.
export const GENERIC_CLIMB_MIN=1.0,GENERIC_CLIMB_MAX_RISE=2.25;
const passage=/(?:^|[^a-zà-ÿ])sas(?:$|[^a-zà-ÿ])|porte|portail|gate|door|lock|verrou|grille|rideau|shutter|barrage|vanne|[ée]cluse|ascenseur|\blift|elevator|trappe|hatch/i;
export const isGenericClimbable=b=>physical(b)&&b.mantle!==false&&!b.gate&&!b.door&&!b.locked&&!passage.test(b.kind??'')&&(b.height??0)>=GENERIC_CLIMB_MIN;
const climbable=(b,legacy=false)=>physical(b)&&b.mantle!==false&&(b.mantle===true||prop.test(b.kind??'')||(!legacy&&isGenericClimbable(b)));

export function mantlePoint(m,u){
 if(m.vault){
  const t=smooth((u-.29)/.58);
  const ascent=smooth((u-.06)/.32),landing=smooth((u-.73)/.27);
  const high=m.crest+.095,y=u<.61?m.y+(high-m.y)*ascent:high+(m.toY-high)*landing;
  return {x:m.x+(m.toX-m.x)*t,z:m.z+(m.toZ-m.z)*t,y};
 }
 const t=smooth((u-.34)/.59),rise=smooth((u-.08)/.59),lip=smooth((u-.42)/.26)*(1-smooth((u-.81)/.19));
 return{x:m.x+(m.toX-m.x)*t,z:m.z+(m.toZ-m.z)*t,y:m.y+(m.toY-m.y)*rise+.075*lip};
}
function clearance(game,p,m,v){
 if(p.worldCanWalk&&!p.worldCanWalk(v.x,v.z,r,{...p,elevation:v.y}))return false;
 const [minX,maxX]=worldAxisLimits(p.worldBounds,'x',r,null,99),[minZ,maxZ]=worldAxisLimits(p.worldBounds,'z',r,null,99);
 if(v.x<minX||v.x>maxX||v.z<minZ||v.z>maxZ)return false;
 const head=v.y+(p.bodyHeight||h);
 // Start above the underside of the object we're deliberately crossing. Detect
 // every other ceiling with the same full standing headroom as an ordinary jump.
 const scanFrom=footprintContains(m.support,v.x,v.z,r)?Math.max(v.y+.12,m.crest+.044):v.y+.12;
 if(game.playerCeiling&&Number.isFinite(game.playerCeiling(v.x,v.z,scanFrom,head+margin,r)))return false;
 for(const b of game.obstacles){
  if(!solidCollider(b)||!footprintContains(b,v.x,v.z,r))continue;
  const base=colliderBaseAt(b,v.x,v.z),top=base+b.height;
  if(b===m.support){
   if(v.y<top-.018&&footprintContains(b,v.x,v.z,r*.38))return false;
   continue;
  }
  if(v.y<top-.02&&head>base-.01)return false;
 }
 return true;
}
function findMantleAlong(game,p,dx,dz,{onlyVault=false,landingClear=null,landingFloor=null,standingRadius=.55,legacy=false}={}){
 if(!p.grounded||p.crouched||p.sliding||p.jetpackActive||p.mantle||Math.hypot(dx,dz)<.1)return null;
 const n=Math.hypot(dx,dz);dx/=n;dz/=n;
 const x=p.x,y=p.elevation,z=p.z, reach=legacy?1.07:1.20;
 let nearest=null;
 for(const b of game.obstacles){
  if(!climbable(b,legacy)||footprintContains(b,x,z,-.022))continue;
  const top=colliderBaseAt(b,b.x,b.z)+b.height,dy=top-y;
  if(dy<(legacy?.49:.38)||dy>(legacy?1.24:GENERIC_CLIMB_MAX_RISE)||legacy&&Math.min(b.hx,b.hz)<r+.055)continue;
  const at=y+dy*.70,start={x,y:at,z},end={x:x+dx*reach,y:at,z:z+dz*reach};
  let t=segmentBox(start,end,b),u=dx,v=dz;
  if(t==null)continue;
  const normal=collisionNormal({x:x+dx*reach*t,y:at,z:z+dz*reach*t},b);
  // From a diagonal approach square up to the face, rather than aiming for a corner.
  if(!legacy&&Math.abs(normal.y)<.2&&-(dx*normal.x+dz*normal.z)>SQUARE_UP){
   const t2=segmentBox(start,{x:x-normal.x*reach,y:at,z:z-normal.z*reach},b);
   if(t2!=null){u=-normal.x;v=-normal.z;t=t2;}
  }
  const entry=t*reach;
  if(entry<=.022||nearest&&entry>=nearest.entry)continue;
  const exitStart={x:x+u*entry,y:at,z:z+v*entry},far={x:x+u*(entry+1.62),y:at,z:z+v*(entry+1.62)};
  const back=segmentBox(far,exitStart,b);
  const depth=back==null?Infinity:(1-back)*1.62;
  const wantsVault=!legacy&&(onlyVault||depth<.88||Math.min(b.hx,b.hz)<r+.055);
  let toY=top,full=entry+r+.095,vault=false;
  if(wantsVault){
   if(dy>1.24||depth>1.28)continue;
   full=entry+depth+standingRadius+.09;vault=true;
   const ex=x+u*full,ez=z+v*full;
   const k=landingFloor?landingFloor(ex,ez,y):game.groundHeight?.(ex,ez,y);
   if(!Number.isFinite(k)||Math.abs(k-y)>.4||landingClear&&!landingClear(ex,ez,standingRadius))continue;
   toY=k;
  }
  let toX=x+u*full,toZ=z+v*full;
  if(!vault&&!footprintContains(b,toX,toZ,-r)){
   // Pas pile dans l'axe : on ne refuse plus, on se pose au plus près du centre du dessus (le joueur monte « de biais »).
   if(legacy)continue;
   let placed=false;
   for(const k of [.34,.67,1]){
    const nx=toX+(b.x-toX)*k,nz=toZ+(b.z-toZ)*k;
    if(footprintContains(b,nx,nz,-r)){toX=nx;toZ=nz;placed=true;break;}
   }
   if(!placed)continue;
  }
  const lip=entry+Math.min(.13,depth*.34),centreX=x+u*lip,centreZ=z+v*lip;
  const hands=[-1,1].map(side=>{
   const d=side*.19,px=centreX-v*d,pz=centreZ+u*d;
   return footprintContains(b,px,pz,-.035)?[px,top+.062,pz]:[centreX,top+.062,centreZ];
  });
  const m={x,y,z,toX,toY,toZ,crest:top,hands,vault,yaw:Math.atan2(-u,-v),support:b,elapsed:0,duration:NOX_CLIMB.duration+(legacy?.14:vault?.13:.16)+(legacy?0:Math.max(0,dy-1.3)*.3),entry,progress:0};
  let pass=true;
  for(let i=1;i<=16;i++)if(!clearance(game,p,m,mantlePoint(m,i/16))){pass=false;break;}
  if(pass)nearest=m;
 }
 return nearest;
}
// Aide à l'alignement : si le rayon droit devant ne touche rien, on essaie un éventail de rayons de part et d'autre
// (±10°, ±20°, ±32°, ±45°, ±60°), du plus proche de la direction voulue au plus écarté, et la première prise valide gagne.
// L'approche est ensuite redressée face à l'obstacle (cf. SQUARE_UP). Les niveaux « legacy » (chapitre 13) gardent le rayon unique.
const FAN=[0,.17,-.17,.35,-.35,.56,-.56,.79,-.79,1.05,-1.05];
const SQUARE_UP=.34;
export function findPlayerMantle(game,p,dx,dz,opts={}){
 if(opts.legacy)return findMantleAlong(game,p,dx,dz,opts);
 const n=Math.hypot(dx,dz);if(n<.1)return null;
 for(const a of FAN){
  const c=Math.cos(a),s=Math.sin(a);
  const m=findMantleAlong(game,p,dx*c-dz*s,dx*s+dz*c,opts);
  if(m)return m;
 }
 return null;
}
export function stepPlayerMantle(game,p,dt){
 const m=p.mantle;if(!m)return false;
 const t=clamp((m.elapsed+Math.max(0,dt))/m.duration),next=mantlePoint(m,t);
 if(!game.obstacles.includes(m.support)||!clearance(game,p,m,next)){
  p.mantle=null;p.grounded=false;p.verticalSpeed=0;return true;
 }
 m.elapsed+=dt;m.progress=t;
 p.x=next.x;p.z=next.z;p.elevation=next.y;p.verticalSpeed=0;
 p.grounded=t>=1;p.jetpackActive=p.jetpackArmed=false;p.jumpImpulseX=p.jumpImpulseZ=0;
 if(p.grounded){p.mantle=null;p.mantleBlocked=0;}
 return true;
}

export function wantsPlayerMantle(p,{forward=0,lateral=0,jumpEdge=false,steady=0}={}){
 return !p.mantle&&p.grounded&&!p.crouched&&!p.sliding&&!p.arcActive&&
   ((jumpEdge&&forward>-.1)||(forward>.29&&Math.abs(lateral)<forward*1.35&&steady>=.11));
}
