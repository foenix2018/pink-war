// Rue des Tanneurs, built from the actual stairwell, not a landmark in the road.
// The brackets join the top masonry of the shaft; the landing remains free.
export function m05EntrancePlan(room){
 const cx=(room.x1+room.x2)*.5,w=(room.x2-room.x1)*.5;
 const points=[[-1,8.03],[-.83,8.81],[-.53,9.34],[-.15,9.62],[.21,9.57],[.58,9.25],[.87,8.67],[1,8.05]];
 return {rear:room.z1+.12,front:room.z1-3.45,rib:points.map(([u,y])=>[cx+u*(w+.15),y]),
  braces:[room.x1+.033,room.x2-.033],yMin:7.15};
}
export function buildM05StationEnvelope(T,room,{M,quad,piece,add,low}){
 const {rear,front,rib,braces,yMin}=m05EntrancePlan(room),pl=low?3:4;
 const zSections=Array.from({length:pl+1},(_,i)=>front+(rear-front)*i/pl);
 const glass=M.metroGlazing,frame=M.rust,trim=M.dark;
 const axes=[],index=[],temp=new T.Vector3(),up=new T.Vector3(0,1,0);
 const beam=(a,b,w,h=w)=>{
  const A=new T.Vector3(...a),B=new T.Vector3(...b),U=B.clone().sub(A),C=A.clone().add(B).multiplyScalar(.5);
  const orient=new T.Quaternion().setFromUnitVectors(up,U.clone().normalize()),g=new T.BoxGeometry(w,U.length(),h);
  const s=axes.length/3, p=g.attributes.position;
  for(let i=0;i<p.count;i++)axes.push(...temp.fromBufferAttribute(p,i).applyQuaternion(orient).add(C).toArray());
  for(let i=0;i<g.index.count;i++)index.push(s+g.index.getX(i));g.dispose();
 };
 for(let i=0;i<rib.length-1;i++){
  const [[x,y],[X,Y]]=rib.slice(i,i+2),dx=X-x,dy=Y-y;
  for(const z of zSections)beam([x,y,z],[X,Y,z],.086,z===front?.19:.115);
  // Narrow opaque side lights give the historic glazed hood a material edge.
  const m=i===0||i===rib.length-2?M.plate:glass;
  const a=[x,y,front],u=[dx,dy,0],v=[0,0,rear-front];
  quad(m,a,v,u);quad(m,a,u,v);
  beam([x,y,front],[x,y,rear],.065,.11);
 }
 const last=rib.at(-1);beam([...last,front],[...last,rear],.098,.12);
 for(const x of braces){
  beam([x,yMin,rear+.035],[x,8.13,front+.32],.15,.19);
  beam([x,8.07,rear+.035],[x,8.13,front+.32],.13,.14);
  piece(trim,x,yMin-.16,rear+.10,.196,1.3,.105);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(axes,3));geo.setIndex(index);
 geo.computeVertexNormals();geo.computeBoundingSphere();
 // The existing rust material uses metric UVs. Keep cross sections and seams legible.
 const uv=[];for(let i=0;i<axes.length;i+=3)uv.push((axes[i]+axes[i+2])/1.5,axes[i+1]/1.5);
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const mesh=new T.Mesh(geo,frame);mesh.name='M05 / auvent cintré de la bouche Halles-Basses';mesh.receiveShadow=true;add(mesh);
 return {ribs:zSections.length,panes:rib.length-3,clearance:yMin};
}
