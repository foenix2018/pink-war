// Recycle the visible bolt shells, not the simulation projectiles or their hits.
export function makeM06ProjectileMeshes({T,scene,geometry,materials,capacity=48}){
 const active=new Map(),ids=new Set(),available=[];
 let created=0,reused=0;
 function release(mesh){
  scene.remove(mesh);
  if(available.length<capacity)available.push(mesh);
 }
 return {
  sync(bullets){
   ids.clear();
   for(const bullet of bullets)ids.add(bullet.id);
   for(const [id,mesh] of active)if(!ids.has(id)){release(mesh);active.delete(id);}
   for(const bullet of bullets){
    let mesh=active.get(bullet.id);
    if(!mesh){
     const material=bullet.hostile?materials.hostile:materials.friendly;
     mesh=available.pop();
     if(mesh){mesh.material=material;reused++;}
     else{mesh=new T.Mesh(geometry,material);created++;}
     mesh.position.set(bullet.x,bullet.y,bullet.z);
     active.set(bullet.id,mesh);
     scene.add(mesh);
    }else mesh.position.set(bullet.x,bullet.y,bullet.z);
   }
  },
  clear(){
   for(const mesh of active.values())release(mesh);
   active.clear();ids.clear();
  },
  stats:()=>({created,reused,active:active.size,reserved:available.length})
 };
}
