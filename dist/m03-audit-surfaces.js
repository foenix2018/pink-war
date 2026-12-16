import {Box3,Vector3,Float32BufferAttribute,SRGBColorSpace,RepeatWrapping,LinearMipmapLinearFilter,LinearFilter} from './vendor/three.module.min.js';

const rules=[
 ['avenue','Plaque béton fumé','audit-beton-coffre',1.80,.77],
 ['avenue','Façade pierre sombre','audit-pierre',1.74,.81],
 ['avenue','Enduit minéral froid','audit-enduit',1.81,.83],
 ['avenue','Trottoir béton gris','audit-trottoir',2.24,.81],
 ['annexe','Annexe / plâtre minéral blanc','audit-platre',1.38,.83],
 ['annexe','Annexe / plinthe protections murales','audit-plinthe',1.71,.71],
 ['atelier','Atelier / béton mural hydrofugé','audit-atelier-beton',1.83,.82],
 ['atelier','Atelier / tôle galvanisée sombre','audit-atelier-zinc',1.67,.54],
 ['depot','Dépôt / voile béton strié','audit-depot-voile',1.89,.83],
 ['depot','Dépôt / béton taloché gris','audit-depot-dalle',1,.84,true],
];
export const auditSurfaceFiles=Object.freeze(Object.fromEntries(rules.map(r=>[r[2],r[2]+'.webp'])));
export const depotAuditUV=(x,z)=>[(x-10.83)/28.96,(z+38.10)/12];

export function applyM03AuditSurfaces(roots,textures){
 const stats={families:new Set(),floorMeshes:0};
 for(const [name,tex] of Object.entries(textures)){
  if(!name.startsWith('audit-')||!tex)continue;
  tex.flipY=false;tex.colorSpace=SRGBColorSpace;
  tex.minFilter=LinearMipmapLinearFilter;tex.magFilter=LinearFilter;tex.anisotropy=4;
  if(name==='audit-depot-dalle')tex.channel=1;
  else tex.wrapS=tex.wrapT=RepeatWrapping;
  tex.needsUpdate=true;
 }
 const world=new Vector3(),box=new Box3(),size=new Vector3();
 for(const [key,name,id,gain,rough,floorOnly=false] of rules){
  const root=roots[key],tex=textures[id],seen=new Set();
  if(!tex||!root)continue;
  root.updateMatrixWorld(true);
  root.traverse(o=>{
   if(!o.isMesh)return;
   const mats=Array.isArray(o.material)?o.material:[o.material];
   for(let i=0;i<mats.length;i++){
    let m=mats[i];
    if(m?.name!==name)continue; // do not touch clear glass, markings, water or moving objects
    if(floorOnly){
     const g=o.geometry,ps=g.getAttribute('position');
     if(!ps)return;
     g.computeBoundingBox();box.copy(g.boundingBox).applyMatrix4(o.matrixWorld);box.getSize(size);
     if(size.x<20||size.z<9||box.max.y>.24)continue;
     // This broad floor can share its original material. Clone just this slot.
     m=m.clone();
     if(Array.isArray(o.material))o.material=o.material.map((old,j)=>j===i?m:old);
     else o.material=m;
     const uv=new Float32Array(ps.count*2);
     for(let j=0;j<ps.count;j++){
      world.fromBufferAttribute(ps,j).applyMatrix4(o.matrixWorld);
      const [u,v]=depotAuditUV(world.x,world.z);
      uv[j*2]=u;uv[j*2+1]=v;
     }
     g.setAttribute('uv1',new Float32BufferAttribute(uv,2));
     m.color.setRGB(.48,.52,.56);
     m.metalness=0;
     stats.floorMeshes++;
    }
    if(seen.has(m))continue;seen.add(m);
    m.map=tex;
    if(!floorOnly)m.color.multiplyScalar(gain);
    m.roughness=Math.max(rough,m.roughness);
    m.needsUpdate=true;
    stats.families.add(id);
   }
  });
 }
 return {families:[...stats.families],floorMeshes:stats.floorMeshes};
}

// Janus panels already have geometric seams; only tone down the polished
// streaks and reuse the warehouse's zinc grade on this one floor.
export function finishM03AuditWorkshopDeck(group,texture){
 if(!group||!texture)return;
 for(const mesh of group.children){
  const m=mesh.material;
  if(m?.name!=='JANUS / inox gris microbrossé')continue;
  m.map=texture;
  m.color.multiplyScalar(1.59);
  m.roughness=.85;
  m.roughnessMap=null;
  m.envMapIntensity*=.66;
  m.normalScale?.set(.24,.38);
  m.needsUpdate=true;
 }
}
