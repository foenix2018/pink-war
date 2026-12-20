// Architectural dressing for the existing access; no new collider, doorway,
// stairs or gameplay controls. All fixtures lie on the facade or handrail.
export function archiveApproachPlan(door,stairs){
 const a=door.width*.5;
 return Object.freeze({
  jambs:[door.x-a-.17,door.x+a+.17],
  services:[door.x-a-1.42,door.x+a+1.42],
  sill:{x:door.x,y:door.y,z:door.z+.019,w:door.width-.115},
  railHeads:[stairs.x-stairs.width/2,stairs.x+stairs.width/2],
  landing:{x:stairs.x,y:stairs.high,z:stairs.z0-.43,w:stairs.width-.22}
 });
}
export function dressArchiveApproach({T,door,stairs,box,beam,slab,sign,put,geometries,metal,steel,dark,signal}){
 const p=archiveApproachPlan(door,stairs),{y,z}=door;
 for(const [i,X] of p.jambs.entries()){
  // Four layered parts stay outside the sliding leaves' opening.
  box(dark,X,y+1.28,z-.205,.208,2.52,.118);
  box(metal,X,y+1.294,z-.278,.125,2.44,.044);
  box(steel,X,y+.094,z-.240,.186,.166,.151);
  box(signal,X,y+2.227,z-.310,.027,.169,.018);
  const F=p.services[i],lo=Math.min(X,F),hi=Math.max(X,F);
  beam(metal,[lo,y+2.879,z-.227],[hi,y+2.879,z-.227],.043);
  beam(dark,[lo,y+3.038,z-.229],[hi,y+3.038,z-.229],.031);
  box(steel,F,y+2.94,z-.214,.32,.377,.168);
  box(dark,F,y+2.939,z-.311,.254,.306,.054);
  box(signal,F,y+2.99,z-.344,.077,.034,.019);
  for(const x of [lo+.175,hi-.175])box(steel,x,y+2.959,z-.242,.070,.253,.086);
 }
 box(dark,door.x,y+2.682,z-.197,door.width+.36,.112,.105);
 box(metal,door.x,y+2.702,z-.260,door.width+.21,.052,.054);
 // Use face-only ribs on the caps, not individual boxes protruding into feet.
 const pos=[],idx=[];
 for(let i=0;i<8;i++){
  const q=(i-3.5)*.117,a=pos.length/3,dd=.012;
  pos.push(-.5,0,q+dd,.5,0,q+dd,.5,0,q-dd,-.5,0,q-dd);
  idx.push(a,a+1,a+2,a,a+2,a+3);
 }
 const grip=new T.BufferGeometry();grip.name='AEGIS / rainures de seuil';
 grip.setAttribute('position',new T.Float32BufferAttribute(pos,3));grip.setIndex(idx);grip.computeVertexNormals();geometries.push(grip);
 for(const n of [p.sill,p.landing]){
  slab(dark,n.x,n.y+.013,n.z,n.w,.025,.288);
  put(grip,steel,n.x,n.y+.027,n.z,n.w-.116,1,.298);
 }
 for(const x of p.railHeads){
  // Reinforcing sleeves sit on the existing handrail, outside the walking width.
  box(dark,x,stairs.high+.12,stairs.z0-.11,.118,.218,.193);
  box(metal,x,stairs.high+.977,stairs.z0+.039,.117,.102,.164);
  box(steel,x,stairs.high+.593,stairs.z0-.022,.084,1.02,.087);
  box(signal,x,stairs.high+.66,stairs.z0-.081,.057,.15,.029);
 }
 sign('BIBLIOTHÈQUE','TERMINAL DES ARCHIVES',door.x,y+2.979,z-.257,{w:2.61,h:.42,yaw:Math.PI});
 return p;
}
