// TR-15 · Traqueur. Rigid mechanical subassemblies in mm, facing -Z.
import * as T from './vendor/three.webgpu.min.js';
import {LISTENER_TOOL} from './enemy-weapon-layout.js';
import {limb} from './geo.js';
const metres=p=>p.map(x=>x*.001),vec=p=>new T.Vector3(...p);
const F=[0,0,-1],B=[0,0,1],Y=[0,1,0];

// Sweep closed contours. Separate normals on folds, continuous UVs over each face.
function hull(rings,axis){
 const n=rings[0].length,positions=[],uv=[],out=vec(axis).normalize();
 const centre=r=>r.reduce((v,p)=>v.add(p),new T.Vector3()).divideScalar(n);
 const start=centre(rings[0]),end=centre(rings.at(-1)),normal=new T.Vector3();
 for(let i=0;i<n;i++)normal.add(rings[0][i].clone().sub(start).cross(rings[0][(i+1)%n].clone().sub(start)));
 if(normal.dot(out)<0)for(const r of rings)r.reverse();
 function tri(a,b,c,ta,tb,tc){
  for(const p of [a,b,c])positions.push(p.x*.001,p.y*.001,p.z*.001);
  uv.push(...ta,...tb,...tc);
 }
 const polar=i=>[.5+.49*Math.cos(i*2*Math.PI/n),.5+.49*Math.sin(i*2*Math.PI/n)];
 for(let i=0;i<n;i++){
  const j=(i+1)%n,l=rings.at(-1);
  tri(start,rings[0][j],rings[0][i],[.5,.5],polar(j),polar(i));
  tri(end,l[i],l[j],[.5,.5],polar(i),polar(j));
  for(let k=1;k<rings.length;k++){
   const a=rings[k-1],b=rings[k],u=i/n,v=(i+1)/n,t=(k-1)/(rings.length-1),s=k/(rings.length-1);
   tri(a[i],a[j],b[j],[u,t],[v,t],[v,s]);tri(a[i],b[j],b[i],[u,t],[v,s],[u,s]);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}


export function buildListener({armor:steel,dark,servo,glow,optics,hazard,boneAt,assembly,thorax,pelvis,ranged,detail}){
 const fine=detail!=='low',body=assembly(thorax),hips=assembly(pelvis),armRig=[],legRig=[];
 const pivot=(name,p,base)=>boneAt(name,metres(p),base);
 const head=assembly(pivot('sensor-head',[0,1800,-52],thorax));
 const rod=(a,m,p,q,r,t=r)=>a.add(limb(metres(p),metres(q),r*.001,t*.001,r>30?(fine?12:7):r>10?(fine?7:5):(fine?5:4)),m,null,m!==glow&&m!==optics);
 const cable=(a,points,r,m=dark)=>{
  const path=new T.CatmullRomCurve3(points.map(p=>vec(metres(p))));
  a.add(new T.TubeGeometry(path,fine?10:4,r*.001,fine?5:3,false),m);
 };
 // Each row describes y, centre X/Z, the two radii and the width of the corner cuts.
 function shell(a,rows,m=steel){
  const rings=rows.map(([y,x,z,w,d,c=.61])=>[[-c,-1],[c,-1],[1,-c],[1,c],[c,1],[-c,1],[-1,c],[-1,-c]].map(([u,v])=>vec([x+u*w,y,z+v*d])));
  a.add(hull(rings,Y),m);
 }
 function plate(a,points,axis=F,depth=21,m=steel,lip=3){
  const rim=points.map(vec),n=vec(axis).normalize(),centre=rim.reduce((t,v)=>t.add(v),new T.Vector3()).divideScalar(rim.length);
  const base=rim.map(p=>p.clone().addScaledVector(n,-depth));
  const top=rim.map(p=>p.clone().lerp(centre,.065).addScaledVector(n,lip));
  a.add(hull([base,rim,top],axis),m,null,m!==glow&&m!==optics);
 }
 function axle(a,[x,y,z],s,r,w){
  const D=(f,t,k,m)=>rod(a,m,[x+s*f,y,z],[x+s*t,y,z],r*k);
  D(-w,w,1,dark);D(w,w+4,.85,servo);D(w+4,w+8,.73,dark);
  if(fine){D(w+8,w+11,.49,steel);D(w+11,w+13,.23,dark);}
 }
 // Hot rim strips and scope readout share one emissive atlas.
 function signal(a,g,band){
  const u=g.attributes.uv;
  for(let i=0;i<u.count;i++)u.setXY(i,band===0?.025+.45*u.getX(i):band===1?.64:.88,band===0?.04+.92*u.getY(i):.5);
  a.add(g,glow,null,false);
 }
 const light=(a,p,q,r,band=1)=>signal(a,limb(metres(p),metres(q),r*.001,r*.001,5),band);
 function screen(a,p,w,h,yaw,mat=glow){
  const g=new T.PlaneGeometry(w/1000,h/1000).rotateY(Math.PI+yaw).translate(...metres(p));
  if(mat===glow)signal(a,g,0);else a.add(g,mat);
 }
 const pin=(a,x,y,z,r=4)=>{if(fine)rod(a,dark,[x,y,z+6],[x,y,z-4],r)};
 // Narrow chest keel, split cooling ducts and back harness.
 rod(hips,dark,[-142,1045,11],[142,1045,11],71);
 shell(hips,[[941,0,-12,32,49],[1048,0,0,101,81],[1126,0,8,83,56]],dark);
 plate(hips,[[-47,1080,-96],[44,1080,-96],[30,990,-96],[0,950,-68],[-32,990,-96]],F,28);
 rod(body,dark,[0,1003,23],[0,1520,20],46,76);
 shell(body,[[1214,0,0,51,43],[1382,0,-12,125,94],[1522,0,0,173,116],[1618,0,9,121,86]],dark);
 shell(body,[[1036,0,-31,30,39],[1092,0,-40,48,36],[1215,0,-37,32,48],[1404,0,-30,94,83]]);
 shell(body,[[1264,0,88,45,34],[1518,0,122,87,64],[1661,0,109,66,50]]);
 for(let i=0;i<5;i++)rod(body,dark,[-48,1420+i*36,184],[48,1420+i*36,184],9);
 rod(body,dark,[0,1576,21],[0,1860,-82],60,40);
 for(let i=0;i<6;i++)rod(body,servo,[0,1638+i*26,-i*10-6],[0,1646+i*26,-i*10-9],48);
 plate(body,[[-82,1585,-115],[-27,1568,-137],[0,1580,-143],[27,1568,-137],[82,1585,-115],[61,1474,-199],[-61,1474,-199]],[0,.5,-1],35);
 plate(body,[[-28,1540,-171],[28,1540,-171],[0,1490,-200]],[0,.47,-1],5,dark,1);
 rod(body,optics,[0,1522,-187],[0,1524,-195],6);
 // Offset optical bores, visor slit and layered wedge above the cable loom.
 shell(head,[[1740,0,-129,44,55],[1828,0,-111,89,112],[1900,0,-84,109,133],[1960,0,-57,76,71]],dark);
 shell(head,[[1886,0,-94,106,144],[1908,0,-87,114,152],[1967,0,-45,72,86],[1973,0,-43,60,54]]);
 plate(head,[[-42,1974,-90],[42,1974,-90],[72,1910,-236],[-72,1910,-236]],[0,1,-.38],9);
 plate(head,[[-31,1850,-230],[31,1850,-230],[21,1740,-189],[-17,1740,-189]],F,29);
 rod(head,optics,[-55,1872,-226],[55,1872,-226],4);
 for(const s of [-1,1]){
  const X=(x,y,z)=>[x*s,y,z],side=[s,0,0],slant=[s,0,-1];
  const P=(a,points,normal=F,thickness=18,mat=steel)=>plate(a,points.map(p=>X(...p)),normal,thickness,mat);
  const R=(a,m,p,q,r,t)=>rod(a,m,X(...p),X(...q),r,t);
  const C=(a,p,r,m)=>cable(a,p.map(t=>X(...t)),r,m);
  const bolt=(a,x,y,z,r)=>pin(a,x*s,y,z,r);
  P(head,[[96,1918,-142],[117,1909,52],[97,1864,79],[106,1836,-78]],side,22);
  P(head,[[58,1836,-210],[101,1846,-136],[94,1830,5],[68,1790,-104],[41,1749,-183]],slant,15);
  R(head,dark,[88,1868,-140],[110,1868,-172],37);
  R(head,servo,[106,1868,-164],[116,1868,-186],30);
  R(head,dark,[116,1868,-186],[120,1868,-193],24);
  R(head,optics,[120,1868,-193],[124,1868,-200],18,14);
  if(fine){
   for(let j=0;j<3;j++)R(head,servo,[107,1882,-127+j*44],[119,1882,-127+j*44],5);
   R(head,dark,[55,1960,-90],[68,1913,-220],2);
  }
  R(head,servo,[85,1890,23],[99,2040,65],5,3);
  light(head,X(114,1859,-98),X(115,1863,-38),3);
  for(let i=0;i<(fine?6:3);i++){
   const k=i*14;
   C(head,[[43+k,1582,29+k],[91+k*.72,1686,86+k*.8],[93+k*.57,1824,56+k*.9],[61+k*.4,1885,8]],i%2?7:10,i===2?servo:dark);
  }
  if(fine){
   for(let j=0;j<3;j++){
    const x=58+j*14;
    C(head,[[x+22,1585,-49+j*27],[x,1679,-66+j*25],[x+10,1767,-41+j*21],[x-8,1818,-105+j*18]],7,j===1?servo:dark);
   }
  }
  C(head,[[52,1594,-90],[83,1682,-127],[51,1810,-111]],9);
  // Clavicles and overlapping shoulder drums, with the original 03 marking.
  axle(body,X(218,1591,12),s,122,79);
  R(body,dark,[84,1581,11],[318,1592,21],73);
  for(let i=0;i<3;i++)R(body,servo,[133+64*i,1590,12],[142+64*i,1590,12],120);
  shell(body,[[1492,s*221,16,42,90],[1514,s*221,16,61,122],[1639,s*221,16,64,126],[1700,s*221,16,55,91],[1721,s*221,16,42,47]]);
  if(s===1)screen(body,X(222,1580,-112),99,75,0,hazard);
  for(const x of [174,266])for(const y of [1535,1628])bolt(body,x,y,-112,5);
  P(body,[[43,1590,-116],[137,1650,-78],[170,1575,-101],[158,1415,-103],[111,1357,-121],[68,1466,-190]],slant,33);
  P(body,[[71,1453,-164],[136,1423,-126],[96,1320,-93],[50,1336,-125]],slant,17,dark);
  R(body,servo,[130,1613,-101],[70,1481,-189],6);
  R(body,dark,[54,1468,-179],[20,1327,-126],26,21);
  for(let k=0;k<5;k++)R(body,servo,[51-k*7,1450-k*24,-176+k*9],[48-k*7,1441-k*24,-173+k*9],25-k);
  R(body,dark,[55,1094,0],[114,1382,-12],19,29);
  R(body,servo,[39,1104,-59],[87,1353,-78],10,15);
  C(body,[[157,1582,87],[206,1350,90],[145,1266,32],[85,1310,-92]],12);
  C(body,[[104,1537,114],[173,1310,128],[76,1224,23],[64,1090,19]],10);
  C(hips,[[54,1120,60],[179,1127,95],[218,973,79],[167,924,24]],9);
  P(hips,[[23,1051,-96],[41,1112,-73],[128,1158,-23],[172,1107,29],[95,1090,-39]],slant,28);
  // Rotating acoustic receivers. Offset reinforced outer segment, black mesh,
  // radial pickups, copper guide rails and a swivel anchored on the scapula.
  const base=X(427,1846,178),d=assembly(pivot('receiver-'+s,base,thorax));
  R(body,dark,[225,1579,96],[427,1846,178],37,26);
  R(body,servo,[232,1581,156],[414,1831,221],14,11);
  C(body,[[81,1482,141],[257,1486,204],[371,1654,235],[426,1844,196]],11);
  axle(body,X(337,1715,170),s,40,44);
  const local=(u,v,z)=>vec([s*u,v,z]).applyEuler(new T.Euler(.12,-s*.34,-s*.25)).add(vec(base)).toArray();
  const depth=r=>39-89*(r/210)**2;
  const point=(r,t,dz=0)=>local(r*Math.cos(t),r*Math.sin(t),depth(r)+dz);
  const arc=(r,from,to,offset,width,band)=>{
   const curve=new T.CatmullRomCurve3(Array.from({length:17},(_,i)=>vec(metres(point(r,from+(to-from)*i/16,offset)))));
   const geo=new T.TubeGeometry(curve,Math.ceil((fine?40:24)*(to-from)/(2*Math.PI)),width*.001,4,false);
   if(band)signal(d,geo,band);else d.add(geo,servo);
  };
  const n=fine?40:20,zones=fine?6:4,pi=Math.PI;
  const panel=(m,outer)=>{
   const pos=[],uv=[],seg=outer?n/2:n;
   const push=(r,t,h)=>{
    pos.push(...metres(point(r,t,h)));
    uv.push(.5+.47*r/210*Math.cos(t),.5+.47*r/210*Math.sin(t));
   };
   for(let j=0;j<seg;j++){
    const t=j*2*pi/n-(outer?pi/2:0),t2=t+2*pi/n;
    for(let i=0;i<zones;i++){
     const a=210*i/zones,b=210*(i+1)/zones;
     const a0=[a,t],b0=[b,t],a1=[a,t2],b1=[b,t2];
     function tri(u,v,w,h,sign){for(const pair of s===sign?[u,v,w]:[u,w,v])push(...pair,h);}
     const h=outer?-9:0;
     tri(a0,b1,b0,h,1);if(i)tri(a0,a1,b1,h,1);
     if(!outer){tri(a0,b0,b1,8,1);if(i)tri(a0,b1,a1,8,1);}
    }
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();d.add(g,m);
  };
  panel(dark,false);panel(steel,true);arc(210,0,2*pi,1,6);
  for(let k=1;k<=(fine?6:2);k++)arc(210*k/(fine?7:3),pi/2,1.5*pi,-3,1.1);
  // Fine wire spokes only appear in the near model.
  for(let i=0;i<=(fine?19:3);i++){
   const t=pi*(.5+i/(fine?19:3));
   for(let j=0;j<3;j++)rod(d,servo,point(j*70,t,-4),point((j+1)*70,t,-4),1.2);
  }
  for(const k of [-1,1]){
   const A=t=>local(0,k*t,depth(t)-16);
   for(let j=0;j<4;j++){
    const p=A(50*j),q=A(50*(j+1));rod(d,dark,p,q,10);
    light(d,local(-8,k*50*j,depth(50*j)-23),local(-8,k*50*(j+1),depth(50*(j+1))-23),3.7,2);
   }
   rod(d,steel,A(170),A(210),13);rod(d,servo,A(153),A(160),12);
   rod(d,dark,local(0,0,-38),point(210,pi+k*.38,-3),4);
   if(fine)rod(d,servo,local(0,0,-42),point(210,pi+k*.38,-11),2);
   rod(d,servo,point(204,pi+k*.38,-4),point(204,pi+k*.38,-16),9);
   if(fine)for(let i=0;i<4;i++){
    const t=k*(.17+.33*i);
    rod(d,dark,point(182,t,-10),point(182,t,-16),4);
   }
  }
  rod(d,dark,local(0,0,88),local(0,0,36),39,50);
  rod(d,servo,local(0,0,44),local(0,0,-38),18,10);
  rod(d,dark,local(0,0,-33),local(0,0,-58),19,15);
  rod(d,optics,local(0,0,-59),local(0,0,-64),7);
  arc(207,pi*.76,pi*.88,-6,2.4,2);
  // Three links per leg. Two rigid segments fold on a virtual hip-to-hock link.
  const hip=X(131,1017,12),knee=X(131,654,-131),hock=X(131,485,84),ankle=X(226,129,15);
  const link=pivot('tr15-link-'+s,hip,pelvis),thigh=pivot('leg-'+s+'-hip',hip,link),shin=pivot('leg-'+s+'-knee',knee,thigh);
  const lowerLeg=pivot('tr15-hock-'+s,hock,link),foot=pivot('leg-'+s+'-ankle',ankle,lowerLeg);
  const v=assembly(thigh),c=assembly(shin),h=assembly(lowerLeg),b=assembly(foot);
  legRig.push({upper:link,lower:lowerLeg,foot,side:s,hip:metres(hip),knee:metres(hock),ankle:metres(ankle),fold:{thigh,shin}});
  axle(v,hip,s,82,63);rod(v,dark,hip,knee,74,40);
  shell(v,[[687,131*s,-125,42,50],[776,131*s,-97,63,79],[931,131*s,-32,74,94],[990,131*s,4,50,73]]);
  P(v,[[209,967,-53],[207,915,33],[199,758,-42],[176,698,-131],[186,809,-168],[200,934,-115]],side,18);
  P(v,[[78,924,-114],[125,996,-72],[178,930,-114],[179,828,-166],[132,748,-193],[85,774,-167]],F,28);
  R(v,dark,[205,903,16],[186,673,-92],14);R(v,servo,[187,776,-52],[181,667,-109],10);
  C(v,[[189,957,42],[190,866,82],[143,747,-14],[154,678,-120]],9);
  for(const y of [783,909])bolt(v,137,y,-183+(y-783)*.42,5);
  if(fine){
   R(v,dark,[184,907,-99],[183,704,-142],12);
   R(v,servo,[191,858,-119],[196,706,-142],8);
   R(v,dark,[93,895,-134],[110,778,-180],3);
   R(v,servo,[189,983,35],[201,888,12],11);
   C(v,[[176,992,51],[223,931,87],[229,834,27],[194,774,-42]],6);
  }
  axle(c,knee,s,51,54);rod(c,dark,knee,hock,50,39);
  R(c,servo,[167,622,-110],[167,507,57],16,10);
  P(c,[[185,619,-98],[182,620,-47],[181,515,96],[177,486,51],[176,523,-31]],side,24);
  P(c,[[81,609,-133],[167,609,-133],[171,551,-72],[164,492,11],[98,482,20],[89,532,-54]],F,31);
  axle(h,hock,s,50,46);rod(h,dark,hock,ankle,44,25);
  R(h,servo,[179,472,89],[251,138,33],11,8);
  R(h,dark,[185,423,75],[215,292,55],15);
  R(h,servo,[117,482,109],[201,132,51],12);
  P(h,[[84,477,32],[130,524,27],[180,464,24],[204,352,-7],[183,275,-7],[123,325,6]],F,27);
  P(h,[[138,322,6],[203,367,0],[214,298,-4],[244,154,-19],[189,172,-20]],F,25);
  P(h,[[181,439,120],[190,411,41],[203,279,22],[235,190,57],[217,308,90]],side,19);
  C(h,[[125,482,127],[151,402,147],[184,236,96],[232,136,35]],7);
  if(fine){
   R(h,dark,[180,455,71],[245,181,13],11);
   R(h,servo,[215,332,42],[248,163,13],7);
   C(h,[[166,471,92],[195,387,118],[221,253,84],[230,157,49]],7);
  }
  axle(b,ankle,s,38,38);
  R(b,dark,[226,137,15],[226,48,-15],30,41);
  P(b,[[197,131,-18],[251,131,-18],[269,56,-61],[183,56,-61]],F,24);
  for(const k of [-1,0,1]){
   const x=226+k*58,z=-196+Math.abs(k)*38;
   R(b,dark,[226+k*17,54,-7],[x,50,z+54],26,20);
   R(b,servo,[x,50,z+54],[x+19*k,12,z],18,11);
   P(b,[[x-23,54,z+58],[x+23,54,z+58],[x+k*17+15,2,z],[x+k*17-15,2,z]],[0,.7,-1],12);
   axle(b,X(x,45,z+49),s,16,15);
  }
  R(b,dark,[226,73,14],[226,14,104],20,13);
  // On the front view the spectrum terminal is on the left of the picture.
  const sh=X(305,1573,13),el=X(409,1293,11),wr=X(467,974,-49);
  const upper=pivot('arm-'+s+'-shoulder',sh,thorax),lower=pivot('arm-'+s+'-elbow',el,upper),wrist=pivot('arm-'+s+'-wrist',wr,lower);
  armRig.push({upper,lower,wrist,side:s});
  const u=assembly(upper),l=assembly(lower),f=assembly(wrist);
  axle(u,sh,s,66,43);rod(u,dark,sh,el,45,33);
  shell(u,[[1313,s*404,9,29,30],[1393,s*374,9,52,54],[1506,s*332,9,56,65],[1545,s*324,12,39,50]]);
  P(u,[[365,1567,-42],[407,1516,-21],[442,1382,-41],[398,1413,-56],[365,1500,-54]],slant,18);
  R(u,servo,[365,1517,47],[437,1296,35],13,8);
  C(u,[[287,1574,68],[300,1476,99],[375,1366,59],[389,1292,29]],10);
  axle(l,el,s,45,52);rod(l,dark,el,wr,42,26);
  shell(l,[[1012,s*461,-41,32,41],[1102,s*448,-28,54,67],[1242,s*421,1,69,67],[1267,s*414,8,50,45]]);
  R(l,servo,[394,1230,55],[444,1010,-8],10);
  P(l,[[386,1230,-62],[467,1250,-77],[482,1144,-92],[492,1020,-93],[426,1005,-81],[398,1143,-86]],F,28);
  if(s===1){
   shell(l,[[1040,458,-92,42,27],[1194,458,-84,88,44],[1270,458,-68,74,45]],dark);
   P(l,[[370,1268,-121],[517,1268,-121],[532,1237,-121],[511,1058,-121],[491,1031,-121],[403,1031,-121],[373,1106,-121]],F,27);
   for(const [x,y,w,h] of [[450,1203,119,82],[451,1100,63,78]]){
    P(l,[[x-w/2-9,y+h/2+8,-135],[x+w/2+9,y+h/2+8,-135],[x+w/2+9,y-h/2-8,-135],[x-w/2-9,y-h/2-8,-135]],F,15,dark);
   }
   screen(l,[450,1203,-140],112,78,0);
   for(let j=0;j<4;j++)for(let k=0;k<3;k++){
    const x=427+k*17,y=1128-j*17;
    light(l,[x,y,-141],[x+10,y,-141],3,j===3?2:1);
   }
   for(let j=0;j<3;j++){
    const x=415+j*32;
    R(l,dark,[x,1254,-82],[x,1300,-76],11,8);
    R(l,servo,[x,1290,-76],[x-11,1484-j*48,-57],5,3);
   }
   light(l,[520,1206,-91],[512,1110,-95],5);
   axle(l,X(508,1202,-36),1,28,29);
   for(const x of [386,515])bolt(l,x,1250,-125);
  }else{
   P(l,[[478,1268,50],[492,1232,-24],[512,1049,-62],[483,1031,15]],side,22);
   R(l,dark,[448,1217,-95],[468,1052,-110],10);
   R(l,optics,[448,1215,-106],[468,1066,-120],4);
  }
  axle(f,wr,s,30,28);
  // Claws curl around the stock in the weapon's moving grip frame.
  const holding=ranged&&s===-1;
  const W=(x,y,z)=>[wr[0]+x,wr[1]+y,wr[2]+z];
  if(holding){
   rod(f,dark,W(0,-29,-6),W(5,-69,-42),20);
   for(let k=-1;k<=1;k++){
    const x=k*15+6;
    rod(f,servo,W(x,-67,-41),W(x,-84,-87),7,6);
    rod(f,dark,W(x,-84,-87),W(x,-65,-118),6,4);
    rod(f,servo,W(x,-65,-118),W(x,-42,-131),5,1);
   }
  }
  rod(f,dark,wr,W(0,-62,0),27,37);
  plate(f,[W(28,-21,-22),W(28,-65,-41),W(28,-71,34),W(28,-21,23)],side,19);
  if(!holding)for(let k=-1;k<=1;k++){
   const chain=[[0,-65,k*24],[4,-119,k*28],[-12,-163,k*28-3],[-42,-188+Math.abs(k)*14,k*29-12]];
   for(let j=0;j<3;j++)rod(f,j===1?dark:servo,W(...chain[j]),W(...chain[j+1]),10-j*2,j===2?1:8);
  }
  rod(f,servo,W(0,-22,14),W(-s*51,-35,26),11,9);
  rod(f,dark,W(-s*51,-35,26),W(-s*56,-75,4),9,3);
 }
 let groundGun=null,gunSignal=null;
 if(ranged){
  const p=LISTENER_TOOL.pivot,m=LISTENER_TOOL.muzzle;
  groundGun=boneAt('aimed-acoustic-tool',[p.x,p.y,p.z],thorax);
  const g=assembly(groundGun);
  rod(g,dark,[-320,1154,2],[-320,1023,9],20,15);
  rod(g,dark,[-320,1160,84],[-320,1160,-412],34,17);
  for(const s of [-1,1]){
   const x=-320+s*34,side=[s,0,0];
   plate(g,[[x,1194,85],[x,1210,31],[x,1200,-214],[x,1178,-318],[x,1141,-269],[x,1116,-72],[x,1131,48]],side,22);
   plate(g,[[x,1186,-215],[x,1182,-381],[x,1156,-404],[x,1144,-369],[x,1124,-218]],side,19);
   rod(g,dark,[x+s*3,1165,17],[x+s*3,1165,-222],9);
   rod(g,optics,[x+s*11,1165,-32],[x+s*11,1165,-199],4);
   if(fine)for(let k=0;k<5;k++)rod(g,dark,[x,1146,-53-28*k],[x+s*8,1146,-53-28*k],4);
  }
  // The barrel guard carries on along the outer face of the forearm.
  rod(g,dark,[-320,1160,67],[-320,1160,186],29,23);
  rod(g,servo,[-320,1160,118],[-320,1160,133],30);
  rod(g,servo,[-320,1160,-366],[-320,1160,-412],22,19);
  rod(g,dark,[-320,1160,-412],[-320,1160,-419],17);
  // Register the bilateral shroud against the current gameplay pivot.
  for(const item of g.items)item.geometry.translate(p.x+.32,p.y-1.16,p.z+.02);
  gunSignal=boneAt('weapon-ready-emitter',[m.x,m.y,m.z],groundGun);
  rod(assembly(gunSignal),optics,[m.x*1000,m.y*1000,m.z*1000+4],[m.x*1000,m.y*1000,m.z*1000-1],11);
 }
 return {legRig,armRig,groundGun,gunSignal,sensorAnchor:[0,1.88],hipHeight:1.017,revision:'TR15-paraboles-v1'};
}
