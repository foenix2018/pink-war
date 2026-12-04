// REC-03 original geometry, assets/rec03-sentinel at f970fabea01a6fc5e2bf818168ef3263e2be2910.
export function approvedRec03Vertices(){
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
// REC-03: fixed wall bracket, suspended gimbal and interchangeable optical pods.
let modelStart=data.length;
// Wall mount, machined polygonal flange and structural arm.
prism(polyOct(1.06,1.52),[0,1.56,-1.16],.22,black,.07,'z',edge);
prism(polyOct(.86,1.30),[0,1.56,-1.025],.14,armor,.05,'z',edge);
for(let x of [-.32,.32])for(let y of [1.08,2.04]){cylinder([x,y,-.97],[x,y,-.87],.08,.08,steel,12);bolt([x,y,-.86],[0,0,1],.055)}
for(let x of [-.24,.24]){prism([[-1.02,2.19],[-.81,2.37],[.23,2.37],[.55,2.22],[.48,2.04],[-.48,2.04],[-.86,1.75],[-1.02,1.79]].map(([z,y])=>[y,z]),[x,0,0],.22,armorDark,.055,'x',edge);tube([[x,1.23,-.88],[x,1.53,-.78],[x,1.99,-.61],[x,2.16,-.25]],.045,rubber);}
box(0,2.21,-.37,.40,.22,1.41,black,.055);box(0,2.35,-.28,.37,.11,.99,armor,.035);
for(let x of [-.28,.28])for(let z of [-.74,-.45,-.16])bolt([x,2.37,z],[0,1,0],.037);
cylinder([0,2.03,.04],[0,2.28,.04],.37,.43,steel,24);torus([0,2.14,.04],[0,1,0],.365,.03,edge);torus([0,2.08,.04],[0,1,0],.345,.018,accent);cylinder([0,1.99,.04],[0,2.05,.04],.32,.35,black,24);
// Rotating yoke, articulated suspension.
group=1;cylinder([0,1.85,.04],[0,2.02,.04],.27,.30,black,24);cylinder([0,1.88,.04],[0,1.94,.04],.31,.31,armor,24);torus([0,1.94,.04],[0,1,0],.30,.022,edge);
for(let x of [-.48,.48]){prism([[-.18,-.21],[.18,-.21],[.24,.03],[.15,.34],[-.12,.34],[-.25,.04]],[x,1.79,.04],.20,armor,.05,'x',edge);let s=Math.sign(x);cylinder([x,1.64,.04],[x+s*.15,1.64,.04],.20,.20,black,24);cylinder([x+s*.15,1.64,.04],[x+s*.19,1.64,.04],.18,.15,steel,24);torus([x+s*.20,1.64,.04],[1,0,0],.12,.018,accent,24,8);bolt([x+s*.20,1.64,.04],[s,0,0],.065);}
// Optical head: compact, chamfered shell, layered armor and cooling louvers.
group=2;prism([[-.44,-.25],[-.30,-.34],[.30,-.34],[.44,-.25],[.47,.10],[.27,.30],[-.27,.30],[-.47,.10]],[0,1.64,.04],.72,black,.07,'z',edge);
prism([[-.42,-.10],[-.25,-.17],[.25,-.17],[.42,-.10],[.37,.10],[.23,.20],[-.23,.20],[-.37,.10]],[0,1.84,.06],.82,armor,.07,'z',edge);
prism(polyOct(.75,.49),[0,1.62,-.35],.15,armorDark,.05,'z',edge);
for(let x of [-.38,.38]){box(x,1.59,.07,.13,.16,.54,armorDark,.025);box(x,1.71,.13,.065,.045,.36,accent,.009);for(let z of [-.17,-.07,.03,.13,.23])box(x,1.49,z,.13,.045,.035,edge,.006);bolt([x,1.72,-.16],[0,1,0],.03)}
for(let i=-2;i<=2;i++)box(i*.105,1.59,-.44,.055,.21,.035,rubber,.008);
// Three sensor faces, not weapon emitters. Wide lens, stereo, fictional lidar.
variant=1;prism(polyOct(.82,.59),[0,1.62,.45],.17,armorDark,.05,'z',edge);cylinder([0,1.65,.53],[0,1.65,.65],.255,.23,black,32);torus([0,1.65,.65],[0,0,1],.202,.034,steel,32,8);torus([0,1.65,.676],[0,0,1],.167,.013,accent,32,8);cylinder([0,1.65,.65],[0,1.65,.682],.153,.153,glass,32);sphere([0,1.65,.68],.105,mat('142f45'),24,14);sphere([-.038,1.69,.776],.026,white,12,8);for(let x of [-.30,.30]){cylinder([x,1.49,.53],[x,1.49,.57],.06,.06,steel,12);cylinder([x,1.49,.57],[x,1.49,.58],.038,.038,core,12)}
variant=2;prism(polyOct(.86,.53),[0,1.62,.46],.19,armorDark,.045);for(let x of [-.20,.20]){cylinder([x,1.64,.55],[x,1.64,.65],.165,.15,black,24);torus([x,1.64,.65],[0,0,1],.125,.022,accent,24,8);sphere([x,1.64,.65],.102,glass,20,12);sphere([x-.025,1.67,.74],.023,white,10,6)}box(0,1.45,.565,.50,.045,.035,accent,.012);
variant=3;prism(polyOct(.86,.57),[0,1.62,.46],.19,armorDark,.045);prism(polyOct(.72,.36),[0,1.64,.575],.085,black,.025);for(let x of [-.24,-.12,0,.12,.24]){cylinder([x,1.65,.62],[x,1.65,.65],.045,.045,glass,16);torus([x,1.65,.655],[0,0,1],.032,.009,accent,16,6)}box(0,1.51,.63,.54,.04,.025,core,.01);
// Short-lived visual inspection pulse; remains purely fictional.
group=3;variant=1;torus([0,1.65,.80],[0,0,1],.28,.012,accent,32,6);torus([0,1.65,1.02],[0,0,1],.37,.01,accent,32,6);variant=2;for(let x of [-.20,.20])torus([x,1.64,.83],[0,0,1],.18,.012,core,24,6);variant=3;for(let i=0;i<3;i++)torus([0,1.65,.75+i*.14],[0,0,1],.29+i*.09,.009,accent,32,6);

return new Float32Array(data);
}
