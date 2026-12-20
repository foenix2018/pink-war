// P-07, infantry frame. Dimensions in millimetres, front towards -Z.
// Each stamping has a back, a cut edge, a bevel and a folded outer skin.
// All components are baked into the factory's shared rigid skin batches.
import * as T from './vendor/three.webgpu.min.js';
import {HUMAN_REFERENCE} from './enemy-humanoid-data.js';
import {P07_RIFLE} from './enemy-weapon-layout.js';
const V=p=>new T.Vector3(...p), metres=p=>p.map(x=>x*.001);
const front=[0,0,-1],back=[0,0,1];
function stamping(points,out,depth,crown){
 const axis=V(out).normalize(),rim=points.map(V),n=rim.length;
 const centre=rim.reduce((c,p)=>c.add(p),new T.Vector3()).divideScalar(n);
 const normal=new T.Vector3();
 for(let i=0;i<n;i++)normal.add(new T.Vector3().crossVectors(rim[i].clone().sub(centre),rim[(i+1)%n].clone().sub(centre)));
 if(normal.dot(axis)<0)rim.reverse();
 const inner=rim.map(p=>p.clone().addScaledVector(axis,-depth));
 const bevel=rim.map(p=>p.clone().lerp(centre,.075).addScaledVector(axis,Math.min(3,depth*.34)));
 const top=centre.clone().addScaledVector(axis,crown),base=centre.clone().addScaledVector(axis,-depth);
 const pos=[],uv=[],u=new T.Vector3().crossVectors(axis,Math.abs(axis.y)>.9?V(back):V([0,1,0])).normalize(),v=new T.Vector3().crossVectors(axis,u);
 const span=a=>Math.max(1,...rim.map(p=>Math.abs(p.clone().sub(centre).dot(a))))*2;
 const w=span(u),h=span(v);
 function tri(a,b,c){for(const p of [a,b,c]){pos.push(p.x*.001,p.y*.001,p.z*.001);const d=p.clone().sub(centre);uv.push(.5+d.dot(u)/w,.5+d.dot(v)/h);}}
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  tri(inner[i],inner[j],rim[j]);tri(inner[i],rim[j],rim[i]);
  tri(rim[i],rim[j],bevel[j]);tri(rim[i],bevel[j],bevel[i]);
  tri(bevel[i],bevel[j],top);tri(inner[j],inner[i],base);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
export function buildP07({armor,dark,servo,glow,optics,boneAt,assembly,thorax,pelvis,detail}){
 const fine=detail!=='low',body=assembly(thorax),hips=assembly(pelvis),armRig=[],legRig=[];
 const neck=boneAt('sensor-head',[0,1.726,-.036],thorax),head=assembly(neck);
 const shell=armor.clone();shell.color.setHex(0x98969b);shell.roughness=.76;shell.metalness=.64;shell.bumpScale=.0014;shell.name='P-07 / graphite abrasé';
 const ink=new T.MeshStandardMaterial({color:0xe9d9cf,roughness:.72,metalness:.18});ink.name='P-07 / marquage ivoire';
 const plate=(a,p,n=front,d=14,c=8,m=shell)=>a.add(stamping(p,n,d,c),m);
 const rod=(a,m,p,q,r,t=r)=>a.limb(m,metres(p),metres(q),r*.001,t*.001,m!==glow&&m!==optics);
 const line=(a,p,q,r=3,m=glow)=>rod(a,m,p,q,r);
 function cable(a,points,r,m=dark){
  const curve=new T.CatmullRomCurve3(points.map(p=>V(metres(p))));
  a.add(new T.TubeGeometry(curve,fine?12:6,r*.001,fine?6:4,false),m);
  if(fine&&r>=8)for(let i=1;i<10;i+=2)rod(a,servo,curve.getPoint(i/10).multiplyScalar(1000).toArray(),curve.getPoint(i/10+.018).multiplyScalar(1000).toArray(),r+1);
 }
 function axle(a,[x,y,z],r,w,s,lit=false){
  const disc=(f,t,k,m)=>rod(a,m,[x+s*f,y,z],[x+s*t,y,z],k);
  disc(-w,w,r,dark);disc(w,w+5,r*.84,servo);disc(w+5,w+9,r*.73,dark);
  disc(w+9,w+12,r*.43,lit?glow:servo);disc(w+12,w+14,r*.26,dark);
  if(fine&&r>=44)for(let i=0;i<6;i++)rod(a,servo,[x+s*(w+9),y+Math.sin(i*1.0472)*r*.6,z+Math.cos(i*1.0472)*r*.6],[x+s*(w+11),y+Math.sin(i*1.0472)*r*.6,z+Math.cos(i*1.0472)*r*.6],3);
 }
 // Neck bellows, exposed spine, tapered waist and separated chest.
 rod(body,dark,[0,1020,24],[0,1430,30],56,99);
 rod(body,dark,[0,1400,20],[0,1610,12],126,92);
 rod(body,servo,[0,1560,10],[0,1800,-54],42,28);
 for(let i=0;i<6;i++)rod(body,dark,[0,1640+i*22,-12-i*6],[0,1655+i*22,-16-i*6],44-i*2);
 rod(hips,dark,[-145,1050,12],[145,1050,12],82);
 plate(hips,[[-88,1116,-73],[0,1140,-96],[88,1116,-73],[50,989,-109],[0,924,-84],[-50,989,-109]],front,39,19);
 for(let i=0;i<4;i++){const y=1112+i*60,w=62+i*12,z=-67-i*13;
  plate(body,[[-w,y+56,z],[0,y+44,z-17],[w,y+56,z],[w-18,y+13,z-4],[0,y-9,z-15],[18-w,y+13,z-4]],front,20,11);
 }
 plate(body,[[0,1645,-114],[76,1590,-163],[54,1488,-184],[0,1405,-170],[-54,1488,-184],[-76,1590,-163]],front,50,24);
 plate(body,[[-31,1570,-204],[31,1570,-204],[0,1504,-214]],front,4,2,dark);
 plate(head,[[-80,1891,-174],[0,1872,-232],[80,1891,-174],[55,1793,-168],[0,1748,-177],[-55,1793,-168]],front,77,9,dark);
 plate(head,[[0,1879,-239],[-55,1920,-173],[-52,1960,-35],[0,1994,92],[52,1960,-35],[55,1920,-173]],[0,1,-.38],24,33);
 plate(head,[[0,1843,-229],[46,1828,-201],[25,1782,-193],[0,1751,-183],[-25,1782,-193],[-46,1828,-201]],front,15,8);
 plate(head,[[-60,1824,-209],[0,1810,-228],[60,1824,-209],[31,1779,-208],[0,1750,-193],[-31,1779,-208]],front,9,7,dark);
 rod(head,dark,[-82,1880,-55],[82,1880,-55],78);
 for(const s of [-1,1]){
  const X=(x,y,z)=>[x*s,y,z],side=X(1,0,0),oblique=X(.72,0,-.8);
  const panel=(a,p,n=front,d=14,c=8,m=shell)=>plate(a,p.map(v=>X(...v)),n,d,c,m);
  const pin=(a,x,y,z,n=front)=>{if(!fine)return;const p=X(x,y,z),q=p.map((t,i)=>t+n[i]*4);rod(a,dark,p,q,5);rod(a,servo,q,q.map((t,i)=>t+n[i]*1.3),2.6);};
  // Two swept helmet blades, a continuous chevron visor and a recessed ear sensor.
  panel(head,[[3,1880,-238],[90,1893,-153],[106,1912,-65],[73,1976,53],[42,1983,107],[22,1950,-120]],X(.45,1,-.4),19,15);
  panel(head,[[38,1933,-175],[92,1911,-157],[119,1931,-66],[90,1966,19],[46,1988,83],[40,1962,-86]],X(.67,1,-.2),14,11);
  panel(head,[[45,1960,-44],[70,1946,92],[54,2018,192],[40,2009,96]],X(.35,1,0),10,6);
  panel(head,[[82,1912,-139],[109,1920,-37],[113,1926,107],[89,1972,169],[74,1961,38],[76,1952,-71]],side,25,11);
  panel(head,[[76,1858,-172],[101,1862,-94],[93,1831,-22],[56,1779,-125],[35,1763,-174]],oblique,24,8);
  panel(head,[[5,1878,-239],[88,1894,-153],[91,1853,-151],[6,1835,-233]],oblique,12,4,dark);
  line(head,[0,1857,-247],X(84,1878,-164),7);
  line(head,[0,1857,-250],X(83,1878,-168),3.7,optics);
  axle(head,X(81,1897,44),32,26,s,true);
  cable(head,[X(56,1860,32),X(88,1800,63),X(68,1730,22),X(52,1644,23)],10);
  cable(head,[X(44,1842,-81),X(57,1768,-84),X(37,1690,-39),X(26,1630,-28)],8);
  cable(body,[X(34,1599,-69),X(66,1658,-44),X(68,1730,-18),X(39,1806,-51)],11);
  cable(body,[X(17,1660,11),X(34,1722,49),X(52,1780,47),X(35,1832,-40)],8);
  pin(head,97,1928,9,side);pin(head,83,1839,-128,oblique);
  // Ribs, piston packs, articulated shoulder sockets and cooling hoses.
  rod(body,servo,X(38,1060,35),X(152,1496,34),15,23);
  rod(body,dark,X(38,1395,2),X(233,1550,14),79,58);
  for(let i=0;i<3;i++){
   const y=1330+i*28;
   panel(body,[[68,y,-96],[155+i*16,y+78,-76],[166+i*16,y+76,5],[131+i*16,y+13,42],[75,y-36,-46]],oblique,24,9,dark);
   panel(body,[[70,y+35,-127],[99,y+55,-137],[164,y+22,-111],[164,y-2,-89],[111,y-15,-87]],front,68,6,dark);
   line(body,X(106,y+39,-141),X(146,y+17,-122),4);
  }
  cable(body,[X(67,1101,-8),X(99,1230,-45),X(168,1362,36),X(211,1486,41)],17);
  cable(body,[X(131,1578,87),X(232,1498,99),X(202,1328,170),X(149,1305,164),X(122,1406,111)],10);
  cable(body,[X(97,1631,-41),X(193,1496,-87),X(163,1386,-58)],8);
  panel(body,[[21,1633,-115],[129,1639,-82],[208,1578,-92],[204,1492,-117],[134,1457,-163],[60,1482,-181],[69,1579,-166]],X(.2,.2,-1),49,16);
  panel(body,[[76,1580,-178],[141,1617,-110],[196,1580,-110],[160,1520,-165],[89,1511,-190]],front,10,7);
  pin(body,110,1490,-177);pin(body,179,1568,-136);
  // Mantle overhang and side skirt. Badge strokes are actual geometry.
  axle(body,X(232,1555,13),81,55,s);
  panel(body,[[165,1630,-45],[230,1698,9],[329,1658,48],[408,1540,43],[352,1577,-80],[255,1654,-103]],X(.24,1,-.1),29,16);
  panel(body,[[202,1626,-95],[269,1662,-109],[352,1584,-102],[378,1515,-69],[305,1532,-102],[251,1493,-98],[229,1565,-101]],front,32,8);
  panel(body,[[282,1652,-85],[330,1651,-18],[411,1523,58],[352,1539,-92],[301,1495,-107]],oblique,21,10);
  panel(body,[[321,1634,-68],[365,1611,11],[393,1533,74],[354,1498,38],[321,1530,-72]],side,18,11);
  panel(body,[[293,1550,-34],[363,1542,18],[342,1444,58],[315,1416,-18]],side,15,8,dark);
  pin(body,228,1610,-104);pin(body,349,1555,-104);
  const badge=(a,x,y,z,w)=>{
   for(const p of [[[-1,0],[-.34,0],[-.1,-.36],[-.68,-.36]],[[.34,0],[1,0],[.68,-.36],[.1,-.36]],[[-.58,-.45],[.58,-.45],[0,-1.24]],[[-.21,0],[.21,0],[0,-.3]]])
    panel(a,p.map(([u,v])=>[x+u*w,y+v*w,z]),front,1,.35,ink);
  };
  panel(body,[[225,1622,-116],[308,1627,-117],[341,1580,-117],[293,1518,-116],[251,1535,-116]],front,22,2);
  badge(body,278,1571,-121,21);
  const letters=['111101111100100','000000111000000','111101101101111','111001010010010'];
  letters.forEach((g,k)=>{for(let j=0;j<15;j++)if(g[j]==='1'){
   const x=s*282-(k*4+j%3-7.5)*5.2,y=1615-Math.floor(j/3)*6;
   body.box(ink,[.0053,.0061,.0015],[x*.001,y*.001,-.121]);
  }});
  panel(body,[[17,1627,91],[115,1645,121],[172,1553,134],[128,1340,138],[66,1281,123],[32,1436,152]],back,43,17);
  for(let i=0;i<4;i++)line(body,X(57,1510+i*21,153),X(123,1528+i*21,143),5,dark);
  line(body,X(55,1352,139),X(51,1478,158),4);
  panel(hips,[[69,1122,-58],[171,1147,-15],[210,1098,48],[184,974,17],[128,1004,-79]],oblique,23,14);
  axle(hips,X(138,1059,16),72,46,s,true);
  rod(hips,dark,X(151,1127,-41),X(183,1096,-22),13);
  line(hips,X(155,1127,-51),X(188,1096,-32),4);
  // Forearms: parallel rails and an independent knuckle cage on each wrist.
  const S=X(248,1546,10),E=X(327,1260,50),W=X(375,975,-31);
  const upper=boneAt('arm-'+s+'-shoulder',metres(S),thorax),lower=boneAt('arm-'+s+'-elbow',metres(E),upper),wrist=boneAt('arm-'+s+'-wrist',metres(W),lower);
  const u=assembly(upper),l=assembly(lower),f=assembly(wrist);
  armRig.push({upper,lower,wrist,side:s});
  rod(u,dark,S,E,49,32);
  cable(u,[X(228,1515,29),X(230,1460,87),X(246,1351,102),X(313,1284,82)],9);
  panel(u,[[290,1490,60],[302,1420,97],[351,1342,96],[354,1414,52]],back,14,9);
  rod(u,servo,X(271,1485,65),X(348,1270,85),14,9);
  panel(u,[[224,1465,-23],[296,1480,-34],[339,1419,-9],[337,1333,2],[301,1304,11],[272,1362,-12]],front,50,12);
  panel(u,[[307,1470,-30],[339,1445,55],[350,1330,83],[317,1355,-13]],side,12,10);
  line(u,X(288,1452,-46),X(315,1384,-30),3);
  axle(l,E,47,44,s);
  rod(l,dark,E,W,42,24);rod(l,servo,X(361,1223,55),X(403,990,-17),14,10);
  rod(l,servo,X(310,1217,9),X(351,999,-57),10,8);
  panel(l,[[297,1202,-12],[336,1255,-14],[385,1202,-22],[382,1112,-48],[353,1018,-65],[334,1105,-55]],front,30,10);
  panel(l,[[382,1210,-26],[393,1221,50],[398,1151,57],[399,1053,-35],[383,1108,-51]],side,19,9);
  line(l,X(367,1186,-43),X(360,1100,-66),3);
  rod(l,dark,X(369,1010,-21),W,36,37);
  // Fingers curl around the stock or support the handguard in the local grip frame.
  const hand=(x,y,z)=>[W[0]+x,W[1]+y,W[2]+z];
  rod(f,dark,W,hand(0,0,-53),28,26);
  plate(f,[hand(s*16,24,7),hand(s*26,20,-42),hand(s*25,-11,-64),hand(s*20,-25,-7)],side,19,6);
  for(let i=0;i<4;i++){
   const h=(i-1.5)*15;
   const chain=s===1?[hand(2,h,-25),hand(-7,h,-59),hand(-42,h,-62),hand(-56,h,-38)]:
    [hand(-4,-16,h-25),hand(22,-28,h-25),hand(57,-19,h-25),hand(68,6,h-25)];
   for(let j=0;j<3;j++)rod(f,j===1?servo:dark,chain[j],chain[j+1],8-j,7-j);
  }
  if(s<0)for(let k=0;k<4;k++){
   const h=(k-1.5)*16-24;
   rod(f,dark,hand(63,-8,h),hand(90,20,h-2),7,6);
   rod(f,servo,hand(90,20,h-2),hand(86,50,h-4),6,1);
  }
  rod(f,servo,hand(0,20,0),hand(-s*36,30,-15),10,8);
  rod(f,dark,hand(-s*36,30,-15),hand(-s*49,15,-42),9,5);
  // The shank is doglegged below the knee. The rear hock and its return
  // spring are rigid with the shin; the ankle is independently planted by IK.
  const H=X(132,1055,18),K=X(211,673,142),A=X(285,128,64*s-12),J=X(218,459,218);
  const thigh=boneAt('leg-'+s+'-hip',metres(H),pelvis),shin=boneAt('leg-'+s+'-knee',metres(K),thigh),foot=boneAt('leg-'+s+'-ankle',metres(A),shin);
  legRig.push({upper:thigh,lower:shin,foot,side:s,hip:metres(H),knee:metres(K),ankle:metres(A)});
  const v=assembly(thigh),c=assembly(shin),b=assembly(foot);
  rod(v,dark,H,K,79,49);rod(v,servo,X(182,992,96),X(245,706,186),26,14);
  rod(v,dark,X(107,1020,-18),X(164,719,73),34,22);
  cable(v,[X(178,1000,86),X(256,966,155),X(294,882,133),X(240,800,97)],10);
  panel(v,[[83,993,-62],[149,1044,-81],[220,1013,-55],[252,947,-30],[231,815,23],[188,772,32],[114,891,-50]],front,47,17);
  panel(v,[[206,1007,-56],[253,967,40],[278,882,105],[263,772,96],[227,724,57],[202,839,8]],side,29,17);
  panel(v,[[99,884,-48],[152,837,-38],[182,787,12],[162,730,56],[106,770,11]],oblique,24,11,dark);
  panel(v,[[220,1002,42],[255,956,100],[257,867,149],[282,838,102],[270,935,22]],side,21,9);
  rod(v,servo,X(148,847,124),X(192,687,164),12,9);
  panel(v,[[157,917,155],[226,890,166],[240,755,194],[182,801,171]],back,28,8);
  rod(v,dark,X(191,927,-54),X(216,818,15),13);
  line(v,X(195,927,-67),X(219,818,2),5);
  pin(v,145,1001,-87);pin(v,218,952,-62);pin(v,240,891,22,side);
  badge(v,155,956,-93,22);
  axle(c,K,62,69,s);
  rod(c,servo,X(144,673,142),X(138,673,142),46);
  rod(c,dark,X(138,673,142),X(132,673,142),36);
  rod(c,servo,X(132,673,142),X(127,673,142),16);rod(c,dark,K,J,51,43);
  rod(c,servo,X(164,653,131),X(184,470,220),17,14);
  panel(c,[[161,696,80],[223,750,95],[265,695,91],[259,633,101],[212,591,102],[164,636,99]],front,32,14);
  panel(c,[[248,636,141],[284,612,224],[271,567,282],[235,462,259],[231,507,176]],side,21,10);
  panel(c,[[172,622,186],[236,626,211],[266,580,314],[190,540,286]],back,24,8);
  axle(c,J,42,48,s);
  const firstShankPiece=c.items.length;
  rod(c,dark,J,X(218,128,-12),38,26);rod(c,servo,X(250,457,209),X(248,152,-10),14,10);
  rod(c,servo,X(186,444,206),X(191,158,12),11,9);
  rod(c,dark,X(193,451,202),X(189,244,64),17,14);
  rod(c,servo,X(184,334,126),X(179,170,11),9,7);
  panel(c,[[164,458,189],[184,481,143],[189,280,52],[181,238,85]],X(-1,0,0),12,9);
  rod(c,dark,X(224,496,163),X(216,260,32),24,19);
  panel(c,[[172,477,155],[202,531,140],[258,489,143],[249,399,113],[220,232,4],[189,291,39]],front,32,10);
  panel(c,[[258,482,139],[271,427,208],[257,326,128],[244,258,42],[243,373,88]],side,16,6);
  rod(c,dark,X(223,468,132),X(219,350,76),14);
  line(c,X(225,468,118),X(222,350,62),5);
  panel(c,[[189,247,11],[225,266,10],[248,185,-16],[223,133,-46],[189,156,-34]],front,15,7);
  // Fit the lower linkage to the offset ankle without displacing the hock.
  for(const item of c.items.slice(firstShankPiece)){
   const g=item.geometry,p=g.attributes.position;
   for(let j=0;j<p.count;j++){
    const u=T.MathUtils.clamp((.459-p.getY(j))/.331,0,1);
    p.setX(j,p.getX(j)+s*.067*u);p.setZ(j,p.getZ(j)+s*.064*u);
   }
   g.computeVertexNormals();
  }
  
  axle(b,X(218,128,-12),38,44,s);rod(b,dark,X(218,128,-12),X(218,51,-51),37,53);
  panel(b,[[173,102,-65],[221,148,-51],[263,105,-58],[258,53,-110],[214,37,-126],[176,63,-109]],front,36,9);
  for(let i=-1;i<=1;i++){
   const x=218+i*31,t=218+i*88,z=i?-169:-218;
   panel(b,[[x-18,72,-58],[x+22,72,-59],[t+20,51,z+34],[t+13,11,z-5],[t-12,11,z-5],[t-21,49,z+33]],X(0,1,-.28),10,10);
   rod(b,dark,X(x,53,-52),X(t,27,z+22),23,18);
   rod(b,servo,X(t-23,36,z+34),X(t+23,36,z+34),9);
   rod(b,dark,X(t,14,z+33),X(t,14,z+6),14);
  }
  rod(b,dark,X(218,80,0),X(218,15,101),23,14);
  panel(b,[[192,91,9],[243,91,9],[235,17,127],[201,17,127]],[0,1,.6],12,8);
  for(const item of b.items)item.geometry.translate(s*.067,0,s*.064);
 }
 rod(body,dark,[226,1563,110],[250,1956,181],16,8);
 rod(body,servo,[234,1694,135],[245,1884,168],10,8);
 line(body,[239,1747,134],[245,1850,155],4);
 // Tip the crest down over the visor and seat the skull on the cervical mount.
 const pivot=new T.Vector3(0,1.832,-.045);
 for(const {geometry:g} of head.items)g.translate(0,-pivot.y,-pivot.z).rotateX(-.115).translate(0,pivot.y-.016,pivot.z-.024);
 // The bore centre, butt, magazine and grips all follow one weapon bone.
 const {pivot:p,muzzle:m}=P07_RIFLE;
 const groundGun=boneAt('aimed-field-rifle',[p.x,p.y,p.z],thorax),gun=assembly(groundGun);
 const G=(x,y,z)=>[172+x,1405+y,z];
 rod(gun,servo,G(0,23,96),G(0,23,-495),9);
 rod(gun,dark,G(0,0,50),G(0,0,-577),46,34);
 rod(gun,dark,G(0,0,-501),G(0,0,-745),23,16);
 rod(gun,servo,G(0,0,-625),G(0,0,-709),14);
 rod(gun,dark,G(0,0,-701),G(0,0,-755),22);
 rod(gun,dark,G(0,-11,-174),G(0,-133,-154),24,20);
 for(const s of [-1,1]){
  const rail=(x,pts,mat=shell,d=14)=>plate(gun,pts.map(([y,z])=>G(s*x,y,z)),[s,0,0],d,5,mat);
  rail(40,[[32,107],[41,11],[-26,2],[-38,109]],shell,9);
  line(gun,G(s*44,18,80),G(s*44,18,23),3);
  rail(35,[[27,119],[48,32],[27,-126],[-37,-89],[-65,98]],dark,34);
  rail(47,[[39,-97],[58,-165],[54,-315],[16,-368],[-47,-333],[-50,-122]],shell,26);
  rail(40,[[30,-346],[41,-516],[16,-610],[-32,-563],[-31,-355]],shell,24);
  rail(21,[[-26,-242],[-28,-312],[-184,-345],[-193,-277]],dark,23);
  rail(27,[[-62,-257],[-63,-305],[-162,-327],[-172,-288]]);
  line(gun,G(s*53,0,-164),G(s*53,0,-290),5);
  line(gun,G(s*46,7,-411),G(s*46,7,-547),4);
  if(fine)for(let k=0;k<6;k++)line(gun,G(s*44,29,-376-k*29),G(s*44,15,-390-k*29),4,dark);
 }
 rod(gun,dark,G(0,62,-172),G(0,62,-301),19);
 rod(gun,servo,G(0,63,-273),G(0,63,-296),21);
 line(gun,G(0,63,-296),G(0,63,-299),12);
 const gunSignal=boneAt('weapon-ready-emitter',[m.x,m.y,m.z],groundGun);
 line(assembly(gunSignal),G(0,0,-754),G(0,0,-756),9);
 return {legRig,armRig,bladeRig:[],groundGun,gunSignal,sensorAnchor:[0,1.857],hipHeight:HUMAN_REFERENCE.joints.LeftUpLeg[1]};
}
