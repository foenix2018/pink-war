import {m07VeilleDoorBodies} from './m07-veille-barrier-plan.js?v=1';
import {CONTROL_ROOM,m07ControlRoomProps} from './m07-control-room-plan.js?v=dock-1';
export const GALLERY_LIMITS=Object.freeze({start:4.88,throat:6.25,full:9.6,end:24.4,z:2.08,narrow:1.55,wide:2.80,height:3.64});
const clamp=(x)=>Math.max(0,Math.min(1,x));
export function m07GalleryWidth(dx){
 const g=GALLERY_LIMITS;
 if(dx>CONTROL_ROOM.entry)return g.wide+(CONTROL_ROOM.half-g.wide)*clamp((dx-CONTROL_ROOM.entry)/(CONTROL_ROOM.wideAt-CONTROL_ROOM.entry));
 return g.narrow+(g.wide-g.narrow)*clamp((dx-g.throat)/(g.full-g.throat));
}
export function m07GalleryAt(ch,x,z,extra=0){
 const g=GALLERY_LIMITS,dx=x-ch.x,dz=z-ch.z-g.z;
 return dx>=g.start-extra&&dx<=CONTROL_ROOM.end+extra&&Math.abs(dz)<=m07GalleryWidth(dx)+extra;
}
export function m07GalleryVaultCut(ch,x,y,z){
 const g=GALLERY_LIMITS;
 return x-ch.x>4.25&&Math.abs(z-ch.z-g.z)<1.76&&y>=-.15&&y<3.12;
}
export function m07GalleryKeepsCaveWall(ch,x,z){
 return !(x-ch.x>4.2&&x-ch.x<7.15&&Math.abs(z-ch.z-GALLERY_LIMITS.z)<1.95);
}
export function m07GalleryRacks(ch){
 return [
  {dx:11.05,side:-1,scale:.93},{dx:14.42,side:1,scale:1},
  {dx:17.63,side:-1,scale:.97},{dx:21.60,side:1,scale:.91},
 ].map((p,i)=>({...p,id:'galerie-baie-'+(i+1),x:ch.x+p.dx,z:ch.z+GALLERY_LIMITS.z+p.side*2.00,yaw:p.side===1?Math.PI:0,hx:.94*p.scale,hz:.43*p.scale}));
}
export function m07GalleryCollisions(ch,floor){
 const cfg=GALLERY_LIMITS, result=[], h=cfg.height+1;
 function wall(id,x,z,hx,hz,yaw=0){
  result.push({id,x,z,hx,hz,y:floor-.08,height:h,yaw,collisionYaw:yaw,surface:'rock',kind:'mur galerie',navPad:.07});
 }
 for(const side of [-1,1]){
  const a=ch.x+cfg.throat-.35,b=ch.x+cfg.full,z=ch.z+cfg.z;
  const az=z+side*(cfg.narrow+.18),bz=z+side*(cfg.wide+.18),x0=(a+b)/2,z0=(az+bz)/2;
  wall('lateral-transition-'+side,x0,z0,Math.hypot(b-a,bz-az)/2+.14,.26,-Math.atan2(bz-az,b-a));
  wall('lateral-mur-'+side,ch.x+(cfg.full+cfg.end)/2,z+side*(cfg.wide+.18),(cfg.end-cfg.full)/2+.13,.27);
 }
 const room=CONTROL_ROOM,z=ch.z+cfg.z;
 for(const side of [-1,1]){
  const a=ch.x+room.entry,b=ch.x+room.wideAt,za=z+side*(cfg.wide+.18),zb=z+side*(room.half+.18);
  wall('controle-epaulement-'+side,(a+b)/2,(za+zb)/2,Math.hypot(b-a,zb-za)/2+.14,.26,-Math.atan2(zb-za,b-a));
  wall('controle-mur-'+side,ch.x+(room.wideAt+room.end)/2,zb,(room.end-room.wideAt)/2+.15,.27);
 }
 wall('controle-fond',ch.x+room.end-.14,z,.31,room.half+.25);
 result.push(...m07VeilleDoorBodies(ch,z,floor));
 result.push(...m07ControlRoomProps(ch,z,floor));
 for(const a of m07GalleryRacks(ch)){
  result.push({...a,y:floor,height:2.41*a.scale,kind:'baie de galerie',surface:'metal',collisionYaw:a.yaw,navPad:.08});
 }
 return result;
}
