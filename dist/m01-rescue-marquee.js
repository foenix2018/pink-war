// The folded front of the Vesper rescue annex follows the opening found in
// chapter-01.webp. It is supported above head height, not an add-on room.
export function planM01RescueMarquee(parts){
 const header=parts.find(p=>p.id==='annex-service-lintel'),sides=parts.filter(p=>/^annex-west-/.test(p.id));
 if(!header||sides.length!==2)return null;
 const x=header.x+header.w/2-.035,z=header.z;
 const u=[[-7.16,.85,4.35],[-6.50,2.1,4.43],[-4.86,3.54,4.48],[-2.25,4.05,4.54],[.58,4.01,4.36],[3.85,3.59,4.30],[5.98,2.48,4.40],[7.24,1.20,4.46]];
 const rows=u.map(([dz,reach,h],i)=>({z:z+dz,x,reach,h,peak:h+(i>1&&i<6?.54:.17)}));
 return {header,sides,rows,foot:[4,0,1.8].map(o=>z+o),x};
}
export function attachM01RescueMarquee(T,p,mats,mesh){
 if(!p)return {roofs:0,triangles:0};
 const b=new Map();
 function face(m,points,n){
  if(!b.has(m))b.set(m,{p:[],uv:[]});const batch=b.get(m);
  const a=new T.Vector3(...points[0]),u=new T.Vector3(...points[1]).sub(a),v=new T.Vector3(...points[2]).sub(a);
  if(u.cross(v).dot(new T.Vector3(...n))<0)points=points.slice().reverse();
  for(let i=1;i<points.length-1;i++)for(const [x,y,z] of [points[0],points[i],points[i+1]]){batch.p.push(x,y,z);batch.uv.push((z+x*.54)*.64,(y+x*.34)*.63);}
 }
 const skin=(r,s)=>[r.x+r.reach*s,s===0?5.15:s===.57?r.peak:r.h,r.z];
 const inner=(r,s)=>[r.x+r.reach*s,s===0?4.83:s===.57?r.peak-.26:r.h-.38,r.z];
 for(let i=1;i<p.rows.length;i++){
  const a=p.rows[i-1],z=p.rows[i],r=i===5?mats.roof:mats.metal;
  for(const [u,v] of [[0,.57],[.57,1]]){
   face(r,[skin(a,u),skin(a,v),skin(z,v),skin(z,u)],[0,1,0]);
   face(mats.dark,[inner(a,u),inner(z,u),inner(z,v),inner(a,v)],[0,-1,0]);
  }
  face(i===1||i===7?mats.edge:mats.metal,[skin(a,1),skin(z,1),inner(z,1),inner(a,1)],[1,0,0]);
  const along=(f,t,h)=>{const a=skin(p.rows[i-1],f),z=skin(p.rows[i],f);return a.map((v,k)=>(v+(z[k]-v)*t)+(k===1?h:0))};
  // Scatter dented standing seams and recessed emergency lamps, no extra lights.
  face(mats.edge,[along(.04,.04,.019),along(.97,.04,.019),along(.97,.075,.019),along(.04,.075,.019)],[0,1,0]);
  if(i>=2&&i<=6)face(mats.signal,[along(.82,.19,-.416),along(.82,.81,-.416),along(.87,.81,-.419),along(.87,.19,-.419)],[0,-1,0]);
 }
 for(const i of [0,p.rows.length-1]){
  const r=p.rows[i];for(const [u,v] of [[0,.57],[.57,1]])face(mats.edge,[skin(r,u),skin(r,v),inner(r,v),inner(r,u)],[0,0,i===0?-1:1]);
 }
 // The moment plates are concealed in the wall-to-shell junction. Keep them
 // within 18 cm of the wall and above the utility pipe crossing the facade.
 for(const z of p.foot){
  const A=[p.x-.045,4.78,z], B=[p.x+.18,4.84,z], C=[p.x+.16,5.04,z], D=[p.x-.045,5.06,z];
  const off=(a,d)=>[a[0],a[1],a[2]+d];
  for(const side of [-1,1])face(mats.edge,[A,B,C,D].map(a=>off(a,.14*side)),[0,0,side]);
  face(mats.dark,[off(A,-.14),off(A,.14),off(B,.14),off(B,-.14)],[0,-1,0]);
  face(mats.metal,[off(B,-.14),off(B,.14),off(C,.14),off(C,-.14)],[1,1,0]);
 }
 let triangles=0;
 for(const [m,o] of b){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(o.uv,2));g.computeVertexNormals();mesh(g,m);triangles+=o.p.length/9;
 }
 return {roofs:1,triangles,braces:p.foot.length};
}
