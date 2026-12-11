// Fixed open leaves dress the existing bunker openings. Nothing here changes
// the collision aperture or introduces a second mission interaction.
export function planFrontDoorway(b){
 const half=b.opening/2,z=b.z+b.hd;
 const side=b.damaged<0?-1:1;
 return {
  arch:{x:b.x,z,half},
  leaf:{x:b.x+side*(half+1.40),z:z+.54,width:2.32,height:2.86,side,kind:side<0?'hinged':'sliding'},
  threshold:{x1:b.x-half+.19,x2:b.x+half-.19,z1:z-.63,z2:z+2.42}
 };
}

export function dressFrontDoorway(T,b,y,height,{add,box,rod}){
 const {arch:a,leaf:d,threshold:f}=planFrontDoorway(b);
 const z=a.z,top=y+3.16,side=d.side;
 // A flush threshold follows the same piecewise terrain as the walkable floor.
 const positions=[],uv=[],ids=[],nx=12,nz=13;
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const u=i/nx,v=j/nz,taper=.13*Math.abs(v-.5);
  const x=f.x1+(f.x2-f.x1)*(taper+(1-2*taper)*u);
  const zz=f.z1+(f.z2-f.z1)*v+(.095*Math.cos(i*.83)-.045*Math.sin(i*1.36))*v*v;
  positions.push(x,height(x,zz)+.037,zz);uv.push(x/2.5,-zz/2.5);
  if(i<nx&&j<nz){const k=j*(nx+1)+i,w=nx+1;ids.push(k,k+w,k+1,k+1,k+w,k+w+1);}
 }
 const slab=new T.BufferGeometry();
 slab.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 slab.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 slab.setIndex(ids);slab.computeVertexNormals();
 add(slab,'ceramic');
 // Match each side of the door to the reinforced concrete opening.
 for(const s of [-1,1]){
  const x=b.x+s*(a.half+.14);
  box('ash',[x,y+1.6,z+.455],.24,3.19,.25,0,.026);
  for(const yy of [.42,1.56,2.77])
   rod('rust',[x,y+yy,z+.59],[x,y+yy,z+.66],.046);
  box('iron',[x,y+.12,z+.54],.43,.24,.31,0,.045);
 }
 box('ash',[b.x,top+.06,z+.51],b.opening+.38,.25,.33,0,.062);
 box('rust',[b.x,top+.025,z+.685],b.opening-.19,.06,.044,0,0);
 // West: a hinged leaf locked against the wall. East: a leaf caught in the
 // open position under the visible exterior rail, not across the path.
 box('ash',[d.x,y+.13+d.height/2,d.z],d.width,d.height,.14,0,.11);
 box('rust',[d.x,y+.15+d.height/2,d.z+.08],d.width-.16,d.height-.19,.055,0,0);
 for(const yy of [.35,1.68,2.59])
  box('iron',[d.x,y+yy,d.z+.125],d.width-.13,.12,.064,0,.025);
 const sx=d.x+side*.70;
 box('dark',[sx,y+1.14,d.z+.14],.38,.29,.12,0,.059);
 rod('iron',[sx-.14,y+1.15,d.z+.245],[sx+.14,y+1.15,d.z+.245],.039);
 if(d.kind==='hinged'){
  const hingeX=b.x-a.half-.27;
  for(const yy of [.48,1.61,2.66])
   rod('rust',[hingeX,y+yy-.13,d.z+.12],[hingeX,y+yy+.17,d.z+.12],.072);
 }else{
  const trackX=b.x+(d.x-b.x)*.56,trackWidth=d.x+d.width*.55-(b.x-a.half);
  box('iron',[trackX,top+.21,d.z+.025],trackWidth,.155,.31,0,.041);
  for(const dx of [-.79,.79]){
   box('dark',[d.x+dx,top+.04,d.z+.13],.24,.23,.26,0,.042);
   rod('rust',[d.x+dx,top+.05,d.z+.16],[d.x+dx,top+.05,d.z+.27],.092);
  }
 }
 // A covered fixture and connecting conduit rather than a floating emitter.
 box('dark',[b.x,top+.26,z+.74],.79,.23,.29,0,.055);
 box('blue',[b.x,top+.18,z+.92],.62,.064,.043,0,.018);
 const conduitX=b.x-side*(a.half+.51);
 rod('dark',[b.x+.2,top+.28,z+.68],[conduitX,top+.28,z+.60],.037);
 rod('dark',[conduitX,top+.28,z+.60],[conduitX,top-.62,z+.59],.037);
 box('iron',[conduitX,top-.63,z+.58],.29,.34,.18,0,.039);
 return {opening:a.half*2,leaf:d.kind,thresholdTriangles:ids.length/3};
}
