// REC-04 original geometry from Pink_Wars_REC04_WebGPU.html.
// Preserve the artist's geometry; omit the display environment and the menu.
export function approvedRec04Vertices(){
const rad=x=>x*Math.PI/180, V=(x=0,y=0,z=0)=>[x,y,z], add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,s)=>a.map(v=>v*s), dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm=a=>mul(a,1/(Math.hypot(...a)||1));
const C=h=>{let n=parseInt(h.replace('#',''),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}, mat=(h,kind=0,emit=0)=>[...C(h),kind,emit];
const steel=mat('4e5565'),edge=mat('758091'),black=mat('1e222b'),rubber=mat('11141a'),armor=mat('8993a2',1),armorDark=mat('596474',1),accent=mat('ffffff',2,.65),core=mat('ffffff',2,1.15),glass=mat('26354d'),white=mat('e5e9f3'),floor=mat('242733'),grid=mat('373c49'),warning=mat('b79a5b'),dark=mat('343946');
const data=[];let group=0,variant=0;
function vert(p,n,m){data.push(...p,...n,...m,group,variant)}
function tri(a,b,c,m,na,nb,nc){let n=norm(cross(sub(b,a),sub(c,a)));vert(a,na||n,m);vert(b,nb||n,m);vert(c,nc||n,m)}
function quad(a,b,c,d,m){tri(a,b,c,m);tri(a,c,d,m)}
function faceRing(r0,r1,m){for(let i=0;i<r0.length;i++){let j=(i+1)%r0.length;quad(r0[i],r0[j],r1[j],r1[i],m)}}
// An extruded polygon with a chamfered perimeter. Direction is selectable for armor panels.
function prism(poly,center,depth,m,bevel=.045,axis='z',sideM=m){let cx=poly.reduce((s,p)=>s+p[0],0)/poly.length,cy=poly.reduce((s,p)=>s+p[1],0)/poly.length;let rings=[];let dep=Math.min(bevel,depth*.24);for(let [z,inset] of [[-depth/2,bevel],[-depth/2+dep,0],[depth/2-dep,0],[depth/2,bevel]]){rings.push(poly.map(([x,y])=>{let l=Math.hypot(x-cx,y-cy)||1,xx=x+(cx-x)*inset/l,yy=y+(cy-y)*inset/l;let p=axis==='y'?[xx,z,-yy]:axis==='x'?[z,xx,yy]:[xx,yy,z];return add(p,center)}))}for(let i=0;i<3;i++)faceRing(rings[i],rings[i+1],i===1?m:sideM);let lo=rings[0],hi=rings[3];for(let i=1;i<poly.length-1;i++){tri(lo[0],lo[i+1],lo[i],m);tri(hi[0],hi[i],hi[i+1],m)}}
function box(x,y,z,w,h,d,m,b=.045){let q=Math.min(w,h)*.15;prism([[-w/2+q,-h/2],[w/2-q,-h/2],[w/2,-h/2+q],[w/2,h/2-q],[w/2-q,h/2],[-w/2+q,h/2],[-w/2,h/2-q],[-w/2,-h/2+q]],[x,y,z],d,m,b,'z',m)}
function basis(a,b){let w=norm(sub(b,a)),u=norm(cross(Math.abs(w[1])>.9?[1,0,0]:[0,1,0],w)),v=cross(w,u);return [u,v,w]}
function cylinder(a,b,r0,r1,m,n=24,caps=true){let [u,v,w]=basis(a,b);for(let i=0;i<n;i++){let t=i*2*Math.PI/n,t1=(i+1)*2*Math.PI/n;let e=add(mul(u,Math.cos(t)),mul(v,Math.sin(t))),f=add(mul(u,Math.cos(t1)),mul(v,Math.sin(t1)));let p=add(a,mul(e,r0)),q=add(a,mul(f,r0)),r=add(b,mul(f,r1)),s=add(b,mul(e,r1));tri(p,q,r,m,e,f,f);tri(p,r,s,m,e,f,e);if(caps){tri(a,q,p,m);tri(b,s,r,m)}}}
function torus(c,axis,R,r,m,N=32,K=8){let [u,v,w]=basis(c,add(c,axis));function p(t,s){let e=add(mul(u,Math.cos(t)),mul(v,Math.sin(t))),n=add(mul(e,Math.cos(s)),mul(w,Math.sin(s)));return [add(c,add(mul(e,R),mul(n,r))),n]}for(let i=0;i<N;i++)for(let j=0;j<K;j++){let a=p(i*2*Math.PI/N,j*2*Math.PI/K),b=p((i+1)*2*Math.PI/N,j*2*Math.PI/K),c1=p((i+1)*2*Math.PI/N,(j+1)*2*Math.PI/K),d=p(i*2*Math.PI/N,(j+1)*2*Math.PI/K);tri(a[0],b[0],c1[0],m,a[1],b[1],c1[1]);tri(a[0],c1[0],d[0],m,a[1],c1[1],d[1])}}
function sphere(c,r,m,N=20,K=12){function p(t,s){let n=[Math.cos(t)*Math.sin(s),Math.cos(s),Math.sin(t)*Math.sin(s)];return [add(c,mul(n,r)),n]}for(let i=0;i<N;i++)for(let j=0;j<K;j++){let a=p(i*2*Math.PI/N,j*Math.PI/K),b=p((i+1)*2*Math.PI/N,j*Math.PI/K),q=p((i+1)*2*Math.PI/N,(j+1)*Math.PI/K),d=p(i*2*Math.PI/N,(j+1)*Math.PI/K);tri(a[0],b[0],q[0],m,a[1],b[1],q[1]);tri(a[0],q[0],d[0],m,a[1],q[1],d[1])}}
function tube(points,r,m){for(let i=1;i<points.length;i++){cylinder(points[i-1],points[i],r,r,m,8,false);if(i<points.length-1)sphere(points[i],r,m,8,5)}}
function bolt(p,axis=[0,0,1],r=.035){let a=add(p,mul(axis,-.012)),b=add(p,mul(axis,.022));cylinder(a,b,r,r*.86,edge,6);cylinder(b,add(b,mul(axis,.003)),r*.39,r*.39,black,6)}
function polyOct(w,d){let x=w/2,y=d/2,k=Math.min(x,y)*.31;return [[-x+k,-y],[x-k,-y],[x,-y+k],[x,y-k],[x-k,y],[-x+k,y],[-x,y-k],[-x,-y+k]]}
// REC-04: fictional anti-gravity reconnaissance drone, no weapon modules.
let modelStart=data.length;
const cyan=mat('82cfff',0,.22), gun=mat('303845'), bronze=mat('aa8758');
// Central shell: swept, layered fuselage with separate faceted armor surfaces.
prism([[-.48,-.56],[.48,-.56],[.67,-.12],[.51,.49],[.26,.77],[-.26,.77],[-.51,.49],[-.67,-.12]],[0,1.66,0],.42,black,.095,'y',edge);
prism([[-.42,-.49],[.42,-.49],[.57,-.09],[.43,.44],[.21,.67],[-.21,.67],[-.43,.44],[-.57,-.09]],[0,1.89,0],.20,armor,.08,'y',edge);
prism([[-.30,-.45],[.30,-.45],[.37,.15],[.19,.47],[-.19,.47],[-.37,.15]],[0,2.025,-.03],.09,armorDark,.028,'y',edge);
prism(polyOct(.40,.48),[0,2.084,-.02],.035,black,.01,'y');
for(let x of [-.12,.12])box(x,2.107,-.02,.048,.025,.32,accent,.009);
// Twin swept side wings, pod braces and segmented heat shielding.
for(let k of [-1,1]){
 let poly=[[.40,-.43],[.91,-.44],[1.37,-.11],[1.19,.34],[.79,.60],[.42,.40]].map(([x,z])=>[k*x,-z]);if(k<0)poly.reverse();
 prism(poly,[0,1.70,0],.20,armorDark,.055,'y',edge);
 let cap=[[.51,-.33],[.92,-.31],[1.15,-.10],[1.03,.22],[.76,.39],[.49,.22]].map(([x,z])=>[k*x,-z]);if(k<0)cap.reverse();prism(cap,[0,1.83,0],.12,armor,.035,'y',edge);
 tube([[k*.43,1.51,-.38],[k*.77,1.49,-.29],[k*1.03,1.49,0]],.045,rubber);tube([[k*.43,1.51,.37],[k*.74,1.49,.31],[k*1.03,1.49,.09]],.035,steel);
 for(let z of [-.31,-.18,-.05,.08,.21,.34])box(k*.62,1.905,z,.21,.045,.055,black,.01);
 for(let z of [-.33,.32])bolt([k*.84,1.90,z],[0,1,0],.037);
 // Fictional levitation nacelles: annular housings with luminous inner rings.
 let x=k*1.18;torus([x,1.68,0],[0,1,0],.32,.095,black,32,8);torus([x,1.75,0],[0,1,0],.34,.052,armor,32,8);torus([x,1.59,0],[0,1,0],.30,.025,accent,32,8);torus([x,1.69,0],[0,1,0],.225,.024,steel,28,8);
 cylinder([x,1.54,0],[x,1.78,0],.135,.19,gun,24);cylinder([x,1.78,0],[x,1.82,0],.15,.11,edge,24);torus([x,1.825,0],[0,1,0],.105,.016,accent,24,6);
 for(let i=0;i<6;i++){let t=i*Math.PI/3, a=[x+Math.cos(t)*.12,1.70,Math.sin(t)*.12],b=[x+Math.cos(t+.14)*.26,1.70,Math.sin(t+.14)*.26];cylinder(a,b,.027,.039,steel,8);}
 box(k*1.46,1.72,.0,.10,.10,.26,armor,.025);box(k*1.48,1.72,.0,.035,.045,.20,accent,.009);
 // Rear fins and diagnostic lights, purely decorative.
 prism([[-.57,-.17],[-.18,-.17],[.08,.04],[-.29,.17],[-.59,.07]],[k*.42,1.88,-.37],.09,armor,.025,'x',edge);
 for(let z of [-.43,-.29])box(k*.37,1.60,z,.08,.08,.09,bronze,.013);
}
// Ventral chassis and gimbal assembly.
prism(polyOct(.74,.59),[0,1.42,.07],.18,armorDark,.04,'y',edge);
for(let x of [-.31,.31]){box(x,1.38,.22,.11,.14,.42,black,.028);cylinder([x,1.39,.31],[x*.76,1.39,.31],.12,.12,edge,16);bolt([x,1.39,.31],[Math.sign(x),0,0],.044);}
// Spinning decorative central ring; not a targeting or propulsion engineering model.
group=1;torus([0,1.40,-.34],[0,1,0],.24,.035,accent,28,8);for(let i=0;i<8;i++){let t=i*Math.PI/4; sphere([.24*Math.cos(t),1.39,-.34+.24*Math.sin(t)],.034,white,8,5);}
// Interchangeable observation pods.
group=2;prism(polyOct(.60,.42),[0,1.43,.39],.37,black,.055,'z',edge);prism(polyOct(.56,.34),[0,1.51,.48],.30,armor,.045,'z',edge);
variant=1;cylinder([0,1.43,.57],[0,1.43,.73],.20,.17,black,28);torus([0,1.43,.73],[0,0,1],.145,.027,edge,28,8);torus([0,1.43,.75],[0,0,1],.118,.011,accent,28,6);sphere([0,1.43,.725],.113,glass,20,12);sphere([-.033,1.47,.825],.021,white,10,6);
variant=2;for(let x of [-.135,.135]){cylinder([x,1.43,.57],[x,1.43,.69],.114,.105,black,20);torus([x,1.43,.69],[0,0,1],.086,.014,accent,20,6);sphere([x,1.43,.685],.071,glass,16,10);sphere([x-.02,1.45,.75],.014,white,8,5);}
variant=3;prism(polyOct(.51,.28),[0,1.43,.64],.12,armorDark,.03);for(let x of [-.16,0,.16]){cylinder([x,1.43,.70],[x,1.43,.74],.065,.055,glass,16);torus([x,1.43,.74],[0,0,1],.045,.009,accent,16,6);}
// Short-lived visual scan animation, not an actual sensing system.
group=3;for(let v=1;v<=3;v++){variant=v;for(let i=0;i<3;i++)torus([0,1.43,.87+i*.16],[0,0,1],.22+i*.085,.009,accent,28,6);}

return new Float32Array(data);
}
