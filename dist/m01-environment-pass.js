import {planM01RescueMarquee,attachM01RescueMarquee} from './m01-rescue-marquee.js';
import {m01UpperBlockProfiles,addM01UpperBlockProfiles} from './m01-original-block-survey.js';
import {m01StreetSpandrels,addM01StreetSpandrels} from './m01-street-spandrels.js';
import {attachVesperMidground} from './m01-skyline-buildings.js';
import {merge} from './geo.js';

// Mid-distance infrastructure outside the authored map, not phantom rooms inside it.
export const M01_MIDGROUND=Object.freeze([
 {x:-128,z:101,w:22,d:17,h:20,kind:'warehouse',tone:0},{x:-128,z:37,w:15,d:22,h:26,kind:'utility',tone:1},
 {x:-118,z:-21,w:19,d:16,h:29,kind:'housing',tone:2},{x:-81,z:-126,w:20,d:21,h:23,kind:'warehouse',tone:0},
 {x:-38,z:-126,w:18,d:21,h:28,kind:'utility',tone:2},{x:20,z:-130,w:24,d:18,h:19,kind:'warehouse',tone:1},
 {x:62,z:-118,w:14,d:16,h:32,kind:'housing',tone:2},{x:91,z:-76,w:18,d:23,h:25,kind:'warehouse',tone:0},
 {x:96,z:-16,w:20,d:19,h:25,kind:'utility',tone:1},{x:90,z:42,w:20,d:16,h:24,kind:'housing',tone:0},
 {x:92,z:84,w:18,d:22,h:25,kind:'utility',tone:1},{x:49,z:145,w:24,d:22,h:18,kind:'warehouse',tone:2},
 {x:-12,z:150,w:17,d:19,h:23,kind:'housing',tone:1},{x:-63,z:146,w:22,d:17,h:21,kind:'warehouse',tone:0},
].map(Object.freeze));
const facades=Object.freeze([
 {axis:'z',at:73,lo:-33,hi:-15,s:1},{axis:'x',at:-15,lo:45,hi:73,s:1},
 {axis:'z',at:78,lo:17,hi:37,s:1},{axis:'x',at:17,lo:48,hi:78,s:-1},
 {axis:'x',at:-13,lo:3,hi:37,s:1},{axis:'x',at:15,lo:22,hi:46,s:-1},
 {axis:'z',at:-48,lo:-24,hi:0,s:1},{axis:'z',at:-54,lo:20,hi:38,s:1},
]);
const centers=Object.freeze([
 [-91,36,-.10,'yard'],[-48,86,0,'street'],[-38,88,0,'street'],[-8,82,0,'street'],
 [-1.8,72,0,'street'],[-2,42,0,'street'],[2,23,0,'street'],[1.8,-11,0,'street'],
 [5.4,-65,0,'archive'],[10.9,-65,0,'archive'],[19.3,-82,0,'glass'],[30.8,-77,0,'glass'],
]);
const streetIslands=[
 {id:'terre-plein-ouest',x:-54,z:79,w:3.64,d:2.08,h:.65},
 {id:'terre-plein-est',x:-38,z:80,w:3.48,d:1.88,h:.61},
 {id:'jardiniere-triage',x:9,z:81.5,w:3.02,d:1.76,h:.58},
];
function distanceSegment(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
 return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
}
export function m01IslandPlan(obstacles,layout){
 const paths=[layout.route,...layout.workshop.approaches.map(v=>v.points),layout.workshop.toJournal];
 return streetIslands.filter(p=>{
  const room=Math.hypot(p.w,p.d)/2+1.25;
  if(paths.some(rs=>rs.slice(1).some((b,i)=>distanceSegment(p.x,p.z,rs[i],b)<room)))return false;
  return !obstacles.some(o=>!o.buildingSlab&&!o.walkableSurface&&(o.y||0)<p.h&&(o.y||0)+o.height>.025&&Math.abs(o.x-p.x)<o.hx+p.w/2+.24&&Math.abs(o.z-p.z)<o.hz+p.d/2+.24);
 });
}
export function m01EnvironmentPlan(parts,obstacles=[]){
 const repairs=[];
 for(const face of facades){
  const axis=face.axis,c=axis==='z'?'x':'z',w=axis==='z'?'w':'d',d=axis==='z'?'d':'w';
  const supports=parts.filter(p=>!p.window&&!p.slab&&['brick','plaster','concrete'].includes(p.mat)&&Math.abs(p[axis]-face.at)<.04&&p[c]>face.lo+.4&&p[c]<face.hi-.4&&p[w]>=2.55&&p[d]<=.45&&p.y>=3.64&&p.y<=8.4&&p.h>=.60);
  for(const [j,p] of supports.entries()){
   if(j%2!==0)continue;
   repairs.push({x:p.x,z:p.z,y:p.y,base:p,axis,side:face.s,length:p[w]-.31,depth:p[d]/2,offset:p[d]/2+.037});
  }
 }
 const zones=centers.map(([x,z,rot,kind])=>({x,z,rot,kind})).filter(p=>!obstacles.some(o=>!o.buildingSlab&&!o.walkableSurface&&(o.y||0)<.24&&(o.y||0)+o.height>.02&&Math.abs(o.x-p.x)<o.hx+.46&&Math.abs(o.z-p.z)<o.hz+.46));
 const interiors=[
  {id:'atelier-mur',axis:'x',at:-54,along:29,side:-1,max:11.5},
  {id:'atelier-retour',axis:'z',at:21,along:-47,side:1,max:9.5},
 ].flatMap(t=>{
  const c=t.axis==='x'?'z':'x',normal=t.axis==='x'?'hx':'hz',width=t.axis==='x'?'hz':'hx';
  const o=obstacles.find(q=>q.surface==='concrete'&&Math.abs(q[t.axis]-t.at)<.04&&Math.abs(q[c]-t.along)<.1&&q[width]*2>=t.max&&q.height>=2.7&&(q.y||0)===0);
  return o?[{...t,x:o.x,z:o.z,depth:o[normal],length:t.max,base:o}]:[];
 });
 return {repairs,zones,interiors,midground:M01_MIDGROUND};
}
export function createM01EnvironmentPass(T,parent,maps,layout,obstacles,{low=false}={}){
 const group=new T.Group();group.name='M01 / matières et quartier en profondeur';parent.add(group);
 const P=m01EnvironmentPlan(layout.buildingParts,obstacles),islands=m01IslandPlan(obstacles,layout),own=[],textures=[],bins=new Map(),tmp=new T.Matrix4(),euler=new T.Euler(),quat=new T.Quaternion(),offset=new T.Vector3(),scale=new T.Vector3(1,1,1);
 const mat=(color,roughness=.93,metalness=0,more={})=>{const m=new T.MeshStandardMaterial({color,roughness,metalness,...more});own.push(m);return m;};
 const mineral=mat(0xc0b4a1,.93),old=mat(0x606666,.97),kerb=mat(0x68706e,.82,.16),vegetation=mat(0x536345,1,0,{side:T.DoubleSide}),dry=mat(0x786954,1,0,{side:T.DoubleSide}),
  distant=[0x63717a,0x737571,0x565d66].map(v=>mat(v,.98)),dim=mat(0x354956,.76,.14),roof=mat(0x727d7b,.92,.16);
 let loaded=false,disposed=false;
 new T.TextureLoader().load('./assets/cc0-m01-env/vesper-concrete-damaged.webp',t=>{
  if(disposed){t.dispose();return;}t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=low?2:4;mineral.map=t;mineral.needsUpdate=true;textures.push(t);loaded=true;
 });
 function mesh(g,m,x=0,y=0,z=0,ry=0){
  tmp.compose(offset.set(x,y,z),quat.setFromEuler(euler.set(0,ry,0)),scale);g.applyMatrix4(tmp);
  if(!bins.has(m))bins.set(m,[]);bins.get(m).push(g);
 }
 function box(m,x,y,z,w,h,d,ry=0){
  const g=new T.BoxGeometry(w,h,d);if(m===mineral){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++){const f=Math.floor(i/4);uv.setXY(i,uv.getX(i)*(f<2?d:w)/1.7,uv.getY(i)*(f===2||f===3?d:h)/1.7);}}
  mesh(g,m,x,y,z,ry);
 }
 function slab(face,m,u,y,w,h,t){
  const d=face.side*(face.depth+t/2+.011),X=face.x+(face.axis==='z'?u:d),Z=face.z+(face.axis==='z'?d:u);
  box(m,X,y,Z,face.axis==='z'?w:t,h,face.axis==='z'?t:w);
 }
 const marquee=attachM01RescueMarquee(T,planM01RescueMarquee(layout.courtyardParts||[]),{
  roof,metal:mat(0x71404a,.79,.32,{emissive:0x3e1019,emissiveIntensity:.23}),dark:old,edge:kerb,
  signal:mat(0xd87284,.49,.05,{emissive:0xf6558d,emissiveIntensity:.71})
 },mesh);
 const facadeBands=m01StreetSpandrels(layout.buildingParts),bandSupports=new Set(facadeBands.map(b=>b.base));
 const streetSpandrels=addM01StreetSpandrels(T,facadeBands,{face:mineral,cap:kerb,underside:old},mesh);
 const upperBrick=mat(0x76504a,.88,.04);
 const upperBlocks=addM01UpperBlockProfiles(T,m01UpperBlockProfiles(layout.buildingParts),{brick:upperBrick,mineral,cap:kerb,underside:old},mesh);
 for(const f of P.repairs){
  if(bandSupports.has(f.base)&&f.axis==='x')continue;
  slab(f,mineral,0,f.y,f.length,Math.min(.62,f.base.h-.05),.035);
  slab(f,kerb,0,f.y+Math.min(.30,f.base.h/2-.025),f.length+.035,.07,.155);
  slab(f,old,-f.length*.35,f.y-.12,.105,.31,.05);
 }
 for(const f of P.interiors){
  // Removable shop-wall lining: riveted steel base, rough repair aggregate, utility rail.
  for(let off=-f.length/2+1;off<f.length/2-.62;off+=1.36){
   slab({...f,y:.48},old,off,.48,1.30,.90,.054);
   slab(f,mineral,off,1.46,1.28,.97,.033);
   slab(f,kerb,off,1.92,1.29,.10,.118);
   for(const q of [-1,1])slab(f,roof,off+q*.53,.22,.038,.06,.073);
  }
  slab(f,roof,0,2.27,f.length,.08,.105);
  slab(f,kerb,0,2.35,f.length,.052,.095);
 }
 function shard(m,x,z,s,ry,y=.017){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.045*s,0,0,.058*s,0,0,-.045*s,.19*s,.029*s,.058*s,.19*s,.029*s,.018*s,.36*s,.12*s],3));
  g.setIndex([0,1,2,1,3,2,2,3,4]);g.computeVertexNormals();mesh(g,m,x,y,z,ry);
 }
 for(const [i,p] of P.zones.entries()){
  const {x,z,rot,kind}=p;
  // A chipped resurfacing polygon breaks the monotony of the original broad asphalt.
  const length=kind==='street'?2.18:1.55, width=kind==='street'?.91:.70;
  const edge=[[-.92,-.31],[-.65,-.48],[.09,-.45],[.51,-.47],[.96,-.24],[.78,.27],[.53,.39],[-.06,.43],[-.49,.38],[-.81,.22]];
  const points=[],uv=[];
  const point=([u,v])=>{points.push(u*length,.012,v*width);uv.push(u*length*.62,v*width*.62);};
  for(let j=0;j<edge.length;j++){point([0,0]);point(edge[(j+1)%edge.length]);point(edge[j]);}
  const patch=new T.BufferGeometry();patch.setAttribute('position',new T.Float32BufferAttribute(points,3));patch.setAttribute('uv',new T.Float32BufferAttribute(uv,2));patch.computeVertexNormals();mesh(patch,mineral,x,.006,z,rot);
  for(let j=0;j<3;j++){
   const off=(j-1)*.52;box(mineral,x+off, .012+j*.0006,z+Math.sin(j*3.1)*.18,.54+(j%2)*.08,.025,.56+(i%3)*.10,rot+(j-1)*.11);
  }
  if(kind==='street'||kind==='yard'){
   box(old,x,.025,z-.28,.54,.026,.29,rot);
   for(let j=-3;j<=3;j++)box(kerb,x+j*.065,.046,z-.28,.031,.013,.235,rot);
  }
  for(let j=0;j<(low?7:13);j++){
   const a=j*2.39+i*.46,r=.18+(j%4)*.045;
   shard(j%3===0?dry:vegetation,x+Math.cos(a)*r+.42,z+Math.sin(a)*r+.31,.28+(j%5)*.084,a);
  }
 }
 const earth=mat(0x484639,1);
 for(const [i,p] of islands.entries()){
  const {x,z,w,d,h}=p;
  box(old,x,.115,z,w-.25,.23,d-.23);
  box(mineral,x,h*.53,z,w-.12,h*.78,d-.12);
  for(const s of [-1,1]){
   box(kerb,x,h-.035,z+s*(d/2-.078),w,.07,.155);
   box(kerb,x+s*(w/2-.081),h-.035,z,.162,.07,d-.28);
   for(const q of [-1,1]){
    box(roof,x+q*w*.34,h*.25,z+s*(d/2-.054),.12,.08,.049);
    box(old,x+q*w*.27,h*.42,z+s*(d/2-.05),.042,h*.55,.045);
   }
  }
  box(earth,x,h-.13,z,w-.34,.06,d-.34);
  for(let n=0;n<(low?34:58);n++){
   const a=n*2.39+i, u=Math.sin(n*2.171+i)*(w/2-.27),v=Math.cos(n*4.371+i)*(d/2-.25);
   shard(n%3?vegetation:dry,x+u,z+v,.53+n%7*.19,a,h-.094);
  }
  for(const sx of [-1,1]){
   const f=x+sx*w*.31;box(kerb,f,h-.095,z,.49,.038,.51);
   for(let j=0;j<4;j++)box(roof,f+(j-1.5)*.084,h-.071,z,.033,.016,.41);
  }
 }
 for(const [i,b] of P.midground.entries()){
  attachVesperMidground(T,b,i,{shell:distant[b.tone],dark:dim,metal:roof,mesh,box,low});
 }
 let count=0,triangles=0;
 for(const [m,parts] of bins){
  count+=parts.length;
  const g=merge(parts),o=new T.Mesh(g,m);o.name='M01 env / groupé '+count;o.receiveShadow=true;o.castShadow=false;group.add(o);triangles+=g.attributes.position.count/3;
  parts.forEach(g=>g.dispose());
 }
 const colliders=islands.map(p=>({x:p.x,z:p.z,hx:p.w/2,hz:p.d/2,y:0,height:p.h,surface:'concrete',label:p.id,campaign:true}));
 return {colliders,stats:()=>({source:'M01 / matières CC0 et volumes étagés',parts:count,batches:bins.size,triangles,facades:P.repairs.length,streetSpandrels,upperBlocks,marquee,interiors:P.interiors.length,ground:P.zones.length,midground:P.midground.length,islands:islands.length,loaded}),
 dispose(){disposed=true;for(const m of group.children)m.geometry.dispose();group.removeFromParent();own.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}
