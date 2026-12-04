import {ShapeUtils,Vector2} from './vendor/three.webgpu.min.js';
const profiles=[
 {id:'clipped',profile:[[-.5,0],[-.37,.46],[-.22,1],[.20,1],[.39,.38],[.5,0]]},
 {id:'folded',profile:[[-.5,0],[-.35,.90],[-.17,.23],[.05,.74],[.21,.17],[.41,.63],[.5,0]]},
 {id:'stepped',profile:[[-.5,0],[-.41,.30],[-.14,.36],[.04,.89],[.28,.97],[.43,.61],[.5,0]]},
 {id:'vault',profile:[[-.5,0],[-.41,.50],[-.28,.79],[0,1],[.28,.79],[.41,.50],[.5,0]]}
];

export function m02ResidentialCrownPlan({x,z,side,index,w,d,deck,wallHeight=deck}){
 const row=Math.round((65-z)/22),family=profiles[((row+(side>0?1:0))%profiles.length+profiles.length)%profiles.length];
 const width=w*(.57+(index%3)*.020),depth=d*(.60+(row%3)*.038);
 const xx=x+side*w*.075,zz=z+((row%3)-1)*.52;
 // The old roof service deck, at deck + .43, remains a walkable collider.
 const y=deck+.418,h=Math.max(2.15+.28*(row%4)+(side>0?.31:0),wallHeight-y+1.12);
 return {id:family.id,base:y,z0:zz-depth/2,z1:zz+depth/2,
  ridge:family.profile.map(([a,b])=>[xx+a*width,y+b*h]),
  vent:{x:x-side*w*.28,z:zz+depth*.31,y}};
}

export function m02ResidentialCrownTriangles({ridge,base,z0,z1}){
 const cover=[],ends=[];
 for(let i=1;i<ridge.length;i++){
  const [a,A]=ridge[i-1],[b,B]=ridge[i];
  cover.push([[a,A,z0],[a,A,z1],[b,B,z1]],[[a,A,z0],[b,B,z1],[b,B,z0]]);
 }
 const contour=ridge.map(([x,y])=>new Vector2(x,y-base));
 for(const face of ShapeUtils.triangulateShape(contour,[])){
  for(const z of [z0,z1]){
   const a=face.map(i=>[ridge[i][0],ridge[i][1],z]);
   const [q,r,s]=a,n=(r[0]-q[0])*(s[1]-q[1])-(r[1]-q[1])*(s[0]-q[0]);
   ends.push((z===z0?n<0:n>0)?a:a.reverse());
  }
 }
 return {cover,ends};
}

export function addM02ResidentialCrown(T,root,plan,{cover,ends,low}){
 let triangles=0;
 for(const [type,faces] of Object.entries(m02ResidentialCrownTriangles(plan))){
  const p=[],uv=[];
  for(const face of faces)for(const [x,y,z] of face){p.push(x,y,z);uv.push(x*.23,(type==='cover'?z:y)*.23);}
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,type==='cover'?cover:ends);
  mesh.name='M02 / couronnement '+plan.id+' / '+type;mesh.castShadow=!low;mesh.receiveShadow=true;root.add(mesh);
  triangles+=faces.length;
 }
 return {triangles,batches:2};
}
