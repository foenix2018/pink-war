import {merge} from './geo.js';
import {DEPOT,FACTORY,extraObstacles} from './m03-layout.js';

export const railYard = Object.freeze([
 {id:'maintenance-est',x:110,z:-91,w:18,d:27,h:11.4,rise:3.1},
 {id:'atelier-est',x:120,z:-59,w:24,d:31,h:8.6,rise:2.55},
 {id:'bord-retention',x:89,z:64,w:17,d:19,h:7.8,rise:2.4},
 {id:'fret-distant',x:131,z:-128,w:33,d:21,h:13.6,rise:3.8},
].map(Object.freeze));

export function m03InteriorPanels(){
 const panels=[];
 for(const a of extraObstacles().filter(o=>o.kind==='wall'&&(o.look==='depot'||o.look==='factory')&&o.y===0)){
  const hall=a.look==='depot'?DEPOT:FACTORY, wide=a.hx>a.hz,along=wide?'x':'z',across=wide?'z':'x';
  const thin=wide?a.hz:a.hx,long=wide?a.hx:a.hz,c=wide?(hall.z1+hall.z2)/2:(hall.x1+hall.x2)/2;
  const dir=Math.sign(c-a[across]), offset=a[across]+thin*dir;
  const span=long*2-.82;if(span<2.8)continue;
  const n=Math.max(1,Math.floor(span/(a.look==='depot'?4.1:5.0)));
  for(let i=0;i<n;i++)panels.push({site:a.look,wide,dir,offset,u:a[along]-span*.5+(i+.5)*span/n,w:span/n-.27,y:a.look==='depot'?3.88:5.5});
 }
 return panels;
}

export function installM03EnvironmentDepth(T,scene,root,M,{low=false}={}){
 const group=new T.Group();group.name='M03 / ateliers de fret et peau industrielle';root.add(group);
 let photoSky=false;
 new T.TextureLoader().load('./assets/cc0-m03-env/convoi-overcast.webp',t=>{
  t.name='Vesper / couverture nuageuse CC0';t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;
  scene.background=t;scene.backgroundRotation.y=1.38;scene.backgroundBlurriness=.015;scene.backgroundIntensity=.61;photoSky=true;
 });
 const bins=new Map(),interiors=m03InteriorPanels();
 const cladding=M.container[0],paint=M.paint,base=M.concrete,trim=M.galva,dark=M.dark;
 const lit=new T.MeshBasicMaterial({color:0x9caab5}); // Reflected sky in wired loft glazing, not a lamp.
 const insert=(g,m)=>{if(!bins.has(m))bins.set(m,[]);bins.get(m).push(g);};
 const box=(m,x,y,z,w,h,d,angle=0)=>{
  const g=new T.BoxGeometry(w,h,d);
  if(m.map){
   const uv=g.attributes.uv;for(let i=0;i<uv.count;i++){const f=(i/4)|0;uv.setXY(i,uv.getX(i)*(f<=1?d:w)/2.8,uv.getY(i)*(f===2||f===3?d:h)/2.8);}
  }
  if(angle)g.rotateZ(angle);g.translate(x,y,z);insert(g,m);
 };
 const loft=(h)=>{
  const {x,z,w,d,h:y,rise}=h;
  box(base,x,1.1,z,w+.45,2.2,d+.42);
  box(cladding,x,(y+2.2)/2,z,w,y-2.2,d);
  const a=Math.atan2(rise,w/2),slant=Math.hypot(w/2,rise), roofY=y+rise/2;
  for(const s of [-1,1]){
   box(trim,x+s*w/4,roofY,z,slant+.68,.20,d+.92,-s*a);
   box(dark,x+s*(w/2+.24),y-.21,z,.29,.45,d+.99);
   box(trim,x+s*w/4,roofY-.16,z-d/2-.23,slant+.52,.16,.17,-s*a);
  }
  // Triangular gables, not a box visible between two roof planes.
  const shape=new T.Shape();shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(0,rise);shape.closePath();
  const gable=new T.ExtrudeGeometry(shape,{depth:.20,bevelEnabled:false});gable.translate(x,y,z-d/2);gable.clearGroups();insert(gable,cladding);
  const rear=gable.clone();rear.translate(0,0,d-.20);insert(rear,cladding);
  const bays=Math.floor((d-2)/(low?4.6:3.6)),slice=(d-1.6)/bays;
  for(let k=0;k<bays;k++){
   const kZ=z-d*.5+.8+(k+.5)*slice;
   box(trim,x-w*.5-.10,y*.53,kZ-slice*.47,.21,y-.18,.26);
   box(dark,x-w*.5-.15,y-.98,kZ,.27,1.04,slice*.79);
   for(let j=0;j<3;j++)if((j+k)%4!==2)box(lit,x-w*.5-.293,y-.93,kZ+(j-1)*slice*.216,.023,.61,slice*.186);
  }
  box(dark,x,y*.26,z+d/2+.10,w*.48,y*.45,.22);
  for(const s of [-1,1])box(trim,x+s*w*.245,y*.27,z+d/2+.17,.20,y*.48,.30);
  for(let i=0;i<5;i++)box(trim,x,y*.12+i*y*.068,z+d/2+.24,w*.47,.047,.046);
  box(trim,x,y*.51,z+d/2+.12,w*.50,.24,.25);
 };
 railYard.forEach(loft);
 // Water rails are bolted to real wall faces, entirely above pedestrian clearance.
 for(const p of interiors){
  const put=(mat,u,y,w,h,t)=>box(mat,p.wide?u:p.offset+p.dir*(.021+t/2),y,p.wide?p.offset+p.dir*(.021+t/2):u,p.wide?w:t,h,p.wide?t:w);
  put(p.site==='depot'?cladding:paint,p.u,p.y,p.w,1.05,.072);
  put(trim,p.u,p.y+.57,p.w+.085,.084,.19);
  put(trim,p.u,p.y-.57,p.w+.085,.075,.15);
  put(dark,p.u,p.y+.13,p.w*.70,.39,.123);
  for(let j=0;j<4;j++)put(trim,p.u,p.y-.006+j*.085,p.w*.68,.024,.147);
  for(const s of [-1,1])put(trim,p.u+s*p.w*.46,p.y,.074,1.10,.158);
 }
 let pieces=0,triangles=0;
 for(const [m,parts] of bins){
  // Non-indexed extrusion gables and indexed boxes share attributes after normalization.
  const unified=parts.map(g=>g.index?g.toNonIndexed():g);
  const g=merge(unified),mesh=new T.Mesh(g,m);mesh.receiveShadow=false;mesh.userData.noWorldShadow=true;group.add(mesh);
  pieces+=parts.length;triangles+=g.attributes.position.count/3;
  for(const a of new Set([...parts,...unified]))a.dispose();
 }
 return {stats:()=>({yards:railYard.length,panels:interiors.length,pieces,batches:bins.size,triangles,photoSky})};
}
