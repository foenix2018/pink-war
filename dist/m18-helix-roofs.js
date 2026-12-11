import {Assembly} from './geo.js';
const specs=[
 [2.94,-.08,.12,.76,'steel'], // Atelier, sheet-metal capped
 [4.1,.19,-.09,.92,'ceramic'], // Archives, cut stone crown
 [2.57,-.15,.22,1.22,'concrete'], // Bunker, squat armored cap
 [3.15,.11,-.19,.67,'paint'], // Researcher's chamber
 [4.76,-.22,.13,.98,'white'], // Separation lab
 [7.28,.14,-.24,.70,'steel'], // Energy well / elevated service housing
 [4.19,-.14,.20,1.30,'concrete'], // Anchors / long parallelogram
];
export function helixSectorRoof(room,i){
 const [rise,shift,bias,rho,material]=specs[i],{x,z,w,d,height,h}=room,base=height+h+.355;
 const rings=[
  [0,0,0,.283,.407,.25],[rise*.45,shift*.48,bias*.43,.237,.367,.31],
  [rise*.70,shift*.57,bias*.50,.208,.341,.23],[rise,shift,bias,.156*rho,.303,.14],
 ].map(([y,u,v,W,D,c])=>[
   [-1+c,1],[1-c,1],[1,1-c],[1,-1+c],[1-c,-1],[-1+c,-1],[-1,-1+c],[-1,1-c]
 ].map(([a,b])=>[x+a*w*W+u*3.15,base+y,z+b*d*D+v*4.8]));
 return {rings,material,base};
}
export function attachHelixSectorRoofs(T,root,rooms,mats,{compact=false,omit=null}={}){
 const group=new T.Group();group.name='M18 / bâtiments HELIX';root.add(group);
 const model=new Assembly(),buckets=new Map();
 function add(m,points,tri=false){
  if(!buckets.has(m))buckets.set(m,[]);
  for(const i of tri?[0,1,2]:[0,1,2,0,2,3])buckets.get(m).push(...points[i]);
 }
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 let glazedFields=0;
 for(const [i,r] of rooms.entries()){
  if(omit?.has(r.id))continue;
  const {rings,material}=helixSectorRoof(r,i);
  for(let n=0;n<3;n++)for(let j=0;j<8;j++){
   const k=(j+1)%8,a=rings[n][j],b=rings[n][k],v=rings[n+1][j],w=rings[n+1][k];
   if(n!==1||j%2||i===2){add(n===2?material:'dark',[a,b,w,v]);continue;}
   const c=mix(a,b,.085),d=mix(a,b,.915),C=mix(v,w,.085),D=mix(v,w,.915);
   add('steel',[a,c,C,v]);add('steel',[d,b,w,D]);
   const l=mix(c,C,.14),h=mix(d,D,.14),L=mix(c,C,.86),H=mix(d,D,.86);
   add('steel',[c,d,h,l]);add('steel',[L,H,D,C]);
   const cx=r.x,cz=r.z,recess=([x,y,z])=>[x+(cx-x)*.018,y,z+(cz-z)*.018],inner=[l,h,H,L].map(recess);
   const p=[l,h,H,L];
   for(let q=0;q<4;q++){const Q=(q+1)%4;add('steel',[p[q],p[Q],inner[Q],inner[q]]);}
   add(i===5||i===6?'glass':'dark',inner);
   if(!compact&&i!==5){
    const U=mix(inner[0],inner[3],.65),V=mix(inner[1],inner[2],.65);
    const u=mix(U,L,.01),v=mix(V,H,.01);
    add('blue',[U,V,[v[0],v[1]+.044,v[2]],[u[0],u[1]+.044,u[2]]]);
   }
   glazedFields++;
  }
  const cap=rings.at(-1),center=cap[0].map((v,i)=>(v+cap[4][i])/2);
  for(let j=0;j<8;j++)add(material,[center,cap[j],cap[(j+1)%8]],true);
 }
 for(const [m,p] of buckets){
  const u=[],g=new T.BufferGeometry();
  for(let i=0;i<p.length;i+=3)u.push((p[i]+p[i+2])/2.9,p[i+1]/2.3+p[i+2]*.19);
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();
  model.add(g,mats[m],undefined,false);g.dispose();
 }
 model.build(group,{name:group.name});for(const item of model.items)item.geometry.dispose();model.items.length=0;
 return {stats:{sectors:rooms.filter(r=>!omit?.has(r.id)).length,glazedFields,batches:group.children.length},
  dispose(){for(const m of group.children)m.geometry.dispose();group.removeFromParent();}};
}
