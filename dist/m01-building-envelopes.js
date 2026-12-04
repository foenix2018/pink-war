// The playable building footprint and its openings remain authored in the level
// layout. These envelopes are keyed to those actual wall lines; none adds a
// second wall in front of a doorway, an invisible room, or a new collider.
export function vesperEnvelopePlan(rooms) {
 const find=id=>rooms.find(r=>r.id===id);
 const glass=find('serre'),garage=find('remise'),hall=find('hall');
 const arch=Object.freeze([[0,0],[.095,.34],[.24,.74],[.41,.961],[.55,1],[.71,.89],[.86,.62],[1,0]]
  .map(([u,v])=>[glass.x1+(glass.x2-glass.x1)*u,glass.ceiling+4.25*v]));
 const bays=Array.from({length:9},(_,i)=>glass.z1+(glass.z2-glass.z1)*i/8);
 const teeth=Array.from({length:3},(_,i)=>{
  const w=(garage.x2-garage.x1)/3,x=garage.x1+w*i;
  return {x1:x,crest:x+w*.79,x2:garage.x1+w*(i+1),eave:7.6,top:9.78+i*.18};
 });
 return {glass,garage,hall,arch,bays,teeth};
}

// Emits geometry into the existing material batches. Support sections are
// rectangular, not cylinders: this reads as steelwork, without round overdraw.
export function buildVesperEnvelopes(T,rooms,{M,quad,box,add,low}) {
 const {glass,garage,hall,arch,bays,teeth}=vesperEnvelopePlan(rooms);
 const positions=[],indices=[];
 const frame=()=>{
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);geometry.computeVertexNormals(); geometry.computeBoundingSphere();
  const mesh=new T.Mesh(geometry,M.frame);mesh.name='M01 / charpentes des enveloppes';
  mesh.receiveShadow=true;mesh.castShadow=false;return add(mesh);
 };
 function beam(a,b,w,d=w,{joined=true}={}){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),way=B.clone().sub(A),center=A.clone().add(B).multiplyScalar(.5);
  const orient=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),way.clone().normalize());
  const g=new T.BoxGeometry(w,way.length(),d),p=g.attributes.position,k=positions.length/3,vertex=new T.Vector3();
  for(let i=0;i<p.count;i++)positions.push(...vertex.fromBufferAttribute(p,i).applyQuaternion(orient).add(center).toArray());
  for(let i=0;i<g.index.count;i++)if(!joined||i<12||i>=24)indices.push(k+g.index.getX(i));
  g.dispose();
 }
 const plate=(m,A,B,C,both=false)=>{
  const u=B.map((v,i)=>v-A[i]),v=C.map((n,i)=>n-A[i]);
  quad(m,A,u,v);if(both)quad(m,A,v,u);
 };
 // Municipal greenhouse: shallow asymmetric barrel vault, gasketed panes,
 // continuous ridge/eave rails, transverse porticoes and end clerestories.
 for(let i=0;i<arch.length-1;i++){
  const [x,y]=arch[i],[nextX,nextY]=arch[i+1];
  for(let j=0;j<bays.length-1;j++){
   const z=bays[j],nz=bays[j+1];
   // Opaque replacement infill is installed in situ, instead of an unrelated prop.
   const repaired=(i===1&&(j===0||j===1))||(i===5&&j===6);
   plate(repaired?M.paintedMetal:M.glass,[x,y,z],[x,y,nz],[nextX,nextY,z],repaired);
  }
  for(const z of bays)beam([x,y,z],[nextX,nextY,z],.17,.23);

 }
 for(const [i,[x,y]] of arch.entries()){
  beam([x,y,glass.z1],[x,y,glass.z2],i===0||i===arch.length-1?.23:.078,.18);
  if(i>0&&i<arch.length-1)for(const z of [glass.z1,glass.z2])beam([x,glass.ceiling-.06,z],[x,y,z],.12);
 }
 const caps=[],capIndex=[],capUv=[];
 function poly(pts){
  const k=caps.length/3;for(const p of pts){caps.push(...p);capUv.push(p[0]/3,p[1]/3);}
  capIndex.push(k,k+1,k+2);if(pts.length===4)capIndex.push(k,k+2,k+3);
 }
 for(const [z,s] of [[glass.z1,-1],[glass.z2,1]]){
  for(let i=0;i<arch.length-1;i++){
   const [[a,y],[b,Y]]=arch.slice(i,i+2),base=glass.ceiling;
   const pts=[[a,base,z],[b,base,z],[b,Y,z],[a,y,z]];
   if(y===base)pts.pop();else if(Y===base)pts.splice(2,1);
   poly(s>0?pts:pts.reverse());
  }
 }
 const capGeo=new T.BufferGeometry();capGeo.setAttribute('position',new T.Float32BufferAttribute(caps,3));
 capGeo.setAttribute('uv',new T.Float32BufferAttribute(capUv,2));capGeo.setIndex(capIndex);capGeo.computeVertexNormals();
 const cap=new T.Mesh(capGeo,M.glass);cap.name='M01 / tympans vitrés de la serre';add(cap);
 // Rescue garage: three independent northlight spans, no flat exterior slab.
 // The former 7 m interior ceiling/fixtures stay where gameplay expects them.
 for(const {x1,crest,x2,eave,top} of teeth){
  const {z1,z2}=garage;
  plate(M.corrugated,[x1,eave,z1],[x1,eave,z2],[crest,top,z1],true);
  plate(M.glass,[crest,top,z1],[crest,top,z2],[x2,eave,z1]);
  // Opaque raked end walls, vertical edge, matching the garage perimeter.
  const n=plateTriangle(T,M.corrugated,[[x1,eave,z1],[crest,top,z1],[x2,eave,z1],[x1,eave,z2],[x2,eave,z2],[crest,top,z2]]);
  n.name='M01 / pignons de la remise';add(n);
  for(const z of Array.from({length:low?5:7},(_,i)=>z1+(z2-z1)*i/(low?4:6))){
   beam([x1,eave,z],[crest,top,z],.15,.20);
   beam([crest,top,z],[x2,eave,z],.13,.14);
  }
  beam([crest,top,z1],[crest,top,z2],.16,.22);
  beam([x2,eave,z1],[x2,eave,z2],.18,.18);
 }
 // Tied portal ribs below the retained garage ceiling: one angular
 // haunch each side, no columns intrude into the vehicle lanes.
 for(const z of [77.8,84.5,91.2]){
  const l=garage.x1+.19,r=garage.x2-.19;
  beam([l,6.12,z],[l+2.35,6.83,z],.23,.26,{joined:false});
  beam([l+2.35,6.83,z],[r-2.35,6.83,z],.27,.28);
  beam([r-2.35,6.83,z],[r,6.12,z],.23,.26,{joined:false});
 }
 // Archive portico: single stone canopy with a change of section, anchored
 // to the entrance wall above the lintel. The ground remains column-free.
 const z=hall.z2;
 plate(M.stone,[1.55,4.27,z-.08],[1.55,4.19,z+1.85],[10.45,4.27,z-.08],true);
 plate(M.stone,[1.55,4.49,z-.08],[1.55,4.43,z+1.85],[10.45,4.49,z-.08],true);
 box(M.stone,1.55,10.45,4.19,4.43,z+1.79,z+1.85,{skip:['top','bottom','-z']});
 for(const x of [1.55,10.45])beam([x,4.36,z-.08],[x,4.30,z+1.83],.23,.10);
 for(const x of [2.4,9.6]){
  beam([x,3.54,z+.135],[x,4.23,z+1.42],.105,.13);
  box(M.frame,x-.11,x+.11,3.46,3.82,z+.14,z+.19);
 }
 beam([1.62,4.22,z+1.82],[10.38,4.22,z+1.82],.06,.08);
 frame();
 return {glassBays:bays.length-1,garageSpans:teeth.length,canopies:1};
}
function plateTriangle(T,mat,pts){
 const pos=pts.flat(),uv=pts.flatMap(([x,y])=>[x/2,y/2]),g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 return new T.Mesh(g,mat);
}
