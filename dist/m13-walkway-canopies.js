const shapes=[
 {x:-67.8,finish:'ochre',profile:[[-1.035,.024],[-.81,.32],[-.39,.58],[.28,.61],[.80,.34],[1.035,.024]]},
 {x:-42.8,finish:'verde',profile:[[-1.035,.024],[-.74,.28],[-.46,.60],[-.13,.53],[.58,.22],[1.035,.024]]},
 {x:-6.76,finish:'rail',profile:[[-1.035,.024],[-.55,.47],[-.10,.32],[.34,.59],[.64,.42],[1.035,.024]]}
];
export function m13WalkwayCanopies(base){
 return shapes.map(f=>({...f,y:base+3.19,z1:65.025,z2:70.92,top:f.profile.map(([u,h])=>[f.x+u,base+3.19+h])}));
}
export function attachM13WalkwayCanopy(T,item,{M,p}){
 const {x,y,z1,z2,top,finish}=item;
 const pts=[[x-1.035,y],[x+1.035,y],...top.toReversed()];
 const s=new T.Shape(pts.map(k=>new T.Vector2(...k)));
 const g=new T.ExtrudeGeometry(s,{depth:z2-z1,steps:1,bevelEnabled:false});g.translate(0,0,z1);
 // The existing light channel is unchanged and the folded cap fits its posts.
 const triangles=g.attributes.position.count/3;
 p(M[finish],0,0,0,1,1,1,g);g.dispose();
 return triangles;
}
