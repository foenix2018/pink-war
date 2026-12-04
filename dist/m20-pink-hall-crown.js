// The exterior roof of the PINK chamber, not the later sacrifice vault.
// Keep the original tiled inserts and doorway heights beneath the arch.
export function pinkHallCrownPlan(r){
 const base=r.height+r.h+.018,w=r.w*.496,depth=r.d+.46;
 return {base,depth,world:(u,h,v)=>[r.x+u,h,r.z+v],
  section:[[-1,.09],[-.90,.34],[-.78,1.10],[-.54,1.62],[-.25,2.01],[-.06,2.19],
   [.12,2.24],[.31,2.02],[.54,1.69],[.78,1.10],[.90,.34],[1,.09]].map(([u,h])=>[u*w,base+h])};
}

export function renderPinkHallCrown(T,root,r,mats,beam){
 const {base,section,depth,world}=pinkHallCrownPlan(r);
 const shape=new T.Shape([[section[0][0],base],[section.at(-1)[0],base],...section.slice().reverse()].map(pt=>new T.Vector2(...pt)));
 const shapeGeo=new T.ExtrudeGeometry(shape,{depth,steps:1,bevelEnabled:false});
 const roof=new T.Mesh(shapeGeo,[mats.ivory,mats.steel]);
 roof.position.set(r.x,0,r.z-depth/2);
 const uv=shapeGeo.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2.45,uv.getY(i)/2.45);
 roof.name='N20 / coque continue de la chambre PINK';roof.receiveShadow=true;roof.userData.noWorldShadow=true;root.add(roof);
 for(const side of [-1,1]){
  const v=side*(depth/2+.028);
  for(let i=1;i<section.length;i++){
   const [u,h]=section[i-1],[x,y]=section[i];
   beam(world(u,h-.065,v),world(x,y-.065,v),.078,'pinkPanel');
  }
 }
 return {stats:{facets:section.length-1,triangles:shapeGeo.attributes.position.count/3},
  dispose(){roof.removeFromParent();shapeGeo.dispose();}};
}
