// M15's authored atelier streams replacement meshes and swaps the rock
// geometry after boot. Never batch or cache bounds for those mutable objects.
// Root batches with a sixth tag are also substituted and must remain native.
export function fixedM15Batch(o){
 const name=String(o?.name||'');
 return !name.startsWith('roc-')&&!name.split('|')[5];
}

// Render the exact authored (including Blender-substituted) terrain triangles
// in spatial tiles. All tiles share the original position, normal, UV, AO and
// vertex-color buffers; only index ranges and bounds are separate. No geometry
// simplification, seam, vertex movement, new material or collision change.
export function tileM15Terrain(T,root,{cell=80,name='Massif PINK / roche et névés sculptés',prefix='N15'}={}){
 const ground=root.children.find(o=>o.isMesh&&!o.isInstancedMesh&&o.name===name);
 const geometry=ground?.geometry,position=geometry?.attributes?.position,index=geometry?.index;
 const tiles=[];
 if(!ground||!position||!index||Array.isArray(ground.material)||geometry.drawRange.start!==0||geometry.drawRange.count<index.count||
    index.count%3||Object.keys(geometry.morphAttributes||{}).length)return {stats:()=>({tiles:0,triangles:0}),dispose(){}};
 const buckets=new Map(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 for(let i=0;i<index.count;i+=3){
  const ia=index.getX(i),ib=index.getX(i+1),ic=index.getX(i+2);
  a.fromBufferAttribute(position,ia);b.fromBufferAttribute(position,ib);c.fromBufferAttribute(position,ic);
  const x=Math.floor((a.x+b.x+c.x)/(3*cell)),z=Math.floor((a.z+b.z+c.z)/(3*cell)),key=x+':'+z;
  let tile=buckets.get(key);if(!tile){tile={indices:[],bounds:new T.Box3()};buckets.set(key,tile);}
  tile.indices.push(ia,ib,ic);tile.bounds.expandByPoint(a).expandByPoint(b).expandByPoint(c);
 }
 const oldLayers=ground.layers.mask,originalTriangles=index.count/3;
 let allocatedBytes=0;
 for(const [key,tile] of buckets){
  const g=new T.BufferGeometry();
  for(const [name,attribute] of Object.entries(geometry.attributes))g.setAttribute(name,attribute);
  // Preserve vertex ids, sharing the immutable source vertex buffers.
  const indices=new index.array.constructor(tile.indices);
  g.setIndex(new T.BufferAttribute(indices,1));allocatedBytes+=indices.byteLength;
  g.boundingBox=tile.bounds;g.boundingSphere=tile.bounds.getBoundingSphere(new T.Sphere());g.name=prefix+' / indices du massif '+key;
  const mesh=new T.Mesh(g,ground.material);mesh.name=prefix+' / rendu du massif '+key;
  mesh.position.copy(ground.position);mesh.quaternion.copy(ground.quaternion);mesh.scale.copy(ground.scale);
  mesh.updateMatrix();mesh.matrixAutoUpdate=false;mesh.castShadow=ground.castShadow;mesh.receiveShadow=ground.receiveShadow;mesh.renderOrder=ground.renderOrder;mesh.layers.mask=oldLayers;
  mesh.userData.noCeilingCollision=true;mesh.userData.n16RenderBatch=true;
  root.add(mesh);tiles.push(mesh);
 }
 const retained=tiles.reduce((v,t)=>v+t.geometry.index.count/3,0);
 if(retained!==originalTriangles){for(const tile of tiles){tile.removeFromParent();tile.geometry.dispose();}tiles.length=0;return {stats:()=>({tiles:0,triangles:0}),dispose(){}};}
 ground.layers.disable(0);
 return {tiles,stats:()=>({tiles:tiles.length,triangles:retained,indexBytes:allocatedBytes,sharedAttributes:Object.keys(geometry.attributes).length,sourceVisible:ground.visible}),
  dispose(){ground.layers.mask=oldLayers;for(const tile of tiles){tile.removeFromParent();tile.geometry.dispose();}tiles.length=0;}};
}
