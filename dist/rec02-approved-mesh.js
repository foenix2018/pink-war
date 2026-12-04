// REC-02 geometry from Antony's approved prototype, commit 4a87d61d97f4bf42e134300c5cd514cfb8c82f96.
// The viewer, floor, UI and shader are not copied into the campaign runtime.
// Only the selected cover, carriage, chassis and model details are baked.
export function approvedRec02Vertices(){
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
// Static base: plinth, layered drive assembly, four sculpted outriggers and pads.
let modelStart=data.length;
cylinder([0,.045,0],[0,.16,0],1.22,1.19,black,12);cylinder([0,.16,0],[0,.26,0],1.17,1.06,steel,12);cylinder([0,.26,0],[0,.37,0],1.02,.92,armorDark,12);cylinder([0,.37,0],[0,.57,0],.78,.74,black,24);torus([0,.49,0],[0,1,0],.754,.045,edge);torus([0,.54,0],[0,1,0],.732,.017,accent);cylinder([0,.58,0],[0,.67,0],.76,.76,steel,24);
for(let i=0;i<4;i++){let a=rad(45+i*90),u=[Math.cos(a),0,Math.sin(a)],v=[-u[2],0,u[0]];let p=(r,y,w=0)=>add(add(mul(u,r),[0,y,0]),mul(v,w));cylinder(p(.64,.36),p(1.43,.17),.20,.145,steel,8);cylinder(p(.86,.42),p(1.47,.24),.076,.076,edge,12);cylinder(p(.83,.42),p(1.12,.34),.116,.116,black,12);let f=p(1.43,.12);cylinder(add(f,[0,-.07,0]),add(f,[0,.02,0]),.29,.29,rubber,8);cylinder(add(f,[0,.02,0]),add(f,[0,.13,0]),.28,.22,armor,8);bolt(add(f,[0,.14,0]),[0,1,0],.06);for(let j of [-1,1]){let b=p(.99,.31,j*.22);bolt(b,[0,1,0]);}}
for(let i=0;i<12;i++){let a=2*Math.PI*i/12;bolt([.97*Math.cos(a),.30,.97*Math.sin(a)],[0,1,0],.035)}
// Rotating carriage, articulated yoke, paired piston housings.
group=1;cylinder([0,.65,0],[0,.79,0],.70,.69,black,24);cylinder([0,.79,0],[0,.91,0],.70,.61,armor,12);prism(polyOct(1.36,1.13),[0,.95,0],.19,steel,.045,'y');
for(let x of [-.61,.61]){prism([[-.39,-.40],[.30,-.40],[.46,-.20],[.40,.22],[.17,.45],[-.20,.45],[-.42,.16]],[x,1.31,-.02],.22,armor,.08,'x',edge);cylinder([x*.80,1.64,.04],[x*1.35,1.64,.04],.30,.30,black,24);cylinder([x*1.35,1.64,.04],[x*1.48,1.64,.04],.26,.225,steel,24);torus([x*1.49,1.64,.04],[1,0,0],.18,.024,accent);cylinder([x*1.48,1.64,.04],[x*1.51,1.64,.04],.15,.15,dark,12);for(let z of [-.29,.29])bolt([x*1.22,1.03,z],[0,1,0]);tube([[x,1.11,-.37],[x*1.28,1.22,-.46],[x*1.35,1.44,-.28],[x*1.35,1.48,-.10]],.048,rubber)}
box(0,1.00,-.37,.64,.20,.32,black);for(let x of [-.21,0,.21])box(x,1.06,-.55,.075,.05,.015,accent,.005);
// Head: layered chamfered carapace, inset sensor, cooling fins, fasteners.
group=2;const headPoly=[[-.60,-.28],[-.44,-.40],[.44,-.40],[.60,-.28],[.66,.08],[.46,.36],[-.46,.36],[-.66,.08]];
prism(headPoly,[0,1.70,.02],1.10,black,.07,'z',edge);prism([[-.55,-.06],[-.38,-.16],[.38,-.16],[.55,-.06],[.48,.13],[.28,.22],[-.28,.22],[-.48,.13]],[0,1.96,.00],.94,armor,.065,'z',edge);prism([[-.48,-.19],[.48,-.19],[.59,.01],[.40,.19],[-.40,.19],[-.59,.01]],[0,1.67,-.57],.17,armorDark,.04,'z');
for(let x of [-.48,.48]){box(x,1.81,.22,.20,.23,.55,armorDark);box(x,1.92,.17,.13,.06,.47,accent,.014);for(let k=0;k<5;k++)box(x,1.65,-.22+k*.095,.23,.055,.05,edge,.008);bolt([x,1.96,-.27],[0,1,0]);bolt([x,1.96,.35],[0,1,0]);}
for(let i=0;i<5;i++)box(0,1.73+i*.065,-.67,.51,.027,.04,rubber,.005);box(0,2.13,-.04,.52,.085,.45,black);for(let i=-2;i<=2;i++)box(i*.095,2.18,-.04,.043,.045,.36,edge,.009);
// Central optic with luminous iris and two auxiliary optics.
box(0,1.91,.54,.42,.25,.19,black,.035);cylinder([0,1.92,.61],[0,1.92,.70],.13,.115,steel,24);cylinder([0,1.92,.70],[0,1.92,.714],.089,.089,glass,24);torus([0,1.92,.72],[0,0,1],.078,.014,accent,24,8);sphere([0,1.92,.723],.041,core,16,10);for(let x of [-.17,.17]){cylinder([x,1.92,.64],[x,1.92,.66],.039,.039,accent,12)}
// Interchangeable fictional visual emitters. Not based on real weapon hardware.
variant=1;for(let x of [-.32,.32]){prism([[-.22,-.21],[.22,-.21],[.27,-.02],[.18,.19],[-.18,.19],[-.27,-.02]],[x,1.58,.63],.55,armor,.06,'z',edge);cylinder([x,1.58,.76],[x,1.58,1.24],.16,.135,black,12);for(let j=0;j<3;j++){cylinder([x,1.58,.91+j*.12],[x,1.58,.96+j*.12],.19,.19,steel,12);torus([x,1.58,.985+j*.12],[0,0,1],.15,.019,accent,24,8)}prism(polyOct(.42,.42),[x,1.58,1.32],.22,armorDark,.045);cylinder([x,1.58,1.42],[x,1.58,1.46],.15,.15,black,24);torus([x,1.58,1.46],[0,0,1],.115,.025,core);cylinder([x,1.58,1.455],[x,1.58,1.462],.085,.085,glass,24);}
variant=2;prism(polyOct(.79,.60),[0,1.57,.79],.60,armor,.075);cylinder([0,1.57,1.02],[0,1.57,1.37],.25,.25,black,12);for(let i=0;i<3;i++)torus([0,1.57,1.04+i*.12],[0,0,1],.25,.026,accent);prism(polyOct(.65,.65),[0,1.57,1.41],.20,steel,.05);torus([0,1.57,1.52],[0,0,1],.22,.04,core);sphere([0,1.57,1.48],.17,glass);sphere([0,1.57,1.60],.065,core);
variant=3;prism(polyOct(.95,.60),[0,1.58,.77],.31,armor,.05);cylinder([0,1.58,.87],[0,1.58,1.0],.29,.34,steel,8);torus([0,1.58,1.02],[0,0,1],.30,.03,core);cylinder([0,1.58,1.02],[0,1.58,1.06],.24,.24,glass,24);for(let i=0;i<6;i++){let a=i*Math.PI/3;cylinder([.21*Math.cos(a),1.58+.21*Math.sin(a),1.065],[.21*Math.cos(a),1.58+.21*Math.sin(a),1.085],.043,.043,accent,10)}sphere([0,1.58,1.10],.09,core);
// Temporary energy effect, enabled only by the demo button.
group=3;variant=1;for(let x of [-.32,.32]){sphere([x,1.58,1.54],.105,core,14,9);torus([x,1.58,1.64],[0,0,1],.16,.018,core,24,6)}variant=2;sphere([0,1.57,1.72],.16,core,16,10);torus([0,1.57,1.85],[0,0,1],.26,.025,core,24,6);variant=3;for(let i=0;i<3;i++)torus([0,1.58,1.13+i*.11],[0,0,1],.45+i*.08,.018,core,36,6);

return new Float32Array(data);
}
