export const ROAD=Object.freeze({x:-145,z:111,y:12,parkX:-149.70,gripZ:112.12});
export const SOURCE=Object.freeze({x:-138.95,z:53.35,y:12,stand:{x:-139.58,z:54,y:12}});
export const DESTINATION=Object.freeze({x:-66.15,z:-24.39,y:12.89,stand:{x:-67.30,z:-25.15,y:12}});
const near=(p,q,r)=>Math.abs(p.elevation-q.y)<1.1&&Math.hypot(p.x-q.x,p.z-q.z)<r;
// Only settled PWEIS actions are checkpointed, never an attached grip or live timer.
// Ignore impossible phases from older/corrupt saves and derive completed work from the mission prefix.
export function normalizeReliefCheckpoint(done,p={}){
 let barrier=done.has('s0-1')?'parked':'locked',x=barrier==='parked'?ROAD.parkX:ROAD.x;
 let kit=done.has('s3-1')?'delivered':done.has('s1-1')?'carried':'seated';
 if(done.has('s0-0')&&!done.has('s0-1')&&Number.isFinite(p?.x)&&p.x>=ROAD.parkX&&p.x<=ROAD.x){
  if(p.barrier==='parked'&&Math.abs(p.x-ROAD.parkX)<.01){barrier='parked';x=ROAD.parkX;}
  else if(p.barrier==='released'&&p.x>ROAD.parkX){barrier='released';x=p.x;}
 }
 if(done.has('s1-0')&&!done.has('s1-1')&&p?.kit==='ready')kit='ready';
 if(done.has('s1-1')&&done.has('s3-0')&&!done.has('s3-1')&&p?.kit==='delivered')kit='delivered';
 return {barrier,x,kit};
}
export function createReliefProgress(enabled=true){
 let barrier='locked',x=ROAD.x,kit='seated',offset=0;
 function guide(stage){if(!enabled)return null;if(stage==='s0-1'&&(barrier==='released'||barrier==='pushing'))return {x:barrier==='pushing'?ROAD.parkX:x,z:ROAD.gripZ,y:12};if(stage==='s1-1'&&kit==='ready')return SOURCE.stand;if(stage==='s3-1'&&kit==='carried')return DESTINATION.stand;return null;}
 return {reset(done,p){({barrier,x,kit}=normalizeReliefCheckpoint(done,enabled?p:null));offset=0;},
  checkpoint(){return enabled?{barrier:barrier==='pushing'?'released':barrier,x,kit}:undefined;},
  action(it){if(!enabled||!it)return it;if(it.id==='s0-1'&&barrier==='locked')return {...it,kind:'pweis-release',label:'Libérer le frein du barrage civil'};if(it.id==='s1-1'&&kit==='ready')return {...it,kind:'pweis-aid',label:'Prendre la caisse de secours'};return it;},
  custom(p,stage,available){if(!enabled||!available)return null;if(stage==='s0-1'&&barrier==='released'&&p.z>=ROAD.z+.48&&near(p,{x,z:ROAD.gripZ,y:12},1.42))return {id:stage,kind:'pweis-push',x,z:ROAD.gripZ,y:12,label:'Saisir la poignée · poussez sur le côté'};if(stage==='s3-1'&&kit==='carried'&&near(p,DESTINATION.stand,1.52))return {id:stage,kind:'pweis-deliver',...DESTINATION.stand,label:'Déposer les secours au ravitaillement civil'};return null;},
  get active(){return barrier==='pushing';},get released(){return barrier==='released';},get awaitingAid(){return enabled&&kit==='carried';},
  release(){if(!enabled||barrier!=='locked')return false;barrier='released';return true;},grab(p){if(!enabled||barrier!=='released')return false;offset=x-p.x;barrier='pushing';return true;},
  tick(p){if(barrier!=='pushing')return null;if(Math.abs(p.elevation-12)>1.1||Math.abs(p.z-ROAD.gripZ)>.80||Math.abs(p.x+offset-x)>1.45){barrier='released';return {paused:true};}x=Math.max(ROAD.parkX,Math.min(x,p.x+offset));if(x<=ROAD.parkX+.005){x=ROAD.parkX;barrier='parked';return {complete:true};}return null;},
  finishResources(){if(!enabled||kit!=='seated')return false;kit='ready';return true;},take(){if(kit!=='ready')return false;kit='carried';return true;},deliver(){if(kit!=='carried')return false;kit='delivered';return true;},
  barrierBox(){return enabled?{id:'pweis-relief-barrier',kind:'barrage civil mobile',x,z:ROAD.z,y:12,hx:1.55,hz:.37,height:1.16,navPad:.08}:null;},kitBox(){return enabled&&['seated','ready'].includes(kit)?{id:'pweis-relief-kit',kind:'caisse de secours',x:SOURCE.x,z:SOURCE.z,y:12,hx:.28,hz:.19,height:.43,navPad:.03}:null;},
  snapshot(stage){return {enabled,barrier,x,kit,progress:(ROAD.x-x)/(ROAD.x-ROAD.parkX),guide:guide(stage)};}};
}
