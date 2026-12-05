import {ROOMS,MARKET_SKYLIGHT} from './m02-extension-layout.js';

// A pressed-steel long-span roof on the existing loading hall. Unlike
// the market, this service hall stays opaque: no decorative fake skylight.
export function m02DockSilhouettePlan(){
 const dock=ROOMS.find(r=>r.id==='quai');
 const x1=dock.x1+.148,x2=dock.x2-.148,cz=(dock.z1+dock.z2)/2,half=(dock.z2-dock.z1)*.477;
 const base=dock.ceiling+.285;
 const section=[[-1,.05],[-.83,.24],[-.58,.72],[-.24,1.44],[.08,1.78],[.28,1.70],
  [.54,1.20],[.79,.61],[1,.05]].map(([u,y])=>[cz+half*u,base+y]);
 if(section.at(-1)[0]>=MARKET_SKYLIGHT.z1)throw Error('Toiture du quai hors zone');
 return {dock,base,x1,x2,section};
}

export function attachM02DockSilhouette(T,{M,add}){
 const {base,x1,x2,section}=m02DockSilhouettePlan();
 const points=[[section[0][0],base],[section.at(-1)[0],base],...section.slice().reverse()];
 const shape=new T.Shape(points.map(([z,y])=>new T.Vector2(-z,y)));
 const g=new T.ExtrudeGeometry(shape,{depth:x2-x1,steps:1,bevelEnabled:false});
 g.rotateY(Math.PI/2);g.translate(x1,0,0);
 const a=g.attributes.uv;
 for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)/2.75,a.getY(i)/2.75);
 const o=new T.Mesh(g,[M.plate,M.corrugated]);o.name='N02 / coque du quai de chargement';
 o.receiveShadow=true;o.userData.noWorldShadow=true;add(o);
 // Four light-weight pitched ribs inside the hall, with clear floors.
 // The existing ceiling, lamps, hinges and door animation stay authoritative.
 const {dock}=m02DockSilhouettePlan(),positions=[],indices=[];
 const box=new T.BoxGeometry(1,1,1),matrix=new T.Matrix4(),rotation=new T.Quaternion(),up=new T.Vector3(0,1,0);
 function chord(a,b,w,d){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),n=positions.length/3,vertex=new T.Vector3();
  rotation.setFromUnitVectors(up,v.clone().normalize());matrix.compose(A.lerp(B,.5),rotation,new T.Vector3(w,v.length(),d));
  for(let i=0;i<box.attributes.position.count;i++)positions.push(...vertex.fromBufferAttribute(box.attributes.position,i).applyMatrix4(matrix).toArray());
  for(const i of box.index.array)indices.push(i+n);
 }
 const {z1,z2,ceiling}=dock,mid=(z1+z2)/2,stations=[.13,.32,.61,.83];
 for(const f of stations){
  const x=x1+(x2-x1)*f,a=[x,ceiling-1.42,z1+.18],b=[x,ceiling-.12,mid],c=[x,ceiling-1.42,z2-.18];
  chord(a,b,.21,.23);chord(b,c,.21,.23);
  chord([x,ceiling-1.48,z1+.17],[x,ceiling-1.48,z2-.17],.18,.19);
  for(const s of [-1,1]){
   const z=s<0?z1:z2;
   chord([x,ceiling-1.93,z+s*-.015],[x,ceiling-1.40,z+s*-.86],.15,.16);
   chord([x,ceiling-1.48,mid+s*4.44],[x,ceiling-.72,mid+s*2.39],.105,.12);
  }
 }
 box.dispose();
 const ribsGeo=new T.BufferGeometry();ribsGeo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 const uvRibs=[];for(let i=0;i<positions.length;i+=3)uvRibs.push(positions[i+2]/2.1,positions[i+1]/2.1);
 ribsGeo.setAttribute('uv',new T.Float32BufferAttribute(uvRibs,2));
 ribsGeo.setIndex(indices);ribsGeo.computeVertexNormals();
 const ribs=new T.Mesh(ribsGeo,M.steel);ribs.name='N02 / charpente intérieure du quai';
 ribs.receiveShadow=true;ribs.userData.noWorldShadow=true;add(ribs);
 return {roofs:1,facets:section.length-1,ribs:stations.length,triangles:g.attributes.position.count/3+indices.length/3};
}
