// N14 original factory layout maps every historical room site to an authored PWM.
// Count real triangle centroids inside the actual replacement collision boxes.
// No change to source transforms, collider geometry, mission or movement.
const specs={
 's14-access-0-furn':['Annexe / screening','m14-final-screening-'],
 's14-admin-0-furn':['Annexe / register','m14-final-register-'],
 's14-admin-1-furn':['M14 / Bureau de permanence','s14-admin-1-furn-part-'],
 's14-lab-0-furn':['Recherche / optics','s14-lab-0-furn-part-'],
 's14-lab-1-furn':['Recherche / samples','s14-lab-1-furn-part-'],
 's14-data-0-furn':['M14 / conservation des Archives','m14-conservation-'],
 's14-data-1-furn':['Annexe / index','m14-final-index-'],
 's14-locks-0-furn':['M14 / distribution optique','m14-fibre-'],
 's14-locks-1-furn':['M14 / Supervision / calcul','m14-compute-'],
 's14-pink-0-furn':['M14 / Supervision optique PINK','s14-pink-0-furn-part-'],
 's14-arena-0-furn':['Annexe / aid','m14-final-aid-'],
 's14-transfer-0-furn':['M14 / Transmissions AEGIS','m14-radio-'],
 's14-transfer-1-furn':['M14 / Coordination AEGIS','m14-briefing-'],
 's14-evac-0-furn':['Annexe / evac','m14-final-evac-']
};
export function auditN14Authored(T,root,L,plan,auditRenderedArchitecture){
 root.updateMatrixWorld(true);
 const report=auditRenderedArchitecture(T,root,[...L.WALLS,...plan.walls],[]),rows=[],obstacles=L.buildCollisions();
 const vec=[new T.Vector3(),new T.Vector3(),new T.Vector3()],centroid=new T.Vector3(),instance=new T.Matrix4(),matrix=new T.Matrix4();
 for(const f of plan.furniture){const [name,prefix]=specs[f.id]||[],group=name&&root.getObjectByName(name),colliders=obstacles.filter(c=>c.id?.startsWith(prefix));
  let triangles=0,inside=0,parts=0;
  if(group&&colliders.length)group.traverse(o=>{
   if(!o.isMesh||o.geometry?.type==='PlaneGeometry'||/ombre|écran/i.test(o.name||'')||!o.geometry?.attributes.position)return;
   for(let p=o;p;p=p.parent)if(!p.visible)return;
   const mats=Array.isArray(o.material)?o.material:[o.material];if(mats.every(m=>!m||m.transparent))return;
   const g=o.geometry,idx=g.index,a=g.attributes.position,n=idx?.count||a.count;parts++;
   for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
    matrix.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(j,instance);matrix.multiply(instance);}
    for(let i=0;i<n;i+=3){for(let k=0;k<3;k++)vec[k].fromBufferAttribute(a,idx?idx.getX(i+k):i+k).applyMatrix4(matrix);
     centroid.copy(vec[0]).add(vec[1]).add(vec[2]).multiplyScalar(1/3);triangles++;
     if(colliders.some(c=>Math.abs(centroid.x-c.x)<=(c.hx??0)+.025&&Math.abs(centroid.z-c.z)<=(c.hz??0)+.025&&centroid.y>=(c.y??0)-.025&&centroid.y<=(c.y??0)+(c.height??0)+.025))inside++;
    }
   }
  });
  rows.push({id:f.id,model:name,colliders:colliders.length,parts,triangles,inside,passed:triangles>=8&&inside>=8});
 }
 report.authoredFurniture=rows;report.emptyFurniture=rows.filter(r=>!r.passed).map(r=>r.id);report.passed=report.missingWalls.length===0&&report.emptyFurniture.length===0;return report;
}
