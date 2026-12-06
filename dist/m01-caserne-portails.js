const profiles=Object.freeze({
 service:Object.freeze({
   name:'Entrée de service / pierre et zinc',
   leg:.20,material:'concrete',skin:'paintedMetal',
   lintel:[[0,.46],[.24,.45],[.66,.318],[.66,.245],[.25,.34],[0,.355]]
 }),
 portail:Object.freeze({
   name:'Hangar / cadre en tôle emboutie',
   leg:.29,material:'red',skin:'red',
   lintel:[[0,.386],[.24,.376],[.66,.185],[.72,.129],[.69,.053],[.24,.246],[0,.259]]
 })
});

// Cross section relative to the outward wall face and to the actual opening head.
// The legs remain outside the opening and only project 17 cm beyond the brick.
export function casernePortals(doors,walls){
 return Object.entries(profiles).flatMap(([id,style])=>{
  const door=doors.find(d=>d.id===id);
  if(!door)return [];
  const {axis,fixed,centre,width,height}=door;
  const wall=walls.find(w=>w.kind==='wall'&&w.look==='facade'&&
   Math.abs((axis==='x'?w.z:w.x)-fixed)<.02&&(axis==='x'?w.hx>w.hz:w.hz>w.hx));
  if(!wall)return [];
  const outside=axis==='x'?-1:1,depth=axis==='x'?wall.hz:wall.hx;
  const face=fixed+outside*depth;
  const at=(u,y,v)=>axis==='x'?[centre+u,y,face+outside*v]:[face+outside*v,y,centre+u];
  const half=width/2,panels=[];
  function run(profile,l,r,material,endMaterial){
   const a=profile.map(([v,y])=>at(l,height+y,v)),b=profile.map(([v,y])=>at(r,height+y,v));
   for(let i=0;i<profile.length;i++){
    const j=(i+1)%profile.length;
    // The local (span, height, depth) basis is consistently outward-facing on both doors.
    panels.push({pts:[a[i],b[i],b[j],a[j]],material});
   }
   panels.push({pts:a,section:profile,material:endMaterial},{pts:b,section:profile,reverse:true,material:endMaterial});
  }
  run(style.lintel,-half-style.leg,half+style.leg,style.skin,'steel');
  for(const s of [-1,1]){
   const u=s*(half+.014),v=s*(half+style.leg-.014);
   const top=id==='service'?.51:.32;
   const z=[[0,-height],[.16,-height],[.17,-height+.31],[.117,-height+.51],[.117,top-.12],[0,top]];
   run(z,Math.min(u,v),Math.max(u,v),style.material,style.material);
  }
  return [{id,name:style.name,panels}];
 });
}
export function attachM01CasernePortals(T,doors,walls,{M,add}){
 const portals=casernePortals(doors,walls),stats={portals:portals.length,triangles:0,batches:0};
 for(const portal of portals){
  for(const mat of new Set(portal.panels.map(p=>p.material))){
   const pos=[],uv=[];
   for(const {pts,section,reverse} of portal.panels.filter(p=>p.material===mat)){
    const index=section?T.ShapeUtils.triangulateShape(section.map(p=>new T.Vector2(...p)),[]):[[0,1,2],[0,2,3]];
    for(const tri of index){
     if(section){
      const [a,b,c]=tri.map(i=>section[i]);
      const ccw=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0;
      if(ccw!==Boolean(reverse))tri.reverse();
     }
     for(const i of tri){const p=pts[i];pos.push(...p);uv.push((p[0]+p[2])/.92,p[1]/.92);}
    }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.computeVertexNormals();g.computeBoundingSphere();
   const o=new T.Mesh(g,M[mat]);o.name='N01 / Caserne 07 / '+portal.name;
   o.receiveShadow=true;o.userData.noWorldShadow=true;o.userData.portalId=portal.id;add(o);
   stats.triangles+=pos.length/9;stats.batches++;
  }
 }
 return stats;
}
