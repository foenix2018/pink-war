export const DAWN_SHOULDER_WIDTH=2.6;
const ZONES=[[-23,23],[-114,-63]];
const RIB=[0,.09,.19,.33,.51,.68,.84,1];
const A=[0,.37,.77,1,.91,.65,.29,0];
const ease=q=>{const t=Math.max(0,Math.min(1,q));return t*t*(3-2*t);};
export function planDawnShoulders(bridges,ground,compact=false){
 const pos=[],uv=[],color=[],idx=[];
 for(const [span,id] of ZONES.map((r,i)=>[r,'link-'+(i+6)])){
  const link=bridges.find(b=>b.id===id);if(!link||link.w<10)continue;
  const [a,b]=span,rows=Math.ceil((b-a)/(compact?2:1.15));
  for(const side of [-1,1]){
   const base=pos.length/3;
   for(let j=0;j<=rows;j++){
    const z=a+(b-a)*j/rows,fade=ease((z-a)/5)*ease((b-z)/5);
    const edge=2.08+.39*Math.sin(z*.48+side)+.21*Math.cos(z*.91+side*.37);
    for(let i=0;i<RIB.length;i++){
     const x=link.x+side*(DAWN_SHOULDER_WIDTH+.045+RIB[i]*edge);
     pos.push(x,ground(x,z)+.049,z);uv.push(x*.36,z*.36);
     const warmth=ease((-106-z)/8),vary=.83+.11*Math.sin(z*.62+i*.31+side);
     color.push(vary*(.83+.17*warmth),vary*(.90+.10*warmth),vary,A[i]*fade*(.82+.17*Math.sin(z*.71+side)**2));
     if(i&&j){const q=base+j*RIB.length+i;const N=RIB.length;
      (side>0?idx.push(q-N-1,q-1,q-N,q-N,q-1,q):idx.push(q-N-1,q-N,q-1,q-N,q,q-1));
     }
    }
   }
  }
 }
 return {pos,uv,color,idx};
}
const diffuseURL=new URL('./assets/m20/aube-accotements-diffuse.webp?v=1',import.meta.url).href;
const normalURL=new URL('./assets/m20/aube-accotements-normal.webp?v=1',import.meta.url).href;
export function attachDawnShoulders(T,root,bridges,ground,{compact=false,loader=new T.TextureLoader()}={}){
 const b=planDawnShoulders(bridges,ground,compact);let alive=true,mesh=null;
 const obtain=u=>Promise.resolve().then(()=>loader.loadAsync(u));
 const ready=Promise.allSettled([obtain(diffuseURL),obtain(normalURL)]).then(r=>{
  for(const q of r)if(q.status==='fulfilled'&&(!alive||r.some(x=>x.status!=='fulfilled')||!b.pos.length))q.value.dispose();
  if(!alive||!b.pos.length||r.some(x=>x.status!=='fulfilled'))return false;
  const [albedo,normal]=r.map(q=>q.value);albedo.colorSpace=T.SRGBColorSpace;
  for(const t of [albedo,normal]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=compact?2:4;t.needsUpdate=true;}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(b.color,4));g.setIndex(b.idx);g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({map:albedo,normalMap:normal,normalScale:new T.Vector2(.72,.72),roughness:.89,metalness:.015,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  mesh=new T.Mesh(g,m);mesh.name='M20 / Accotements étagés / Blender';mesh.renderOrder=1;mesh.receiveShadow=true;mesh.userData.noWorldShadow=true;root.add(mesh);return true;
 }).catch(()=>false);
 return {ready,triangles:()=>mesh?b.idx.length/3:0,dispose(){alive=false;if(mesh){mesh.removeFromParent();mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.normalMap.dispose();mesh.material.dispose();mesh=null;}}};
}
