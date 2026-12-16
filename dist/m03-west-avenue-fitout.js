import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

// Original walkable surfaces remain authoritative. Wall parts sit against
// the two finished shop bays; pavement pieces are flush with the sidewalk.
export function makeM03WestAvenueFitout(T){
 const group=new T.Group();group.name='M03 / avenue ouest : réseaux et voirie';
 const palette={frame:[0x34414a,.74,.39],zinc:[0x798a94,.56,.63],rubber:[0x1e2529,.93,.01],copper:[0x63493e,.77,.34]};
 const bins=new Map();
 function add(id,g,x,y,z){
  g.translate(x,y,z);if(!bins.has(id))bins.set(id,[]);bins.get(id).push(g);
 }
 const box=(id,x,y,z,w,h,d)=>add(id,new T.BoxGeometry(w,h,d),x,y,z);
 function span(id,p,q,r,points=8){
  const A=new T.Vector3(...p),B=new T.Vector3(...q),d=B.clone().sub(A),C=A.lerp(B,.5);
  const g=new T.CylinderGeometry(r,r,d.length(),points);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
  add(id,g,C.x,C.y,C.z);
 }
 const pipe=(id,ps,r)=>{for(let i=1;i<ps.length;i++)span(id,ps[i-1],ps[i],r);};
 for(const [a,b,feed] of [[-.91,-11.72,-6.69],[11.68,.78,6.03]]){
  for(const [y,id] of [[3.14,'copper'],[3.245,'frame']]){
   span(id,[-10.813,y,a],[-10.813,y,b],.025);
   for(const z of [a*.86+b*.14,a*.5+b*.5,a*.14+b*.86])box('zinc',-10.960,y,z,.304,.063,.078);
  }
  box('frame',-10.981,1.94,feed,.183,.66,.54);
  box('rubber',-10.881,1.94,feed,.025,.59,.471);
  box('zinc',-10.858,1.94,feed,.031,.545,.421);
  for(const y of [1.737,2.139])for(const z of [feed-.147,feed+.147])
   span('frame',[-10.843,y,z],[-10.824,y,z],.017,6);
  span('frame',[-10.825,1.809,feed+.116],[-10.825,1.989,feed+.116],.021,7);
  for(const z of [feed-.14,feed+.14]){
   box('frame',-10.933,2.286,z,.077,.077,.080);
   pipe('copper',[[-10.916,2.305,z],[-10.916,2.88,z],[-10.813,3.140,z+Math.sign(z-feed)*.085]],.024);
  }
 }
 for(const z of [5.92,-.71,-7.41,-14.26,-22.67]){
  box('rubber',-8.297,.1358,z,.306,.0046,1.028);
  for(const x of [-8.426,-8.168])box('zinc',x,.138,z,.027,.005,.995);
  for(let i=0;i<10;i++)box('zinc',-8.296,.139,z-.433+i*.096,.225,.005,.035);
  for(const dz of [-.501,.501])box('frame',-8.297,.1376,z+dz,.286,.005,.030);
 }
 for(const z of [-5,-23]){
  for(const x of [-8.646,-8.434])for(const dz of [-.168,.168])
   span('zinc',[x,.433,z+dz],[x,.466,z+dz],.027,6);
  span('frame',[-8.54,.428,z],[-8.54,.571,z],.151,10);
 }
 for(const [id,pieces] of bins){
  const [color,roughness,metalness]=palette[id];
  const geometry=mergeGeometries(pieces);
  const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness,metalness}));
  m.name='Voirie ouest / '+id;m.receiveShadow=true;group.add(m);
  for(const g of pieces)g.dispose();
 }
 return group;
}
