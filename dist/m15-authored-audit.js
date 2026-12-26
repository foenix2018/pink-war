import {OBSERVATION_WALL,observationWindow} from './m15-observation-window.js';
import {isAlpineWindow} from './m15-alpine-posts.js';
// Correctly audit the original intended glazed openings and real authored
// furniture, instead of treating both as missing legacy opaque primitives.
export function auditN15Authored(T,root,L,plan,roomPlans,archiveStats,worldCollisions,auditRenderedArchitecture){
 root.updateMatrixWorld(true);
 const allWalls=[...L.WALLS,...plan.walls],glazed=allWalls.filter(w=>w.id===OBSERVATION_WALL||isAlpineWindow(w)),dressed=new Set(roomPlans.map(f=>f.id));
 const report=auditRenderedArchitecture(T,root,allWalls.filter(w=>!glazed.includes(w)),plan.furniture.filter(f=>!dressed.has(f.id)));
 const panes=[];
 root.traverse(o=>{if(!o.isMesh||!['PINK / baie d’observation renforcée','Abri alpin / vitrage renforcé'].includes(o.name))return;for(let p=o;p;p=p.parent)if(!p.visible)return;if(!o.material?.transparent||!o.geometry?.attributes.position)return;const b=new T.Box3().setFromObject(o);panes.push({name:o.name,b});});
 const glassRows=glazed.map(w=>{
  const bounds=new T.Box3(new T.Vector3(w.x-w.w/2-.06,w.y-.06,w.z-w.d/2-.06),new T.Vector3(w.x+w.w/2+.06,w.y+w.h+.06,w.z+w.d/2+.06));
  const name=w.id===OBSERVATION_WALL?'PINK / baie d’observation renforcée':'Abri alpin / vitrage renforcé',expected=w.id===OBSERVATION_WALL?observationWindow(w).paneWidths.length:2;
  const found=panes.filter(a=>a.name===name&&a.b.intersectsBox(bounds)).length;
  return {id:w.id,expected,found,passed:found>=expected};
 });
 const furnitureRoot=root.getObjectByName('PINK / Mobilier des annexes'),vec=[new T.Vector3(),new T.Vector3(),new T.Vector3()],centroid=new T.Vector3(),rows=[];
 for(const p of roomPlans){
  const colliders=worldCollisions.filter(c=>c.id?.startsWith(p.id+'-part-')||c.id===p.id);
  const object=furnitureRoot?.children.find(o=>o.isGroup&&Math.abs(o.position.x-p.x)<1e-5&&Math.abs(o.position.y-p.y)<1e-5&&Math.abs(o.position.z-p.z)<1e-5);
  let triangles=0,inside=0,parts=0;
  // If a file is unavailable, the original visible native furniture is still
  // audited through its actual positioned geometry, not an asserted flag.
  const meshList=[];
  if(object)object.traverse(o=>{if(o.isMesh)meshList.push(o);});
  else root.traverse(o=>{if(o.isMesh&&o.name?.startsWith('Mobilier fixe /'))meshList.push(o);});
  for(const o of meshList){if(o.geometry?.type==='PlaneGeometry'||/ombre/i.test(o.name||'')||!o.geometry?.attributes.position)continue;
   let visible=true;for(let q=o;q;q=q.parent)if(!q.visible)visible=false;if(!visible)continue;
   const mats=Array.isArray(o.material)?o.material:[o.material];if(mats.every(m=>!m||m.transparent))continue;
   const g=o.geometry,idx=g.index,a=g.attributes.position,n=idx?.count||a.count;parts++;
   for(let i=0;i<n;i+=3){for(let k=0;k<3;k++)vec[k].fromBufferAttribute(a,idx?idx.getX(i+k):i+k).applyMatrix4(o.matrixWorld);
    centroid.copy(vec[0]).add(vec[1]).add(vec[2]).multiplyScalar(1/3);
    const hit=colliders.some(c=>Math.abs(centroid.x-c.x)<=(c.hx??0)+.025&&Math.abs(centroid.z-c.z)<=(c.hz??0)+.025&&centroid.y>=(c.y??0)-.025&&centroid.y<=(c.y??0)+(c.height??0)+.025);
    if(object||hit)triangles++;if(hit)inside++;
   }
  }
  rows.push({id:p.id,mode:archiveStats[p.id]?.mode??'native',colliders:colliders.length,parts,triangles,inside,passed:inside>=8&&triangles>=8});
 }
 report.expectedOpaqueWalls=report.expectedWalls;report.expectedWalls=allWalls.length;report.glazedWalls=glassRows;
 report.visiblePhysicalWalls=report.visibleOpaqueWalls+glassRows.filter(x=>x.passed).length;
 report.missingWalls.push(...glassRows.filter(x=>!x.passed).map(x=>x.id));report.authoredFurniture=rows;
 report.emptyFurniture.push(...rows.filter(x=>!x.passed).map(x=>x.id));report.passed=report.missingWalls.length===0&&report.emptyFurniture.length===0;
 return report;
}
