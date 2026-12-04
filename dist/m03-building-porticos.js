import {Assembly} from './geo.js';
import {DEPOT,FACTORY} from './m03-layout.js';

export function m03PorticoPlan(){
 return [
  {id:'depot',normal:[-1,0],center:[DEPOT.x1,(DEPOT.door.z1+DEPOT.door.z2)/2],
   doorWidth:DEPOT.door.z2-DEPOT.door.z1,doorHeight:DEPOT.door.height,depth:3.72,roof:[
    [-4.50,5.52],[-3.72,6.45],[-1.40,6.75],[2.30,6.27],[4.12,5.62],[4.54,5.52]],
   brackets:[-3.98,3.98],baseFinish:'clad',beamFinish:'steel'},
  {id:'usine',normal:[0,1],center:[(FACTORY.door.x1+FACTORY.door.x2)/2,FACTORY.z2],
   doorWidth:FACTORY.door.x2-FACTORY.door.x1,doorHeight:FACTORY.door.height,depth:4.20,roof:[
    [-4.90,6.05],[-3.35,7.88],[-1.54,8.34],[.10,7.50],[1.68,8.36],[3.75,7.85],[4.90,6.07]],
   brackets:[-4.25,4.25],baseFinish:'inner',beamFinish:'trafo'}
 ];
}

export function buildM03BuildingPorticos(T,parent,{M,low=false}){
 const assembly=new Assembly();
 const add=(g,m)=>{assembly.add(g,m,undefined,false);g.dispose();};
 const box=(m,a,b,w,d)=>{
  const A=new T.Vector3(...a),B=new T.Vector3(...b),U=B.clone().sub(A),C=A.clone().add(B).multiplyScalar(.5);
  const orient=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),U.clone().normalize());
  const g=new T.BoxGeometry(w,U.length(),d).applyMatrix4(new T.Matrix4().compose(C,orient,new T.Vector3(1,1,1)));
  add(g,m);
 };
 const uvTile=2.1;
 function facets(m,qs){
  const vertices=[],uv=[];
  for(const corners of qs){
   const o=new T.Vector3(...corners[0]),u=new T.Vector3(...corners[1]).sub(o).normalize(),v=new T.Vector3(...corners.at(-1)).sub(o);
   const n=u.clone().cross(v).normalize(),vh=n.clone().cross(u);
   for(const i of (corners.length===3?[0,1,2]:[0,1,2,0,2,3])){
    const p=new T.Vector3(...corners[i]);vertices.push(...corners[i]);uv.push(p.dot(u)/uvTile,p.dot(vh)/uvTile);
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(g,m);
 }
 const members=[];
 for(const p of m03PorticoPlan()){
  // Clockwise tangent. Right handed model: x along façade, z outward.
  const [nx,nz]=p.normal,s=(u,y,v)=>[p.center[0]+nz*u+nx*v,y,p.center[1]-nx*u+nz*v];
  const D=p.depth,skin=M[p.baseFinish],steel=M[p.beamFinish],edge=M.dark,flats=[],edgeFaces=[];
  const front=(u,v)=>[u,v+(p.id==='usine'?.64:-.53)];
  const thick=p.id==='usine'?.265:.195,at=(v,r,t=0)=>s(v[0],v[1]-t,r);
  for(let i=0;i<p.roof.length-1;i++){
   const L=p.roof[i],R=p.roof[i+1],A=front(...L),B=front(...R);
   flats.push([at(L,.05),at(A,D),at(B,D),at(R,.05)]);
   flats.push([at(R,.05,thick),at(B,D,thick),at(A,D,thick),at(L,.05,thick)]);
   edgeFaces.push([at(A,D,thick),at(B,D,thick),at(B,D),at(A,D)]);
   box(steel,at(A,D-.18,thick+.025),at(B,D-.18,thick+.025),.134,.14);
   if(p.id==='usine'&&i%2===0)box(steel,at(L,.06,thick+.08),at(A,D,thick+.08),.105,.13);
  }
  for(const i of [0,p.roof.length-1]){
   const L=p.roof[i],A=front(...L),q=[at(L,.05),at(A,D),at(A,D,thick),at(L,.05,thick)];
   edgeFaces.push(i===0?q.reverse():q);
  }
  facets(skin,flats);facets(edge,edgeFaces);
  const y=p.doorHeight;
  for(const b of p.brackets){
   const high=p.id==='usine'?6.89:5.54;
   // Cantilevers connect to the masonry beyond the existing opening. Their
   // lowest point is still above door height; nothing is added to the lane.
   const lowY=y+.26,top=s(b,high,D-1.11);
   box(edge,s(b,lowY,.13),s(b,high+.32,.13),.44,.19);
   box(steel,s(b,lowY+.08,.25),top,.23,.22);
   box(steel,s(b,high+.14,.25),top,.19,.16);
   if(!low)box(M.white,s(b,lowY+.45,.232),s(b,high+.20,.232),.031,.02);
  }
  members.push({id:p.id,panels:p.roof.length-1,projection:D});
 }
 const root=new T.Group();root.name='M03 / portiques industriels';parent.add(root);
 assembly.build(root,{name:'M03 / portiques industriels'});for(const item of assembly.items)item.geometry.dispose();
 assembly.items.length=0;
 return {members,batches:root.children.length};
}
