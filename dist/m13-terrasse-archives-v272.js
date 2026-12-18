export const ARCHIVE_TERRACE_272=Object.freeze({x1:-65,x2:-15,z1:-5,z2:29});
export const ARCHIVE_WALL_272=Object.freeze({x1:-60,x2:-20,z1:-1,z2:25});
const B=ARCHIVE_TERRACE_272,W=ARCHIVE_WALL_272;
export const ARCHIVE_TERRACE_PIECES_272=Object.freeze([
 {x1:B.x1,x2:W.x1,z1:B.z1,z2:B.z2},
 {x1:W.x2,x2:B.x2,z1:B.z1,z2:B.z2},
 {x1:W.x1,x2:W.x2,z1:B.z1,z2:W.z1},
 {x1:W.x1,x2:W.x2,z1:W.z2,z2:B.z2},
].map(Object.freeze));
export function archiveTerraceUV272(x,z){return [(x-B.x1)/50,1-(z-B.z1)/34];}
export function archiveTerraceGeometry272(T,y){
 const pos=[],uv=[],idx=[];
 for(const p of ARCHIVE_TERRACE_PIECES_272){
  const k=pos.length/3;
  for(const [x,z] of [[p.x1,p.z1],[p.x1,p.z2],[p.x2,p.z2],[p.x2,p.z1]]){
   pos.push(x,y+.0075,z);uv.push(...archiveTerraceUV272(x,z));
  }
  idx.push(k,k+1,k+2,k,k+2,k+3);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
export function attachM13Terrace272(T,root,y,M,compact){
 const g=archiveTerraceGeometry272(T,y),m=new T.MeshStandardMaterial({color:0xb5bfc7,metalness:.18,roughness:.80,normalMap:M.concrete.normalMap,normalScale:new T.Vector2(.29,.29)});
 if(m.normalMap){m.normalMap=m.normalMap.clone();m.normalMap.repeat.set(30,20.4);m.normalMap.needsUpdate=true;}
 const fallback=M.wornFloor.map?.clone();
 if(fallback){fallback.repeat.set(50/2.4,34/2.4);fallback.needsUpdate=true;}
 m.map=fallback??null;
 let disposed=false,painted=false,photo=null;
 const o=new T.Mesh(g,m);o.name='N13 / terrasse antidérapante Archives PINK';o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);
 const ready=new T.TextureLoader().loadAsync(new URL('./assets/m13/refit272/terrasse'+(compact?'-compact':'')+'.webp',import.meta.url).href).then(t=>{
  if(disposed){t.dispose();return false;}
  photo=t;t.colorSpace=T.SRGBColorSpace;t.anisotropy=compact?2:4;m.map=t;m.color.setHex(0xc5c9cc);
  m.emissiveMap=t;m.emissive.setHex(0xb4bdc7);m.emissiveIntensity=.08;
  m.needsUpdate=true;painted=true;return true;
 }).catch(()=>false);
 return {ready,stats:()=>({painted,triangles:g.index.count/3,drawCalls:1,area:660}),dispose(){disposed=true;o.removeFromParent();g.dispose();photo?.dispose();fallback?.dispose();m.normalMap?.dispose();m.dispose();}};
}

