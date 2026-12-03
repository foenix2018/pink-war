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

export function renderM04HangarRoof(room,M,{ceilRect,floorRect,piece}){
 const roof=room.roof,inner=m04HangarRoofPlan(room),outer=m04HangarRoofPlan(room,.2);
 for(const p of inner.solid)ceilRect(M.corrugated,p.x1,p.x2,p.z1,p.z2,roof);
 for(const p of outer.solid)floorRect(M.concrete,p.x1,p.x2,p.z1,p.z2,roof+.3);
 for(const {x1,x2,z1,z2} of outer.panes){
  const x=(x1+x2)/2,z=(z1+z2)/2;
  for(const u of [x1,x2])piece(M.steel,u,roof-.005,z,.145,.38,z2-z1+.14);
  for(const v of [z1,z2])piece(M.steel,x,roof-.005,v,x2-x1+.14,.38,.145);
  const n=10,w=(x2-x1)/n;
  for(let i=0;i<n;i++){
   const u=x1+i*w;
   piece(M.glass,u+w*.50,roof+.293,z,w-.058,.052,z2-z1-.095);
   if(i>0)piece(M.steel,u,roof+.25,z,.08,.113,z2-z1);
  }
  piece(M.steel,x,roof+.254,z,x2-x1,.13,.09);
 }
 return {openings:outer.panes.length,panes:outer.panes.length*10};
}
