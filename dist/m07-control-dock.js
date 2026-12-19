import {VEILLE_DOCK,veilleRoomContains,veilleName,createVeilleSequence} from './m07-control-power.js?v=1';

export function buildM07ControlDock(T,parent,ch,floor,centreZ,screens,map,tablet){
 const sequence=createVeilleSequence(),x=ch.x+VEILLE_DOCK.dx,z=centreZ+VEILLE_DOCK.dz;
 // The entire ceiling light strip geometry shares a single draw, with one real unshadowed source.
 const leds=new T.BufferGeometry();
 const p=[],i=[];
 for(const a of [-1.68,1.68]){
  const j=p.length/3,c=centreZ+a,y=floor+3.46;
  p.push(ch.x+28.25,y,c-.068,ch.x+31.45,y,c-.068,ch.x+28.25,y,c+.068,ch.x+31.45,y,c+.068);
  i.push(j,j+1,j+2,j+2,j+1,j+3);
 }
 leds.setAttribute('position',new T.Float32BufferAttribute(p,3));leds.setIndex(i);leds.computeBoundingSphere();
 const strips=new T.Mesh(leds,new T.MeshBasicMaterial({color:0xc9edf7,side:T.DoubleSide}));
 strips.visible=false;parent.add(strips);
 const light=new T.PointLight(0xcbe5ee,0,8.2,2);
 light.name='VEILLE · éclairage local';light.position.set(ch.x+30.35,floor+3.31,centreZ);light.visible=false;parent.add(light);
 const center=new T.Vector3(x,floor+1.123,z),above=new T.Vector3(x,floor+1.81,z);
 const approach=new T.Vector3(),start=new T.Vector3(),returnFrom=new T.Vector3(),facing=new T.Vector3(ch.x+29.83,floor+1.16,centreZ);
 const s=(a,b,t)=>T.MathUtils.smoothstep(t,a,b);
 let lastLit=false,lastRoot=null,tint=0xffffff,lastPower=-1,lastInside=false;
 const inside=p=>veilleRoomContains(ch,centreZ,p);
 const near=(p,actor)=>inside(p)&&!!actor?.root?.visible&&sequence.state().phase==='off'&&Math.hypot(p.x-x,p.z-z)<=VEILLE_DOCK.reach&&Math.abs((p.elevation??floor)-floor)<.85;
 const snapshot=()=>({...sequence.state(),ceilingLight:light.intensity,dock:center.toArray(),screens:lastLit});
 function apply(player){
  const {power}=sequence.state(),inRoom=inside(player);
  if(power===lastPower&&inRoom===lastInside)return;
  lastPower=power;lastInside=inRoom;
  const lit=power>.085;
  if(lit!==lastLit){screens.userData.setPower?.(lit,tint);lastLit=lit;}
  if(map)map.group.visible=power>.43;
  tablet?.setPowered(power>.9);
  light.visible=inRoom&&power>.002;
  light.intensity=light.visible?31*power:0;
  strips.visible=power>.03;strips.material.color.setHex(0xc9edf7).multiplyScalar(.13+.87*power);
 }
 apply(null);
 return {inside,near,snapshot,letterReady:()=>sequence.state().phase==='on',letterRead:value=>tablet?.setRead(value),reset(){sequence.reset();tablet?.setRead(false);lastRoot=null;apply(null);},
  begin(player,actor,hero){
   if(!near(player,actor)||!sequence.start())return false;
   lastRoot=actor.root;
   start.copy(actor.root.position);
   if(Math.hypot(start.x-x,start.z-z)>4.4||!inside(start))start.set(player.x,floor+1.54,player.z);
   approach.copy(start);approach.y=Math.max(start.y,floor+1.81);
   tint=hero==='lylu'?0x71bbff:0xff9acb;
   return veilleName(hero);
  },
  frame(dt,player,actor,follow){
   if(!sequence.state().busy){follow();apply(player);return;}
   sequence.advance(dt,inside(player));
   apply(player);
   const {phase,age}=sequence.state();
   if(phase==='off'||phase==='on'||!lastRoot||lastRoot!==actor?.root){follow();return;}
   actor.preview?.(dt);
   if(phase==='approach'){
    if(age<.24)lastRoot.position.copy(start).lerp(approach,s(0,.24,age));
    else if(age<.83)lastRoot.position.copy(approach).lerp(above,s(.24,.83,age));
    else lastRoot.position.copy(above).lerp(center,s(.83,1.11,age));
   }else if(phase==='boot')lastRoot.position.copy(center);
   else {
    returnFrom.copy(center).lerp(above,s(1.82,2.52,age));
    lastRoot.position.copy(returnFrom);
    if(age>2.20){follow();lastRoot.position.lerp(returnFrom,1-s(2.20,2.55,age));}
   }
   if(phase!=='depart'||age<=2.20)lastRoot.lookAt(facing);
   lastRoot.updateMatrixWorld(true);
  }
 };
}
