import * as T from './vendor/three.webgpu.min.js';
import {matrix,merge,limb,ball,loft} from './geo.js';
const bank=new Map();
export function reco1Shell(asset,detail){
 const lite=detail==='low';if(bank.has(lite))return bank.get(lite);
 const C=1,H=2,P=0,G=17;
 const A='plate',D='dark',M='metal',L='red',W='mark',PI=Math.PI;
 const pieces=[];let bone=C,frame=new T.Matrix4(),serial=0;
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
  pieces.push({k,bone,g});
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
   if(studs&&!lite)top.forEach(([x,y],i)=>{if(i%studs===0)screw(x*.88,y*.88,d*.5,Math.min(.0038,h*.034));});
   if(!lite&&k===A){
    const edge=[],euv=[];top.forEach(([x,y,z],i)=>{
     const [a,c]=top[(i+1)%top.length],dx=a-x,dy=c-y,len=Math.hypot(dx,dy);if(len<.04)return;
     for(let q=0;q<Math.min(10,len*44);q++){
      const t=(.23+i*.377+serial*.13+q*.219)% .86,rx=x+t*dx,ry=y+t*dy,f=.002+.007*((i+q*7+serial)%11)/10;
      const ex=rx+f*dx/len,ey=ry+f*dy/len;
      edge.push(rx,ry,z+.0004,ex,ey,z+.0004,rx-dy*.00085/len,ry+dx*.00085/len,z+.0004);euv.push(0,0,1,0,0,1);
     }});
    // Localised chipped paint clusters, with irregular silhouettes and deterministic placement.
    if(w>.10&&h>.065){
     const hash=k=>{const t=Math.sin(k*771.2+serial*239.33)*64183.221;return t-Math.floor(t);};
     for(let q=0;q<Math.ceil(w*h*410);q++){
      const tx=(hash(q*4)-.5)*w*.77,ty=(hash(q*4+1)-.5)*h*.76;
      const r=.00032+.0012*Math.pow(hash(q*4+2),3),z=d*.5+.00036;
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
 const B='carbon',V='glass',E='optics',R='ruby';
 const panel=(k,p,w,h,d,rot=[],stud=0)=>shell(k,p,w,h,d,null,rot,Math.min(.006,d*.20),stud);
 const mirror=(b,fn)=>{for(const t of [-1,1])space(b,[0,0,0],[],()=>fn(t),t)};
 const rim=(k,p,r,w,n=28)=>add(k,new T.TorusGeometry(r,w,lite?4:6,lite?12:n),p);
 const shape=(k,l,n=18)=>add(k,loft(l,lite?10:n));
 const diag=[[-.5,-.1],[-.26,-.5],[.26,-.5],[.5,-.1],[.5,.28],[.29,.5],[-.29,.5],[-.5,.28]];
 function strip(k,rows,thick=.006){ // armoured crown with rolled, bevelled lateral edges
  const p=[],uv=[];const rows3=rows.map(([y,z,w])=>[[-w,y-.002,z],[-.83*w,y+.003,z+.001],[0,y+.004,z+.001],[.83*w,y+.003,z+.001],[w,y-.002,z]]);
  const tri=(a,b,c)=>{for(const v of [a,b,c]){p.push(...v);uv.push(v[0],v[1])}};
  for(let i=1;i<rows3.length;i++){let a=rows3[i-1],b=rows3[i];for(let j=0;j<4;j++){tri(a[j],a[j+1],b[j]);tri(b[j],a[j+1],b[j+1])}
  for(let j of [0,4]){let u=a[j],v=b[j],d=[u[0]*.93,u[1]-thick,u[2]*.94],e=[v[0]*.93,v[1]-thick,v[2]*.94];if(j===0){tri(u,v,d);tri(v,e,d)}else{tri(u,d,v);tri(v,d,e)}}}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(k,g)
 }
 // Casque de reconnaissance, couronne centrale en trois parties et joues séparées
 space(H,[0,0,0],[],()=>{
  shape(D,[[-.118,.041,.045,.02],[-.096,.074,.075,.014],[-.054,.098,.105,.004],[.008,.111,.111,-.002],[.042,.112,.112,-.004],[.087,.097,.097,-.012],[.12,.069,.075,-.014],[.134,.034,.045,-.013]],24);
  shape(A,[[.048,.116,.117,-.002],[.061,.117,.123,-.004],[.094,.103,.112,-.008],[.123,.081,.094,-.01],[.143,.047,.061,-.012],[.147,.018,.024,-.013]],20);
  strip(B,[[.041,.124,.061],[.068,.124,.065],[.106,.102,.056],[.143,.056,.05],[.151,.006,.048],[.146,-.058,.047],[.116,-.098,.054],[.053,-.129,.066]]);
  strip(A,[[.049,.129,.058],[.066,.128,.061],[.075,.123,.059]]);
  strip(A,[[.078,.12,.059],[.112,.1,.049],[.142,.055,.044],[.155,.017,.041],[.154,-.025,.041]]);
  strip(A,[[.153,-.031,.041],[.144,-.066,.041],[.116,-.103,.045],[.051,-.131,.056]]);
  panel(B,[0,.15,.014],.048,.055,.014,[-PI/2,0,0]);panel(M,[0,.156,.014],.036,.036,.006,[-PI/2,0,0]);
  panel(B,[0,.006,.096],.219,.083,.05,[0,0,0],3);
  panel(D,[0,.009,.122],.204,.063,.013,[],0);
  // Projector barrel, iris, two concentric internal reflections
  for(const [k,r,z,len] of [[D,.043,.124,.033],[M,.038,.139,.009],[B,.034,.145,.009],[R,.029,.149,.006],[V,.024,.153,.004],[R,.015,.155,.005],[E,.008,.159,.004]])cyl(k,[0,.01,z],r,len,undefined,lite?14:32);
  rim(M,[0,.01,.148],.034,.0018);rim(R,[0,.01,.158],.020,.0012);rim(E,[0,.01,.16],.009,.00095);add(E,ball([0,.01,.161],[.005,.005,.003]));
  if(!lite)for(let j=0;j<16;j++){let a=j*PI/8;block(M,[.037*Math.sin(a),.01+.037*Math.cos(a),.144],[.0018,.003,.001],[0,0,-a])}
  panel(B,[-.068,.008,.131],.05,.026,.014,[],0);panel(R,[-.068,.008,.139],.041,.015,.005);block(L,[-.068,.008,.142],[.032,.006,.003]);
  for(let j=0;j<5;j++)block(R,[-.082+j*.007,.008,.144],[.001,.008,.002]);
  for(let x of [.058,.084]){cyl(M,[x,.012,.132],.0125,.011);cyl(D,[x,.012,.139],.0105,.005);cyl(V,[x,.012,.142],.0078,.004);rim(B,[x,.012,.144],.008,.001);cyl(M,[x-.002,.014,.145],.0018,.001)}
  const jaw=[[-.5,.42],[-.3,-.48],[.3,-.48],[.5,.42],[.4,.5],[-.4,.5]];
  shell(B,[0,-.076,.086],.152,.099,.063,jaw,[-.27,0,0],.007);
  shell(A,[0,-.076,.111],.132,.083,.026,jaw,[-.28,0,0],.005,2);
  panel(M,[0,-.038,.128],.105,.007,.006,[-.26,0,0]);
  mirror(H,()=>{
   hub([.091,.002,-.006],.044,.041);
   shell(A,[.084,-.064,.053],.047,.098,.042,diag,[-.43,.48,-.41],.005,3);
   panel(M,[.098,-.031,.072],.016,.052,.021,[.13,.6,-.61]);
   panel(B,[.093,.068,.036],.049,.052,.079,[-.28,.8,-.25],3);
   panel(A,[.078,.067,.089],.051,.032,.027,[-.27,.63,-.23],3);
   panel(B,[.096,.048,-.052],.046,.058,.071,[.12,1.26,.15]); 
   screw(.045,.088,.117,.003);screw(.042,-.057,.128,.002);
   for(let j=0;j<4;j++)panel(M,[.11,.037+j*.007,-.048],.028,.0025,.004,[0,PI/2,0]);
  });
  space(H,[0,0,-.104],[0,PI,0],()=>{panel(A,[0,-.018,0],.15,.095,.036,[],3);vent([0,-.019,.011],.092,.043,4);led([0,.013,.024],.047,.003)});
 });
 // Thorax and spine
 space(C,[0,0,0],[],()=>{
  shape(D,[[-.06,.087,.07],[.01,.106,.08],[.10,.088,.071],[.19,.119,.099],[.30,.167,.112],[.40,.176,.129],[.465,.145,.102],[.503,.07,.07]]);
  bar(D,[0,.45,0],[0,.619,.01],.059,.054);
  for(let i=0;i<5;i++)bar(i===2?M:B,[0,.49+.022*i,0],[0,.508+.022*i,0],.065);
  for(let j=0;j<4;j++){
   let y=.032+j*.061; shell(j===3?A:B,[0,y,.077+j*.009],.152+.018*j,.079,.062,diag,[-.23,0,0],.006,4);
   panel(M,[0,y-.021,.106+j*.009],.066+.014*j,.004,.005);
  }
  mirror(C,t=>{
   piston([.068,-.011,.023],[.14,.28,.041],.022);bar(B,[.072,.053,-.053],[.146,.34,-.065],.029);
   hose([[.044,.01,-.043],[.110,.113,-.066],[.114,.221,-.067],[.147,.32,-.1]],.009);
   for(let j=0;j<4;j++)panel(j===3?A:B,[.117+j*.013,.19+.046*j,.051],.066,.045,.137,[.07,.42,.49],3);
   panel(A,[.135,.391,.055],.136,.193,.109,[-.22,.47,.47],3);
   panel(B,[.095,.44,.066],.069,.143,.105,[-.32,.23,.70],3);
   panel(A,[.142,.332,.122],.080,.12,.044,[-.2,.37,-.63],3);
   panel(M,[.16,.362,.149],.038,.009,.005,[-.2,.39,-.63]);
   panel(A,[.108,.43,-.069],.097,.161,.129,[.24,-.26,.35],3);
  });
  const breast=[[-.5,.251],[-.452,-.031],[-.185,-.5],[.185,-.5],[.452,-.031],[.5,.251],[.32,.482],[.13,.478],[0,.385],[-.13,.478],[-.32,.482]];
  shell(B,[0,.339,.099],.356,.238,.101,breast,[-.20,0,0],.014);
  shell(A,[0,.352,.137],.339,.212,.068,breast,[-.20,0,0],.011,3);
  const mark=[[-.50,.5],[-.233,-.5],[.233,-.5],[.5,.5]];
  space(C,[0,.338,.174],[-.20,0,0],()=>{
   shell(B,[0,0,0],.211,.117,.035,mark,[],.009);
   shell(D,[0,0,.017],.145,.077,.012,mark,[],.004);
   shell(L,[0,0,.024],.104,.05,.005,mark,[],.001);
   shell(R,[0,0,.027],.079,.034,.005,mark,[],.001);
   for(let t of [-1,1])screw(t*.084,.043,.018,.0035);
  });
  space(C,[0,.295,-.11],[0,PI,0],()=>{
   panel(B,[0,0,0],.259,.326,.098,[],2);panel(A,[0,.054,.042],.235,.191,.054,[],2);
   for(let t of [-1,1]){vent([t*.06,.062,.066],.082,.104,7);panel(A,[t*.083,-.085,.054],.069,.095,.04,[],3);}
   panel(M,[0,-.043,.056],.064,.18,.045,[],3);led([0,-.063,.08],.008,.059);
  });
  // Independent small shoulder-mounted rangefinder
  bar(M,[.203,.465,-.076],[.226,.592,-.064],.019);piston([.182,.465,-.057],[.213,.566,-.042],.012);
  hub([.221,.564,-.056],.024,.044);
  space(C,[.225,.597,-.019],[-.06,.06,0],()=>{
   panel(B,[0,0,0],.09,.064,.129,[],3);panel(A,[0,.01,-.004],.097,.054,.091,[],3);
   panel(D,[0,0,.068],.078,.048,.013);cyl(M,[.011,0,.078],.021,.014);cyl(R,[.011,0,.086],.016,.006);cyl(L,[.011,0,.09],.007,.003);
   cyl(V,[-.021,.003,.077],.008,.01);for(let i=0;i<3;i++)panel(M,[-.048,0,-.027+i*.018],.008,.023,.005,[0,PI/2,0]);
  });
 });
 space(P,[0,.967,.01],[],()=>{
  shape(B,[[-.101,.062,.071],[-.054,.123,.093],[.012,.154,.103],[.058,.129,.097],[.105,.098,.08]]);
  shell(A,[0,-.008,.087],.135,.16,.064,diag,[.16,0,0],.008,3);
  panel(B,[0,.072,.077],.204,.047,.055,[],3);led([0,.072,.109],.062,.004);
  for(let t of [-1,1])panel(A,[t*.114,.026,.028],.11,.098,.127,[.18,t*.48,-t*.33],3);
 });
 for(const t of [-1,1]){
  const i=t===-1?3:10;
  space(i+6,[0,0,0],[],()=>{
   add(D,ball([.016,.005,0],[.082,.081,.083]));
   shape(B,[[-.069,.072,.077],[-.008,.109,.105],[.054,.085,.081],[.087,.038,.045]],12);
   shell(A,[.017,.017,.024],.186,.153,.143,[[-.48,-.17],[-.29,-.39],[.49,-.50],[.46,-.05],[.32,.29],[.036,.5],[-.21,.41],[-.487,.09]],[-.19,.18,-.21],.011,3);
   panel(B,[.093,-.012,-.001],.072,.11,.113,[-.11,.34,-.24],3);
   panel(A,[.099,-.005,.014],.085,.106,.111,[-.3,.16,-.37],3);
   panel(M,[.054,.056,.075],.052,.008,.005,[-.6,.12,-.45]); 
   space(i+6,[0,.019,-.073],[0,PI,0],()=>panel(A,[-.016,0,0],.158,.122,.061,[0,0,.25],3));
  },t);
  space(i+3,[0,0,0],[],()=>{
   bar(D,[0,0,0],[0,-.309,0],.054,.048);
   shape(B,[[-.249,.055,.05],[-.207,.083,.061],[-.081,.084,.07],[-.048,.053,.045]],12);
   shell(A,[.022,-.147,.038],.122,.183,.067,diag,[0,.39,-.06],.007,3);
   panel(B,[.064,-.144,-.027],.049,.149,.063,[0,.37,0],3);
   piston([-.041,-.06,-.035],[-.047,-.291,-.021],.019);
   bar(M,[.014,-.252,.023],[.014,-.294,.023],.025);
  },t);
  space(i+4,[0,0,0],[],()=>{
   hub([0,0,0],.048,.092);
   bar(D,[0,-.004,0],[0,-.319,0],.042,.037);
   shape(B,[[-.273,.047,.044],[-.244,.065,.054],[-.097,.082,.063],[-.038,.052,.044]],12);
   panel(A,[.012,-.157,.041],.124,.219,.061,[.09,.32,.073],3);
   shell(A,[.051,-.142,-.001],.075,.207,.062,diag,[0,1.31,-.07],.005,3);
   panel(B,[.061,-.133,.045],.046,.137,.018,[0,.74,-.08],2);
   led([.071,-.125,.05],.006,.047,[0,.74,0]);
   piston([-.042,-.067,-.033],[-.031,-.287,-.021],.014);
   for(let j=0;j<3;j++)bar(j===1?M:B,[0,-.262-j*.014,0],[0,-.274-j*.014,0],.046);
  },t);
  space(i,[0,0,0],[],()=>{
   hub([0,0,0],.068,.137);
   bar(D,[0,-.04,0],[0,-.414,0],.066,.054);
   shape(B,[[-.342,.056,.065],[-.283,.082,.073],[-.115,.098,.091],[-.042,.085,.085]],14);
   const thigh=[[-.49,.18],[-.41,-.29],[-.30,-.46],[.27,-.5],[.49,-.22],[.5,.315],[.19,.5],[-.25,.461]];
   shell(A,[.007,-.186,.055],.167,.281,.098,thigh,[-.117,.09,-.036],.009,3);
   panel(B,[.009,-.133,.108],.019,.090,.006,[-.12,.09,-.036]);
   for(let j=0;j<5;j++)block(M,[.01,-.101-j*.013,.111-j*.0015],[.012,.003,.004]);
   panel(B,[.029,-.29,.085],.081,.028,.018,[-.18,.09,-.03]);led([.029,-.289,.091],.042,.005,[-.18,.09,-.03]);
   panel(B,[.098,-.14,-.014],.078,.244,.134,[.14,.11,.08],3);
   space(i,[.122,-.145,0],[.086,1.46,0],()=>{
    shell(A,[0,0,.011],.135,.234,.043,thigh,[],.009,3);
    panel(B,[0,.03,.035],.085,.101,.012,[],3);
    for(let j=0;j<4;j++)block(M,[0,.06-.018*j,.042],[.054,.006,.003]);
   });
   piston([-.035,-.08,-.067],[-.033,-.373,-.044],.021);
   piston([.043,-.102,-.072],[.032,-.38,-.035],.016);
   panel(A,[0,-.231,-.059],.117,.173,.05,[0,PI,0],3);
   for(let j=0;j<3;j++)panel(j===1?M:B,[0,-.33-j*.021,.018],.115,.018,.104,[0,0,0]);
  },t);
  space(i+1,[0,0,0],[],()=>{
   hub([0,0,0],.057,.115);bar(D,[0,-.02,0],[0,-.39,-.007],.044,.034);
   shell(B,[0,-.008,.054],.134,.135,.081,diag,[.16,0,0],.011);
   shell(A,[0,-.009,.078],.119,.114,.057,diag,[.25,0,0],.009,3);
   shape(B,[[-.336,.04,.043],[-.245,.071,.074,-.008],[-.143,.085,.091,-.019],[-.09,.075,.088,-.02],[-.059,.05,.058]],12);
   for(let j=0;j<5;j++)panel(B,[0,-.057-j*.052,.045-j*.003],.087,.042,.054,[-.17,0,0],0);
   for(let j of [-1,1])space(i+1,[0,0,0],[],()=>{
    const greave=[[-.49,.31],[-.32,-.34],[-.11,-.5],[.31,-.39],[.5,.24],[.28,.458],[-.18,.5]];
    shell(A,[.044,-.19,.042],.077,.267,.076,greave,[-.106,.36,-.105],.008,3);
    for(let y of [-.123,-.234])led([.046-(y<-.2?.009:0),y,.08+(y+.19)*.11],.005,.043,[-.115,.36,-.11]);
   },j);
   panel(A,[.014,-.182,-.071],.127,.211,.075,[-.19,PI,-.04],3);
   piston([.059,-.071,-.058],[.033,-.367,-.061],.017);
   for(let j=0;j<3;j++)bar(j===1?M:B,[0,-.31-j*.018,0],[0,-.323-j*.018,0],.049);
   panel(A,[0,-.333,.046],.07,.049,.036,[.3,0,0],3);
  },t);
  space(i+2,[0,0,0],[],()=>{
   hub([0,.001,0],.044,.109);panel(D,[0,-.072,.045],.145,.052,.247,[],0);
   panel(B,[0,-.043,.044],.142,.058,.222,[],0);
   for(let j=0;j<6;j++)panel(D,[0,-.091,-.057+j*.04],.147,.022,.034);
   shell(A,[0,-.045,.139],.15,.079,.084,null,[-.27,0,0],.009,3);
   panel(A,[0,-.011,.089],.123,.067,.072,[-.46,0,0],3);
   panel(A,[.054,-.031,.017],.039,.078,.147,[.172,.02,-.16],2);
   panel(M,[0,-.05,-.067],.109,.061,.041,[0,PI,0],2);
   for(let j=-1;j<2;j++)panel(B,[j*.046,-.06,.181],.031,.027,.009,[0,0,0]);
  },t);
 }
 // Carry over the actual game grips, hands and carbine; put them into the same local space.
 const lookup={armor:A,armor2:A,edge:M,trim:M,bolts:M,silver:M,dark:D,rubber:D,inner:B,lens:E,optics:L,tiny:L};
 for(const p of asset.parts){
  const mat=asset.materials[p.material].userData.reco1Key;if(mat.startsWith('decal'))continue;
  const g=p.geometry,ids=g.attributes.skinIndex,ix=g.index.array;
  for(let id of [8,15,17]){
   const indices=[];for(let j=0;j<ix.length;j+=3)if(ids.getX(ix[j])===id)indices.push(ix[j],ix[j+1],ix[j+2]);
   if(!indices.length)continue;
   const h=new T.BufferGeometry();
   for(const k of ['position','normal','uv'])h.setAttribute(k,g.attributes[k]);
   h.setIndex(indices);
   const part=h.toNonIndexed().applyMatrix4(new T.Matrix4().fromArray(asset.bindings[id].bindMatrix).invert());
   space(id,[0,0,0],[],()=>add(mat==='lens'?L:lookup[mat]||B,part));
  }
 }
 space(G,[0,0,0],[],()=>{
  for(let j of [-1,1])space(G,[0,0,0],[],()=>{
   panel(B,[.038,.002,.156],.016,.083,.312,[]);
   panel(A,[.046,.004,.161],.282,.065,.012,[0,PI/2,0],3);
   led([.055,.009,.222],.085,.004,[0,PI/2,0]);
   for(let i=0;i<6;i++)block(D,[.053,-.01,.066+i*.014],[.004,.025,.007],[-.34,0,0]);
  },j);
  panel(B,[0,.072,.065],.057,.035,.114,[],3);
  cyl(B,[0,.104,.082],.034,.128);cyl(M,[0,.104,.143],.032,.011);
  cyl(R,[0,.104,.15],.024,.004);cyl(V,[0,.104,.154],.018,.004);
 });
 const group=new Map();for(let x of pieces){if(!group.has(x.k))group.set(x.k,[]);group.get(x.k).push(x)}
 const parts=[];for(let [key,items] of group){
  for(const item of items)item.g.applyMatrix4(new T.Matrix4().fromArray(asset.bindings[item.bone].bindMatrix));
  let geometry=merge(items.map(x=>x.g)),n=geometry.attributes.position.count,idx=new Uint16Array(n*4),wt=new Float32Array(n*4);let off=0;
  for(let {bone,g} of items){let count=g.index?.count||g.attributes.position.count;for(let j=0;j<count;j++){idx[off]=bone;wt[off]=1;off+=4;}g.dispose()}
  geometry.setAttribute('skinIndex',new T.BufferAttribute(idx,4));geometry.setAttribute('skinWeight',new T.BufferAttribute(wt,4));geometry.computeBoundingSphere();parts.push({key,geometry});
 }
 bank.set(lite,parts);return parts;
}
