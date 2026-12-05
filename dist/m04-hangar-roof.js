import {slabCollision,rampCollision} from './world-collision.js';

export const HANGAR_LIGHT_WELLS=Object.freeze({
 minX:-81,maxX:-51,
 sections:Object.freeze([8,20,32,44].map(center=>Object.freeze({z1:center-2,z2:center+2})))
});

export function m04HangarRoofPlan(room,pad=0){
 const {minX:x1,maxX:x2,sections}=HANGAR_LIGHT_WELLS;
 const from=room.z1-pad,to=room.z2+pad;
 const solid=[{x1:room.x1-pad,x2:x1,z1:from,z2:to},{x1:x2,x2:room.x2+pad,z1:from,z2:to}];
 let edge=from;
 const panes=[];
 for(const window of sections){
  solid.push({x1,x2,z1:edge,z2:window.z1});
  panes.push({x1,x2,...window});
  edge=window.z2;
 }
 solid.push({x1,x2,z1:edge,z2:to});
 return {solid,panes};
}

// Shallow northlights: 30 m bays rise out of the former flat roof,
// with one glazed side, one opaque side and sealed metal end cheeks.
export function m04HangarLantern(room,pane){
 return {eave:room.roof+.30,top:room.roof+1.86,ridge:pane.z1+(pane.z2-pane.z1)*.35};
}

export const hangarEastClosure=room=>({kind:'hangar-fascia',surface:'metal',x:room.x2,z:(room.z1+room.z2)/2,y:8,hx:.195,hz:(room.z2-room.z1)/2,height:room.roof-8});

export function m04HangarRoofCollisions(room){
 const plan=m04HangarRoofPlan(room,.2);
 const slabs=plan.solid.map(p=>slabCollision((p.x1+p.x2)/2,(p.z1+p.z2)/2,room.roof+.30,(p.x2-p.x1)/2,(p.z2-p.z1)/2,.30,{kind:'toiture'}));
 for(const p of plan.panes){
  const c=(p.x1+p.x2)/2,w=(p.x2-p.x1)/2,{eave,top,ridge}=m04HangarLantern(room,p);
  slabs.push({...rampCollision([c,eave,p.z1],[c,top,ridge],w,.14),kind:'verrière JANUS',surface:'glass'});
  slabs.push({...rampCollision([c,top,ridge],[c,eave,p.z2],w,.16),kind:'versant JANUS'});
 }
 return [...slabs,hangarEastClosure(room)];
}

export function renderM04HangarRoof(room,M,{ceilRect,floorRect,piece,quad}){
 const roof=room.roof,inner=m04HangarRoofPlan(room),outer=m04HangarRoofPlan(room,.2);
 for(const p of inner.solid)ceilRect(M.corrugated,p.x1,p.x2,p.z1,p.z2,roof);
 for(const p of outer.solid)floorRect(M.concrete,p.x1,p.x2,p.z1,p.z2,roof+.3);
 for(const p of outer.panes){
  const {x1,x2,z1,z2}=p,{eave,top,ridge}=m04HangarLantern(room,p),x=(x1+x2)/2;
  for(const z of [z1,z2])piece(M.steel,x,roof-.005,z,x2-x1+.14,.37,.145);
  for(const u of [x1,x2])piece(M.steel,u,roof-.005,(z1+z2)/2,.145,.37,z2-z1+.14);
  piece(M.steel,x,top-.084,ridge,x2-x1+.085,.17,.13);
  const W=x2-x1,w=W/10;
  // Face both directions: the hangar ceiling is visible from below.
  const double=(m,o,u,v)=>{quad(m,o,u,v);quad(m,o,v,u);};
  double(M.corrugated,[x1,top,ridge],[W,0,0],[0,eave-top,z2-ridge]);
  // Two triangular gable faces at each end. A quad with one collapsed
  // edge would duplicate a zero area triangle, so use the triangle form.
  for(const u of [x1,x2]){
   quad(M.plate,[u,eave,z1],[0,top-eave,ridge-z1],[0,0,z2-z1],true);
   quad(M.plate,[u,eave,z1],[0,0,z2-z1],[0,top-eave,ridge-z1],true);
  }
  for(let i=0;i<10;i++){
   const u=x1+i*w;
   double(M.roofGlass||M.glass,[u+.021,eave,z1],[w-.042,0,0],[0,top-eave,ridge-z1]);
   if(i>0){
    // Coarse structural side cheeks run along the slope rather than
    // unconnected bars left on the old flat ceiling.
    quad(M.steel,[u-.035,eave-.11,z1],[.07,0,0],[0,top-eave,ridge-z1]);
    quad(M.steel,[u-.035,eave+.025,z1],[0,top-eave,ridge-z1],[.07,0,0]);
   }
  }
 }
 return {openings:outer.panes.length,panes:outer.panes.length*10,profile:'raised-northlight'};
}
