import {SAS_STRUCTURE} from './m16-sas-structure-mesh.js?v=m16-sas-realisme-1';
import {SAS_THROAT as P} from './m16-sas-structure-plan.js';

function piece(T,data,tile){
 // Build unshared vertices for per-face wall projection, without stretching
 // the construction texture over the section's real extruded returns.
 const indexed=new T.BufferGeometry();
 indexed.setAttribute('position',new T.Float32BufferAttribute(data.position,3));indexed.setIndex(data.index);
 const mesh=indexed.toNonIndexed();indexed.dispose();mesh.computeVertexNormals();
 const pos=mesh.attributes.position,n=mesh.attributes.normal,uv=[];
 for(let i=0;i<pos.count;i++){
  const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i)),x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
  if(a>b&&a>c)uv.push(z/tile,y/tile);
  else if(b>c)uv.push(x/tile,z/tile);
  else uv.push(x/tile,y/tile);
 }
 mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return mesh;
}

export function buildCastPortal(T,g,{box,mesh,beam,light,inst,mats,compact}){
 const {x,y,z}=g,owned=[];
 const add=(part,m,x,y,z,t)=>{const geo=piece(T,SAS_STRUCTURE[part],t);owned.push(geo);const o=mesh(geo,mats[m],x,y,z);o.receiveShadow=true;return o;};
 add('concrete','entryConcrete',x,y,z,1.66).name='PINK / tête de tunnel en béton coffré';
 add('liner','dark',x,y,z,1.85).name='PINK / huisserie avec retours profonds';
 const front=z+P.front,lip=z+P.linerFront;
 // Stationary brush seal and head box cover the gap above the closed leaf.
 // The motor pocket remains open behind them for the original 3.14 m lift.
 box(x,y+P.headBox.y,z+P.headBox.z,P.headBox.w,P.headBox.h,P.headBox.d,'dark');
 box(x,y+3.056,z+.566,5.91,.039,.096,'steel');
 box(x,y+3.144,z+.556,5.80,.085,.040,'rubber');
 for(const s of [-1,1]){
  const u=x+s*2.85;
  box(u,y+3.283,z+.581,.19,.31,.069,'steel');
  inst('cyl','steel',u,y+3.330,z+.630,.072,.036,.072,Math.PI*.5,0,0);
 }

 const rigid=(m,a,b,r)=>beam(a,b,r,m,'cyl');
 // Set-out holes, dry joints and wear live on the edges of the precast lifts.
 for(const s of [-1,1]){
  const u=x+s*P.jamb;
  for(const a of [1.01,2.14,3.41,5.83]){
   const xx=x+s*(a>3.7?3.30:4.11);
   box(xx,y+a,front+.011,.56,.035,.023,'dark');
  }
  for(const a of [1.12,3.52,5.61]){
   inst('cyl','dark',x+s*4.29,y+a,front+.017,.104,.022,.104,Math.PI*.5,0,0);
   inst('cyl','steel',x+s*4.29,y+a,front+.036,.055,.024,.055,Math.PI*.5,0,0);
  }
  // A folded rain hood goes with the flush wall light, not with the movable leaf.
  box(u,y+2.97,front+.043,.36,.78,.086,'dark');
  const cover=add('visor','dark',u,y+3.16,front+.086,1);
  cover.scale.x=.66;cover.scale.y=.74;cover.name='PINK / visière de lampe pliée';
  box(u,y+2.961,front+.13,.34,.335,.105,'steel');
  box(u,y+2.935,front+.199,.249,.233,.051,'warm');
  const l=light(u,y+2.86,front+.68,s<0?0xffba79:0xffd1ab,s<0?99:77,9.5);
  l.localPriority=4.4;
  // This circuit ends at an identifiable junction, conduit clipped to concrete.
  const wireX=x+s*4.31;
  const path=[[u,y+3.38,front+.109],[u,y+3.82,front+.103],[wireX,y+3.82,front+.103],[wireX,y+5.33,front+.105]];
  for(let i=1;i<path.length;i++)rigid('dark',path[i-1],path[i],.041);
  for(const a of [4.08,4.76])box(wireX,y+a,front+.088,.15,.058,.103,'steel');
  box(wireX,y+5.41,front+.073,.28,.32,.147,'steel');
  box(wireX,y+5.41,front+.155,.22,.26,.045,'dark');
  // Ribs, load plates and round bolts in the steel throat. The bore stays clear.
  for(const a of (compact?[.46,2.3]:[.40,1.32,2.30,2.68])){
   box(x+s*3.165,y+a,lip+.022,.159,.16,.069,'steel');
   inst('cyl','steel',x+s*3.162,y+a,lip+.075,.084,.032,.084,Math.PI*.5,0,0);
  }
  rigid('steel',[x+s*3.21,y+.18,z+.76],[x+s*3.21,y+2.94,z+.76],.045);
 }
 // The pour has a drip groove set into the head; the gutter is empty below it.
 box(x,y+6.195,front-.22,9.47,.105,.69,'entryConcrete');
 box(x,y+6.136,front+.049,9.31,.048,.054,'dark');
 for(const s of [-1,1]){
  const u=x+s*4.37;
  rigid('dark',[u,y+6.17,front+.095],[u,y+5.86,front+.123],.047);
  rigid('dark',[u,y+5.86,front+.123],[u+s*.38,y+5.72,front+.123],.047);
  rigid('dark',[u+s*.38,y+5.72,front+.123],[u+s*.38,y+.27,front+.123],.047);
 }
 return {dispose(){for(const o of owned)o.dispose();},triangles:Object.values(SAS_STRUCTURE).reduce((a,p)=>a+p.index.length/3,0)};
}
