// Final three bays of the first Creuset. Coordinates from the supplied 1536 px survey;
// vertical coordinates in game metres. All new fittings are visual children of a bay,
// not gameplay colliders. No alternate routes, additional power sources or lights.
export function fitArenaCompletion(T,{low,rooms,m,wx,wz,wh,bar,BUV,bridgeDeckHeight}){
 const tau=2*Math.PI,S=350/1505,data=[0,1,2].map(()=>({p:[],uv:[],col:[],n:[],idx:[]}));
 const paint=new Map(),W=([u,v,h])=>[wx(v),h,wz(u)],blend=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
 const norm=(a)=>{const s=Math.hypot(...a)||1;return a.map(v=>v/s)},sub=(a,b)=>a.map((x,k)=>x-b[k]),
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const coal=0x202428,gun=0x2a3036,steel=0x343a40,edge=0x3e444a,brass=0x34373c,seal=0x1a1e22,al=0x42484e;
 function face(i,pts,c,centre=null){
  const k=data[i-5],off=k.p.length/3,vs=pts.map(W),a=vs[0],N=norm(cross(sub(vs[1],a),sub(vs[2],a)));
  if(centre&&sub(a,W(centre)).reduce((s,d,j)=>s+d*N[j],0)<0){vs.reverse();for(let j=0;j<3;j++)N[j]*=-1;}
  if(!paint.has(c))paint.set(c,new T.Color(c));const {r,g,b}=paint.get(c);
  const ax=Math.abs(N[0]),ay=Math.abs(N[1]),az=Math.abs(N[2]),uvAxes=ay>=ax&&ay>=az?[0,2]:ax>=az?[2,1]:[0,1];
  for(const p of vs){k.p.push(...p);k.n.push(...N);k.col.push(r,g,b);k.uv.push(p[uvAxes[0]]*.42,p[uvAxes[1]]*.42);}
  for(let n=1;n<vs.length-1;n++)k.idx.push(off,off+n,off+n+1);
 }
 // Faceted folded sheet with a bevel visible at player and overview scale. A band
 // forms a closed solid and calculates outward normals independent of its heading.
 function shell(i,lo,hi,c,top=c){
  const vs=[...lo,...hi],centre=vs[0].map((_,j)=>vs.reduce((s,v)=>s+v[j],0)/vs.length);
  face(i,lo,c,centre);face(i,hi,top,centre);for(let n=0;n<lo.length;n++){const q=(n+1)%lo.length;face(i,[lo[n],lo[q],hi[q],hi[n]],c,centre);}
 }
 function along(a,b,dist=0){const du=b[0]-a[0],dv=b[1]-a[1],d=Math.hypot(du,dv),x=du/d,y=dv/d;return (t,w,h)=>[a[0]+du*t-y*(dist+w),a[1]+dv*t+x*(dist+w),h];}
 const topQuad=(f,t0,t1,s0,s1,h)=>[f(t0,s0,h),f(t1,s0,h),f(t1,s1,h),f(t0,s1,h)];
 const girder=(i,f,t0,t1,w,h0,h1,depth,c)=>shell(i,[f(t0,-w,h0-depth),f(t1,-w,h1-depth),f(t1,w,h1-depth),f(t0,w,h0-depth)],[f(t0,-w,h0),f(t1,-w,h1),f(t1,w,h1),f(t0,w,h0)],c,steel);
 function rect(i,f,t0,t1,w0,w1,z0,z1,c,top=c){shell(i,topQuad(f,t0,t1,w0,w1,z0),topQuad(f,t0,t1,w0,w1,z1),c,top);}
 // Half-depth folded girders, trapezoid web apertures and bearing shoes under
 // the three traced decks. The open lower chord reveals the hot shaft through it.
 const spans=[[[813,246],[830,246],[855,280],[968,280],[985,296],[1041,296]],[[813,422],[1041,422]],[[813,507],[847,507],[876,530],[976,530],[998,507],[1041,507]]];
 for(const [lane,points] of spans.entries())for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j],len=Math.hypot(...sub(a,b)),bays=Math.ceil(len/(low?25:20));
  const ht=t=>bridgeDeckHeight(lane,blend(a,b,t)[0]);
  for(const side of [-1,1]){
   const f=along(a,b,side*7.9);
   for(let n=0;n<bays;n++){const t=n/bays,T1=(n+1)/bays,h=ht(t),h1=ht(T1),deep=lane===1?2.45:1.55;
    girder(5,f,t,T1,1.05,h-.21,h1-.21,.29,gun);girder(5,f,t,T1,.84,h-deep,h1-deep,.26,coal);
    const v=n%2===0?h-.53:h-deep+.07,v1=n%2===0?h1-deep+.07:h1-.53;
    girder(5,f,t,T1,.46,v,v1,.27,steel);
    // Riveted diaphragms on the outside of the web; no feet inside the deck width.
    if(!low||n%2===0){const d=Math.min(T1,t+.92/len);girder(5,f,t,d,.97,h-.46,ht(d)-.46,deep-.53,gun);}
   }
  }
  // Narrow lips on the climbing sections are sloped with the true floor at both ends.
  for(let q=1.5;q<len-1;q+=low?5.4:3.9){const t=q/len,g=ht(t),a1=ht(Math.min(1,t+1.6/len));if(Math.abs(a1-g)<.025)continue;
   const f=along(a,b),e=Math.min(1,t+.55/len),h=ht(e);
   // Shallow anti-slip lips remain flush with the sloping deck.
   const lip=delta=>[f(t,-7.3,g+delta),f(e,-7.3,h+delta),f(e,7.3,h+delta),f(t,7.3,g+delta)];
   shell(5,lip(-.046),lip(.039),gun,steel);
  }
 }
 // The artwork shows three pairs of narrow, split-tail rose pennants, hung from
 // transverse beams, not giant floating flags or lit pink panels.
 for(const [u,v,h,w,drop,skew] of [[896,146,3.8,4.7,7.6,4],[1030,138,4.5,4.1,7.9,3],[923,289,5.63,4.6,8.0,3.7]]){
  const b1=[u-w*2.7,v],b2=[u+w*2.7,v];bar(5,'frame',b1,b2,h+.18,.32,.27);
  for(const s of [-1,1]){
   const c=u+s*(w+.55),A=[c-w,v,h],B=[c,v+.95,h-.1],C=[c+w,v,h],D=[c-w,v+skew,h-drop+.23],E=[c,v+skew+1.6,h-drop-.55],F=[c+w,v+skew+.1,h-drop+.45];
   // Center seam and raised creases; two tones instead of a uniform rectangle.
   face(5,[A,B,E,D],s<0?0x69223a:0x76293e);face(5,[B,C,F,E],s<0?0x8e3650:0x963c58);
   const p=(a,y)=>[c+a,v+.65+skew*y,h-drop*y+.04];
   face(5,[p(-1.35,.32),p(.05,.4),p(.03,.54)],0xc89b9c);face(5,[p(.05,.54),p(.19,.395),p(1.47,.31)],0xb98791);
   BUV(5,'frame',c-w*.58,v+.08,h-.02,1.1,.20,1.4);BUV(5,'frame',c+w*.58,v+.08,h-.02,1.1,.20,1.4);
  }
 }
 // Long retaining fins descend into the surveyed cut; staggered shoulders and
 // layered cheeks give actual occlusion without covering the projected molten seam.
 for(const [a,b,width,sg] of [[[858,174],[862,659],6,1],[[875,164],[878,661],4,1],[[990,161],[993,656],6,-1],[[1005,176],[1010,642],4,-1]]){
  const f=along(a,b,sg*width),n=low?8:13;
  for(let j=0;j<n;j++){const t0=j/n+.002,t1=(j+1)/n-.002,y=-7.8-((j*7)%4)*.48;
   const lo=topQuad(f,t0,t1,-1.7*width,1.5*width,-20.4),hi=[f(t0,-.52*width,y-.25),f(t1,-.52*width,y+.23),f(t1,.6*width,y),f(t0,.6*width,y-.15)];
   shell(5,lo,hi,j%4===0?0x433831:0x393136,0x62544e);
   if(j%2===0)rect(5,f,t0,t0+.01,-.72*width,.76*width,y-.65,y+.3,gun,steel);
  }
 }
 const ray=(t,ru,rv,h)=>[1236+Math.cos(t)*ru,378+Math.sin(t)*rv,h];
 const closed=a=>{const [u,v]=ray(a,174,189,0);return !(u<1090&&Math.abs(v-422)<23||u>1370&&Math.abs(v-402)<25||u>1234&&u<1345&&v<208);};
 const sector=(i,a,b,ri,ro,ih,oh,c,top=c)=>{const plane=(r,t,y)=>ray(t,r,r*1.085,y);
  const p=[plane(ri,a,ih),plane(ro,a,oh),plane(ro,b,oh),plane(ri,b,ih)];shell(i,p.map(([u,v,h])=>[u,v,h-.27]),p,c,top);};
 // Sloping face of each visible machinery bay in the annulus. Cold steel tongues,
 // recessed sockets and occasional pink inspection lenses share the existing rim.
 const nr=low?48:64;
 for(let j=0;j<nr;j++){
  const a=(j+.06)*tau/nr,b=(j+.94)*tau/nr,mid=(a+b)*.5;if(!closed(mid))continue;
  const r0=171,r1=181;
  sector(6,a,b,r0,r1,.41,4.13,coal,j%3===0?steel:gun);
  const gap=(b-a)*.13,hl=r=>.46+(r-r0)/(r1-r0)*3.72;
  sector(6,a+gap,b-gap,173,179.6,hl(173)+.11,hl(179.6)+.11,seal,j%5===1?0x31343b:0x262b31);
  for(const t of [a+.018,b-.018])sector(6,t-.0033,t+.0033,171,180.8,.51,4.19,gun,edge);
  const top=(r,h)=>ray(mid,r,r*1.085,h),x=top(176,0);if(j%4===1){const delta=(b-a)*.29,pa=ray(mid-delta,176,191,0),pb=ray(mid+delta,176,191,0);bar(6,'rose',[pa[0],pa[1]],[pb[0],pb[1]],hl(176)+.29,.115,.21);}
  if(j%4===0)sector(6,a+gap,b-gap,167.9,171.3,.12,.43,gun,steel);
 }
 // The arc at foot level is divided into radial metal plates, not an arena-wide
 // tile pattern. Only a narrow annulus is covered, leaving the boss and its landing bare.
 for(let j=0;j<48;j++){const a=j*tau/48,b=(j+1)*tau/48;if(!closed((a+b)*.5))continue;
   const rim=(ri,ro,h,c,g)=>{const p=[ray(a+.004,ri,ri*1.08,h),ray(b-.004,ri,ri*1.08,h),ray(b-.004,ro,ro*1.08,h),ray(a+.004,ro,ro*1.08,h)];face(6,p,c,[1236,378,h-1]);if(g)sector(6,a+.006,b-.006,ro-.53,ro,h+.015,h+.019,gun,brass);};
   rim(155.6,165.2,.088,j%3===0?0x575258:0x504b50,j%3===0);
 }
 // Closed deep-profile buttress shoes and pressure collars at the column foot.
 // Cylinder centre and height are those already registered by mountReactor().
 const pillar=(a,r,y)=>[1289+Math.cos(a)*r/S,175+Math.sin(a)*r/S,y];
 for(let j=0;j<8;j++){
  const a=tau*j/8,b=a+.24,c=a+.605;
  const ring=(r,h,l,k)=>[pillar(b,r,h),pillar(c,r,h),pillar(c,k,l),pillar(b,k,l)];
  shell(6,ring(6.7,.15,.15,9.3),ring(6.5,5.15,.85,9.1),coal,j%2?gun:steel);
 }
 // Split flanges with an actual radial projection and dark inboard channels;
 // the original emitting slots and open top remain visible.
 for(const [y,r] of [[11,8.82],[19.1,8.63],[69.5,8.52],[88.3,8.73]]){
  const N=low?12:18;
  for(let j=0;j<N;j++){const a=tau*(j+.045)/N,b=tau*(j+.955)/N,corners=(a,b,r0,r1,h)=>[pillar(a,r0,h),pillar(a,r1,h),pillar(b,r1,h),pillar(b,r0,h)];
   shell(6,corners(a,b,r-.43,r+.14,y-.42),corners(a,b,r-.37,r+.23,y+.31),gun,j%3?steel:edge);
  }
 }
 // Exit escalator: two continuous stringers, chamfered sill and shallow nosings
 // following exactly the four-metre rise. The standing surface is never replaced.
 const ext=along([1465,402],[1505,402]);
 for(const s of [-1,1]){const f=along([1465,402],[1505,402],s*12.6);
  girder(7,f,0,1,1.49,-.04,3.96,.79,coal);
  girder(7,f,0,1,.59,.19,4.19,.17,edge);
  for(let j=0;j<=4;j++){const t=j/4;rect(7,f,t-.017,t+.017,-1,1,4*t-.27,4*t+.19,gun,steel);}
 }
 for(let j=0;j<19;j++){const t=(j+.37)/19,h=4*t;
  shell(7,topQuad(ext,t,t+.012,-11.2,11.2,h-.055),topQuad(ext,t,t+.012,-11.2,11.2,h+.043),gun,j%5===0?brass:steel);
 }
 // Door pocket and overhead frame, clear between the jambs (camera/player corridor).
 for(const sign of [-1,1]){const v=402+sign*16.5;
  const A=along([1505.5,v],[1510.8,v]);rect(7,A,0,1,-1.9,1.9,3.86,8.68,gun,edge);
  rect(7,A,.12,.44,-2.16,2.16,4.21,6.83,coal,steel);
 }
 BUV(7,'frame',1508.3,402,8.79,6.5,.38,36.9);BUV(7,'dark',1505.8,402,8.57,.82,.22,29.3);
 const mat=new T.MeshStandardMaterial({color:0xffffff,map:m.steel.map,metalness:.34,roughness:.72,vertexColors:true,side:T.DoubleSide});
 let triangles=0,draw=0;data.forEach((g,j)=>{if(!g.idx.length)return;
  const geo=new T.BufferGeometry();for(const [name,arr,size] of [['position',g.p,3],['color',g.col,3],['normal',g.n,3],['uv',g.uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,size));
  geo.setIndex(g.idx);geo.computeBoundingSphere();const ob=new T.Mesh(geo,mat);ob.name=['Passerelles / appuis, pavois et puits','Arène / couronne à cassettes et embase du pilier','Sortie / limons et seuil N2'][j];rooms[j+5].add(ob);
  triangles+=g.idx.length/3;draw++;
 });return {draw,triangles};
}
