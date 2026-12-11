export const FORGE_TRANSFER=Object.freeze({
 x:12.46,approachZ:-188.65,deckZ:-193.8,headZ:-194.35,
 halfWalk:2.55, frameX:3.88,
 // The east edge had a short exposed run before the existing forge rails.
 guardStart:-193.92,guardEnd:-198.70,
});

export function renderForgeTransfer(T,deck,height,{add,box,rod}){
 const P=FORGE_TRANSFER,side=P.frameX,y=deck.y,z=P.headZ;
 const pos=[],uv=[],indices=[];
 const zSteps=35,xSteps=16;
 for(let j=0;j<=zSteps;j++)for(let i=0;i<=xSteps;i++){
  const u=i/xSteps,t=j/zSteps;
  const half=P.halfWalk*(.86+.14*t);
  const x=P.x+(2*u-1)*half;
  const z=P.approachZ+(P.deckZ-P.approachZ)*t;
  pos.push(x,height(x,z)+.033,z);uv.push(x/2.5,-z/2.5);
  if(i<xSteps&&j<zSteps){
   const q=j*(xSteps+1)+i,w=xSteps+1;
   indices.push(q,q+1,q+w,q+1,q+w+1,q+w);
  }
 }
 const apron=new T.BufferGeometry();
 apron.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 apron.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 apron.setIndex(indices);apron.computeVertexNormals();
 add(apron,'concrete');
 // The steel landing shoe is already on the walkable deck; there is no new jump.
 box('skin',[P.x,y+.021,z+.22],[P.halfWalk*2,.054,1.08],0,.016);
 for(const offset of [-.12,.15,.41])
  box('iron',[P.x,y+.051,z+offset],[P.halfWalk*2-.25,.017,.041],0,0);
 for(const s of [-1,1])for(const offset of [-.14,.44]){
  const X=P.x+s*(P.halfWalk-.13);
  rod('iron',[X,y+.047,z+offset],[X,y+.065,z+offset],.051);
 }
 for(const s of [-1,1]){
  const X=P.x+s*side;
  box('concrete',[X,y-.195,z],[.76,.46,.74],0,.092);
  box('coal',[X,y+2.10,z],[.32,4.14,.47],0,.071);
  box('skin',[X,y+2.18,z+.244],[.325,4.16,.045],0,.019);
  rod('iron',[X,y+2.95,z+.32],[X-s*.91,y+4.15,z+.32],.064);
  rod('iron',[X,y+2.95,z-.36],[X-s*.91,y+4.15,z-.36],.053);
  for(const yy of [.27,2.77,3.98])
   box('iron',[X,y+yy,z],[.56,.11,.58],0,.02);
  for(let j=0;j<4;j++){
   const x=P.x+s*(P.halfWalk-.13);
   const zz=P.approachZ-.71-j*1.15;
   box('gold',[x,height(x,zz)+.051,zz],[.11,.032,.63],0,0);
  }
 }
 // Narrow inspection canopy opens on both sides. Amber fixtures and bracing
 // distinguish the forge mouth from the blue rail controls.
 box('coal',[P.x,y+4.24,z],[8.02,.37,1.22],0,.12);
 box('skin',[P.x,y+4.43,z-.04],[8.14,.11,1.36],0,.072);
 for(let i=0;i<8;i++){
  const x=P.x+(i-3.5)*.86;
  box('iron',[x,y+4.03,z],[.082,.14,1.06],0,.022);
 }
 for(const s of [-1,1]){
  const x=P.x+s*2.15;
  box('panel',[x,y+4.012,z+.23],[.81,.12,.29],0,.036);
  box('gold',[x,y+3.943,z+.23],[.66,.034,.20],0,.015);
  rod('iron',[x,y+4.072,z+.30],[P.x+s*side,y+4.072,z+.36],.035);
 }
 return {apronTiles:indices.length/3,canopy:'open',guardLength:P.guardStart-P.guardEnd};
}
