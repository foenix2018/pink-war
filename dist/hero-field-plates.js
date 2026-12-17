import * as T from './vendor/three.webgpu.min.js';

// Dimensions in mm in the neutral pose of the shared skeleton. Bake into the
// existing armour batches so that these details cost no extra draw calls.
export function fitFieldPlates(group,part,stage,profile,materials,geometries){
 const male=profile.id==='lylu',six=stage===6;
 const shell=materials.co_plate||materials.uc_carbon;
 const seal=materials.co_dark||materials.uc_strap;
 const alloy=materials.co_edge||materials.uc_metal;
 const light=materials.co_glow||materials.uc_glow;
 let triangles=0;
 const buffers=new Map();
 function tri(m,a,b,c){
  if(!buffers.has(m))buffers.set(m,[]);
  buffers.get(m).push(...a,...b,...c);triangles++;
 }
 function quad(m,a,b,c,d){tri(m,a,b,c);tri(m,a,c,d);}
 // Front plates slope into a recessed gasket. Their outer edges follow the body
 // instead of using a flat extrusion that floats off the side of the torso.
 function plate(m,points,bevel=3,rise=3){
  const n=points.length;
  const center=points.reduce((p,q)=>p.map((x,k)=>x+q[k]/n),[0,0,0]);
  const inset=points.map(([x,y,z])=>{
   const t=Math.min(.35,bevel/Math.max(1,Math.hypot(x-center[0],y-center[1])));
   return [x+(center[0]-x)*t,y+(center[1]-y)*t,z-bevel];
  });
  const peak=[center[0],center[1],Math.min(...inset.map(p=>p[2]))-rise];
  for(let i=0;i<n;i++){
   const j=(i+1)%n,a=inset[i],b=inset[j],c=points[i],d=points[j];
   const forward=(a[0]-peak[0])*(b[1]-peak[1])<(a[1]-peak[1])*(b[0]-peak[0]);
   if(forward){tri(m,peak,a,b);quad(m,a,c,d,b);}
   else{tri(m,peak,b,a);quad(m,b,d,c,a);}
  }
 }
 function line(m,path,width){
  for(let i=1;i<path.length;i++){
   const [x,y,z]=path[i-1],[u,v,w]=path[i],k=.5*width/Math.hypot(u-x,v-y);
   const dx=(v-y)*k,dy=(x-u)*k;
   quad(m,[x-dx,y-dy,z],[u-dx,v-dy,w],[u+dx,v+dy,w],[x+dx,y+dy,z]);
  }
 }
 const side=part.endsWith('_L')?-1:1;
 const mirrored=(s,points)=>points.map(([x,y,z])=>[x*s,y,z]);
 if(part==='chest'){
  const depth=six?60:male?3:12;
  const span=male?1.06:1;
  for(const s of [-1,1]){
   const chest=a=>a.map(([x,y,z])=>[x*s*span,y,z-depth]);
   const cut=stage===1?1331:1302;
   plate(shell,chest([
    [34,1330,-145],[30,1438,-151],[68,1490,-129],[118,1512,-119],
    [162,1464,-85],[183,1385,-53],[142,1344,-105],[110,cut,-118]
   ]),5,7);
   plate(seal,chest([[0,1320,-153],[0,1478,-154],[63,1493,-137],[31,1435,-155],[35,1329,-152]]),2,1);
   plate(alloy,chest([[65,1485,-136],[98,1526,-113],[133,1530,-111],[123,1501,-124]]),2,2);
   line(light,chest([[112,cut+9,-138],[141,1350,-129],[174,1379,-95]]),stage>=4?5.5:5);
   line(seal,chest([[40,1332,-153],[109,cut,-127],[148,1342,-111]]),6);
   if(stage>=3)line(light,chest([[109,cut,-128],[97,1265,-125]]),3.7);
  }
  plate(alloy,[[-27,1437,-162-depth],[-21,1458,-162-depth],[27,1458,-162-depth],[21,1437,-162-depth]],2,0);
  for(const x of [-15,-5,5,15])line(light,[[x-3,1443,-166-depth],[x+1,1452,-166-depth]],6);
 }
 if(part==='abdomen'&&stage>=2&&!six){
  for(let i=0;i<3;i++){
   const y=1292-i*63,z=[-134,-119,-111][i],w=(male?106:90)-i*8;
   plate(shell,[[-w,y-7,z+14],[-w+20,y+4,z+3],[0,y-4,z],[w-20,y+4,z+3],[w,y-7,z+14],[w-12,y-49,z+12],[w-36,y-58,z+5],[0,y-53,z],[-w+36,y-58,z+5],[-w+12,y-49,z+12]],4,1);
   line(seal,[[-w+15,y-49,z+7],[-w+36,y-59,z],[0,y-54,z-4],[w-36,y-59,z],[w-15,y-49,z+7]],4);
  }
 }
 if(part==='hips'&&!six){
  for(const s of [-1,1]){
   const hip=a=>mirrored(s,a);
   plate(shell,hip([[98,1046,-128],[153,1071,-100],[183,1048,-71],[212,978,-54],[137,993,-122],[105,1002,-130]]),4,2);
   line(alloy,hip([[114,1002,-137],[135,997,-128],[192,987,-91]]),5);
  }
  plate(alloy,[[-54,1047,-155],[54,1047,-155],[48,995,-159],[-48,995,-159]],4,1);
  plate(seal,[[-34,1037,-163],[34,1037,-163],[32,1006,-164],[-32,1006,-164]],2,1);
  line(light,[[-17,1018,-170],[17,1018,-170]],3);
 }
 if(part.startsWith('arm_')){
  // Anatomical deltoid cap, tapered forward and flared over the outside of the arm.
  const heavy=stage>=5,extra=six?10:heavy?28:stage===3?7:0;
  const rows=[[1408,266,52,84],[1432,261,64,100],[1495,242,73,109],[1541,221,65,91],[1563,209,43,64],[1572,206,17,29]];
  const ring=(r,k)=>{const [y,x,w,d]=rows[r],a=2*Math.PI*k/16;
   return [side*(x+(male?5:0)+(w+extra)*Math.sin(a)),y+extra*.65-(r===0?19*Math.sin(a):0),23-(d+extra)*Math.cos(a)];};
  for(let k=0;k<16;k++){
   for(let j=1;j<rows.length;j++){
    const a=ring(j-1,k),b=ring(j,k),c=ring(j,k+1),d=ring(j-1,k+1);
    const m=j===1?alloy:shell;
    if(side===1)quad(m,a,b,c,d);else quad(m,d,c,b,a);
   }
   const a=ring(5,k),b=ring(5,k+1),c=[side*(206+(male?5:0)),1577+extra*.65,23];
   if(side===1)tri(shell,a,c,b);else tri(shell,b,c,a);
  }
  const front=pts=>mirrored(side,pts.map(([x,y,z])=>[x+(male?5:0),y,z-extra]));
  plate(shell,front([[186,1507,-55],[219,1543,-76],[263,1530,-71],[310,1471,-46],[307,1437,-60],[252,1442,-87],[211,1467,-78]]),4,3);
  if(stage===5){
   plate(alloy,front([[215,1504,-92],[267,1505,-98],[321,1462,-47],[348,1390,-36],[270,1396,-95],[224,1420,-98]]),5,5);
   plate(shell,front([[218,1524,-96],[274,1515,-96],[332,1464,-60],[346,1405,-48],[277,1413,-107],[222,1444,-105]]),4,6);
   line(light,front([[278,1424,-113],[310,1422,-91],[330,1418,-74]]),4);
  }
  if(six){
   plate(seal,front([[224,1518,-91],[254,1520,-88],[290,1488,-77],[275,1452,-88],[239,1464,-95]]),2,1);
   for(const y of [1493,1477])line(light,front([[237,y+10,-101],[258,y,-102],[279,y+10,-91]]),6);
  }
 }
 if(part.startsWith('shin_')&&!six){
  const z=stage===5?-136:-116;
  const leg=pts=>mirrored(side,pts);
  plate(shell,leg([[62,577,z+10],[83,609,z+1],[153,607,z+2],[176,576,z+12],[150,511,z+8],[111,491,z],[79,519,z+5]]),5,7);
  plate(shell,leg([[64,461,z+16],[109,441,z+5],[176,467,z+14],[174,372,z+25],[156,210,-77],[111,197,-80],[86,334,z+23]]),4,4);
  line(alloy,leg([[110,440,z-1],[111,349,z-12],[118,213,-92]]),3);
  if(stage>=3)line(light,leg([[137,578,z-8],[155,578,z-5]]),4);
 }
 if(part.startsWith('thigh_')&&stage>=2&&!six){
  const thigh=pts=>mirrored(side,pts);
  const x=stage===2||stage===4?71:110;
  plate(shell,thigh([[x,842,-125],[138,920,-111],[202,892,-82],[208,763,-76],[179,645,-94],[114,636,-112],[x,697,-119]]),4,2);
  if(stage===5){
   plate(alloy,thigh([[103,836,-132],[129,893,-128],[185,852,-116],[189,693,-111],[133,672,-130],[103,718,-133]]),5,2);
   plate(shell,thigh([[112,837,-141],[133,881,-134],[180,849,-123],[182,703,-116],[137,685,-138],[112,723,-142]]),4,1);
  }
  if(stage!==4)line(light,thigh(stage===5?[[180,712,-127],[183,792,-132],[179,839,-129]]:[[175,666,-121],[186,772,-123],[176,877,-118]]),stage===2?6:4);
 }
 for(const [material,p] of buffers){
  const g=new T.BufferGeometry(),uv=[];
  for(let i=0;i<p.length;i+=3)uv.push((p[i]+p[i+2]*.4)/230,p[i+1]/230);
  g.setAttribute('position',new T.Float32BufferAttribute(p.map(n=>n*.001),3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  // Smooth neighbouring facets on each curved shell, keeping hard bevels.
  const normals=g.attributes.normal,shared=new Map(),sum=new T.Vector3();
  for(let i=0;i<normals.count;i++){
   const key=p.slice(3*i,3*i+3).join(',');
   if(!shared.has(key))shared.set(key,[]);
   shared.get(key).push({i,n:new T.Vector3().fromBufferAttribute(normals,i)});
  }
  for(const neighbours of shared.values())for(const {i,n} of neighbours){
   sum.set(0,0,0);
   for(const v of neighbours)if(n.dot(v.n)>.72)sum.add(v.n);
   sum.normalize();normals.setXYZ(i,sum.x,sum.y,sum.z);
  }
  const mesh=new T.Mesh(g,material);mesh.name=group.name+' / relief';group.add(mesh);geometries.push(g);
 }
 return triangles;
}
