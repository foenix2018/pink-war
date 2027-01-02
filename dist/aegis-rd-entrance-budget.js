// Preserve the authentic Blender entrance (both moving leaves, indicators,
// bridge lining and signage) outside the expensive R&D visibility budget.
// Nothing changes the source vertices, transforms, materials or colliders.
const names=/^RD_(?:Door_[AB]_[LR]|Indicator_[AB])$/;
const bridge=/^01\s*\|/;
const signs=new Set(['sas-a','sas-b','entrée-b']);
const nearEnd=20.05; // end of the metal tunnel / first R&D cavern opening

function compactGeometry(T,g,sourceIndices){
 const map=new Map(),vertices=[],out=[];
 for(const source of sourceIndices){let i=map.get(source);if(i===undefined){i=vertices.length;vertices.push(source);map.set(source,i);}out.push(i);}
 const next=new T.BufferGeometry();next.name=g.name;next.userData={...g.userData};
 for(const [name,a] of Object.entries(g.attributes)){
  const original=a.isInterleavedBufferAttribute?a.data.array:a.array;
  const stride=a.isInterleavedBufferAttribute?a.data.stride:a.itemSize,offset=a.isInterleavedBufferAttribute?a.offset:0;
  const data=new original.constructor(vertices.length*a.itemSize);
  for(let n=0;n<vertices.length;n++)for(let k=0;k<a.itemSize;k++)data[n*a.itemSize+k]=original[vertices[n]*stride+offset+k];
  const attr=new T.BufferAttribute(data,a.itemSize,a.normalized);attr.name=a.name;attr.gpuType=a.gpuType;next.setAttribute(name,attr);
 }
 next.setIndex(new T.BufferAttribute((vertices.length<=65535?Uint16Array:Uint32Array).from(out),1));
 next.computeBoundingBox();next.computeBoundingSphere();return next;
}
function splitBridge(T,mesh,rootInverse){
 const g=mesh.geometry;
 if(!mesh.isMesh||!g?.index||!g.attributes?.position||g.groups.length>1||Array.isArray(mesh.material)||Object.keys(g.morphAttributes).length||g.drawRange.start!==0||g.drawRange.count<g.index.count)return null;
 const rel=new T.Matrix4().multiplyMatrices(rootInverse,mesh.matrixWorld),p=g.attributes.position,xyz=new T.Vector3(),z=new Float32Array(p.count);
 for(let i=0;i<p.count;i++)z[i]=xyz.fromBufferAttribute(p,i).applyMatrix4(rel).z;
 const a=[],b=[],indices=g.index.array;
 for(let n=0;n<indices.length;n+=3){const i=indices[n],j=indices[n+1],k=indices[n+2],dest=Math.min(z[i],z[j],z[k])<=nearEnd?a:b;dest.push(i,j,k);}
 if(!a.length)return {far:mesh};if(!b.length)return {near:mesh};
 // The two independently indexed compact buffers cannot evict each other's
 // attributes. Keep the exact triangles, including boundary-crossing ones.
 const close=compactGeometry(T,g,a),far=compactGeometry(T,g,b),entry=mesh.clone(false);
 entry.geometry=close;entry.name=mesh.name+' / SAS';mesh.geometry=far;g.dispose();return {near:entry,far:mesh};
}
export function partitionRDAirlockVisibility(T,root,{portal=null}={}){
 root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert();
 const entry=new T.Group(),body=new T.Group();entry.name='AEGIS / Sas A-B permanent Blender';body.name='AEGIS / Zone B profonde (budget GPU)';
 for(const group of [entry,body]){group.userData.toujoursVu=true;group.userData.planqueVivant=true;}
 const original=[...root.children],nanoEntrance=[];root.add(entry,body);
 for(const node of original){
  // N-07 replaces the original, material-batched titanium mesh with an
  // authored Blender cut. Its bridge portion remains permanently visible.
  if(node===portal){
   const titanium=[];node.traverse(o=>{if(o.isMesh&&o.userData?.pwNanoReplaces==='01 | Titane | bord machiné')titanium.push(o);});
   for(const mesh of titanium){
    const split=splitBridge(T,mesh,inv),near=split?.near??(!split?mesh:null);
    if(near){if(near!==mesh)mesh.parent.add(near);entry.attach(near);nanoEntrance.push(near);}
   }
   body.add(node);continue;
  }
  if(names.test(node.name)||signs.has(node.userData?.zoneSign)){entry.add(node);continue;}
  if(bridge.test(node.name)){
   const split=splitBridge(T,node,inv);
   // In a future GLB with different batching, keep the full authentic
   // tunnel mesh rather than allow visible holes or delay its rendering.
   if(!split){entry.add(node);continue;}
   if(split.near)entry.add(split.near);if(split.far)body.add(split.far);continue;
  }
  body.add(node);
 }
 root.visible=true;
 const count=group=>{let triangles=0,meshes=0;group.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});return{triangles,meshes};};
 return{entry,body,nanoEntrance,stats:()=>({visible:entry.visible,bodyVisible:body.visible,...count(entry)})};
}
