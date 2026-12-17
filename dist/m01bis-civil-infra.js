import {indexStationGeometry} from './m01bis-index-static.js';
import {limb,merge} from './geo.js';
import {M01_INFRA} from './m01bis-civil-infra-plan.js';

const palette={
 steel:0x59666e,chrome:0x879391,pipe:0x41494b,dark:0x383c41,
 oxide:0x7d5342,red:0x78483f,roof:0x586371,pale:0x82929a,
 concrete:0x8a8882,glass:0x7a959e,agedGlass:0x7c8889,
 ivory:0xc2b39b,white:0xffe6be,teal:0x586e6b
};

function kit(T,key,low){
 const s=M01_INFRA[key],root=new T.Group();
 root.name={
  yard:'Caserne · galerie couverte des secours',
  hangar:'Hangar · travée de maintenance',
  street:'Avenue · marquise de l’accueil civil',
  viaduct:'Viaduc · poste des réseaux'
 }[key];
 root.position.set(s.x,s.y,s.z);root.rotation.y=s.yaw;
 const buckets=[[],[],[],[]],materials=[
  new T.MeshStandardMaterial({vertexColors:true,metalness:.48,roughness:.64}),
  new T.MeshStandardMaterial({vertexColors:true,roughness:.92}),
  new T.MeshStandardMaterial({vertexColors:true,metalness:.21,roughness:.26,transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide}),
  new T.MeshStandardMaterial({vertexColors:true,emissive:0xffdeba,emissiveIntensity:.75,roughness:.55})
 ];
 let seed=9107+key.length;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function add(g,c,b=0){
  if(g.index){const non=g.toNonIndexed();g.dispose();g=non;}
  const rgba=new T.Color(palette[c]).multiplyScalar(.95+.10*random());
  const a=g.getAttribute('position'),colors=new Float32Array(a.count*3);
  for(let i=0;i<a.count;i++){const f=.96+.04*Math.sin(a.getX(i)*39.1+a.getZ(i)*13);colors.set([rgba.r*f,rgba.g*f,rgba.b*f],i*3);}
  buckets[b].push({g,colors});
 }
 const box=(c,x,y,z,w,h,d,b=0)=>add(new T.BoxGeometry(w,h,d).translate(x,y,z),c,b);
 function beam(c,a,b,width,depth,kind=0){
  const u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u);
  const g=new T.BoxGeometry(width,dir.length(),depth);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()));
  const p=u.add(v).multiplyScalar(.5);add(g.translate(p.x,p.y,p.z),c,kind);
 }
 const pipe=(c,a,b,r)=>add(limb(a,b,r,r,low?7:10),c);
 function contour(c,pts,r){
  for(let i=1;i<pts.length;i++)pipe(c,pts[i-1],pts[i],r);
 }
 function sheet(c,x1,x2,z1,z2,y1,y2,k=0){
  const g=new T.BufferGeometry();
  // Pair of sides for corrugated sheets / mullioned glass; geometric slope.
  g.setAttribute('position',new T.Float32BufferAttribute([x1,y1,z1,x2,y1,z1,x2,y2,z2,x1,y2,z2],3));
  // One side per material; the shared vertices otherwise cancel opposing normals.
  g.setIndex([0,2,1,0,3,2]);g.computeVertexNormals();
  const g2=g.clone();g2.setIndex([1,2,0,2,3,0]);g2.computeVertexNormals();
  add(g,c,k);if(k!==2)add(g2,c,k);else g2.dispose();
 }
 function lamp(u,v,y,len=1.35){
  box('dark',u,y,v,len,.083,.167);
  box('white',u,y-.048,v,len-.095,.022,.104,3);
  for(const x of [u-len*.42,u+len*.42]){
   beam('pipe',[x,y+.035,v],[x,y+.38,v],.025,.025);
  }
 }
 const drop=key==='street'?.21:.35;
 const edge=(z)=>s.h-drop*(z/s.d+.5);
 const front=s.d/2,back=-front;
 function shoe(x,z){
  box('concrete',x,.067,z,.398,.134,.398,1);
  box('dark',x,.146,z,.326,.027,.325);
  for(const u of [-.118,.118])for(const v of [-.118,.118])pipe('chrome',[x+u,.157,z+v],[x+u,.181,z+v],.017);
 }
 function strut(x,z){
  shoe(x,z);
  const top=edge(z)-.14;
  box('steel',x,(top+.16)/2,z,.165,top-.16,.165);
  box('chrome',x,(top+.16)/2,z-.09,.038,top-.16,.026);
  for(const sign of [-1,1])beam('steel',[x,top-.63,z],[x+.56*sign,top,z],.086,.075);
 }
 for(const [x,z] of s.posts)strut(x,z);
 // The rear receivers are wall plates, not decorating pillars in the aisle.
 const spans=low?5:7;
 for(let n=0;n<=spans;n++){
  const x=s.w*(n/spans-.5)*.95;
  beam('dark',[x,edge(back)-.11,back],[x,edge(front)-.11,front],.121,.122);
  beam('steel',[x,edge(back)-.58,back+.04],[x,edge(back+.90)-.11,back+.90],.068,.060);
  box('oxide',x,edge(back)-.37,back+.011,.262,.63,.074);
 }
 for(const z of [back+.09,front-.09])box('dark',0,edge(z)-.16,z,s.w,.25,.13);
 const panels=key==='street'?12:Math.ceil(s.w/.68);
 for(let i=0;i<panels;i++){
  const a=s.w*(i/panels-.5),b=s.w*((i+1)/panels-.5);
  const frame=key==='street'&&i!==1&&i!==8&&i!==9, missing=key==='street'&&(i===1||i===8);
  if(!missing)sheet(frame?(i%4===0?'agedGlass':'glass'):(i%4?'roof':'pale'),a+.004,b-.004,back,front,s.h,edge(front),frame?2:0);
  beam('chrome',[a,edge(back)+.014,back],[a,edge(front)+.014,front],.036,.032);
  if(!frame&&!missing)for(const f of [.28,.58,.82]){
   const u=a+(b-a)*f;
   beam(i%2?'steel':'roof',[u,edge(back)+.009,back],[u,edge(front)+.009,front],.023,.022);
  }
 }
 // Standing drip edges, gutter, slotted downpipe bracket and foot elbow.
 box('oxide',0,edge(front)-.105,front-.015,s.w,.139,.058);
 for(const u of [-s.w*.49,s.w*.49])box('chrome',u,edge(front)-.081,front-.01,.052,.149,.106);
 const clean=s.posts[0],x0=clean[0]-.125,z0=clean[1];
 contour('pipe',[[x0,edge(front)-.10,front],[x0,edge(front)-.32,front-.075],[x0,edge(front)-.43,z0],[x0,.24,z0],[x0,.14,z0+.03],[x0,.125,z0+.13]],.040);
 for(const y of [.57,1.42,2.52])box('chrome',x0+.025,y,z0,.119,.052,.112);
 for(const u of key==='viaduct'?[0]:[-s.w*.25,s.w*.25])lamp(u,back+s.d*.57,edge(0)-.36,key==='hangar'?1.76:1.28);
 if(key==='yard'){
  // Painted service-zone edge, worn gaps near the posts, and rear storage shutters.
  for(let i=0;i<18;i++)if(i!==3&&i!==11&&i!==16)box('ivory',-s.w*.48+i*.60,.012,front-.21,.41,.008,.075,1);
  for(let i=0;i<5;i++){
   const x=-4.05+i*1.81;
   box('dark',x,2.46,back+.075,1.72,.52,.085);
   for(const y of [2.26,2.36,2.46,2.56,2.66])box('steel',x,y,back+.128,1.56,.030,.041);
  }
 }
 if(key==='hangar'){
  // Rear service rail and translucent segmented splash shield under the gantry.
  box('dark',0,1.71,back+.104,s.w-.27,2.73,.15);
  for(let i=0;i<4;i++){
   const u=-2.46+i*1.64;
   box('steel',u,1.33,back+.188,1.52,1.49,.082);
   box('pipe',u,1.32,back+.237,1.41,1.30,.022);
   for(let j=0;j<6;j++)box('steel',u,.82+j*.17,back+.254,1.32,.028,.034);
   box('oxide',u,2.41,back+.19,1.52,.397,.092);
   for(const xx of [u-.68,u+.68])pipe('chrome',[xx,2.53,back+.228],[xx,2.53,back+.256],.026);
  }
  for(const v of [-.11,.22])box('chrome',0,edge(v)-.31,v,s.w*.93,.071,.077);
  for(const x of [-2.4,2.4])beam('steel',[x,2.77,back+.11],[x,edge(0)-.37,0],.083,.073);
 }
 if(key==='street'){
  // Continuous facade band in enamel with drainage breaks, not a wayfinding sign.
  for(let i=0;i<6;i++)box(i%2?'dark':'teal',-4.25+i*1.70,edge(back)-.21,back+.055,1.53,.252,.069);
  for(const u of [-3.23,3.54]){
   box('dark',u,2.57,back+.14,.29,.56,.11);
   box('white',u,2.57,back+.201,.196,.39,.010,3);
  }
 }
 if(key==='viaduct'){
  // Ventilated galvanized casings hung on the service wall, with conduit
  // descending into the paved channel. No second crossing or invisible wall.
  for(let i=0;i<3;i++){
   const x=-1.52+i*1.46;
   box('dark',x,2.48,back+.303,1.16,.83,.44);
   box('teal',x,2.48,back+.544,1.02,.73,.041);
   for(let j=0;j<5;j++)box('pipe',x,2.31+j*.079,back+.575,.79,.024,.021);
   contour('oxide',[[x-.23,2.13,back+.30],[x-.23,1.91,back+.26],[x-.41,1.79,back+.21],[x-.41,.46,back+.21]],.031);
  }
  for(const height of [1.12,2.38,2.93])box('steel',0,height,back+.205,s.w-.57,.095,.128);
 }
 for(const [n,parts] of buckets.entries()){
  if(!parts.length)continue;
  const g=merge(parts.map(({g})=>g)),color=new Float32Array(g.getAttribute('position').count*3);
  let i=0;for(const p of parts){color.set(p.colors,i);i+=p.colors.length;p.g.dispose();}
  g.setAttribute('color',new T.BufferAttribute(color,3));const packing=indexStationGeometry(T,g);g.computeBoundingSphere();
  const o=new T.Mesh(g,materials[n]);o.userData.packing=packing;o.castShadow=n<2;o.receiveShadow=n<2;root.add(o);
 }
 return root;
}

export function attachM01CivilInfra(T,parent,key,{low=false}={}){
 const group=kit(T,key,low);parent.add(group);return group;
}
