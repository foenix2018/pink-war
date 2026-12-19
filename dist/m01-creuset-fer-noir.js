// Creuset-wide material rule. These are authored structural-metal batches, not
// a screen-space filter: flags, glass, light emitters, hazard surfaces and stone
// keep their own colors and materials.
const FORGED=/^(Sécurité · (guichets blindés|consoles blindées)|Assemblage · (châssis inerte|rouleaux de |pupitres de servocommande|coffre, compresseur)|Fonderie · (plénum|cuirasse)|Pupitres • caissons|Passerelles (?:· (?:protections|trois bâtis)|• appuis)|Arène • caisses|Cabine encastrée|Vantail (?:gauche|droit)|Archives · pupitres)/;
const PILLAR=/^(Cendres \| acier|Cendres \| rebord acier|Blindage ajouré du pilier)/;
const MERGED_STATIC=/^(Fermeture de la coupe technique|Descente · ancrages|Sécurité · contrôle|Assemblage · bâti et charge|Fonderie · alimentation|Contrôle · consoles|Passerelles \/ appuis|Arène \/ couronne|Sortie \/ limons)/;
const PROTECTED_BOOTH=[0x927183,0xc8c0ab,0xf2abc6];

function compactIndexed(T,geometry){
 const ix=geometry.getIndex(),keys=Object.keys(geometry.attributes);
 if(!ix||!keys.length)return 0;
 const attrs=keys.map(k=>geometry.getAttribute(k)),n=attrs[0].count;
 const keep=[],memo=new Map(),resized=new Uint32Array(n);
 for(let i=0;i<n;i++){
  const signature=attrs.map(a=>a.array.subarray(i*a.itemSize,(i+1)*a.itemSize).join(',')).join('|');
  let id=memo.get(signature);
  if(id===undefined){id=keep.length;keep.push(i);memo.set(signature,id);}
  resized[i]=id;
 }
 if(keep.length===n)return 0;
 let saved=0;
 for(const [j,a] of attrs.entries()){
  const data=new a.array.constructor(keep.length*a.itemSize);
  keep.forEach((v,i)=>data.set(a.array.subarray(v*a.itemSize,(v+1)*a.itemSize),i*a.itemSize));
  saved+=a.array.byteLength-data.byteLength;
  geometry.setAttribute(keys[j],new T.BufferAttribute(data,a.itemSize,a.normalized));
 }
 const indices=new (keep.length<65536?Uint16Array:Uint32Array)(ix.count);
 for(let k=0;k<indices.length;k++)indices[k]=resized[ix.getX(k)];
 saved+=ix.array.byteLength-indices.byteLength;
 geometry.setIndex(new T.BufferAttribute(indices,1));
 return saved;
}
export function finishCreusetKits(T,rooms){
 const done=new WeakSet(),tones=new Map(),probe=new T.Color(),protectedGlass=new Set(PROTECTED_BOOTH);
 let compactionBytes=0,compactMeshes=0,painted=0;
 for(let i=0;i<rooms.length;i++)rooms[i].traverse(o=>{
  if(!o.isMesh||!o.material?.isMeshStandardMaterial||o.material.transparent)return;
  if(MERGED_STATIC.test(o.name)){
   const saved=compactIndexed(T,o.geometry);
   if(saved){compactMeshes++;compactionBytes+=saved;}
   return;
  }
  const plain=PILLAR.test(o.name);
  if(i===0||!(plain||FORGED.test(o.name)))return;
  const mat=o.material;
  if(mat.emissive?.getHex()&&mat.emissiveIntensity>0)return;
  const colors=o.geometry.getAttribute('color');
  if(colors&&!done.has(o.geometry)){
   done.add(o.geometry);
   for(let j=0;j<colors.count;j++){
    const r=colors.getX(j),g=colors.getY(j),b=colors.getZ(j);
    if(o.name.includes('guichets blindés')&&protectedGlass.has(probe.setRGB(r,g,b).getHex()))continue;
    const c=.018+.166*Math.min(.65,.2126*r+.7152*g+.0722*b);
    colors.setXYZ(j,.92*c,.99*c,1.08*c);
   }
   colors.needsUpdate=true;
  }
  const id=mat.uuid+':'+Number(plain);
  if(!tones.has(id)){
   const finish=mat.clone();finish.name='Creuset · fer noir des équipements';
   finish.roughness=plain?.73:.69;finish.metalness=.53;
   if(plain)finish.color.setHex(0x282d34);
   tones.set(id,finish);
  }
  o.material=tones.get(id);painted++;
 });
 return {compactionBytes,compactMeshes,painted};
}
