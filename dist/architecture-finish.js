// Architectural finish: real joints, plinths, sill rails, mounting plates. All pieces
// attach to an existing opaque wall segment, never bridge an authored door gap.
export function wallFinishPlan(walls,{low=false,style='industrial'}={}){
 const result=[];const add=(role,x,y,z,w,h,d)=>{if([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0)result.push({role,x,y,z,w,h,d});};
 for(const o of walls){
  if(o.kind!=='wall'||/fence|glass|chamber|train|pipes/.test(o.look||'')||o.surface==='glass')continue;
  const along=o.hx>o.hz,len=2*Math.max(o.hx,o.hz),thick=Math.min(o.hx,o.hz),h=o.height,y=o.y||0;
  if(![o.x,o.z,len,thick,h,y].every(Number.isFinite)||len<2.6||h<2.7||thick>.75)continue;
  const count=Math.max(1,Math.ceil(len/(low?8:4.5))),step=len/count;
  const p=(role,u,v,side,w,hh,d)=>add(role,o.x+(along?u:side*(thick+d*.5+.008)),y+v,o.z+(along?side*(thick+d*.5+.008):u),along?w:d,hh,along?d:w);
  for(const side of [-1,1]){
   // Thin wall-mounted components, protrusion < 8 cm; no floor obstacle.
   p('plinth',0,.16,side,len-.24,.22,.028);
   p('rail',0,h-.21,side,len-.24,.085,.036);
   if(style==='metro')p('rail',0,1.08,side,len-.28,.062,.025);
   // Wall-mounted electrical trunking, never across doorway gaps.
   if(style==='industrial'||style==='metro'){
    const v=h-.49,span=len-.36;
    p('trunking',0,v,side,span,.135,.048);
    p('trunkLid',0,v+.046,side,span,.025,.060);
    for(let i=0;i<count;i++){
     const u=-len/2+(i+.5)*step;
     p('trunkClamp',u,v,side,.065,.185,.060);
     if(!low&&i%2===0)p('trunkJoint',u+.18,v,side,.042,.12,.064);
    }
   }
   for(let i=0;i<count;i++){
    const u=-len/2+(i+.5)*step;
    if(i>0)p('seam',u-step/2,h*.5,side,.045,h-.42,.034);
    if(style!=='metro'&&i%2===0){
     const v=Math.min(h-.48,2.3);
     p('plate',u,v,side,.25,.17,.028);
     if(!low){p('bolt',u-.084,v,side,.026,.026,.048);p('bolt',u+.084,v,side,.026,.026,.048);}
    }
    if(style==='weathered'&&!low&&i%3===1){
     p('patina',u+.31,h*.61,side,.12,h*.28,.009);
    }
   }
  }
 }
 return result;
}
export function installWallFinish(T,root,walls,{low=false,style='industrial',materials={}}={}){
 const plan=wallFinishPlan(walls,{low,style}),groups=new Map();
 const palette={plinth:materials.dark,rail:materials.steel,seam:materials.dark,plate:materials.plate||materials.steel,bolt:materials.dark,patina:materials.rust||materials.dark,trunking:materials.dark,trunkLid:materials.steel,trunkClamp:materials.plate||materials.steel,trunkJoint:materials.steel};
 const geo=new T.BoxGeometry(1,1,1),pose=new T.Object3D();let instances=0,batches=0;
 for(const p of plan){const mat=palette[p.role];if(!mat?.isMaterial)continue;if(!groups.has(mat))groups.set(mat,[]);groups.get(mat).push(p);}
 for(const [mat,list] of groups){
  const mesh=new T.InstancedMesh(geo,mat,list.length);mesh.name='Architecture / '+style+' / '+batches;
  list.forEach((p,i)=>{pose.position.set(p.x,p.y,p.z);pose.scale.set(p.w,p.h,p.d);pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);});
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.castShadow=false;mesh.receiveShadow=true;mesh.userData.noWorldShadow=true;root.add(mesh);instances+=list.length;batches++;
 }
 if(!batches)geo.dispose();
 return {instances,batches};
}
