// The N18 wallpaper's elevated control room, held against the northern
// masonry. It is not a second gameplay level; clearance and door stay open.
const smooth=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const contour=[[0,0],[.98,0],[1,.29],[.92,.71],[.63,1],[.22,.91],[0,.49]];
export function m18ObservatoryPlan(r){
 if(r.id!=='sector-5')return null;
 const x=r.x+5.33,z=r.z-r.d/2+.24,y=r.height;
 const levels=[[3.54,.12,10.32,2.88],[4.12,-.04,11.57,4.59],
  [4.51,-.08,11.70,4.73],[6.81,.04,11.54,4.48],[7.38,.22,10.95,3.98],[7.56,.31,10.48,3.63]];
 const section=levels.map(([h,dx,w,d])=>contour.map(([u,v])=>[x+dx+u*w,y+h,z+v*d]));
 return {section,room:r};
}
export function attachM18LabObservatory(T,root,room,mats){
 const plan=room?m18ObservatoryPlan(room):null;
 if(!plan)return {stats:{rooms:0,panes:0,triangles:0},dispose(){}};
 const buckets=new Map(),parts=[],owned=[];
 const tri=(k,...p)=>{if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(...p.flat());};
 const quad=(k,a,b,c,d)=>{tri(k,a,b,c);tri(k,a,c,d);};
 const S=plan.section;
 let panes=0;
 for(let i=1;i<S.length;i++)for(let j=0;j<contour.length;j++){
  const n=(j+1)%contour.length,a=S[i-1][j],b=S[i-1][n],c=S[i][n],d=S[i][j];
  if(i!==3||j===0||j===1){quad(i===1?'underside':i===2||i===4?'edge':'body',a,d,c,b);continue;}
  const loc=(u,v)=>smooth(smooth(a,b,u),smooth(d,c,u),v);
  const dist=Math.hypot(a[0]-b[0],a[2]-b[2]),nX=(b[2]-a[2])/dist,nZ=-(b[0]-a[0])/dist;
  const at=(u,v,p=0)=>{const a=loc(u,v);return [a[0]+nX*p,a[1],a[2]+nZ*p];};
  const cells=dist>4?3:dist>2?2:1;
  for(let k=0;k<cells;k++){
   const L=k/cells,R=(k+1)/cells,l=L+.072/cells,r=R-.072/cells;
   const f0=at(l,.11),f1=at(r,.11),f2=at(r,.91),f3=at(l,.91);
   const p0=at(l,.11,-.14),p1=at(r,.11,-.14),p2=at(r,.91,-.14),p3=at(l,.91,-.14);
   quad('edge',at(L,0),at(L,.11),at(R,.11),at(R,0));
   quad('edge',at(L,.91),at(L,1),at(R,1),at(R,.91));
   quad('body',at(L,.11),at(L,.91),f3,f0);quad('body',f1,f2,at(R,.91),at(R,.11));
   quad('edge',f0,p0,p3,f3);quad('edge',f1,f2,p2,p1);
   quad('edge',f0,f1,p1,p0);quad('body',f3,p3,p2,f2);
   quad('pane',p0,p3,p2,p1);
   // Lit consoles sit behind the glazing, not on it. Planes face out
   // from inside; matte hoods mask the top of each dashboard.
   if(j===3||j===4||j===5){
    const l0=l+(r-l)*.17,r0=r-(r-l)*.17;
    quad('underside',at(l0,.19,-.61),at(l0,.44,-.68),at(r0,.44,-.68),at(r0,.19,-.61));
    quad(k%2?'pink':'blue',at(l0,.29,-.603),at(l0,.36,-.626),at(r0,.36,-.626),at(r0,.29,-.603));
   }
   panes++;
  }
 }
 // Two tapered brackets are visibly seated in the wall and flanged
 // into the observation room's floor, entirely above standing height.
 const {x:ox,z:oz,height:oy,d:od}=plan.room;
 for(const [x,reach] of [[ox+7.13,2.14],[ox+13.63,2.46]]){
  const z=oz-od/2,ring=(Y,Z,W,L)=>[[x-W,oy+Y,z+Z],[x+W,oy+Y,z+Z],[x+W,oy+Y,z+Z+L],[x-W,oy+Y,z+Z+L]];
  const sections=[ring(2.84,.18,.40,.39),ring(3.12,.47,.29,.88),ring(3.69,.75,.22,reach)];
  for(let i=1;i<sections.length;i++)for(let j=0;j<4;j++){
   const k=(j+1)%4;quad(j===1||j===3?'edge':'body',sections[i-1][j],sections[i][j],sections[i][k],sections[i-1][k]);
  }
 }
 for(const i of [0,S.length-1]){
  const R=S[i],a=R[0];for(let j=1;j<R.length-1;j++){
   if(i===0)tri('underside',a,R[j],R[j+1]);else tri('body',a,R[j+1],R[j]);
  }
 }
 const pane=new T.MeshPhysicalMaterial({color:0x86b9c9,roughness:.27,metalness:.06,transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide});
 const solid=(color,emissive,emissiveIntensity)=>new T.MeshStandardMaterial({color,roughness:.66,metalness:.13,emissive,emissiveIntensity});
 const material={pane,underside:solid(0x424e5b,0x263344,.16),body:solid(0x778490,0x283e54,.27),edge:solid(0x49596c,0x2a4666,.26),pink:mats.pink,blue:mats.blue};
 owned.push(material.pane,material.underside,material.body,material.edge);
 for(const [key,p] of buckets){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[(p[i]+p[i+2])*.34,p[i+1]*.43]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,material[key]);
  o.name='M18 / coursive de supervision / '+key;o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);parts.push(o);
 }
 return {stats:{rooms:1,panes,brackets:2,triangles:[...buckets.values()].reduce((s,p)=>s+p.length/9,0),batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}for(const m of owned)m.dispose();}};
}
