// OT-01 · Ombre traqueuse. Millimetres in model space, forward is -Z.
// The gameplay key "spectre" is also used in existing saves.
import * as T from './vendor/three.webgpu.min.js';
import {HUMAN_REFERENCE} from './enemy-humanoid-data.js';
import {OT01_CODE} from './ot01-identity.js';

export const SPECTRE_REVISION='OT01-split-hock-v3';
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

export function buildSpectre({armor,dark,servo,glow,boneAt,assembly,thorax,pelvis,detail}){
 const fine=detail!=='low',body=assembly(thorax),hips=assembly(pelvis),armRig=[],legRig=[],bladeRig=[],grips=[];
 const pivot=(name,p,base)=>boneAt(name,metres(p),base);
 const head=assembly(pivot('sensor-head',[0,1780,-31],thorax));
 const ink=new T.MeshStandardMaterial({color:0xe2d6c3,metalness:.18,roughness:.72});
 ink.name=OT01_CODE+' / pochoir';
 const steel=armor.clone();steel.color.setHex(0x858185);steel.bumpScale=.001;steel.roughness=.77;steel.metalness=.64;
 const rod=(a,m,p,q,r,t=r)=>a.limb(m,metres(p),metres(q),r*.001,t*.001,m!==glow);
 // Each row describes y, centre X/Z, the two radii and the width of the corner cuts.
 function shell(a,rows,m=steel){
  const rings=rows.map(([y,x,z,w,d,c=.61])=>[[-c,-1],[c,-1],[1,-c],[1,c],[c,1],[-c,1],[-1,c],[-1,-c]].map(([u,v])=>vec([x+u*w,y,z+v*d])));
  a.add(hull(rings,Y),m);
 }
 function plate(a,points,axis=F,depth=21,m=steel,lip=3){
  const rim=points.map(vec),n=vec(axis).normalize(),centre=rim.reduce((t,v)=>t.add(v),new T.Vector3()).divideScalar(rim.length);
  const base=rim.map(p=>p.clone().addScaledVector(n,-depth));
  const top=rim.map(p=>p.clone().lerp(centre,.065).addScaledVector(n,lip));
  a.add(hull([base,rim,top],axis),m,null,m!==glow);
 }
 function axle(a,[x,y,z],s,r,w){
  const D=(f,t,k,m)=>rod(a,m,[x+s*f,y,z],[x+s*t,y,z],r*k);
  D(-w,w,1,dark);D(w,w+4,.85,servo);D(w+4,w+8,.73,dark);
  if(fine){D(w+8,w+11,.49,steel);D(w+11,w+13,.23,dark);}
 }
 // Compact faceted helmet. A black recess separates the brow from the jaw.
 shell(head,[[1775,0,-59,68,67],[1791,0,-59,87,81],[1854,0,-65,110,102],[1916,0,-56,121,111],[1962,0,-28,95,98],[1983,0,-24,67,73]],dark);
 shell(head,[[1897,0,-58,121,120],[1966,0,-34,100,107],[1988,0,-24,63,79]]);
 shell(head,[[1774,0,-76,66,79],[1783,0,-74,79,91],[1861,0,-69,112,106],[1866,0,-68,112,106]]);
 plate(head,[[-20,1898,-184],[-24,1959,-148],[-17,1991,-104],[17,1991,-104],[24,1959,-148],[20,1898,-184]],[0,.5,-1],9);
 plate(head,[[-15,1778,-158],[-20,1862,-179],[20,1862,-179],[15,1778,-158]],F,10);
 shell(head,[[1865,0,-72,111,105,.72],[1899,0,-72,117,105,.72]],dark);
 plate(head,[[-78,1899,-182],[78,1899,-182],[62,1920,-173],[-62,1920,-173]],F,8,steel,1);
 rod(body,dark,[0,1570,23],[0,1830,-31],71,51);
 for(let i=0;i<4;i++)rod(body,servo,[0,1680+22*i,-3-5*i],[0,1687+22*i,-6-5*i],55);
 // Armoured dorsal column and overlapping abdominal segments.
 shell(body,[[1040,0,15,62,54],[1250,0,20,87,68],[1440,0,20,155,100],[1540,0,10,239,130],[1650,0,18,202,110],[1700,0,22,121,95]],dark);
 shell(body,[[1385,0,107,48,38],[1530,0,144,93,76],[1686,0,130,79,69],[1764,0,121,52,48]]);
 plate(body,[[-52,1550,221],[52,1550,221],[57,1673,200],[37,1735,177],[-37,1735,177],[-57,1673,200]],B,13);
 for(let i=0;i<4;i++){
  const y=1140+i*69,w=53+i*19,z=-70-i*16;
  plate(body,[[-w,y+67,z+7],[0,y+44,z-15],[w,y+67,z+7],[w-15,y+12,z+11],[0,y-9,z-8],[15-w,y+12,z+11]],F,38);
  shell(body,[[y,0,71,39,22],[y+38,0,83,56,35],[y+56,0,73,52,29]]);
 }
 shell(body,[[1444,0,-98,61,55],[1565,0,-97,95,81],[1650,0,-63,106,65]]);
 plate(body,[[-77,1629,-149],[0,1594,-187],[77,1629,-149],[45,1542,-183],[0,1510,-197],[-45,1542,-183]],F,26);
 shell(hips,[[971,0,7,49,55],[1057,0,3,111,88],[1130,0,12,101,77]],dark);
 rod(hips,dark,[-155,1090,14],[155,1090,14],72);
 plate(hips,[[-55,1114,-94],[55,1114,-94],[38,1016,-119],[0,952,-87],[-38,1016,-119]],F,61);
 plate(hips,[[-47,1120,121],[47,1120,121],[28,990,107],[-28,990,107]],B,52);
 for(const s of [-1,1]){
  const X=(x,y,z)=>[x*s,y,z],side=X(1,0,0),slant=X(.68,0,-1);
  const P=(a,points,n=F,d=21,m=steel,lip=3)=>plate(a,points.map(p=>X(...p)),n,d,m,lip);
  const R=(a,m,p,q,r,t=r)=>rod(a,m,X(...p),X(...q),r,t);
  const S=(a,rows,m)=>shell(a,rows.map(([y,x,...v])=>[y,s*x,...v]),m);
  function pin(a,p,n=F){
   if(!fine)return;
   const start=vec(X(...p)),d=vec(n).normalize(),at=i=>start.clone().addScaledVector(d,i).toArray();
   rod(a,dark,at(-4),at(5),5.4);rod(a,servo,at(5),at(6.7),3.1);
  }
  R(head,glow,[0,1881,-181],[77,1883,-180],4.6);
  R(head,glow,[77,1883,-180],[97,1885,-155],4.6,3.2);
  P(head,[[74,1896,-179],[119,1899,-129],[118,1900,10],[94,1962,38],[68,1970,-105]],slant,15);
  P(head,[[76,1863,-177],[114,1864,-126],[120,1890,-67],[107,1822,9],[73,1777,-60],[59,1780,-159]],slant,14);
  axle(head,X(94,1879,16),s,40,22);
  pin(head,[118,1919,-47],side);
  R(body,dark,[40,1664,0],[64,1790,-11],24,18);
  R(body,servo,[72,1644,18],[76,1771,6],12,9);
  R(body,servo,[45,1118,19],[134,1458,25],18,30);
  R(body,dark,[79,1429,22],[263,1618,22],74,62);
  for(let i=0;i<3;i++){
   const y=1264+i*72,w=95+i*34;
   P(body,[[41,y,-77],[w,y+86,-62],[w+12,y+117,46],[w-23,y+37,87],[57,y-21,55]],side,28);
   R(body,servo,[61,y,55],[w,y+72,60],8);
  }
  P(body,[[19,1574,-171],[97,1652,-148],[219,1640,-104],[253,1555,-117],[204,1493,-147],[130,1480,-178],[89,1426,-186],[34,1472,-180]],X(.22,0,-1),70);
  P(body,[[65,1611,-124],[130,1689,-55],[221,1669,-11],[220,1637,-115],[91,1643,-154]],X(.1,1,-.4),25);
  P(body,[[78,1528,190],[182,1500,134],[243,1539,97],[232,1641,110],[108,1669,151],[74,1627,190]],X(.35,0,1),65);
  pin(body,[111,1634,-151]);pin(body,[99,1460,-186]);pin(body,[212,1603,-117]);pin(body,[126,1640,156],B);
  R(body,glow,[170,1475,-117],[175,1475,-116],4.6);
  if(fine){
   R(body,servo,[208,1637,62],[264,1622,62],31);
   R(body,dark,[134,1426,82],[223,1554,113],16);
   R(body,servo,[146,1440,99],[212,1535,127],8);
   pin(body,[268,1769,-33],Y);
   pin(body,[383,1746,-32],Y);
  }
  axle(body,X(257,1616,13),s,88,68);
  // Raised shoulder mantles with front and rear grilles. Same contours on mobile.
  S(body,[[1529,347,5,85,87],[1581,344,4,141,91],[1718,324,9,119,97],[1776,281,24,64,69]],dark);
  P(body,[[182,1730,-97],[281,1784,-77],[454,1718,-44],[502,1589,-36],[373,1550,-80],[315,1506,-95],[207,1594,-119]],X(.27,0,-1),47,dark);
  P(body,[[191,1729,-125],[282,1778,-116],[446,1716,-100],[487,1598,-96],[365,1558,-108],[316,1518,-113],[215,1598,-123]],X(.1,0,-1),29);
  P(body,[[193,1730,-125],[215,1749,70],[277,1786,96],[439,1728,81],[446,1716,-100],[282,1778,-116]],Y,28);
  P(body,[[441,1715,-100],[438,1726,85],[494,1598,118],[503,1587,-58],[488,1598,-96]],side,24);
  P(body,[[204,1728,106],[277,1784,100],[444,1715,102],[497,1591,119],[318,1530,125],[221,1582,132]],B,36);
  P(body,[[310,1521,-117],[378,1567,-111],[365,1580,-114],[295,1539,-120]],F,6);
  for(let i=0;i<3;i++){
   const y=1680+17*i;
   P(body,[[260,y,-123],[316,y-7,-118],[316,y+4,-118],[260,y+11,-123]],F,6,dark,1);
   P(body,[[300,y,126],[361,y-9,126],[361,y+1,126],[300,y+10,126]],B,16,dark,1);
  }
  P(body,[[197,1731,-125],[206,1734,-125],[228,1608,-123],[313,1539,-117],[310,1530,-117],[218,1601,-123]],F,4,dark,1);
  for(const p of [[219,1721,-124],[290,1758,-116],[424,1703,-102],[465,1611,-99],[322,1544,-114],[233,1602,-122]])pin(body,p);
  for(const p of [[236,1717,110],[440,1612,119],[319,1559,124]])pin(body,p,B);
  if(s===1){
   // Cut stencil, left to right as seen from -Z. No alpha plane or mirrored type.
   const glyphs={'O':[[[1,0],[4,0],[5,1],[5,7],[4,8],[1,8],[0,7],[0,1],[1,0]]],
    'T':[[[0,0],[5,0]],[[2.5,0],[2.5,8]]],'-':[[[0,4],[4,4]]],
    '0':[[[1,0],[4,0],[5,1],[5,7],[4,8],[1,8],[0,7],[0,1],[1,0]]],
    '1':[[[1,1],[3,0],[3,8]],[[.5,8],[5,8]]]};
   for(const [i,ch] of [...OT01_CODE].entries())for(const path of glyphs[ch]){
    const pos=([u,v])=>{const x=423-(i*7.7+u)*4.5-v*.9;return [x,1656+(x-423)*.082-v*5,-133+(x-225)*.10]};
    for(let k=1;k<path.length;k++)rod(body,ink,pos(path[k-1]),pos(path[k]),3.55);
   }
  }
  // Twin antenna spars, with luminous strips seated in recessed channels.
  axle(body,X(160,1721,101),s,54,49);
  S(body,[[1702,166,108,38,53],[1783,197,122,45,46],[2088,326,184,39,41],[2149,351,197,34,37],[2158,352,198,29,30]]);
  P(body,[[165,1770,81],[216,1771,81],[376,2140,156],[326,2140,156]],[0,.2,-1],11,dark);
  R(body,glow,[193,1783,74],[343,2117,142],3.7,3.1);
  R(body,dark,[218,1810,170],[349,2116,237],9);
  P(hips,[[13,1107,-100],[87,1191,-68],[175,1150,-23],[201,1093,-14],[140,1107,-55],[53,1061,-95]],slant,50);
  P(hips,[[28,1106,118],[94,1163,98],[166,1126,60],[154,1086,70],[40,1051,113]],B,32);
  R(hips,glow,[65,1108,-91],[69,1109,-90],5);
  // Long hanging arms. The concealed blade clears the outside of the hand.
  const sh=X(331,1618,0),el=X(433,1297,31),wr=X(514,890,-18);
  const upper=pivot('arm-'+s+'-shoulder',sh,thorax),lower=pivot('arm-'+s+'-elbow',el,upper),wrist=pivot('arm-'+s+'-wrist',wr,lower);
  const u=assembly(upper),l=assembly(lower),hand=assembly(wrist);
  armRig.push({upper,lower,wrist,side:s});
  rod(u,dark,sh,el,58,32);axle(l,el,s,45,38);
  S(u,[[1362,410,-3,31,34],[1450,381,-12,55,49],[1524,356,-4,52,55],[1564,348,5,39,47]]);
  P(u,[[329,1526,-57],[369,1524,-66],[441,1403,-42],[421,1346,-39],[352,1430,-61]],slant,24);
  R(u,servo,[405,1524,46],[456,1341,67],12,9);
  R(u,dark,[370,1536,64],[413,1378,75],21,16);
  rod(l,dark,el,wr,42,27);
  S(l,[[901,515,-19,30,30],[1066,486,-4,49,45],[1174,460,7,67,61],[1249,445,20,48,53]]);
  P(l,[[400,1217,-19],[447,1276,-35],[509,1201,-43],[524,1111,-51],[491,1043,-62],[448,1102,-55]],slant,29);
  P(l,[[444,1095,-49],[484,1061,-64],[531,1119,-34],[554,881,-45],[502,913,-52]],F,28);
  P(l,[[479,1319,76],[518,1356,46],[534,1198,-16],[552,999,1],[517,1056,69],[494,1212,90]],side,29);
  R(l,servo,[405,1250,54],[477,932,17],10,7);
  R(l,dark,[461,1185,77],[527,936,23],18,12);
  R(l,glow,[484,1071,-67],[489,1080,-68],4);
  pin(l,[462,1207,-43]);pin(l,[508,954,-57]);
  const knife=pivot('spectre-blade-'+s,X(545,1004,-4),lower),edge=assembly(knife);
  bladeRig.push(knife);
  P(edge,[[537,995,-26],[563,995,27],[607,788,17],[630,559,-32],[568,738,-39]],side,16);
  P(edge,[[537,995,-28],[547,991,-31],[629,558,-33],[568,738,-39]],F,8,servo,1);
  R(edge,glow,[554,954,-34],[610,657,-37],3.2,1.3);
  axle(hand,wr,s,32,28);
  S(hand,[[751,532,-21,34,47],[795,528,-20,42,44],[854,517,-18,31,31],[880,514,-17,23,24]],dark);
  R(hand,servo,[533,878,3],[547,788,14],13,15);
  P(hand,[[548,863,2],[564,812,24],[573,748,18],[563,748,-61],[542,823,-54]],side,22);
  // Three linked finger hinges on each hand, plus the opposing thumb.
  const knuckles=pivot('ot01-knuckles-'+s,X(537,748,-22),wrist);
  const mid=pivot('ot01-middle-'+s,X(538,689,-22),knuckles);
  const tipJoint=pivot('ot01-tips-'+s,X(514,640,-22),mid);
  const pinky=pivot('ot01-thumb-'+s,X(514,830,-37),wrist);
  const f1=assembly(knuckles),f2=assembly(mid),f3=assembly(tipJoint),thumb=assembly(pinky);
  grips.push({side:s,knuckles,mid,tipJoint,thumb:pinky});
  for(const k of [-1,0,1]){
   const y=748+Math.abs(k)*11,z=-22+k*36;
   const a=[537,y,z],b=[538,y-59,z+k*9],c=[514,y-108,z+k*15],tip=[465,y-141,z-13+k*18];
   R(f1,dark,a,b,15,12);R(f2,steel,b,c,12,10);R(f3,dark,c,tip,11,1);
   if(fine){axle(hand,X(...a),s,14,13);axle(f1,X(...b),s,11,10);}
  }
  R(thumb,steel,[514,830,-37],[458,794,-67],21,15);
  R(thumb,dark,[458,794,-67],[434,739,-68],15,11);
  R(thumb,steel,[434,739,-68],[438,691,-59],11,1);
  // A virtual hip-to-hock link keeps the engine's foot plant. The physical
  // femur and tibia fold inside that link, independently of the metatarsus.
  const hip=X(153,1100,14),knee=X(153,748,-132),hock=X(153,552,144),ankle=X(273,175,12);
  const link=pivot('ot01-link-'+s,hip,pelvis),thigh=pivot('leg-'+s+'-hip',hip,link),shin=pivot('leg-'+s+'-knee',knee,thigh);
  const lowerLeg=pivot('ot01-hock-'+s,hock,link),foot=pivot('leg-'+s+'-ankle',ankle,lowerLeg);
  const v=assembly(thigh),c=assembly(shin),h=assembly(lowerLeg),b=assembly(foot);
  legRig.push({upper:link,lower:lowerLeg,foot,side:s,hip:metres(hip),knee:metres(hock),ankle:metres(ankle),fold:{thigh,shin}});
  axle(v,hip,s,82,64);rod(v,dark,hip,knee,78,40);
  P(v,[[191,1028,-58],[228,1027,-69],[241,931,-102],[218,835,-132],[194,882,-130]],slant,22);
  S(v,[[812,154,-111,48,50],[931,158,-72,88,77],[1007,158,-31,97,81],[1057,157,-22,65,58]]);
  P(v,[[94,1008,-101],[158,1064,-77],[230,987,-117],[204,843,-167],[151,812,-177],[90,898,-151]],F,41);
  P(v,[[223,1049,-60],[266,1005,-12],[244,855,-34],[209,785,-142],[218,933,-131]],side,32);
  P(v,[[208,1109,55],[255,1083,39],[280,1025,-38],[264,928,-34],[231,986,55]],side,25);
  R(v,servo,[105,1011,33],[114,815,-49],15,11);
  R(v,dark,[186,1010,56],[186,828,-47],25,15);
  pin(v,[159,1035,-101]);pin(v,[143,838,-168]);
  axle(c,knee,s,45,48);
  P(c,[[109,760,-161],[134,788,-183],[184,775,-177],[197,739,-163],[158,692,-124],[123,712,-138]],F,31);
  pin(c,[162,757,-180]);
  rod(c,dark,knee,hock,38,47);
  S(c,[[560,155,131,49,52],[609,155,88,59,76],[679,155,-35,54,70],[724,154,-105,39,54]]);
  P(c,[[213,721,-148],[206,707,-65],[224,585,143],[201,521,154],[187,620,-47]],side,29);
  P(c,[[100,689,-85],[159,707,-115],[207,655,-64],[188,589,21],[127,581,16]],F,49);
  if(fine){
   R(c,servo,[199,728,-76],[208,603,112],10,8);
   R(c,dark,[214,656,-1],[218,596,96],17,14);
   R(h,steel,[131,516,122],[184,343,64],18,12);
   R(h,dark,[173,431,21],[240,264,-1],14,9);
  }
  R(c,servo,[117,712,-46],[113,603,151],13,9);
  axle(h,hock,s,54,53);
  P(h,[[100,562,110],[134,595,115],[195,582,128],[214,521,103],[189,484,60],[112,511,72]],F,29);
  rod(h,dark,hock,ankle,44,28);
  R(h,servo,[200,516,168],[293,205,44],14,11);
  R(h,dark,[182,531,170],[247,343,91],27,20);
  S(h,[[219,262,24,32,33],[355,219,65,43,51],[492,172,111,59,60],[524,167,136,51,46]]);
  P(h,[[122,501,75],[176,536,72],[230,456,39],[294,221,-10],[231,244,-8],[183,378,8]],F,25);
  P(h,[[195,567,164],[220,506,158],[275,366,97],[247,397,30],[214,508,45]],side,23);
  pin(h,[182,489,59]);pin(h,[251,266,-6]);
  // Three articulated-looking front talons and one rear spur. Soles at Y=0.
  axle(b,ankle,s,40,44);
  S(b,[[47,277,-48,75,60],[91,275,-30,62,54],[141,273,0,36,33],[172,273,8,28,30]]);
  P(b,[[249,145,-32],[298,145,-32],[323,77,-109],[274,55,-128],[228,77,-107]],F,20);
  for(const k of [-1,0,1]){
   const x=276+62*k,z=-205+Math.abs(k)*29;
   R(b,dark,[274+k*38,65,-67],[x,46,z+55],27,20);
   S(b,[[1,x+k*16,z,12,26],[28,x+k*10,z+24,22,32],[56,x,z+47,22,31],[64,x,z+54,15,19]]);
   R(b,servo,[x,46,z+36],[x+14*k,3,z-24],9,2);
  }
  R(b,dark,[275,135,31],[271,28,120],24,17);
  S(b,[[1,270,135,21,35],[35,270,113,24,22],[54,271,97,17,17]]);
 }
 return {legRig,armRig,bladeRig,grips,groundGun:null,gunSignal:null,sensorAnchor:[0,1.88],hipHeight:HUMAN_REFERENCE.joints.LeftUpLeg[1],revision:SPECTRE_REVISION};
}
