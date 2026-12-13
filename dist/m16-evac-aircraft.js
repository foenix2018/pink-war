import {EVAC_AIRFRAME as A} from './m16-evac-plan.js?v=m16-sans-pancartes-1';

// Authored fictional unarmed extraction craft. Components are decorative geometry, not a flight simulation.
export function renderM16EvacAircraft(T,{root,mats,compact}){
 const body=new T.Group();body.position.set(A.x,A.y,A.z);body.rotation.y=A.yaw;body.name='AEGIS / hélicoptère d’extraction';root.add(body);
 const owned=[],keep=m=>(owned.push(m),m);
 const maps=new Map();
 function look(base,color,metal,rough){
  const m=keep(mats[base].clone());m.color.setHex(color);m.metalness=metal;m.roughness=rough;return m;
 }
 const main=look('steel',0x667074,.28,.59);
 const belly=look('steel',0x38494d,.25,.72);
 const fair=look('steel',0x515e65,.35,.59);
 const rubber=look('dark',0x24252a,.05,.95);
 const frame=look('steel',0x799094,.31,.52);
 const tinted=keep(new T.MeshPhysicalMaterial({color:0x557683,roughness:.22,metalness:.18,transparent:true,opacity:.73,depthWrite:false,side:T.DoubleSide,clearcoat:.65,clearcoatRoughness:.29}));
 const wingMaterial=look('steel',0x626e71,.24,.64);
 const dockRed=keep(new T.MeshBasicMaterial({color:0xeb4659,toneMapped:false}));
 const white=keep(new T.MeshBasicMaterial({color:0xffe6be,toneMapped:false}));
 function add(g,m,x=0,y=0,z=0,parent=body,shadow=true){
  const p=new T.Mesh(g,m);p.position.set(x,y,z);p.castShadow=shadow&&!compact;p.receiveShadow=shadow;parent.add(p);return p;
 }
 const unit=keep(new T.BoxGeometry(1,1,1));
 function block(m,x,y,z,w,h,d,parent=body){const p=add(unit,m,x,y,z,parent);p.scale.set(w,h,d);return p;}
 const shell=[
  [-4.47,1.63,.045,.095],[-4.27,1.72,.39,.27],[-3.88,1.86,.75,.49],[-3.29,1.99,1.02,.68],[-2.63,2.13,1.12,.85],
  [-1.76,2.22,1.235,.96],[-.65,2.09,1.25,1.02],[.50,2.03,1.21,.98],[1.56,2.02,.94,.83],[2.28,2.00,.64,.59],[2.66,2.06,.46,.40],
 ];
 const tail=[[1.66,2.14,.61,.41],[2.78,2.30,.42,.29],[3.82,2.46,.29,.238],[4.86,2.61,.192,.172],[5.60,2.81,.16,.154]];
 function at(section,a,offset=0){
  const [x,y,rz,ry]=section;
  return [x,y+Math.sin(a)*(ry+offset),Math.cos(a)*(rz+offset)];
 }
 function loft(sections,angle=0,arc=2*Math.PI,des=compact?18:30,offset=0){
  const verts=[],uv=[],idx=[];
  for(const [j,s] of sections.entries())for(let i=0;i<=des;i++){
   const a=angle+arc*i/des;verts.push(...at(s,a,offset));uv.push((s[0]+4.6)*.197,a/Math.PI);
  }
  for(let j=0;j<sections.length-1;j++)for(let i=0;i<des;i++){
   const a=j*(des+1)+i,b=a+des+1;idx.push(a,b,a+1,b,b+1,a+1);
  }
  const g=keep(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
 }
 // Dual-surface canopy uses the same cage as the hull and stays inset between the frames.
 main.side=T.DoubleSide;belly.side=T.DoubleSide;fair.side=T.DoubleSide;
 add(loft(shell),main);
 add(loft(shell,Math.PI,Math.PI,compact?8:14,.009),belly);
 add(loft(tail),fair);
 const canopy=shell.slice(1,6);
 add(loft(canopy,.27,Math.PI-.54,compact?13:21,.028),tinted,0,0,0,body,false);
 function tube(m,points,r,n=13,parent=body){
  const path=new T.CatmullRomCurve3(points.map(s=>new T.Vector3(...s)),false,'centripetal');
  const g=keep(new T.TubeGeometry(path,compact?Math.max(4,n>>1):n,r,compact?6:9,false));
  return add(g,m,0,0,0,parent);
 }
 function spine(m,a,b,r,parent=body){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);
  const mid=A.clone().addScaledVector(v,.5),key=[r.toFixed(3),v.length().toFixed(3)].join(';');
  if(!maps.has(key))maps.set(key,keep(new T.CylinderGeometry(r,r,v.length(),compact?7:10)));
  const o=add(maps.get(key),m,mid.x,mid.y,mid.z,parent);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
 }
 for(const i of [1,3,5]){
  const sec=shell[i],p=Array.from({length:11},(_,j)=>at(sec,.27+(Math.PI-.54)*j/10,.039));
  tube(frame,p,.026,16);
 }
 for(const a of [.28,.88,1.56,2.23,2.86]){
  tube(frame,canopy.map(a0=>at(a0,a,.043)),.027,10);
 }
 for(const [s,ang] of [[-1,Math.PI],[1,0]]){
  const roof=[[-1.42,2.61],[-.48,2.70],[.51,2.63],[1.29,2.43]];
  for(let i=0;i<roof.length;i++){
   const [x,y]=roof[i],o=add(keep(new T.PlaneGeometry(i===3?.56:.71,i===3?.56:.67)),tinted,x,y,s*(i===3?.99:1.252),body,false);
   o.rotation.y=s>0?0:Math.PI;
   const front=s*(i===3?1.004:1.261);
   block(frame,x,y+.34,front,i===3?.59:.75,.055,.041);
   block(fair,x,y-.34,front,i===3?.59:.75,.048,.045);
  }
  const z=s*1.243;
  tube(fair,[[-.99,2.92,z],[-.96,2.03,z],[-.86,1.15,z],[.64,1.13,z],[.72,2.08,z],[.74,2.90,z]],.023,18);
  block(frame,-.10,2.01,z+s*.038,.27,.078,.073);
  block(rubber,.05,1.04,s*1.274,.91,.099,.228);
  for(let i=0;i<6;i++)block(frame,-.32+i*.12,1.092,s*1.309,.065,.016,.095);
  for(const d of [1.01,1.19,1.37,1.55])block(rubber,d,2.47,s*.81,.095,.33,.32);
  tube(frame,[[-2.42,1.31,s*.88],[-.95,1.07,s*1.110],[1.03,1.14,s*.89],[2.52,1.93,s*.42]],.034,17);
  for(const x of [-2.49,-1.98,-1.45,-.66,.35,.90,1.59])block(frame,x,1.23,s*(x>1.3?.89:1.125),.035,.037,.039);
 }
 const aoCanvas=document.createElement('canvas');aoCanvas.width=128;aoCanvas.height=128;
 const ac=aoCanvas.getContext('2d'),ag=ac.createRadialGradient(64,64,5,64,64,63);
 ag.addColorStop(0,'rgba(15,21,24,.76)');ag.addColorStop(.51,'rgba(20,25,29,.51)');ag.addColorStop(1,'rgba(20,25,29,0)');ac.fillStyle=ag;ac.fillRect(0,0,128,128);
 const aoTex=keep(new T.CanvasTexture(aoCanvas));aoTex.colorSpace=T.SRGBColorSpace;
 const aoMat=keep(new T.MeshBasicMaterial({map:aoTex,transparent:true,opacity:.83,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
 const aoPlane=keep(new T.PlaneGeometry(1,1));
 function shadowAt(x,z,w,d){
  const r=add(aoPlane,aoMat,x,.0673,z,body,false);r.rotation.x=-Math.PI*.5;r.scale.set(w,d,1);r.renderOrder=2;
 }
 shadowAt(-.62,0,8.3,3.8);
 for(const [x,z] of [[1.14,-1.24],[1.14,1.24],[-3.22,-.16],[-3.22,.16]])shadowAt(x,z,.67,.67);
 const nose=add(keep(new T.SphereGeometry(.20,compact?9:14,9)),white,-4.29,1.42,.09);nose.scale.set(.32,.68,1.0);
 // Fixed three-wheel landing silhouette with articulated housings; the wheels rest on the pad.
 const tire=keep(new T.TorusGeometry(.23,.095,compact?7:10,compact?13:22));
 tire.rotateY(0);
 const hub=keep(new T.CylinderGeometry(.123,.123,.114,compact?9:15));hub.rotateX(Math.PI*.5);
 for(const [x,z,r] of [[1.14,-1.24,1],[1.14,1.24,1],[-3.22,-.16,.83],[-3.22,.16,.83]]){
  const yy=.33*r;
  const wheel=add(tire,rubber,x,yy,z);wheel.scale.setScalar(r);
  const rim=add(hub,frame,x,yy,z);rim.scale.setScalar(r);
  spine(frame,[x+.22,1.13,z*.73],[x,yy+.075,z],.086);
  spine(belly,[x+.46,.939,z*.53],[x,yy+.27,z],.066);
  block(rubber,x,1.01,z*.89,.41,.19,.23);
 }
 const fin=new T.Shape();
 [[4.41,2.47],[4.99,2.62],[4.71,3.54],[5.14,3.52],[5.76,2.75],[5.61,2.24]].forEach(([x,y],i)=>i?fin.lineTo(x,y):fin.moveTo(x,y));fin.closePath();
 const f=add(keep(new T.ExtrudeGeometry(fin,{depth:.20,bevelEnabled:true,bevelThickness:.045,bevelSize:.050,bevelSegments:1})),fair,0,0,-.10);f.receiveShadow=true;
 const tailDisk=keep(new T.TorusGeometry(.319,.066,compact?7:9,compact?17:24));add(tailDisk,frame,5.11,2.97,.153);
 for(let i=0;i<6;i++){const a=i*Math.PI/3;spine(rubber,[5.11,2.97,.174],[5.11+.256*Math.cos(a),2.97+.256*Math.sin(a),.174],.025);}
 add(keep(new T.SphereGeometry(.065,7,5)),dockRed,5.45,3.40,.08);
 block(fair,3.63,2.53,0,.93,.12,2.65);
 spine(frame,[-.62,3.07,0],[-.62,3.63,0],.17);
 spine(belly,[-.62,3.27,0],[-.62,3.50,0],.254);
 const disk=new T.Group();disk.position.set(-.62,3.62,0);disk.rotation.y=.27;body.add(disk);
 const blade=new T.Shape();
 [[.31,-.071],[1.25,-.155],[3.50,-.135],[4.23,-.098],[4.09,.082],[1.01,.108],[.31,.062]].forEach(([x,z],i)=>i?blade.lineTo(x,z):blade.moveTo(x,z));blade.closePath();
 const bladeGeom=keep(new T.ExtrudeGeometry(blade,{depth:.046,bevelEnabled:false}));
 bladeGeom.rotateX(-Math.PI*.5);
 for(let i=0;i<4;i++){
  const grip=new T.Group();grip.rotation.y=i*Math.PI/2;disk.add(grip);
  add(bladeGeom,wingMaterial,0,0,0,grip);
  block(frame,3.92,.048,.04,.22,.02,.143,grip);
  spine(frame,[.12,.048,0],[.57,.048,0],.052,grip);
 }
 add(keep(new T.SphereGeometry(.087,9,7)),dockRed,.74,2.88,-1.108);
 const markCanvas=document.createElement('canvas');markCanvas.width=256;markCanvas.height=96;
 const ctx=markCanvas.getContext('2d');ctx.clearRect(0,0,256,96);ctx.fillStyle='#ced4ce';ctx.font='700 51px sans-serif';ctx.fillText('AEGIS',18,54);ctx.font='700 15px monospace';ctx.fillText('RESCUE / 07',23,77);
 const mark=keep(new T.CanvasTexture(markCanvas));mark.colorSpace=T.SRGBColorSpace;
 const decal=keep(new T.MeshStandardMaterial({map:mark,transparent:true,depthWrite:false,roughness:.9}));
 for(const s of [-1,1]){
  const o=add(keep(new T.PlaneGeometry(1.02,.36)),decal,.54,1.53,s*1.13,body,false);o.rotation.y=s>0?0:Math.PI;
 }
 return {airframe:body,stats:()=>({wheels:4,blades:4,cabin:true,sections:shell.length+tail.length}),dispose(){body.removeFromParent();for(const o of owned)o.dispose();}};
}
