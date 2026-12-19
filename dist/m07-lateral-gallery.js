import {buildVeilleBarrier} from './m07-veille-barrier.js?v=1';
import {CONTROL_ROOM} from './m07-control-room-plan.js?v=dock-1';
import {buildM07ControlRoom} from './m07-control-room.js?v=breach-1';
import {GALLERY_LIMITS,m07GalleryWidth,m07GalleryRacks} from './m07-lateral-gallery-plan.js?v=breach-1';
import {buildM07CaveRack} from './m07-cave-rack.js?v=1';
import {mergeIndexedM07} from './m07-indexed-static.js?v=1';

export function buildM07LateralGallery(T,scene,ch,floor,rock,parentRack,{low=false,survey}={}){
 const g=GALLERY_LIMITS,root=new T.Group();root.name='Grotte · galerie technique est';scene.add(root);
 const x0=ch.x,z0=ch.z+g.z,rings=[5.05,5.75,6.25,7.0,8.35,9.6,11.0,13.2,15.4,17.4,19.5,21.5,23,24.4,25.07,26.15,27.28,28.82,30.23,31.60,33.85];
 const cross=[[-1,-.068],[-1,1.30],[-.96,2.50],[-.79,3.04],[-.43,3.55],[0,3.64],[.47,3.54],[.81,3.14],[.98,2.53],[1,1.22],[1,-.068]];
 const p=[],co=[],uv=[],idx=[],N=cross.length;
 function face(a,b,c,d){idx.push(a,b,c,b,d,c);}
 for(const [i,dx] of rings.entries())for(const [j,[side,h]] of cross.entries()){
  const w=m07GalleryWidth(dx),seam=dx<6.26?.13:1;
  const jag=.083*seam*Math.sin(dx*1.72+j*2.35), z=z0+side*w+jag;
  const crown=dx>CONTROL_ROOM.entry?CONTROL_ROOM.raisedRoof*Math.min(1,(dx-CONTROL_ROOM.entry)/1.8)*Math.max(0,h-2.2)/1.44:0;
  const Y=h+crown+(h>.05?.13*Math.sin(dx*.93+j*3.48)*seam:0);
  p.push(x0+dx,floor+Y,z);
  uv.push(dx*.75+z*.13,Y*.82+side*.52);
  const a=.31+.076*Math.sin(Y*5.2+dx*.42)+.026*Math.cos(dx*2.11+j*1.94);
  co.push(a*.93,a*.98,a);
  if(i&&j){const k=i*N+j;face(k-N-1,k-1,k-N,k);}
 }
 // Same rock material, sided towards the walkable volume like the main vault.
 const end=(rings.length-1)*N;
 for(let j=1;j<N-1;j++)idx.push(end,end+j,end+j+1);
 const geo=new T.BufferGeometry();
 for(const [k,v,n] of [['position',p,3],['uv',uv,2],['color',co,3]])geo.setAttribute(k,new T.Float32BufferAttribute(v,n));
 geo.setIndex(idx);geo.computeVertexNormals();
 const wall=new T.Mesh(geo,rock.clone());wall.material.side=T.DoubleSide;wall.material.envMapIntensity=0;wall.receiveShadow=true;wall.name='Galerie est · roche et voûte raccordées';root.add(wall);
 const craft=new T.MeshStandardMaterial({name:'Galerie est · métal mat patiné',vertexColors:true,metalness:.38,roughness:.72});
 const parts=[];
 function detail(dx,y,dz,w,h,d,rgb,seed=0,tilt=0){
  const geom=new T.BoxGeometry(w,h,d);
  if(tilt)geom.rotateX(tilt);
  geom.translate(x0+dx,floor+y,z0+dz);
  const base=new T.Color(rgb),v=[];
  for(let i=0;i<geom.attributes.position.count;i++){
   const k=.90+.11*Math.sin(i*2.14+seed*3.1)+.035*Math.cos(i*1.17+seed);
   v.push(base.r*k,base.g*k,base.b*k);
  }
  geom.setAttribute('color',new T.Float32BufferAttribute(v,3));
  parts.push(new T.Mesh(geom,craft));
 }
 // Long, jointed service aisle with a separate grating channel flush with its margin.
 for(let i=0;i<26;i++){
  const dx=5.1+i*1.13,w=m07GalleryWidth(dx);
  detail(dx,-.044,0,1.105,.075,w*1.88,i%4===0?0x4c6061:0x546265,i);
  for(const s of [-1,1]){
   detail(dx,-.028,s*(w-.087),1.105,.056,.16,0x293d3d,i+5);
   if(i%2===0)detail(dx+.13,.008,s*(w-.087),.16,.012,.17,0x435253,i+6);
  }
 }
 // Stone never floats above the entrance: frames compress into both shoulders; no raised threshold.
 for(const [i,dx] of [5.65,7.48,11.90,16.75,21.88,23.91,26.29,31.65].entries()){
  const w=m07GalleryWidth(dx)-.13;
  for(const s of [-1,1]){
   detail(dx,1.44,s*w,.27,2.94,.18,0x526266,9+i); // upright
   detail(dx,.065,s*w,.49,.13,.43,0x374a4c,7+i); // shoe
   detail(dx,2.79,s*(w-.22),.28,.75,.19,0x586365,i+1,-s*.55);
  }
  detail(dx,3.15,0,.29,.19,w*1.65,0x57646a,i+1); // clear head
 }
 // Routed up out of the walk lane, with brackets at the frames and short rack drops.
 for(const s of [-1,1]) for(const [i,[start,end]] of [[7.45,11.95],[11.95,16.76],[16.76,21.88],[21.88,24.05],[26.24,29.52],[29.52,32.13]].entries()){
  const dx=(start+end)/2,dz=s*(i===0?1.87:i>=4?3.72:2.38);
  detail(dx,2.91,dz,end-start,.076,.194,0x3d4d4e,i);
  detail(start+.12,2.89,dz,.085,.12,.258,0x657a7a,i+5);
  detail(dx,2.976,dz+s*.05,end-start,.061,.045,0x292f33,i+5);
 }
 const racks=m07GalleryRacks(ch);
 for(const [i,a] of racks.entries()){
  detail(a.dx,.018,a.side*2,2.00*a.scale,.055,.97*a.scale,0x474e4c,i);
  detail(a.dx,2.59,a.side*2.24,.088,.58,.095,0x364143,i);
 }
 // Short flared facing on the opening to the dead station, with no lip in the aisle.
 for(const side of [-1,1]){
  detail(24.43,1.43,side*2.62,.31,2.88,.27,0x596566,111);
  detail(24.43,.14,side*2.58,.38,.28,.31,0x776a51,112);
 }
 for(const m of mergeIndexedM07(T,parts)){
  m.name='Galerie est · plancher, portiques et chemins de câble';root.add(m);
 }
 for(const m of parts)m.geometry.dispose();
 // Four positions share the three meshes and single texture of the original Blender cabinet.
 const source=parentRack??buildM07CaveRack(T,new T.Group(),ch,floor);
 const dummy=new T.Object3D(), tint=new T.Color();
 for(const [index,inner] of source.children.entries()){
  if(!inner.isMesh)continue;
  const mesh=new T.InstancedMesh(inner.geometry,inner.material,racks.length);
  mesh.name='Galerie est · quatre baies / lot '+index;mesh.receiveShadow=true;
  racks.forEach((a,i)=>{
   dummy.position.set(a.x,floor+.045,a.z);dummy.rotation.y=a.yaw;dummy.scale.set(a.scale,a.scale,a.scale);dummy.updateMatrix();
   mesh.setMatrixAt(i,dummy.matrix);
   tint.setHex([0xc2d0d0,0x8db6bc,0xc0ad9c,0xaec6ae][i]);mesh.setColorAt(i,tint);
  });
  mesh.computeBoundingSphere();root.add(mesh);
 }
 const control=buildM07ControlRoom(T,root,ch,floor,z0,{survey,low});
 const barrier=buildVeilleBarrier(T,root,ch,floor,z0);
 return {root,rock:wall,racks,control,barrier};
}
