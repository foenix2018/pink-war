export function forgeBelvederePlan(balcony,deck){
 const x0=balcony.x-balcony.hx,join=deck.x-deck.hx;
 return {x0,join,z0:balcony.z-balcony.hz,z1:balcony.z+balcony.hz,y:deck.y,
  braceZ:[balcony.z-1.76,balcony.z+1.76],stiffeners:[x0+.38,join-.20]};
}

export function buildForgeBelvedere(balcony,deck,{box,rod}){
 const P=forgeBelvederePlan(balcony,deck),{y,x0,join,z0,z1}=P;
 const dz=z1-z0,zc=(z0+z1)/2,cx=(x0+join)/2,w=join-x0;
 // The independent steel plates terminate at the common deck seam, rather
 // than being drawn over the same region as the main walkway.
 box('coal',[cx,y-.155,zc],[w,.30,dz],0,.075);
 for(let i=0;i<5;i++){
  const z=z0+(i+.5)*dz/5;
  box('tread',[cx,y-.012,z],[w-.12,.039,dz/5-.037],0,.013);
  for(const off of [-.30,.04,.33])box('iron',[cx,y+.017,z+off],[w-.44,.022,.064],0,.008);
  for(const x of [x0+.14,join-.12])
   rod('iron',[x,y+.006,z+.37],[x,y+.037,z+.37],.034);
 }
 // Bolted bracket triangles carry the cantilever back to the deck structure.
 for(const z of P.braceZ){
  box('skin',[join+.14,y-1.55,z],[.26,2.52,.42],0,.046);
  box('iron',[x0+.42,y-.29,z],[.70,.20,.51],0,.036);
  box('coal',[(x0+join)/2,y-.51,z],[w,.36,.33],0,.050);
  for(const s of [-1,1]){
   const zz=z+s*.115;
   rod('skin',[x0+.44,y-.68,zz],[join+.16,y-2.57,zz],.092);
   for(const h of [-.52,-2.36])rod('iron',[join-.012,y+h,zz],[join+.065,y+h,zz],.042);
  }
  rod('iron',[x0+.56,y-.81,z],[join-.77,y-.81,z],.071);
 }
 for(const x of P.stiffeners){
  rod('coal',[x,y-.45,z0+.20],[x,y-.45,z1-.20],.14);
 }
 rod('iron',[x0+.39,y-.75,z0+.84],[join-.16,y-.75,z1-.84],.062);
 // A low kick plate on the existing guard rail leaves both the user's view
 // and the collision profile unchanged.
 for(const side of [-1,1]){
  const z=zc+side*(dz/2-.133);
  box('coal',[cx,y+.09,z],[w-.06,.16,.07],0,.015);
 }
 box('coal',[x0+.088,y+.09,zc],[.07,.16,dz-.11],0,.015);
 for(let j=0;j<4;j++){
  const z=z0+.49+j*(dz-.98)/3;
  box('gold',[x0+.25,y+.031,z],[.11,.025,.51],0,.007);
 }
 // Recessed observation sensor and a protected line routed under the deck,
 // aligned toward the playfield's first crucible, never over the walking floor.
 const tx=x0-.20;
 box('iron',[tx,y+.44,zc+.47],[.35,.20,.44],0,.044);
 box('panel',[tx-.22,y+.56,zc+.47],[.38,.22,.35],0,.057);
 rod('coal',[tx-.31,y+.56,zc+.47],[tx-.49,y+.56,zc+.47],.106);
 rod('blue',[tx-.48,y+.56,zc+.47],[tx-.514,y+.56,zc+.47],.059);
 rod('coal',[tx+.10,y+.47,zc+.42],[tx+.13,y-.36,zc+.42],.031);
 rod('coal',[tx+.13,y-.36,zc+.42],[x0+.36,y-.41,zc+.42],.031);
 rod('coal',[x0+.36,y-.41,zc+.42],[join-.08,y-.41,zc+.42],.030);
 return {brackets:P.braceZ.length,deckPanels:5,overlap:0,sensor:true};
}
