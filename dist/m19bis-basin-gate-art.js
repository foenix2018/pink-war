export const BASIN_GATE_TRAVEL=4.32;
export const TUNNEL_LINK_Z=-304.5;

export function basinGateRig(gate){
 return {lift:BASIN_GATE_TRAVEL,receivingY:gate.height+BASIN_GATE_TRAVEL+.44,
  hoistOffsets:[-gate.width*.28,gate.width*.28]};
}
export function trimBasinTunnelTail(deck){
 const high=deck.z+deck.hz,low=Math.max(deck.z-deck.hz,TUNNEL_LINK_Z);
 return {...deck,z:(high+low)*.5,hz:(high-low)*.5};
}

export function buildBasinGateFrame(T,group,mats,gate,{box,rod}){
 const y=gate.y,z=gate.z,x=gate.x,p=basinGateRig(gate),top=y+p.receivingY;
 for(const side of [-1,1]){
  const X=x+side*(gate.width*.5+.14);
  box('wetSteel',[X,(top+y)/2,z],[.58,p.receivingY,.74],0,.095);
  box('coal',[X,y+.23,z],[.68,.46,.91],0,.062);
  for(const s of [-1,1]){
   const zz=z+s*.312;
   rod('iron',[X,y+.19,zz],[X,top-.10,zz],.081);
   for(const h of [1.32,3.54,5.63,7.77]){
    box('wetSteel',[X,y+h,zz],[.51,.13,.15],0,.031);
    rod('iron',[X+side*.17,y+h,zz],[X+side*.17,y+h,zz+s*.084],.038);
   }
  }
  box('frost',[X,y+2.55,z+.43],[.19,.56,.14],0,.034);
  box('blue',[X,y+2.63,z+.515],[.071,.13,.028],0,.012);
 }
 box('coal',[x,top,z],[gate.width+1.04,.60,1.15],0,.14);
 const rods=[];
 for(const a of p.hoistOffsets){
  box('wetSteel',[x+a,top-.13,z+.12],[.92,.76,.98],0,.087);
  for(const s of [-1,1])box('iron',[x+a+s*.438,top-.098,z+.12],[.113,.49,.79],0,.038);
  box('blue',[x+a,top-.11,z+.652],[.49,.059,.059],0,.018);
  const m=new T.Mesh(new T.CylinderGeometry(.065,.065,1,7),mats.iron);
  m.position.x=x+a;m.position.z=z+.12;group.add(m);rods.push(m);
 }
 function update(k){
  const high=top-.60,lo=y+gate.height+k*p.lift;
  for(const m of rods){m.position.y=(high+lo)*.5;m.scale.y=Math.max(.033,high-lo);}
 }
 update(0);
 return {update,stats:()=>({hoists:rods.length,clearance:p.receivingY-gate.height-p.lift})};
}

export function drawBasinGateLeaf(gate,{box,rod}){
 const w=gate.width,h=gate.height;
 box('coal',[0,h*.5,0],[w-.08,h,.54],0,.102);
 for(const sign of [-1,1]){
  box('wetSteel',[0,h*.5,sign*.285],[w-.44,h-.28,.10],0,.070);
  for(const side of [-1,1])
   rod('iron',[side*w*.42,.36,sign*.358],[side*w*.10,h-.46,sign*.358],.067);
  for(const yy of [.27,h*.52,h-.27])
   box('coal',[0,yy,sign*.359],[w-.24,.16,.12],0,.029);
  for(const X of [-2.7,-1.37,0,1.37,2.7])
   rod('iron',[X,h*.52,sign*.41],[X,h*.52,sign*.47],.042);
 }
 box('frost',[0,h*.67,.355],[.88,.345,.115],0,.052);
 box('blue',[0,h*.70,.428],[.44,.073,.028],0,.012);
 for(const x of basinGateRig(gate).hoistOffsets)
  box('iron',[x,h-.092,.12],[.29,.21,.53],0,.039);
}

export function drawBasinTunnelSill(x,y,{box,rod}){
 const z=TUNNEL_LINK_Z;
 box('wetSteel',[x,y+.018,z],[7.67,.054,.78],0,.038);
 for(const dz of [-.24,.02,.25])
  box('iron',[x,y+.048,z+dz],[7.32,.020,.064],0,.013);
 for(const s of [-1,1]){
  const X=x+s*3.48;
  box('frost',[X,y+.054,z+.085],[.14,.017,.50],0,.009);
  for(const dz of [-.24,.24])rod('iron',[X,y+.03,z+dz],[X,y+.068,z+dz],.041);
 }
}
