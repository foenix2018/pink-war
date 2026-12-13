import {assautLinkMesh,dressAssautLink} from './m16-assaut-tunnel-link.js?v=parvis-1';
import {createAssautDressing} from './m16-assaut-compose.js?v=m16-assaut-3';
import {ASSAUT_FILM_SITES,attachAssautPavement} from './m16-assaut-parvis.js?v=parvis-1';
import {ASSAUT_FACADE,ASSAUT_GATE as G,ASSAUT_SHELTER,ASSAUT_SUPPORTS,ASSAUT_PROPS,ASSAUT_PORTAL,ASSAUT_STAIRS,ASSAUT_DECK,ASSAUT_LEVEL,ASSAUT_UPPER_RAILS} from './m16-assaut-plan.js?v=m16-assaut-3';
import {attachWaterFilms} from './water-films.js?v=pw-water-2';

export function renderM16Assaut(T,{root,mats,geo,inst,box,beam,light,mesh,banner,mounted,compact,webgpu,renderer}){
 const owned=[],keep=a=>(owned.push(a),a);
 const B=(m,x,y,z,w,h,d)=>box(x,y,z,w,h,d,m);
 for(const [name,base,c,metal,rough] of [
  ['assautMass','concrete',0xa8a9ab,.035,.86],
  ['assautBasalt','concrete',0x5e666e,.025,.97],
  ['assautMetal','steel',0x9ca7a9,.31,.74],
  ['assautDark','dark',0x616d77,.14,.95],
  ['assautOlive','steel',0x8c9384,.16,.9],
  ['assautRose','redPaint',0xd88ea0,.08,.91],
 ]){
  const m=keep(mats[base].clone());m.color.setHex(c);m.metalness=metal;m.roughness=rough;
  if(name==='assautMetal'||name==='assautOlive'){m.emissive.setHex(0x28272a);m.emissiveIntensity=.20;}
  mats[name]=m;
 }
 assautLinkMesh(T,mesh,keep,{compact});
 const link=dressAssautLink({box,light});
 const dressing=createAssautDressing(T,{root,mats,geo,inst,box,beam,light,mesh,compact});
 const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function texture(w,h,paint,linear=false){
  const can=document.createElement('canvas');can.width=w;can.height=h;paint(can.getContext('2d'),w,h);
  const a=keep(new T.CanvasTexture(can));if(!linear)a.colorSpace=T.SRGBColorSpace;a.anisotropy=compact?2:6;return a;
 }
 // Aggregate and streaks differ across structural bays instead of using high-contrast tiled squares.
 const faceMap=texture(compact?384:768,compact?256:512,(c,w,h)=>{
  const random=rng(7316),g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#a8a9a8');g.addColorStop(.63,'#7e7c7b');g.addColorStop(1,'#51534f');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<5000;i++){
   const x=random()*w,y=random()*h,k=random()<.6?38:204;c.fillStyle='rgba('+k+','+k+','+k+','+(.04+random()*.2)+')';
   c.fillRect(x,y,.4+random()*3,.3+random()*2);
  }
  for(let i=0;i<275;i++){
   const x=random()*w,y=random()*h,r=4+random()*115;
   const shade=c.createLinearGradient(x,y,x,y+r);shade.addColorStop(0,i%5?'#28323840':'#7655424d');shade.addColorStop(1,'#191a2100');
   c.fillStyle=shade;c.fillRect(x,y,.6+random()*12,r);
  }
  c.strokeStyle='#343b3c31';c.lineWidth=1.15;
  for(const z of [.314,.702,.866]){c.beginPath();c.moveTo(0,h*z);c.lineTo(w,h*z+.35);c.stroke();}
  for(const j of [0,1,2])for(let i=0;i<5;i++){
   const x=(i+.48)*w/5+(j===1?10:0);
   c.fillStyle='#4148418c';c.beginPath();c.ellipse(x,(.24+j*.287)*h,2.1,2.0,0,0,7);c.fill();
   c.fillStyle='#b9bbae44';c.fillRect(x-2,(.24+j*.287)*h+2,4,1);
  }
 });
 const faceBase=keep(new T.MeshStandardMaterial({map:faceMap,color:0xe4e0db,bumpMap:faceMap,bumpScale:.078,metalness:.035,roughness:.89,side:T.DoubleSide,vertexColors:true}));
 for(const [i,v] of ASSAUT_FACADE.entries()){
  B(v.kind==='metal'?'assautMetal':'assautMass',v.x,v.y+v.h/2,v.z,v.w,v.h,v.d);
  if(v.kind!=='concrete')continue;
  const z=Math.max(v.z+v.d/2+.011,-84.674),y=v.y+v.h/2;
  const g=keep(new T.PlaneGeometry(v.w,v.h,compact?7:12,compact?5:8));
  const uv=g.attributes.uv,col=[],seed=(i*.271)%1,move=(i*.371)%1;
  for(let k=0;k<uv.count;k++){
   const u=uv.getX(k),h=uv.getY(k),xx=v.x+(u-.5)*v.w,yy=v.y+h*v.h;
   const wide=.87+.09*Math.sin(xx*.53+i*.82)+.048*Math.sin(xx*1.14+yy*2.03)+.033*Math.cos(xx*.26+yy*.61);
   const lower=1-(1-Math.min(1,h*2.5))*.245,top=.94+.06*(1-Math.min(1,Math.abs(h-.65)*2.1));
   const p=wide*lower*top;
   col.push(p*.992,p,p*1.023);
   uv.setXY(k,.065+move*.235+(i%2?1-u:u)*.68,.07+seed*.17+h*.71);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  const skin=mesh(g,faceBase,v.x,y,z);skin.name='ORDRE / béton coffré';skin.receiveShadow=true;
  B('assautMetal',v.x,v.y+v.h-.11,z,v.w+.36,.24,.68);
  if(v.h>5){
   // A deeper protective sill, real rain returns and recesses over the plinth.
   B('assautBasalt',v.x,v.y+.46,z+.051,v.w-.30,.91,.16);
   B('assautMass',v.x,v.y+.955,z+.112,v.w-.13,.15,.27);
   B('assautMass',v.x,v.y+v.h*.52,z+.08,v.w,.21,.26);
   for(const a of [-1,1]){
    const x=v.x+a*v.w*.263, h=v.y+v.h*.66;
    B('assautBasalt',x,h,z+.098,1.16,.83,.19);
    B('assautDark',x,h,z+.207,.95,.64,.072);
    for(let q=0;q<5;q++)B('assautMetal',x,h-.226+q*.115,z+.246,.79,.036,.081);
    B('assautMetal',x,h+.48,z+.272,1.26,.12,.27);
    B('assautBasalt',x,v.y+1.65,z+.19,.062,1.63,.109);
   }
  }
  for(const frac of (v.w>10?[.19,.43,.78]:[.31,.71])){
   const x=v.x-v.w/2+v.w*frac;
   B('assautBasalt',x,y,z+.016,.031,v.h-.43,.029);
  }
  for(const s of [-1,1]){
   const x=v.x+s*(v.w/2-.40);
   B('assautMass',x,v.y+v.h*.5,z+.142,.55,v.h-.17,.35);
   B('assautBasalt',x,v.y+.30,z+.171,.74,.57,.49);
  }
 }
 for(const v of ASSAUT_PORTAL)B(v.kind==='concrete'?'assautMass':'assautDark',v.x,v.y+v.h/2,v.z,v.w,v.h,v.d);
 const threshold=G.z+.57;
 // Both inhabited volumes now sit under the same architectural line.
 const H=ASSAUT_SHELTER;
 B('assautMass',H.x,15.77,-77.46,7.88,.41,.719);
 B('assautDark',H.x,15.49,-77.09,3.98,.12,.19);
 for(const d of [H.x-3.59,H.x+3.59]){
  B('assautDark',d,13.75,-77.02,.16,3.28,.39);
  B('assautMass',d,12.38,-77.01,.60,.70,.57);
  B('assautMetal',d,15.10,-76.84,.22,.156,.21);
 }
 B('warm',H.x,15.42,-76.959,2.88,.056,.112);
 light(H.x,15.10,-76.48,0xffcb98,88,9.3);
 for(const z of [-80.15,-81.47,-82.89]){
  B('assautDark',G.x,17.42,z,7.91,.145,.132);
  B('warm',G.x,17.285,z,2.65,.038,.167);
  light(G.x,17.02,z+.09,0xffc49a,z<-82?10:z<-81?25:49,7.2);
 }
 for(const s of [-1,1]){
  const x=G.x+s*3.46;
  B('assautDark',x,13.21,-81.53,.145,2.39,4.76);
  B('assautMetal',x,15.67,-81.52,.118,.24,4.88);
  for(const z of [-80.16,-81.83,-83.40]){
   B('assautMetal',x,15.65,z,.39,.45,.17);
   B('assautMass',x,12.26,z,.39,.49,.35);
  }
  B('assautMetal',G.x+s*3.43,17.87,-82.05,.26,.23,4.77);
 }

 for(const s of [-1,1]){
  const x=G.x+s*3.79;
  B('assautDark',x,14.61,threshold,.23,5.22,.13);
  B('assautMetal',x,12.35,threshold+.11,.63,.66,.29);
  for(const y of [12.87,14.02,15.51,16.79])B('assautMetal',x,y,threshold+.086,.35,.17,.16);
  beam([x,16.00,threshold+.060],[x-s*.68,16.85,threshold+.060],.15,'assautMetal');
  B('pink',x,16.43,threshold+.145,.233,.060,.105);
  light(x,16.2,threshold+.41,0xe4728e,45,9);
 }
 B('assautDark',G.x,17.38,threshold+.12,8.35,.39,.61);
 B('assautMetal',G.x,16.97,threshold+.25,5.42,.235,.21);
 B('warm',G.x,16.822,threshold+.18,2.76,.062,.105);
 light(G.x,16.65,threshold+.30,0xf5c38e,63,8.3);
 for(const s of [-1,1]){
  const x=G.x+s*1.41; B('assautDark',x,14.56,-84.10,2.80,4.90,.15);
  for(let i=0;i<17;i++)B('assautMetal',x,12.25+i*.258,-83.986,2.68,.112,.089);
  B('assautBasalt',x,14.24,-83.898,2.82,.149,.12);
  B('assautMetal',G.x+s*.175,14.18,-83.84,.11,.73,.11);
 }
 B('assautDark',G.x,12.135,-83.75,6.21,.20,.67);
 B('assautMetal',G.x,12.081,threshold-.48,6.94,.075,.29);
 for(let i=0;i<28;i++)B('assautMetal',G.x-2.95+i*.219,12.249,-83.69,.06,.021,.34);
 // Overlook: structural beams, a narrow footbridge and a glazed light cabin, not a prop floating above the ground.
 const tx=125.76,tz=-82.89,dy=2.52;
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const x=tx+sx*1.89,z=tz+sz*1.91;
  B('assautDark',x,21.51+dy,z,.177,3.17,.179);
  B('assautMetal',x,19.96+dy,z,.34,.15,.36);
  B('assautDark',x,22.98+dy,z,.31,.17,.35);
 }
 for(const s of [-1,1]){
  const z=tz+s*1.96,x=tx+s*1.92;
  B('assautDark',tx,20.27+dy,z,4.1,.167,.139);
  B('assautDark',x,20.27+dy,tz,.155,.167,4.11);
  B('assautDark',tx,22.46+dy,z,4.1,.127,.144);
  B('assautDark',x,22.46+dy,tz,.146,.119,4.1);
  B('assautMetal',tx,19.52,z,3.64,.173,.238);
  beam([tx-1.74,16.10,z],[tx+1.71,19.53,z],.18,'assautMetal');
  beam([tx+1.74,16.10,z],[tx-1.71,19.53,z],.18,'assautMetal');
 }
 const glass=keep(new T.MeshPhysicalMaterial({color:0x66858d,metalness:.11,roughness:.22,transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide}));
 for(const s of [-1,1]){
  mesh(keep(new T.PlaneGeometry(3.55,1.91)),glass,tx,21.41+dy,tz+s*1.943);
  const edge=mesh(keep(new T.PlaneGeometry(3.75,1.91)),glass,tx+s*1.910,21.41+dy,tz);edge.rotation.y=Math.PI/2;
 }
 B('assautDark',tx,23.13+dy,tz,1.02,.16,.62);B('assautMetal',tx+.22,23.65+dy,tz,.062,1.06,.062);
 B('pink',tx+.22,24.19+dy,tz,.10,.138,.10);
 B('warm',tx,22.55+dy,tz+1.09,2.29,.061,.16);
 light(tx,21.77+dy,tz+1.49,0xffd0a6,66,8);
 const cloth=texture(256,416,(c,w,h)=>{
  const random=rng(73165),g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#5e2239');g.addColorStop(.60,'#4e2133');g.addColorStop(1,'#291c2c');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle='#ded0cc';
  for(const s of [-1,1]){
   c.save();c.translate(w/2,h*.43);c.scale(s,1);
   c.beginPath();c.moveTo(6,9);c.lineTo(27,-26);c.lineTo(94,-46);c.lineTo(61,-12);c.lineTo(26,3);c.lineTo(16,54);c.lineTo(8,33);c.closePath();c.fill();
   c.beginPath();c.moveTo(28,5);c.lineTo(53,-6);c.lineTo(42,14);c.lineTo(25,27);c.closePath();c.fill();
   c.restore();
  }
  c.textAlign='center';c.font='700 18px sans-serif';c.fillStyle='#d5bac0';c.fillText('ORDRE',w*.5,h*.78);
  for(let i=0;i<2800;i++){
   const x=random()*w,y=random()*h;c.fillStyle=i%2?'#24152248':'#c3a78a22';c.fillRect(x,y,1+random()*2,1+random()*6);
  }
  c.strokeStyle='#b7989860';c.strokeRect(5,5,w-10,h-10);
 });
 const fabric=keep(new T.MeshStandardMaterial({map:cloth,emissive:0x321727,emissiveIntensity:.32,side:T.DoubleSide,roughness:.96}));
 function flag(x,y,z,w,h){
  B('assautMetal',x,y+h*.51,z,w+.29,.096,.14);
  B('assautDark',x-w*.44,y+h*.49,z-.05,.129,.15,.23);
  B('assautDark',x+w*.44,y+h*.49,z-.05,.129,.15,.23);
  const g=keep(new T.PlaneGeometry(w,h,12,10)),p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setZ(i,.056+.10*Math.cos(p.getX(i)*8)*(1-(p.getY(i)+h*.5)/h));
  g.computeVertexNormals();const o=mesh(g,fabric,x,y,z);o.receiveShadow=true;o.castShadow=!compact;
 }
 flag(109.66,21.32,-84.49,2.71,5.03);
 flag(87.96,16.93,-77.205,1.99,3.87);
 for(const x of [86.4,88.6,90.8,93.0,95.2,97.4,99.6,101.8]){
  B('assautDark',x,21.61,-84.51,.072,.77,.081);
 }
 B('assautMetal',94.1,21.91,-84.51,16.18,.076,.079);
 B('assautMetal',94.1,21.51,-84.51,16.18,.062,.064);

 const D=ASSAUT_DECK,A=ASSAUT_LEVEL;
 B('assautDark',D.x,D.y+.025,D.z,D.w,D.h,D.d);
 for(let i=0,n=compact?32:49;i<n;i++)B('assautMetal',D.x-D.w*.485+i*D.w*.97/(n-1),A.y-.008,D.z,.065,.045,D.d-.06);
 for(const s of [-1,1])B('assautMetal',D.x,A.y-.157,D.z+s*(D.d/2-.06),D.w,.19,.143);
 for(const q of ASSAUT_UPPER_RAILS){
  for(const off of [.53,.98])B('assautMetal',q.x,q.y+off,q.z,q.w,.056,q.d);
  const lungo=q.w>q.d,span=lungo?q.w:q.d;
  for(let i=0,n=Math.max(2,Math.ceil(span/1.82));i<n;i++){
   const t=(i/(n-1)-.5)*(span-.07);B('assautMetal',q.x+(lungo?t:0),q.y+.52,q.z+(lungo?0:t),.072,1.04,.075);
  }
 }
 for(const x of [114.01,118.18,121.93]){
  B('assautDark',x,13.55,-82.89,.37,3.1,.38);B('assautDark',x,12.17,-82.89,.59,.32,.61);
  beam([x,13.5,-82.85],[x,15.05,-81.10],.18,'assautMetal');
  B('assautDark',x,15.05,-82,1.04,.29,2.18);
  B('warm',x,14.884,-81.65,.91,.057,.144);
  light(x,14.77,-81.32,0xffcf9a,37,6);
 }
 for(const s of ASSAUT_SUPPORTS){
  const {x,z}=s;
  B('assautDark',x,13.48,z,.27,2.90,.36);
  B('assautMass',x,12.142,z,.48,.28,.59);
  beam([x-1.42,15.02,z],[x+.12,13.22,z],.143,'assautMetal');
  beam([x+1.40,15.02,z],[x-.12,13.22,z],.143,'assautMetal');
 }
 for(const p of ASSAUT_STAIRS){
  B('assautMetal',p.x,p.y+p.h/2,p.z,p.w,p.h,p.d);
  B('assautOlive',p.x,p.y+p.h+.005,p.z+p.d*.411,p.w-.055,.027,.059);
 }
 for(const s of [-1,1]){
  const x=A.x+s*(A.w*.5-.050),a=ASSAUT_STAIRS[0],b=ASSAUT_STAIRS.at(-1), y0=a.y+a.h,y1=b.y+b.h;
  for(const [dy,w] of [[-.109,.163],[.97,.081],[.51,.055]])beam([x,y0+dy,a.z],[x,y1+dy,b.z],w,dy<0?'assautDark':'assautMetal');
  for(let i=0;i<ASSAUT_STAIRS.length;i+=3){const p=ASSAUT_STAIRS[i];B('assautMetal',x,p.y+p.h+.48,p.z,.076,.96,.078);}
 }
 // Cargo cases have stacked lids, weathered latches, lifted skids and relief handles.
 for(const p of ASSAUT_PROPS){
  if(p.kind==='barricade'){
   dressing.contact(p);
   const shape=new T.Shape();
   [[-p.d*.49,0],[p.d*.49,0],[p.d*.50,p.h*.17],[p.d*.27,p.h*.60],[p.d*.24,p.h],[-p.d*.24,p.h],[-p.d*.27,p.h*.60],[-p.d*.50,p.h*.17]].forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
   const g=keep(new T.ExtrudeGeometry(shape,{depth:p.w-.085,bevelEnabled:true,bevelSize:.038,bevelThickness:.042,bevelSegments:1}));
   const o=mesh(g,mats.courBarrier,p.x-(p.w-.085)/2,p.y+.043,p.z);o.rotation.y=Math.PI/2;o.castShadow=!compact;o.receiveShadow=true;
   for(const k of [-1,1]){
    const x=p.x+k*p.w*.25;
    const g=keep(new T.BufferGeometry());
    g.setAttribute('position',new T.Float32BufferAttribute([
     x-.36,p.y+.196,p.z+p.d*.48+.013,x-.02,p.y+.196,p.z+p.d*.48+.013,x+.409,p.y+p.h-.09,p.z+p.d*.25+.018,
     x-.36,p.y+.196,p.z+p.d*.48+.013,x+.409,p.y+p.h-.09,p.z+p.d*.25+.018,x+.06,p.y+p.h-.09,p.z+p.d*.25+.018],3));
    g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));g.computeVertexNormals();
    const turn=mesh(g,mats.courPink,0,0,0);turn.receiveShadow=true;
   }
  }else dressing.cargo(p);
 }
 const wash=[];
 for(const [x,z,height,targetX,targetZ,color,power] of (compact?[[95.25,-66.19,18.75,93.1,-77.36,0xffd5a5,570]]:[[95.25,-66.19,18.75,92.9,-77.34,0xffd5a5,740],[122.3,-77.7,18.51,115.5,-84.17,0xffdbb6,1030]])){
  const spot=new T.SpotLight(color,0,20,.61,.73,1.88);
  spot.name='ORDRE / éclairage du quai';
  spot.position.set(x,height,z);spot.target.position.set(targetX,14.61,targetZ);
  root.add(spot,spot.target);wash.push({spot,power});
 }
 const pavement=attachAssautPavement(T,mesh,{compact,renderer,reflectors:ASSAUT_FACADE,faceMap,
  sources:[[H.x,15.43,-76.959,2.88],[G.x,16.822,threshold+.18,2.65],[118.18,14.88,-81.65,.91]],
 });
 const wet=attachWaterFilms(T,root,{webgpu,low:compact,tone:0x344351,sky:0x78979e,lightColor:0xc9a679,flow:.105,opacity:.41,exposure:.31,name:'N16 / flaques de la cour',sites:ASSAUT_FILM_SITES});
 // Grass and grit are concentrated at seams and along the equipment bases, never grown across the route.
 const random=rng(4176),pos=[],idx=[];
 for(const [x,z,r] of [[93.14,-61.3,1.85],[121,-69.76,1.36],[101.74,-80.35,1.4],[96.13,-68.58,.64],[111.4,-72.35,.67],[107.9,-58.72,.60],[98.0,-61.2,.53],[113.7,-72.3,.46],[92.02,-75.5,.57],[121.8,-74.87,1.28],[85.3,-76.63,1.23]]){
  for(let i=0,n=compact?28:61;i<n;i++){
   const ang=random()*Math.PI*2,len=random()*r,xx=x+Math.cos(ang)*len,zz=z+Math.sin(ang)*len*.42,h=.042+random()*.216,o=pos.length/3;
   pos.push(xx-.014,12.061,zz,xx+.017,12.061,zz,xx+(random()-.5)*.09,12.061+h,zz+.027);
   idx.push(o,o+1,o+2);
  }
 }
 const grit=keep(new T.BufferGeometry());grit.setAttribute('position',new T.Float32BufferAttribute(pos,3));grit.setIndex(idx);grit.computeVertexNormals();
 const green=keep(new T.MeshStandardMaterial({color:0x394230,roughness:1,side:T.DoubleSide}));const weeds=mesh(grit,green,0,0,0);weeds.receiveShadow=true;
 return {update(t,player,camera){dressing.update(player);wet.update(t);pavement.update(camera,t);const near=player&&player.x>76&&player.x<139&&player.z>-100&&player.z<-41;for(const {spot,power} of wash)spot.intensity=near?power:0;},stats:()=>({steps:ASSAUT_STAIRS.length,upper:A.y-12,cases:ASSAUT_PROPS.filter(x=>x.kind==='case').length,water:true,foreground:dressing.stats(),wetReflection:pavement.stats(),link}),dispose(){dressing.dispose();pavement.dispose();wet.dispose();for(const {spot} of wash){spot.target.removeFromParent();spot.removeFromParent();spot.dispose?.();}for(const o of owned)o.dispose();}};
}
