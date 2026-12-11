export const LIFT_TRAVEL=50;
export const LIFT_DURATION=13.8;
export const LIFT_LOW=-3.11,LIFT_HIGH=LIFT_LOW+LIFT_TRAVEL;
export const SHAFT=Object.freeze({x:53.3,z:-342.4,r:17.3,floor:-12.5,top:60.5});
export const LIFT_CAR=Object.freeze({x:43.15,z:-344.8,hx:2.79,hz:2.29});
export const LIFT_CONTROL=Object.freeze({x:43.16,z:-344.27,radius:1.55});
export const LIFT_END=Object.freeze({x:62.60,z:-344.7,radius:2.07});
export const LIFT_UPPER_STATION=Object.freeze({x:LIFT_END.x+1.41,z:LIFT_END.z+2.32,hx:.49,hz:.39});
export const LIFT_DECKS=Object.freeze([
 {id:'seuil-ascenseur-bas',x:37.11,z:-344.72,hx:3.34,hz:2.12,y:LIFT_LOW},
 {id:'palier-ascenseur-haut',x:54.00,z:-344.72,hx:8.10,hz:2.14,y:LIFT_HIGH},
 {id:'seuil-cathédrale',x:62.30,z:-344.70,hx:3.45,hz:3.29,y:LIFT_HIGH},
]);
const clamp=n=>Math.min(1,Math.max(0,n)),ease=n=>{const t=clamp(n);return t*t*(3-2*t);};
const box=(id,x,z,hx,hz,y,height)=>({id,x,z,hx,hz,y,height,kind:'ascension',surface:'metal'});
export function shaftGrade(x,z,base){
 const r=Math.hypot(x-SHAFT.x,z-SHAFT.z);
 const w=1-ease((r-SHAFT.r)/4.3);
 return base+(SHAFT.floor-1.6-base)*w;
}
export function liftDeckSurface(x,z,max=Infinity){
 for(const p of LIFT_DECKS)if(p.y<=max&&Math.abs(x-p.x)<=p.hx&&Math.abs(z-p.z)<=p.hz)return {id:p.id,height:p.y,surface:'metal'};
 return null;
}
export function liftNear(p,site,level){
 return Math.hypot(p.x-site.x,p.z-site.z)<site.radius&&Math.abs(p.elevation-level)<.82;
}
export function liftCollisionParts(){
 const y=LIFT_LOW,z=LIFT_CAR.z;
 return [
  ...LIFT_DECKS.map(p=>({...box(p.id,p.x,p.z,p.hx,p.hz,p.y-.39,.39),groundSurface:true,walkableSurface:true})),
  box('bas-garde-corps-nord',36.96,z+2.10,3.39,.12,y,1.34),
  box('bas-garde-corps-sud',36.96,z-2.10,3.39,.12,y,1.34),
  box('haut-garde-corps-nord',54.0,z+2.08,8.05,.13,LIFT_HIGH,1.34),
  box('haut-garde-corps-sud',54.0,z-2.08,8.05,.13,LIFT_HIGH,1.34),
  box('sortie-garde-corps-nord',62.8,z+3.32,2.88,.13,LIFT_HIGH,1.34),
  box('sortie-garde-corps-sud',62.8,z-3.32,2.88,.13,LIFT_HIGH,1.34),
  box('terminal-haut',LIFT_UPPER_STATION.x,LIFT_UPPER_STATION.z,LIFT_UPPER_STATION.hx,LIFT_UPPER_STATION.hz,LIFT_HIGH,1.40)
 ];
}
export function makeAscentLift(){
 const c=LIFT_CAR,deck={...box('cabine-ascension',c.x,c.z,c.hx,c.hz,LIFT_LOW-.54,.54),groundSurface:true,walkableSurface:true};
 const north=box('cabine-garde-corps-nord',c.x,c.z+c.hz-.07,c.hx,.13,LIFT_LOW,1.33);
 const south=box('cabine-garde-corps-sud',c.x,c.z-c.hz+.07,c.hx,.13,LIFT_LOW,1.33);
 const west=box('cabine-portillon-ouest',c.x-c.hx+.09,c.z,.12,c.hz,LIFT_LOW,1.35);
 const east=box('cabine-portillon-est',c.x+c.hx-.08,c.z,.12,c.hz,LIFT_LOW,1.35);
 const console=box('cabine-commande',c.x+.22,c.z+1.48,.46,.39,LIFT_LOW,1.23);
 let elapsed=0,started=false;
 const level=()=>LIFT_LOW+LIFT_TRAVEL*ease(elapsed/LIFT_DURATION);
 const complete=()=>elapsed>=LIFT_DURATION;
 const moving=()=>started&&!complete();
 const inside=p=>Math.abs(p.x-c.x)<=c.hx&&Math.abs(p.z-c.z)<=c.hz;
 function sync(){
  const yp=level();deck.y=yp-deck.height;north.y=south.y=console.y=yp;
  west.y=yp+(started?0:3.0);
  east.y=yp+(complete()?3.0:0);
 }
 function reset(done=false){elapsed=done?LIFT_DURATION:0;started=done;sync();}
 function start(p){if(started||!inside(p)||!liftNear(p,LIFT_CONTROL,level()))return false;started=true;sync();return true;}
 function step(dt,player){
  if(!moving())return false;
  const before=level();const attached=player&&inside(player)&&player.grounded&&Math.abs(player.elevation-before)<.24;
  elapsed=Math.min(LIFT_DURATION,elapsed+dt);sync();
  if(attached)player.elevation+=level()-before;
  return attached;
 }
 return {deck,parts:[deck,north,south,west,east,console],inside,reset,start,step,
  snapshot:()=>({started,moving:moving(),complete:complete(),y:level(),delta:level()-LIFT_LOW})};
}
