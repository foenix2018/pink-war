import {ARCHIVE_MESHES} from './m21-archive-blender.js?v=1';

export const ARCHIVE_DESK=Object.freeze({x:0,z:69.34,w:2.5,d:1.3,clearZ:68.69});
export const ARCHIVE_SCREEN=Object.freeze({x:0,y:1.78,z:68.765,w:1.53,h:.77});

// Keep the existing fit-out dimensions, screen plane, and interactable desk.
export function attachArchiveFurniture(T,room,materials) {
 const group=new T.Group();group.name='M21 · Poste de déchiffrement Blender';
 let triangles=0;
 for(const [name,data] of Object.entries(ARCHIVE_MESHES)){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(data.p,3));g.setIndex(data.i);
  const meshGeo=g.toNonIndexed(),p=meshGeo.attributes.position;
  g.dispose();meshGeo.computeVertexNormals();
  // Metric UVs per face retain the worn metal grain already used in the room.
  const normals=meshGeo.attributes.normal,uv=[];
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=Math.abs(normals.getX(i)),ny=Math.abs(normals.getY(i)),nz=Math.abs(normals.getZ(i));
   uv.push((nx>=Math.max(ny,nz)?z:x)*1.4,(ny>Math.max(nx,nz)?z:y)*1.4);
  }
  meshGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));meshGeo.computeBoundingSphere();
  const mesh=new T.Mesh(meshGeo,materials[name]);mesh.name='Archive Blender / '+name;group.add(mesh);
  triangles+=p.count/3;
 }
 group.position.set(ARCHIVE_DESK.x,0,ARCHIVE_DESK.z);group.updateMatrix();group.matrixAutoUpdate=false;room.add(group);
 return {group,triangles,batches:group.children.length};
}

// Displays are inset, unlit and viewed from the aisle only. Old sealed boxes
// drew six invisible faces per diagnostic mark; these foil inserts draw one.
export function archiveDiagnosticFace(T){
 const g=new T.PlaneGeometry(1,1);
 g.rotateY(Math.PI);
 return g;
}

// Schematic of the fictional sector, not a generic wireframe globe.
// One pooled line buffer for the shell, branching drift, relay and archives.
export function makeArchiveSchematic(T){
 const p=[],seg=(a,b)=>p.push(...a,...b),path=(points,closed=false)=>{
  for(let i=1;i<points.length;i++)seg(points[i-1],points[i]);
  if(closed)seg(points.at(-1),points[0]);
 };
 const project=([x,z])=>[x,z*.44,z*.89];
 const plot=(points,closed=false)=>path(points.map(project),closed);
 const frame=(x,z,a,b)=>plot([[x-a,z-b],[x+a,z-b],[x+a,z+b],[x-a,z+b]],true);
 const ring=(x,z,r,n)=>plot(Array.from({length:n},(_,i)=>{
  const t=i*Math.PI*2/n;return [x+Math.cos(t)*r,z+Math.sin(t)*r];
 }),true);
 plot([[-1,-.60],[-.83,-.73],[.83,-.73],[1,-.60],[1,.63],[.87,.74],[-.87,.74],[-1,.61]],true);
 ring(0,0,.25,18);ring(0,0,.15,12);
 frame(-.66,.08,.23,.16);frame(.66,.08,.23,.16);frame(0,.52,.33,.10);
 plot([[0,-.69],[0,-.54],[-.14,-.43],[0,-.30],[0,-.25]]);
 plot([[-.24,.08],[-.43,.08]]);plot([[.24,.08],[.43,.08]]);plot([[0,.25],[0,.42]]);
 for(const [x,z] of [[-.66,.08],[.66,.08],[0,.52]]){
  ring(x,z,.069,8);const a=project([x,z]);seg(a,[a[0],a[1]+.21,a[2]]);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeBoundingSphere();
 const o=new T.LineSegments(g,new T.LineBasicMaterial({color:0xe9f0f3,transparent:true,opacity:.76,depthWrite:false,toneMapped:false}));
 o.name='Archive · tracé du réseau';return o;
}
