import * as T from './vendor/three.webgpu.min.js';
import {matrix,merge,limb} from './geo.js';
const bank=new Map();
export function siegeShell(detail){
 const lite=detail==='low';if(bank.has(lite))return bank.get(lite);
 const C='Spine2',H='Head',P='Hips',G='RightForeArm',R='CannonRotor',S='LeftForeArm';
 const A='plate',D='dark',M='metal',L='red',W='mark',PI=Math.PI;
 const pieces=[],names=[];let bone=C,frame=new T.Matrix4(),serial=0;
 function space(b,pos,rot,fn,sign=1){
  const before=frame,prev=bone;bone=b;frame=before.clone().multiply(matrix(pos,rot,[sign,1,1]));fn();frame=before;bone=prev;
 }
 function add(k,g,at=[0,0,0],rot=[]){
  let mat=frame.clone().multiply(matrix(at,rot));g.applyMatrix4(mat);
  if(mat.determinant()<0){const ix=g.index?Array.from(g.index.array):Array.from({length:g.attributes.position.count},(_,i)=>i);
   for(let j=0;j<ix.length;j+=3)[ix[j+1],ix[j+2]]=[ix[j+2],ix[j+1]];g.setIndex(ix);}
  const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;
  if(k===A||k===W){serial++;for(let j=0;j<p.count;j++){
   const x=p.getX(j),y=p.getY(j),z=p.getZ(j),nx=Math.abs(n.getX(j)),ny=Math.abs(n.getY(j)),nz=Math.abs(n.getZ(j));
   u.setXY(j,(nx>nz?z:x)*1.46+serial*.19,(ny>Math.max(nx,nz)?z:y)*1.46+serial*.43);
  }}
  if(k===L||k==='eye')for(let j=0;j<u.count;j++)u.setXY(j,.5,.5);
  if(!names.includes(bone))names.push(bone);pieces.push({k,bone,g});
 }
 function cyl(k,p,r,len,rot=[PI/2,0,0],n=lite?8:16){add(k,new T.CylinderGeometry(r,r,len,n),p,rot)}
 function bar(k,a,b,r,t=r,n=lite?6:12){add(k,limb(a,b,r,t,n))}
 function block(k,p,d,rot=[]){add(k,new T.BoxGeometry(...d),p,rot)}
 function screw(x,y,z,r=.008){
  if(lite)return;
  cyl(D,[x,y,z+.0008],r*1.35,.003,[PI/2,0,0],8);cyl(M,[x,y,z+.0026],r,.003,[PI/2,0,0],6);
  cyl(D,[x,y,z+.0043],r*.47,.001,[PI/2,0,0],6);
 }
 // Closed, folded mantlets with distinct rear, shoulder, bevel and cap rings.
 function shell(k,p,w,h,d,outline,rot=[],bevel=.011,studs=0,taper=.93){
  const pts=outline||[[-.5,-.32],[-.36,-.5],[.36,-.5],[.5,-.32],[.5,.32],[.36,.5],[-.36,.5],[-.5,.32]];
  const v=[],uv=[],b=Math.min(bevel,d*.38,w*.13,h*.13);
  const ring=(sx,sy,z)=>pts.map(([x,y])=>[x*sx,y*sy,z]);
  const top=ring(w-2*b,h-2*b,d*.5),levels=[ring(w*taper,h*taper,-d*.5),ring(w,h,d*.5-b),top];
  const face=(a,b,c)=>{for(const t of [a,b,c]){v.push(...t);uv.push(t[0],t[1]);}};
  for(let i=0;i<pts.length;i++){
   const j=(i+1)%pts.length;
   for(let l=0;l<2;l++){const a=levels[l],e=levels[l+1];face(a[i],a[j],e[j]);face(e[j],e[i],a[i]);}
   face([0,0,d*.5],top[i],top[j]);face([0,0,-d*.5],levels[0][j],levels[0][i]);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  space(bone,p,rot,()=>{add(k,geo);
   if(studs&&!lite)top.forEach(([x,y],i)=>{if(i%studs===0)screw(x*.88,y*.88,d*.5,Math.min(.008,h*.045));});
   if(!lite&&k===A){
    const edge=[],euv=[];top.forEach(([x,y,z],i)=>{
     const [a,c]=top[(i+1)%top.length],dx=a-x,dy=c-y,len=Math.hypot(dx,dy);if(len<.04)return;
     for(let q=0;q<Math.min(10,len*44);q++){
      const t=(.23+i*.377+serial*.13+q*.219)% .86,rx=x+t*dx,ry=y+t*dy,f=.005+.017*((i+q*7+serial)%11)/10;
      const ex=rx+f*dx/len,ey=ry+f*dy/len;
      edge.push(rx,ry,z+.0004,ex,ey,z+.0004,rx-dy*.0028/len,ry+dx*.0028/len,z+.0004);euv.push(0,0,1,0,0,1);
     }});
    // Localised chipped paint clusters, with irregular silhouettes and deterministic placement.
    if(w>.10&&h>.065){
     const hash=k=>{const t=Math.sin(k*771.2+serial*239.33)*64183.221;return t-Math.floor(t);};
     for(let q=0;q<Math.ceil(w*h*410);q++){
      const tx=(hash(q*4)-.5)*w*.77,ty=(hash(q*4+1)-.5)*h*.76;
      const r=.00055+.0035*Math.pow(hash(q*4+2),3),z=d*.5+.00036;
      if(!pts.every(([a,b],i)=>{const [c,e]=pts[(i+1)%pts.length];return (c-a)*(ty/h-b)-(e-b)*(tx/w-a)>.002;}))continue;
      edge.push(tx-r,ty,z,tx+.7*r,ty-r*.72,z,tx+r*.4,ty+r*.94,z);euv.push(0,0,1,0,0,1);
     }
    }
    if(edge.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(edge,3));g.setAttribute('uv',new T.Float32BufferAttribute(euv,2));g.computeVertexNormals();add(W,g);}
   }
  });
 }
 function led(p,w,h,rot=[],k=L){
  space(bone,p,rot,()=>{block(D,[0,0,0],[w+.018,h+.02,.014]);block(k,[0,0,.009],[w,h,.005]);});
 }
 function piston(a,b,r){
  const pt=t=>a.map((v,i)=>v+(b[i]-v)*t);
  bar(M,a,b,r*.63);bar(D,a,pt(.59),r);bar(M,pt(.52),pt(.62),r*1.08);bar(D,pt(.85),b,r*.94);
  if(!lite)for(const t of [.06,.12,.43,.80])bar(M,pt(t),pt(t+.026),r*(t<.65?1.02:.82));
 }
 function hose(pts,r){
  const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  add(D,new T.TubeGeometry(curve,lite?9:24,r,lite?5:9,false));
  if(!lite)for(let i=0;i<15;i++)bar(M,curve.getPointAt(i/15).toArray(),curve.getPointAt((i+.16)/15).toArray(),r*1.045,r*1.045,8);
 }
 function hub(p,r,d){
  space(bone,p,[0,PI/2,0],()=>{
   cyl(D,[0,0,0],r,d);cyl(M,[0,0,d/2],r*.90,.014);cyl(D,[0,0,d/2+.011],r*.77,.015);
   cyl(A,[0,0,d/2+.021],r*.53,.012);cyl(D,[0,0,d/2+.031],r*.185,.009);
   if(!lite)for(let i=0;i<6;i++)screw(Math.cos(i*PI/3)*r*.655,Math.sin(i*PI/3)*r*.655,d/2+.019,.004);
  });
 }
 function vent(p,w,h,n){
  space(bone,p,[],()=>{shell(D,[0,0,0],w,h,.031,null,[],.003);
   for(let j=0;j<n;j++){block(M,[0,h*((j+.5)/n-.5)*.85,.022],[w*.86,.007,.033],[.26,0,0]);}
  });
 }
 // The entire middle of the chest is a deep forward-sloping keystone.
 shell(D,[0,1.426,.002],.86,.55,.53,null,[],.037);
 for(const s of [-1,1])space(C,[s*.115,1.353,.379],[.09,s*.21,s*.17],()=>{
  shell(A,[0,0,0],.046,.147,.129,null,[],.009,3);
  block(M,[0,.034,.067],[.023,.014,.006]);
 });
 bar(D,[0,1.18,0],[0,.99,0],.17);
 for(let i=0;i<3;i++)shell(M,[0,1.052+.035*i,.155],.235,.018,.104,null,[],.003);
 shell(D,[0,1.17,.01],.48,.33,.41,null,[],.019);
 shell(A,[0,1.526,.347],.335,.206,.24,[[-.36,-.5],[.36,-.5],[.5,-.22],[.46,.48],[-.42,.5],[-.5,.24]],[-.48,0,0],.014,2);
 shell(D,[0,1.351,.362],.237,.183,.16,null,[.13,0,0],.012);
 shell(M,[0,1.352,.442],.155,.108,.024,null,[.18,0,0],.006);
 block(D,[0,1.35,.458],[.134,.089,.016],[.18,0,0]);
 for(let j=-1;j<2;j++)led([0,1.35+j*.024,.47+j*.004],.085,.009,[.18,0,0]);
 shell(A,[0,1.208,.338],.21,.102,.164,null,[.35,0,0],.01,2);
 vent([0,1.127,.254],.158,.072,3);
 shell(A,[0,1.451,-.286],.225,.43,.123,null,[],.012,2);
 space(C,[0,1.43,-.35],[0,PI,0],()=>vent([0,0,0],.18,.32,10));
 for(const s of [-1,1])space(C,[0,0,0],[],()=>{
  // The chest flanks sweep backwards into the open shoulder sockets.
  shell(A,[.277,1.514,.25],.30,.235,.268,[[-.50,-.40],[-.27,-.50],[.49,-.38],[.50,.17],[.31,.48],[-.35,.5],[-.49,.31]],[-.31,.38,.07],.012,2,.81);
  shell(A,[.267,1.334,.224],.261,.167,.246,[[-.37,-.5],[.25,-.36],[.5,.20],[.45,.5],[-.42,.48],[-.5,-.06]],[.44,.37,.09],.011,2);
  shell(A,[.283,1.663,.143],.225,.129,.312,null,[-.48,.31,.16],.01,3);
  shell(D,[.241,1.406,.306],.241,.046,.069,null,[.16,.36,.065],.004,2);
  for(const z of [-.04,.04])piston([.354,1.393,z+.225],[.292,1.116,z+.143],.022);
  shell(A,[.172,1.617,.255],.084,.144,.139,null,[-.35,.2,.1],.005,3);
  if(s<0)led([.369,1.477,.374],.019,.051,[-.34,.4,.05]);
  shell(A,[.367,1.418,.207],.078,.3,.232,null,[-.28,.59,-.13],.005,2);
  if(!lite){
   piston([.312,1.30,.26],[.235,1.091,.197],.028);
   bar(M,[.308,1.278,.16],[.384,1.383,.146],.021);
   shell(D,[.274,1.43,.362],.113,.023,.02,null,[0,.36,.065],.003);
   for(const x of [.214,.313])screw(x,1.55,.392-(x-.273)*.39,.009);
  }
  shell(D,[.187,1.238,.28],.084,.151,.117,null,[.28,.19,-.29],.006);
  led([.192,1.224,.346],.012,.063,[.28,.19,-.29]);
  piston([.319,1.343,.185],[.217,1.079,.217],.046);
  piston([.353,1.321,.067],[.262,1.086,.084],.035);
  hose([[.34,1.41,-.09],[.39,1.26,-.12],[.295,1.131,-.15],[.201,1.09,-.139]],.021);
  hub([.422,1.503,0],.157,.19);
  // Upper trapezius, separated heat exchanger and louvred back.
  shell(D,[.32,1.707,-.16],.323,.637,.334,null,[],.019);
  shell(A,[.344,1.93,-.164],.303,.343,.353,null,[],.018,2);
  shell(A,[.341,2.088,-.16],.228,.055,.22,null,[],.008);
  shell(A,[.32,1.934,.025],.218,.253,.084,null,[],.011,2);
  vent([.32,1.934,.077],.177,.213,6);
  shell(D,[.467,1.918,.027],.07,.227,.098,null,[],.01);
  for(const y of [1.874,1.962])led([.468,y,.081],.016,.054);
  for(const y of [1.864,1.93])led([.194,y,.044],.008,.037);
  shell(A,[.286,1.51,-.303],.31,.35,.17,null,[0,-.116,0],.014,2);
  space(C,[.289,1.51,-.399],[0,PI,0],()=>vent([0,0,0],.23,.245,6));
  hub([.486,1.936,-.164],.09,.043);
  piston([.03,1.91,-.115],[.25,1.91,-.115],.039);
  // Pauldrons use a folded outer skirt instead of a continuous shoulder bar.
  shell(D,[.575,1.565,.007],.30,.33,.381,null,[0,.1,-.28],.031);
  shell(A,[.607,1.622,.01],.319,.308,.461,[[-.45,-.35],[.34,-.5],[.5,-.31],[.46,.31],[.21,.5],[-.36,.45],[-.5,.23]],[-.1,.21,-.19],.018,2);
  if(!lite){
   shell(A,[.625,1.722,.17],.241,.084,.162,null,[-.41,.2,-.18],.008,2);
   for(const x of [.542,.638,.702])screw(x,1.68-(x-.54)*.27,.249-(x-.54)*.2);
   shell(M,[.405,1.665,.134],.037,.122,.133,null,[-.32,.42,.14],.005);
  }
  shell(A,[.612,1.536,.206],.268,.186,.121,[[-.43,-.19],[.24,-.5],[.5,-.22],[.46,.5],[-.39,.47],[-.5,.27]],[.13,.19,-.23],.009,2);
  shell(A,[.744,1.543,-.006],.081,.261,.343,null,[0,.13,-.25],.012,2);
  led([.711,1.571,.25],.015,.094,[0,.22,-.29]);
  for(let i=0;i<3;i++)block(D,[.55+i*.036,1.731-i*.009,.207],[.019,.008,.037],[-.34,.14,-.2]);
 },s);
 // Low embedded sensor with a slit in a two-piece visor and external trunnions.
 space(H,[0,1.774,.179],[],()=>{
  shell(D,[0,0,0],.345,.166,.296,null,[],.021);
  shell(A,[0,.046,.039],.294,.096,.268,[[-.5,-.5],[.5,-.5],[.49,.07],[.30,.48],[-.28,.50],[-.5,.12]],[-.10,0,0],.009,2);
  shell(D,[0,-.012,.148],.251,.048,.067,null,[],.004);
  led([0,-.005,.183],.183,.010,[],'eye');
  for(const s of [-1,1])space(H,[0,0,0],[],()=>{
   shell(A,[.067,-.062,.116],.121,.072,.126,null,[.39,.30,.08],.006,3);
   hub([.161,.001,.038],.056,.058);
   shell(M,[.148,.003,.121],.036,.084,.085,null,[],.006);
  },s);
 });
 space(P,[0,0,0],[],()=>{
  shell(D,[0,.959,0],.535,.236,.381,null,[],.032);
  shell(A,[0,.962,.215],.235,.202,.16,[[-.27,-.5],[.27,-.5],[.5,.38],[.35,.5],[-.36,.5],[-.5,.38]],[.24,0,0],.011,2);
  vent([0,1.033,.30],.114,.061,2);
  for(const s of [-1,1])space(P,[0,0,0],[],()=>{hub([.245,.931,.003],.133,.171);piston([.06,1.015,.02],[.26,1.106,.013],.04);},s);
 });
 // Thighs and shins are defined in the neutral, wide stance of the retargeted skeleton.
 for(const s of [-1,1]){
  const side=s<0?'Right':'Left',th=side+'UpLeg',sh=side+'Leg',ft=side+'Foot',arm=side+'Arm';
  space(arm,[0,0,0],[],()=>{
   bar(D,[.54,1.56,0],[.57,1.205,.019],.116,.091);
   piston([.63,1.533,.076],[.607,1.197,.084],.035);
   shell(A,[.55,1.351,.079],.171,.234,.153,null,[.13,.19,-.12],.013,3);
   hub([.567,1.193,.009],.11,.217);
  },s);
  space(th,[s*.295,.766,.070],[-.29,s*.22,s*.39],()=>{
   bar(D,[0,-.196,0],[0,.193,0],.139,.165);
   hub([.107,.087,0],.119,.10);
   bar(M,[0,.10,.01],[0,.24,.0],.094);
   shell(D,[0,.175,0],.258,.085,.251,null,[],.009);
   shell(A,[0,.02,.096],.308,.29,.233,[[-.48,-.31],[-.23,-.5],[.30,-.46],[.5,-.05],[.45,.4],[.25,.5],[-.41,.4],[-.5,.18]],[-.27,.1,.06],.014,2,.75);
   if(!lite){
    for(const j of [-1,1])piston([j*.115,.105,-.051],[j*.126,-.166,.124],.019);
    bar(M,[.15,.095,.105],[.129,-.14,.135],.012);
   }
   shell(A,[.135,.015,.029],.112,.265,.227,null,[0,.30,-.04],.012,3);
   shell(D,[-.008,-.119,.165],.185,.065,.09,null,[],.009);
   shell(M,[-.01,-.127,.211],.108,.019,.018,null,[],.003);
   piston([-.121,.137,-.055],[-.119,-.208,.055],.031);
   led([-.128,-.073,.115],.017,.067,[0,-.35,.04]);
   for(const j of [0,1])block(W,[-.059+j*.068,.06,.207],[.031,.083,.002],[-.27,.1,-.60]);
  },s);
  space(sh,[s*.365,.565,.109],[0,s*.16,s*.29],()=>{
   hub([0,0,0],.123,.281);
   shell(D,[0,0,.099],.177,.193,.144,null,[],.015);
   shell(A,[0,0,.163],.176,.176,.107,[[-.43,-.41],[.26,-.5],[.50,-.22],[.47,.31],[.22,.47],[-.37,.5],[-.50,.19]],[-.08,0,-.13],.014,2);
   if(!lite)for(const x of [-.162,.162])space(sh,[x,0,0],[0,Math.sign(x)*PI/2,0],()=>{
    cyl(M,[0,0,0],.081,.018);cyl(D,[0,0,.013],.064,.018);
    cyl(M,[0,0,.026],.032,.011);cyl(D,[0,0,.034],.014,.009);
   });
   bar(D,[0,-.079,0],[0,-.388,-.164],.12,.091);
   shell(A,[.061,-.247,.089],.14,.186,.155,null,[.42,.27,-.11],.008,2);
   bar(D,[0,-.31,-.091],[0,-.425,-.15],.091);
   shell(A,[.024,-.233,.053],.217,.306,.184,[[-.46,-.4],[-.19,-.5],[.46,-.41],[.50,.34],[.24,.5],[-.29,.43],[-.5,.06]],[.50,.03,-.20],.011,2);
   shell(A,[.006,-.304,.039],.226,.095,.173,null,[.52,.04,-.10],.009,3);
   shell(A,[.134,-.219,-.046],.092,.232,.162,null,[.42,.3,-.13],.011,3);
   piston([-.134,-.073,-.026],[-.127,-.372,-.148],.034);
   shell(D,[-.143,-.153,.014],.067,.151,.078,null,[.45,-.21,0],.008);
   led([-.146,-.156,.059],.015,.104,[.45,-.21,0]);
   bar(M,[-.132,-.226,-.005],[-.108,-.343,-.080],.022);
   if(!lite){
    space(sh,[-.152,-.296,-.059],[.45,-1.05,0],()=>{
     piston([0,-.091,.02],[0,.126,.016],.018);
     for(const y of [-.074,.039,.079])block(M,[0,y,.029],[.045,.013,.028]);
    });
    for(const t of [-1,1]){bar(M,[t*.092,-.251,.163],[t*.099,-.145,.217],.008);screw(t*.052,.044,.216,.009);}
    for(const t of [-1,1])bar(D,[t*.081,-.091,.031],[t*.088,-.146,.074],.025);
   }
   for(let j=0;j<3;j++)block(D,[0,-.12-j*.018,.212-j*.010],[.124,.010,.022],[.47,.05,0]);
   piston([.124,-.083,-.063],[.12,-.338,-.169],.033);
   if(!lite)hose([[.099,-.078,-.072],[.096,-.151,-.194],[.058,-.251,-.217],[.04,-.353,-.185]],.019);
  },s);
  space(ft,[s*.48,0,.013],[0,s*.215,0],()=>{
   hub([0,.172,.003],.086,.278);
   for(const t of [-1,1]){piston([t*.114,.18,.025],[t*.146,.096,-.172],.027);
    block(D,[t*.135,.069,.032],[.038,.052,.197]);}
   shell(D,[0,.056,.046],.398,.107,.52,null,[],.012);
   shell(A,[0,.115,-.112],.349,.154,.242,null,[-.22,0,0],.014,2);
   shell(A,[0,.163,.092],.319,.148,.22,null,[-.32,0,0],.014,2);
   led([0,.204,.201],.097,.009,[-.2,0,0]);
   for(const t of [-1,0,1])space(ft,[t*.146,0,.20-Math.abs(t)*.036],[0,t*.12,0],()=>{
    const w=t===0?.146:.137;
    shell(D,[0,.048,.026],w,.09,.276,null,[],.007);
    shell(A,[0,.092,.02],w,.14,.245,[[-.48,-.49],[.5,-.5],[.45,.28],[.28,.5],[-.27,.49],[-.45,.2]],[-.38,0,0],.009,3,.82);
    shell(A,[0,.065,.148],w*.97,.114,.079,[[-.5,-.5],[.5,-.5],[.34,.31],[.2,.5],[-.25,.46],[-.38,.29]],[-.34,0,0],.008,3);
    if(!lite)for(let k=0;k<3;k++)block(D,[0,.161-k*.011,.024+k*.027],[w*.67,.01,.013],[-.38,0,0]);
   });
   for(const t of [-1,1]){shell(A,[t*.172,.093,-.126],.123,.116,.221,null,[-.1,0,-t*.21],.011,3);led([t*.166,.086,-.24],.048,.013,[0,PI,0]);}
  },s);
 }
 // Outer shield mounted to a second, inboard row of armoured hinge knuckles.
 space(S,[.865,1.015,.318],[.02,1.18,.086],()=>{
  shell(D,[0,0,0],.484,1.61,.162,[[-.5,-.468],[-.38,-.50],[.41,-.5],[.5,-.43],[.5,.44],[.36,.5],[-.40,.5],[-.5,.46]],[],.018);
  for(const x of [-.202,.202]){bar(M,[x,-.76,-.099],[x,.76,-.099],.031);bar(D,[x,-.775,-.099],[x,-.31,-.099],.043);}
  for(const y of [-.32,.19]){bar(D,[-.12,y,-.325],[.14,y,-.086],.053);piston([-.27,y,-.165],[.16,y,-.113],.035);}
  const rows=[[.586,.387],[.169,.42],[-.246,.392],[-.626,.34]];
  rows.forEach(([y,h],i)=>{
   const w=i===3?.401:.421;
   shell(A,[.019,y,.104],w,h,.109,[[-.5,-.40],[-.44,-.5],[.41,-.5],[.5,-.39],[.5,.425],[.425,.50],[-.4,.50],[-.5,.43]],[],.008,2);
   for(const x of [-.157,.19])for(const dy of [-1,1])screw(x,y+dy*(h*.5-.032),.1585,.009);
   bar(M,[-.216,y-h*.5,.087],[-.216,y+h*.5,.087],.032);
   for(const j of [-1,1])bar(D,[-.216,y+j*h*.40,.087],[-.216,y+j*h*.46,.087],.04);
   shell(A,[-.284,y+.009,.097],.103,h*.62,.154,[[-.5,-.29],[-.29,-.5],[.5,-.4],[.45,.5],[-.28,.5],[-.5,.37]],[],.008,2);
   shell(A,[.255,y-.005,.048],.071,h*.95,.167,null,[],.009,3);
   if(i<3)led([.265,y,.138],.016,h*.64);
   if(!lite){
    space(S,[-.34,y,.105],[0,-PI/2,0],()=>{
     for(const a of [-1,1])for(const q of [-1,1])screw(a*.037,q*.082,.01,.006);
     block(M,[0,0,.007],[.013,h*.50,.004]);
    });
    for(const a of [-1,1]){block(D,[a*.137+.023,y+h*.35,.159],[.038,.004,.002]);block(M,[a*.137+.023,y+h*.35+.003,.159],[.032,.002,.003]);}
   }
   for(const t of [-1,1]){bar(M,[-.216,y+t*h*.31,.090],[-.216,y+t*h*.37,.090],.048);screw(-.209,y+t*h*.34,.139,.009);}
   if(i===1)led([-.28,y,.18],.013,.10);
   for(const j of [-1,1]){block(D,[-.19,y+j*h*.31,.094],[.148,.051,.088]);screw(-.151,y+j*h*.31,.159,.009);}
   if(!lite&&i===0)for(let k=0;k<4;k++)block(W,[.059+k*.031,y-.134,.16],[.017,.041,.002],[0,0,-.60]);
   if(i<2){
    const g=new T.PlaneGeometry(i===0?.323:.355,i===0?.17:.31),uv=g.attributes.uv;
    for(let k=0;k<uv.count;k++)uv.setY(k,uv.getY(k)*.5+(i===0?.5:0));
    add('decal',g,[.027,y-.007,.160]);
   }else{
    for(const sign of [-1,1])block(W,[.02+sign*.083,y+.022,.1595],[.194,.058,.001],[0,0,-sign*.57]);
   }
  });
 });
 // Gun axis coincides with the single native mount, even while the barrel pack rotates.
 space(G,[-.52,1.12,.025],[],()=>{
  cyl(D,[0,0,.099],.157,.31);
  for(const s of [-1,1])space(G,[0,0,0],[0,0,s*.97],()=>{
   bar(M,[0,.165,-.002],[0,.165,.31],.027);
   for(const j of [0,.084,.182,.276])bar(D,[0,.165,j],[0,.165,j+.021],.032);
   led([0,.197,.137],.015,.066,[-PI/2,0,0]);
  });
  shell(A,[0,.163,.132],.123,.082,.246,null,[],.007,2);cyl(A,[0,0,.107],.178,.177,undefined,12);
  for(const z of [.008,.205,.251])cyl(M,[0,0,z],.159,.022);
  for(let i=0;i<8;i++)space(G,[0,0,0],[0,0,i*PI/4],()=>{
   shell(A,[0,.164,.124],.114,.061,.218,null,[],.007,2);
   if(i%2===0)space(G,[0,.196,.134],[-PI/2,0,0],()=>led([0,0,0],.024,.084));
  });
  shell(A,[-.16,.045,.156],.092,.144,.32,null,[-.08,0,-.34],.012,2);
  hose([[-.089,-.119,-.075],[-.108,-.239,.042],[-.217,-.205,.195],[-.199,-.019,.262]],.031);
 });
 space(R,[-.52,1.12,.025],[],()=>{
  cyl(D,[0,0,.493],.045,.585);
  for(const z of [.275,.423,.668]){
   cyl(D,[0,0,z],.144,.065);cyl(M,[0,0,z+.029],.144,.012);cyl(M,[0,0,z-.032],.144,.009);
   if(!lite)for(let k=0;k<12;k++)space(R,[0,0,0],[0,0,k*PI/6],()=>block(A,[0,.141,z],[.026,.012,.044]));
  }
  for(let i=0;i<8;i++){
   const a=i*PI/4,x=Math.cos(a)*.094,y=Math.sin(a)*.094;
   cyl(M,[x,y,.501],.032,.53);
   if(!lite){for(const z of [.324,.604])cyl(D,[x,y,z],.034,.015);}
   cyl(D,[x,y,.756],.036,.073);
   cyl(M,[x,y,.789],.035,.009);cyl(D,[x,y,.794],.026,.003);
   add(L,new T.TorusGeometry(.025,.0018,lite?3:5,lite?9:18),[x,y,.795]);
  }
 });
 const groups=new Map();
 for(const p of pieces){if(!groups.has(p.k))groups.set(p.k,[]);groups.get(p.k).push(p);}
 const parts=[...groups].map(([key,list])=>{
  const geometry=merge(list.map(v=>v.g)),n=geometry.attributes.position.count,idx=new Float32Array(n*4),wt=new Float32Array(n*4);let off=0;
  for(const {g,bone} of list){const count=g.index?.count||g.attributes.position.count,slot=names.indexOf(bone);
   for(let j=0;j<count;j++){idx[off]=slot;wt[off]=1;off+=4;}g.dispose();}
  geometry.setAttribute('skinIndex',new T.BufferAttribute(idx,4));geometry.setAttribute('skinWeight',new T.BufferAttribute(wt,4));geometry.computeBoundingSphere();return {key,geometry};
 });
 const obj={names,parts};bank.set(lite,obj);return obj;
}
