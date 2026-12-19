// The Blender slabs meet at the three thresholds. The original upper faces
// overlapped by 4, 5 and 15 cm at the same elevation, causing depth flicker.
// Match the edge of one slab to its neighbour; keep the original UVs and collision map.
export function joinM01StationSlabs(T,root){
 const find=name=>{
  const group=root.getObjectByName(name);let mesh=null;
  group?.traverse(o=>{if(!mesh&&o.isMesh&&o.geometry?.getAttribute('position'))mesh=o;});
  return mesh;
 };
 const yard=find('Station_Asphalte_humide');
 const tile=find('Station_Carrelage_technique_·_station');
 const concrete=find('Hangar03_Béton_atelier_poli_humide');
 const apron=find('Hangar03_Asphalte_humide');
 if(!yard||!tile||!concrete||!apron)return 0;
 root.updateWorldMatrix(true,true);
 const box=o=>new T.Box3().setFromObject(o,true),v=new T.Vector3(),inv=new T.Matrix4();
 function join(mesh,edge,neighbour,nearEdge){
  const z=box(mesh)[edge].z,target=box(neighbour)[nearEdge].z;
  if(!Number.isFinite(z)||!Number.isFinite(target)||Math.abs(z-target)>.20||Math.abs(z-target)<1e-5)return false;
  const old=mesh.geometry.getAttribute('position'),positions=new Float32Array(old.count*3);
  inv.copy(mesh.matrixWorld).invert();let altered=0;
  for(let i=0;i<old.count;i++){
   v.fromBufferAttribute(old,i).applyMatrix4(mesh.matrixWorld);
   if(Math.abs(v.z-z)<.0025){v.z=target;altered++;}
   v.applyMatrix4(inv).toArray(positions,i*3);
  }
  if(!altered)return false;
  const g=mesh.geometry.clone();
  g.setAttribute('position',new T.BufferAttribute(positions,3));
  g.computeBoundingBox();g.computeBoundingSphere();mesh.geometry=g;
  return true;
 }
 return Number(join(tile,'max',yard,'min'))+Number(join(concrete,'max',tile,'min'))+Number(join(apron,'max',concrete,'min'));
}

// The low station facade stops at 3.54 m; the adjoining hangar roof starts
// at 7.38 m. Close only the upper plane and preserve the original doorway.
export const M01_HANGAR_TRANSOM=Object.freeze({
 minX:-12.94,maxX:12.94,bottom:3.52,top:7.405,front:-13.184,back:-12.845
});
export function closeM01HangarTransom(T,root){
 const previous=root.getObjectByName('Caserne · fermeture haute entre hall et remise');if(previous)return previous;
 const q=M01_HANGAR_TRANSOM;
 let masonry;
 root.getObjectByName('Station_Brique_sombre')?.traverse(o=>{if(!masonry&&o.isMesh)masonry=Array.isArray(o.material)?o.material[0]:o.material;});
 const material=masonry||new T.MeshStandardMaterial({color:0x554d49,roughness:.92,metalness:0});
 const g=new T.BoxGeometry(q.maxX-q.minX,q.top-q.bottom,q.back-q.front);
 const points=g.getAttribute('position'),uv=g.getAttribute('uv');
 for(let i=0;i<points.count;i++){
  const vertical=Math.abs(g.attributes.normal.getY(i))<.5;
  uv.setXY(i,points.getX(i)*.47+points.getZ(i)*.47,vertical?points.getY(i)*.47:points.getZ(i)*.47);
 }
 const mesh=new T.Mesh(g,material);mesh.name='Caserne · fermeture haute entre hall et remise';
 mesh.position.set(0,(q.bottom+q.top)/2,(q.front+q.back)/2);mesh.receiveShadow=true;root.add(mesh);return mesh;
}
