import {loadStoneFootings} from './m20-stone-footings.js?v=blender-soubassements-1';
import {loadM20FacadeSkins} from './m20-facades-blender.js?v=blender-facades-droites-1';
const finishes={bunker:0x44494e,aegis:0x535b60,steel:0x666d74,dark:0x383c44,bluePanel:0x4b5560};
const themes={
 '1':{normal:[0,1],panels:[[0,.012],[.07,.33],[.25,.60],[.52,.62],[.80,.42],[1,.012]],coats:['bunker','aegis','steel'],name:'galerie de séparation'},
 '2':{normal:[-1,0],panels:[[0,.012],[.12,.42],[.25,.67],[.52,.28],[.82,.15],[1,.012]],coats:['dark','steel','bluePanel'],name:'relais de secours'},
 '5':{normal:[0,-1],panels:[[0,.012],[.12,.24],[.32,.41],[.58,.65],[.85,.72],[1,.012]],coats:['bunker','aegis','steel'],name:'salle de veille'}
};
export function planM20WatchFacades(walls,rooms){
 return rooms.flatMap(room=>{
  const spec=themes[room.id.split('-')[1]];if(!spec)return [];
  const [nx,nz]=spec.normal;
  return walls.filter(w=>Math.abs((w.x-room.x)*nx+(w.z-room.z)*nz-(nx?room.w:room.d)/2)<.01&&Math.abs((w.x-room.x)*nz-(w.z-room.z)*nx)<(nx?room.d:room.w)/2).map(w=>{
   const length=nz?w.w:w.d;
   const at=(u,h,z)=>[w.x+nz*length*(u-.5)+nx*z,w.y+h,w.z-nx*length*(u-.5)+nz*z];
   return {w,room,at,length,...spec};
  });
 });
}
export function attachM20WatchFacades(T,root,walls,rooms,mats,loader=null){
 const plans=planM20WatchFacades(walls,rooms),batches=new Map(),parts=[],owned=[],outerSide=new Map();
 function quad(key,a,b,c,d){if(!batches.has(key))batches.set(key,[]);batches.get(key).push(...a,...b,...c,...a,...c,...d);}
 for(const p of plans){
  outerSide.set(p.w.id,p.normal[0]||p.normal[1]);
  const rows=[[.25,.03],[1.91,.042],[2.95,.28],[3.77,.76],[4.57,1],[5.95,.69],[6.68,.01]];
  const pt=([u],[y])=>p.at(.018+u*.964,y,.235);
  for(let i=1;i<p.panels.length;i++)for(let j=1;j<rows.length;j++){
   const a=p.panels[i-1],b=p.panels[i],c=rows[j-1],d=rows[j];
   quad(p.coats[j===2||j===5?2:j<=2?0:1],pt(a,c),pt(b,c),pt(b,d),pt(a,d));
  }
 }
 for(const [key,p] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[(p[i]+p[i+2])*.41,p[i+1]*.43]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const color=finishes[key],m=new T.MeshStandardMaterial({color,roughness:.74,metalness:.065,emissive:color,emissiveIntensity:.065,normalMap:mats[key]?.normalMap,normalScale:new T.Vector2(.19,.19)});
  owned.push(m);const o=new T.Mesh(g,m);
  o.name='M20 / parements de l’approche et de la veille';o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);parts.push(o);
 }
 const kit=loader?loadM20FacadeSkins(T,root,plans,parts,loader):null;
 const footings=loader?loadStoneFootings(T,root,plans,loader):null;
 return {ready:Promise.all([kit?.ready,footings?.ready]),footings:()=>footings?.count()??0,loaded:()=>!!kit?.loaded(),outerSide,stats:{walls:plans.length,triangles:[...batches.values()].reduce((s,p)=>s+p.length/9,0),batches:parts.length},dispose(){kit?.dispose();footings?.dispose();for(const o of parts){o.removeFromParent();o.geometry.dispose();}for(const m of owned)m.dispose();}};
}
