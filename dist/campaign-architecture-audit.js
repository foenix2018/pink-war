// Audit actual opaque instance matrices in the live scene, not just the layout declaration.
const key=(x,y,z,w,h,d)=>[x,y,z,w,h,d].map(v=>Math.round(v*100)).join(':');
export function auditRenderedArchitecture(T,root,expected,furniture=[]){
 const actual=new Set(),transforms=[],centers=[],m=new T.Matrix4();let opaqueInstances=0;
 root.traverse(o=>{
  if(!o.isInstancedMesh||!o.visible||o.material?.transparent||o.material?.opacity<.99)return;
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,m);const a=m.elements;
   if(a.some(v=>!Number.isFinite(v)))continue;
   centers.push([a[12],a[13],a[14]]);opaqueInstances++;
   if(Math.abs(a[1])+Math.abs(a[2])+Math.abs(a[4])+Math.abs(a[6])+Math.abs(a[8])+Math.abs(a[9])>.0001)continue;
   const v=[a[12],a[13],a[14],Math.abs(a[0]),Math.abs(a[5]),Math.abs(a[10])];actual.add(key(...v));transforms.push(v);
  }
 });
 const missing=expected.filter(p=>{const v=[p.x,p.y+p.h/2,p.z,p.w,p.h,p.d];return !actual.has(key(...v))&&!transforms.some(t=>t.every((x,i)=>Math.abs(x-v[i])<.008));}).map(p=>p.id);
 const emptyFurniture=furniture.filter(p=>centers.filter(([x,y,z])=>Math.abs(x-p.x)<=p.w/2+.01&&Math.abs(z-p.z)<=p.d/2+.01&&y>=p.y&&y<=p.y+p.h+.05).length<4).map(p=>p.id);
 return {expectedWalls:expected.length,visibleOpaqueWalls:expected.length-missing.length,missingWalls:missing,emptyFurniture,opaqueInstances,passed:expected.length>0&&missing.length===0&&emptyFurniture.length===0};
}
