// Final fit-out of the covered east passage. All added ductwork is overhead,
// independently of the already-authored window bays and gameplay colliders.
const ductZ=[-37.95,-34.2,-30.05,-25.9,-21.7,-17.3,-13.1,-9.4,-5.64];
export const EAST_HD_CENTER_LAMPS=Object.freeze([-37.19,-30,-22.22,-19.17,-13.49,-8.32]);
export const EAST_HD_DUCTS=Object.freeze([86.66,89.34]);
const ceilingRuns=Object.freeze([[86.105,87.29],[87.32,88.69],[88.72,89.895]].map(Object.freeze));
const ceilingGaps=EAST_HD_CENTER_LAMPS.map(z=>[z-.34,z+.34]);
export const EAST_CASSETTE_PLANE=3.803;
export function planEastHD(){
 const endpoints=[-37.94,...ceilingGaps.flat(),-5.61],panels=[];
 // Widths follow the corridor's three carrier rails. Adjacent columns
 // have alternating joint positions and do not terminate halfway into a lamp.
 for(const [col,[x1,x2]] of ceilingRuns.entries())for(let j=1;j<endpoints.length;j+=2){
  const first=endpoints[j-1]+.016,end=endpoints[j]-.016;
  const n=Math.max(1,Math.round((end-first)/(col===1?1.12:1.04)));
  let prev=first;
  for(let i=1;i<=n;i++){
   const next=i===n?end:first+(end-first)*i/n+(col===1?.085:-.060)*Math.sin(i*1.77+j*.47);
   const p={x1,x2,z1:prev+(i===1?0:.014),z2:next-(i===n?0:.014),y:EAST_CASSETTE_PLANE,
    alt:(i+2*col+j)%4===0,service:col===1&&i===Math.floor(n/2)+1&&[3,7,11].includes(j)};
   if(p.z2-p.z1>.24)panels.push(p);
   prev=next;
  }
 }
 return panels;
}

export function renderEastCassettes(M,panels,quad){
 const flat=(material,x1,x2,y,z1,z2)=>quad(material,[x1,y,z1],[x2-x1,0,0],[0,0,z2-z1]);
 const vec=(a,b)=>a.map((v,i)=>v-b[i]);
 const rim=(a,b,c,d)=>{
  quad(M.eastHDRim,a,vec(b,a),vec(c,a),true);
  quad(M.eastHDRim,a,vec(c,a),vec(d,a),true);
 };
 // Seat the visible joints against a closed dark carrier. The shadow line
 // is a recessed seam, not a row of see-through holes.
 const ends=[-37.94,...ceilingGaps.flat(),-5.61];
 for(let i=1;i<ends.length;i+=2)flat(M.eastHDCeilingAlt,86.08,89.92,3.862,ends[i-1],ends[i]);
 let inspection=0,modeled=0;
 for(const p of panels){
  const {x1,x2,z1,z2,y}=p,w=.025,t=.024;
  flat(p.alt?M.eastHDCeilingAlt:M.eastHDCeiling,x1+w,x2-w,y,z1+w,z2-w);
  const a=[x1,y+t,z1],b=[x2,y+t,z1],c=[x2,y+t,z2],d=[x1,y+t,z2],
   A=[x1+w,y,z1+w],B=[x2-w,y,z1+w],C=[x2-w,y,z2-w],D=[x1+w,y,z2-w];
  rim(a,b,B,A);rim(b,c,C,B);rim(c,d,D,C);rim(d,a,A,D);
  // Raised retention tabs, on the face of the steel rather than over a seam.
  for(const x of [x1+.075,x2-.075])for(const z of [z1+.066,z2-.066])
   flat(M.eastHDRim,x-.024,x+.024,y-.003,z-.012,z+.012);
  if(p.service){
   const x=(x1+x2)*.5,z=(z1+z2)*.5;
   flat(M.eastHDCeilingAlt,x-.333,x+.333,y-.006,z-.255,z+.255);
   for(const a of [-1,1]){
    flat(M.eastHDRim,x-.34,x+.34,y-.008,z+a*.258-.011,z+a*.258+.011);
    flat(M.eastHDRim,x+a*.337-.010,x+a*.337+.010,y-.008,z-.249,z+.249);
   }
   flat(M.eastHDCeiling,x-.105,x+.105,y-.012,z+.159,z+.186);
   inspection++;
  }
  modeled++;
 }
 return {cassettes:modeled,inspection};
}

