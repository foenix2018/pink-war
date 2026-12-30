// Chapitre 8 : sols et collisions du décor Blender (m08-decor.js). Les emprises viennent des objets visibles (m08-solides.js).
import {FLOORS,DOORS,createTraversal,doorCollider,janusServiceDoors,janusServiceDoorCollider} from './m08-layout.js?v=janus-defenders-2';
import {QUAY_WATCH_ACCESS} from './m08-quay-enclosure.js?v=5';
import {watchAccessColliders} from './m08-watch-stairs.js?v=acier-2';
import {rampCollision,slabCollision,solidCollider,colliderYaw} from './world-collision.js';
import {m03Tirs} from './m03-nuit-world.js';
import {m08DefenseObstacles} from './m08-defense-layout.js';
import {M08_SOLIDES} from './m08-solides.js';
const T=createTraversal();
// Les planchers des étages : on marche dessus, on passe dessous, et ils arrêtent les tirs.
const PLANCHERS=FLOORS.filter(f=>f.ramp||f.height>1).map(f=>{
 const x=(f.x1+f.x2)/2,z=(f.z1+f.z2)/2;
 return f.ramp?rampCollision([x,f.from,f.start??f.z1],[x,f.to,f.z2],(f.x2-f.x1)/2,.16):slabCollision(x,z,f.height,(f.x2-f.x1)/2,(f.z2-f.z1)/2,.16,{surface:'metal'});
});
const limite=(x,z,hx,hz)=>({x,z,hx,hz,y:0,height:14,kind:'limite',surface:'concrete'});
export function m08Collisions({open=[],serviceOpen=[]}={}){
 const o=new Set(open),s=new Set(serviceOpen);
 return [...M08_SOLIDES.map(([x,z,w,d,height,y,surface,parts],i)=>({x,z,hx:w/2,hz:d/2,y,height,surface,kind:'decor-'+i,navPad:.45,...(parts?m03Tirs(x,z,w,d,height,y,surface,parts):{})})),
  ...PLANCHERS,...m08DefenseObstacles(),...QUAY_WATCH_ACCESS.flatMap(watchAccessColliders),
  ...DOORS.filter(d=>!o.has(d.id)).map(doorCollider),...janusServiceDoors().filter(d=>!s.has(d.id)).map(janusServiceDoorCollider),
  limite(-100.6,0,.3,101),limite(100.6,0,.3,101),limite(0,100.6,101,.3),limite(0,-100.6,101,.3)];
}
// Matière sous les pieds : tôle des passerelles, du puits et des tours, béton partout ailleurs.
export function m08Sol({x,z,elevation=0}){
 const s=T.surfaces(x,z).filter(f=>f.height<=elevation+.3).sort((a,b)=>b.height-a.height)[0];
 return s&&!/guichet/.test(s.id)?'metal':'concrete';
}
// Grille de déplacement des ennemis (une case tous les 2 m). Une paroi mince est élargie à un mètre de part et d'autre dans son épaisseur :
// sinon elle tomberait entre deux cases et les ennemis chercheraient un chemin au travers. Ses extrémités, elles, ne ferment pas les portes.
export function m08Navigation(obstacles,{size=99,edge=-98}={}){
 const solid=new Uint8Array(size*size);
 for(const b of obstacles){
  if(!solidCollider(b)||b.passageDoor||b.walkableSurface||!b.slope&&(b.y||0)>=2)continue;
  const pad=Math.min(.45,b.navPad??.45),yaw=colliderYaw(b),mince=(e,l)=>e<.55&&l>=1.2&&b.height>1?Math.max(pad,1.001-e):pad;
  const hx=b.hx+mince(b.hx,b.hz),hz=b.hz+mince(b.hz,b.hx),c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw)),ax=b.shape==='disc'?hx:hx*c+hz*s,az=b.shape==='disc'?hx:hx*s+hz*c;
  const x0=Math.max(0,Math.ceil((b.x-ax-edge)/2)),x1=Math.min(size-1,Math.floor((b.x+ax-edge)/2)),z0=Math.max(0,Math.ceil((b.z-az-edge)/2)),z1=Math.min(size-1,Math.floor((b.z+az-edge)/2));
  for(let k=z0;k<=z1;k++)for(let i=x0;i<=x1;i++){
   if(solid[k*size+i])continue;const dx=edge+i*2-b.x,dz=edge+k*2-b.z;
   if(!yaw||b.shape==='disc'||Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))<=hx&&Math.abs(dx*Math.sin(yaw)+dz*Math.cos(yaw))<=hz)solid[k*size+i]=1;
  }
 }
 return solid;
}
