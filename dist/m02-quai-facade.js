const bounds=(v,a,b)=>Math.max(a,Math.min(v,b));
export function m02DockFront(rooms,doors,walls){
 const dock=rooms.find(r=>r.id==='quai'),gate=doors.find(d=>d.id==='convoi');
 if(!dock||!gate)return [];
 const north=walls.find(w=>w.kind==='wall'&&w.look==='helix'&&Math.abs(w.z-dock.z2)<.01&&
  w.x-w.hx<=dock.x1+.01&&w.x+w.hx>=dock.x2-.01);
 const flank=walls.filter(w=>w.kind==='wall'&&w.look==='helix'&&Math.abs(w.x-gate.fixed)<.01);
 const side=sign=>flank.find(w=>sign*(w.z-gate.centre)>=gate.width/2);
 const left=side(-1),right=side(1);
 if(!north||!left||!right)return [];
 const rim=gate.fixed+left.hx, n=north.z+north.hz;
 // Author the shapes then reflect them into the bay. The original street
 // buildings cover the outer wall, so this equipment serves the playable loading lane.
 const main={name:'N02 / Quai / auvent de passage',faces:[]};
 const show=(a,b,c,d,material)=>main.faces.push({pts:[a,b,c,d],material});
 const L=gate.centre-gate.width/2,R=gate.centre+gate.width/2,H=gate.height+1.40;
 // The keel and portal apron stay above the fully opened gate.
 const bars=[[-.01,H+.64],[.58,H+.54],[1.14,H+.12],[1.085,H],[.54,H+.30],[-.01,H+.39]];
 const A=bars.map(([x,y])=>[rim+x,y,L-.36]),B=bars.map(([x,y])=>[rim+x,y,R+.42]);
 for(let i=0;i<bars.length;i++){const j=(i+1)%bars.length;show(A[i],B[i],B[j],A[j],i===2?'helixRed':'plate');}
 main.faces.push({pts:A,material:'steel'},{pts:B.toReversed(),material:'steel'});
 // Side consoles start above walkable headroom; sloped plates return
 // to the actual uninterrupted end-wall segments.
 for(const [w,side] of [[left,-1],[right,1]]){
  const edge=gate.centre+side*(gate.width/2+.24);
  const a=bounds(edge-side*.10,w.z-w.hz+.08,w.z+w.hz-.08);
  const b=bounds(edge+side*(side>0?1.32:1.04),w.z-w.hz+.10,w.z+w.hz-.10);
  const [z1,z2]=[Math.min(a,b),Math.max(a,b)];
  const brace=[[rim-.015,H-.04],[rim+.92,H-.01],[rim+.44,H-1.10],[rim+.13,H-2.65],[rim-.015,H-2.87]];
  const p=brace.map(([x,y])=>[x,y,z1]),q=brace.map(([x,y])=>[x,y,z2]);
  for(let i=0;i<p.length;i++){const j=(i+1)%p.length;show(p[i],q[i],q[j],p[j],i===1?'plate':'steel');}
  main.faces.push({pts:p,material:'plate'},{pts:q.toReversed(),material:'plate'});
 }
 const fascia={name:'N02 / Quai / carénages de la halle',faces:[]};
 // Four separate upper wall casings leave the full lower wall and
 // its original structural corner unmodified. End returns anchor to the wall.
 for(const [i,t] of [.16,.36,.56,.75].entries()){
  const x=dock.x1+(dock.x2-dock.x1)*t,w=i%2?2.45:2.13,h=[1.54,1.35,1.50,1.18][i],head=i===3?7.62:7.23;
  const a=[[-w,0,0],[-w+.43,.20,.43],[w-.28,.12,.43],[w,0,0]].map(([u,y,d])=>[x+u,head+y,n+d-.01]);
  const b=[[-w,0,0],[-w+.65,-.26,.51],[w-.95,-.15,.51],[w,0,0]].map(([u,y,d])=>[x+u,head-h+y,n+d-.01]);
  for(const j of [0,2])fascia.faces.push({pts:[a[j],b[j],b[j+1],a[j+1]],material:'steel'});
  for(const [p,flip] of [[a,false],[b,true]]){
   const f=[p[0],p[1],p[2],p[3]];
   fascia.faces.push({pts:flip?f.reverse():f,material:'plate'});
  }
  // The actual grille has separate open slats. A return recessed toward
  // the existing wall darkens the reveal; there is no painted window.
  const pan=[a[1],b[1],b[2],a[2]];
  const recess=pan.map(([x,y,z])=>[x,y,z-.33]);
  fascia.faces.push({pts:recess,material:'helixBlack'});
  const lerp=(p,q,t)=>p.map((v,k)=>v+(q[k]-v)*t);
  for(let j=1;j<=4;j++){
   const t=j/5,l=lerp(a[1],b[1],t),r=lerp(a[2],b[2],t);
   const v=([x,y,z],dy,dz)=>[x,y+dy,z+dz];
   fascia.faces.push({pts:[v(l,.055,-.052),v(l,-.05,-.005),v(r,-.05,-.005),v(r,.055,-.052)],material:'plate'});
  }
 }
 for(const f of main.faces)f.pts=f.pts.map(([x,y,z])=>[gate.fixed*2-x,y,z]).reverse();
 for(const f of fascia.faces)f.pts=f.pts.map(([x,y,z])=>[x,y,dock.z2*2-z]).reverse();
 return [main,fascia];
}
export function attachM02DockFront(T,rooms,doors,walls,{M,add}){
 const parts=m02DockFront(rooms,doors,walls);let triangles=0,batches=0;
 for(const {name,faces} of parts)for(const tag of new Set(faces.map(f=>f.material))){
  const p=[],uv=[];
  for(const {pts} of faces.filter(f=>f.material===tag)){
   let indices;
   if(pts.length>4){
    // End returns are concave. Keep the requested winding after ear clipping.
    const flat=pts.map(([x,y])=>new T.Vector2(x,y));
    const cw=T.ShapeUtils.isClockWise(flat);
    indices=T.ShapeUtils.triangulateShape(flat,[]);
    for(const t of indices)if(T.ShapeUtils.isClockWise(t.map(i=>flat[i]))!==cw)t.reverse();
   }else indices=[[0,1,2],[0,2,3]];
   for(const tri of indices)for(const i of tri){
    const v=pts[i];p.push(...v);uv.push((v[0]+v[2])/2,v[1]/2);
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();g.computeBoundingSphere();
  const o=new T.Mesh(g,M[tag]);o.name=name;o.receiveShadow=true;o.userData.noWorldShadow=true;add(o);triangles+=p.length/9;batches++;
 }
 return {parts:parts.length,triangles,batches};
}