export const EAST_HD_EDGE_RUNS=Object.freeze([[84.44,85.255],[90.745,91.56]].map(Object.freeze));
export const EAST_HD_DRAINS=Object.freeze([-35.9,-28.15,-20.4,-14.85,-8.6].flatMap(z=>[85.05,90.95].map(x=>Object.freeze({x,z}))));
export function renderEastHD({T,M,add,piece,quad,floorRect,low}){
 const panels=planEastHD(),profiles={pipes:[],collars:[]};let collars=0;
 const cassetteStats=renderEastCassettes(M,panels,quad);
 for(const x of EAST_HD_DUCTS){
  const y=3.414,run=ductZ.at(-1)-ductZ[0];
  profiles.pipes.push([x,y,(ductZ[0]+ductZ.at(-1))*.5,.109,run]);
  for(const [i,z] of ductZ.entries()){
   profiles.collars.push([x,y,z,.125,i%3===0?.139:.081]);
   collars++;
   if(i%2!==0){
    piece(M.eastHDCollar,x,3.535,z,.075,.29,.098);
    piece(M.eastHDCeilingAlt,x,3.817,z,.234,.06,.22);
   }
  }
  for(const z of [-35.1,-28.04,-21.71,-15.60,-8.18]){
   // Duct access/equipment ID is a stamped seam, not a wayfinding sign.
   piece(M.eastHDCeilingAlt,x,y-.111,z,.207,.048,.29);
   piece(M.eastHDCollar,x,y-.12,z+.061,.125,.016,.133);
  }
 }
 // The edge plates continue the steel deck into the post feet without
 // replacing the old walkway. A recessed joint separates both materials.
 const edges=[-37.94,-33.95,-30.37,-26.91,-22.53,-18.54,-14.19,-10.11,-5.62];
 for(const [x1,x2] of EAST_HD_EDGE_RUNS)for(let i=1;i<edges.length;i++){
  floorRect(M.joinSeal,x1,x2,edges[i-1],edges[i],.009);
  floorRect(M.eastHDDeckEdge,x1+.016,x2-.016,edges[i-1]+.014,edges[i]-.014,.012);
 }
 // Interrupted perimeter drains where wind-driven rain reaches the edge.
 // Recesses and rungs use flat world-UV quads; nothing sticks up into the path.
 for(const {x,z} of EAST_HD_DRAINS){
  floorRect(M.joinSeal,x-.105,x+.105,z-.55,z+.55,.016);
  for(const a of [-1,1])floorRect(M.eastHDCollar,x+a*.094-.012,x+a*.094+.012,z-.55,z+.55,.019);
  for(let i=0;i<9;i++){
   const k=z-.484+i*.121;floorRect(M.eastHDPipe,x-.08,x+.08,k-.011,k+.011,.0195);
  }
 }
 const pose=new T.Object3D();pose.rotation.x=Math.PI/2;
 for(const [name,items] of Object.entries(profiles)){
  const g=new T.CylinderGeometry(1,1,1,low?8:12);
  const object=new T.InstancedMesh(g,name==='pipes'?M.eastHDPipe:M.eastHDCollar,items.length);
  for(const [i,[x,y,z,r,length]] of items.entries()){
   pose.position.set(x,y,z);pose.scale.set(r,length,r);pose.updateMatrix();object.setMatrixAt(i,pose.matrix);
  }
  object.computeBoundingSphere();object.instanceMatrix.needsUpdate=true;
  object.name='JANUS / ventilation du couloir est';object.receiveShadow=true;add(object);
 }
 return {panels:panels.length,inspectionCassettes:cassetteStats.inspection,ductRuns:EAST_HD_DUCTS.length,collars,edgePlates:(edges.length-1)*EAST_HD_EDGE_RUNS.length,drains:EAST_HD_DRAINS.length,ductBatches:2};
}
