// Fixed, low-cost approximation of broken lamp glints on wet pavers.
// The source and receiver are registered with the Barrage; no planar render pass.
export const BARRAGE_GLINTS=Object.freeze([
 {x:-151.7,z:130.5,y:2.55,tint:0xffa464,width:.72,length:4.7},
 {x:-151.8,z:133.1,y:2.55,tint:0xffb475,width:.73,length:4.9},
 {x:-150.6,z:119.9,y:5.79,tint:0xffc68a,width:1.04,length:7.6},
 {x:-138.6,z:119.9,y:7.49,tint:0xffd0a6,width:1.13,length:8.0},
 {x:-143.8,z:118.1,y:4.95,tint:0xd02478,width:1.95,length:7.1},
 {x:-137.8,z:128.2,y:4.15,tint:0xffb371,width:.75,length:5.3},
 {x:-151.9,z:142.0,y:4.12,tint:0xffbd82,width:.68,length:4.65},
 {x:-138.1,z:111.2,y:4.12,tint:0xffb871,width:.65,length:4.9},
]);
// The eight physically mounted lights in the workshop street. Reuses the same instanced receiver.
export const ATELIER_GLINTS=Object.freeze([
 {x:-151.9,z:62.25,y:2.5,tint:0xffaa69,width:.86,length:6.3},
 {x:-151.9,z:54.7,y:2.5,tint:0xffb978,width:.76,length:6.7},
 {x:-138.1,z:63.925,y:2.5,tint:0xffb372,width:.96,length:7.2},
 {x:-138.1,z:57.325,y:2.5,tint:0xffab68,width:.99,length:7.2},
 {x:-150.3,z:58.0,y:3.72,tint:0xffbe81,width:.69,length:6.3},
 {x:-139.7,z:51.0,y:3.72,tint:0xffba88,width:.72,length:6.2},
 {x:-151.9,z:35.1,y:2.5,tint:0xffb372,width:.76,length:6.8},
 {x:-138.1,z:32.75,y:2.5,tint:0xffa673,width:.68,length:6.3},
]);
// The Place AEGIS uses the same eight lit instances with positions from the actual stage and lanterns.
export const AEGIS_GLINTS=Object.freeze([
 {x:-63.85,z:44.18,y:4.97,tint:0xffb378,width:1.55,length:6.9},
 {x:-63.85,z:49.08,y:4.97,tint:0xffddaa,width:1.45,length:6.8},
 {x:-60.3,z:36.68,y:8.24,tint:0xffbf89,width:1.27,length:7.2},
 {x:-60.3,z:56.32,y:8.24,tint:0xffae6d,width:1.28,length:7.0},
 {x:-78,z:31,y:4.85,tint:0xffba79,width:1.05,length:6.31},
 {x:-78,z:57.5,y:4.85,tint:0xffc890,width:1.05,length:6.53},
 {x:-55.23,z:65.02,y:3.21,tint:0xffb27a,width:1.10,length:6.4},
 {x:-63.63,z:46.68,y:1.16,tint:0xb72d57,width:1.22,length:4.5},
]);
// Ground glints on compact use the actual six pillar lanterns and the two other authored sources.
export const ABRI_GLINTS=Object.freeze([
 {x:-72.37,z:-22.90,y:4.38,tint:0xffa260,width:1.19,length:6.25},
 {x:-67.91,z:-31.85,y:5.08,tint:0xffc28c,width:1.09,length:5.92},
 {x:-71.83,z:-41.30,y:5.24,tint:0xffa970,width:1.01,length:6.1},
 {x:-75.36,z:-23.73,y:3.49,tint:0xff9053,width:.73,length:4.7},
 {x:-64.64,z:-23.73,y:3.49,tint:0xffcc92,width:.84,length:5.4},
 {x:-64.64,z:-40.23,y:3.49,tint:0xffcc92,width:.85,length:4.8},
 {x:-70,z:-47.75,y:12.2,tint:0xc7d9f9,width:.82,length:4.2},
 {x:-63.59,z:-20.25,y:2.52,tint:0xffdeb0,width:.91,length:5.1},
]);
export const RELAIS_GLINTS=Object.freeze([
 {x:-4.72,z:-44.55,y:3.05,tint:0xffcb89,width:.98,length:5.7},
 {x:-.65,z:-45.31,y:3.32,tint:0xee5389,width:1.03,length:5.8},
 {x:-.22,z:-39.84,y:4.62,tint:0xffac69,width:.88,length:5.3},
 {x:2.09,z:-30.38,y:5.15,tint:0xfed5a3,width:.90,length:5.2},
 {x:-4.72,z:-44.55,y:3.05,tint:0xffcb89,width:.34,length:6.24},
 {x:-.65,z:-45.31,y:3.32,tint:0xee5389,width:.59,length:4.24},
 {x:26.4,z:-22.0,y:5.4,tint:0xfff0d8,width:1.11,length:5.4},
 {x:0.1,z:-19.5,y:10,tint:0xfff0d8,width:1.26,length:7.02},
]);
// Source-matched glints at the wet inlet, the three lanterns and the freight gantry.
export const FRET_GLINTS=Object.freeze([
 {x:5.5,z:-97.55,y:5.84,tint:0xffb372,width:1.04,length:5.4},
 {x:5.5,z:-106.4,y:5.84,tint:0xffb372,width:.96,length:6.0},
 {x:5.5,z:-124.1,y:5.84,tint:0xffb372,width:1.02,length:5.8},
 {x:13.21,z:-107,y:4.84,tint:0xffbb78,width:.84,length:5.9},
 {x:13.21,z:-121,y:4.84,tint:0xffbb78,width:.82,length:6.1},
 {x:13.21,z:-135,y:4.84,tint:0xffbb78,width:.74,length:5.5},
 {x:14.15,z:-117.58,y:15.78,tint:0xffcf99,width:1.13,length:6.3},
 {x:25.45,z:-117.58,y:15.78,tint:0xffdab0,width:1.01,length:5.4},
]);
export const ORDRE_GLINTS=Object.freeze([
 {x:116.16,z:-97.2,y:10.03,tint:0xffe1b5,width:1.12,length:6.4},
 {x:115.46,z:-130.2,y:8.88,tint:0xffcb96,width:1.03,length:6.8},
 {x:90.93,z:-122.12,y:5.41,tint:0xffbc73,width:1.05,length:5.1},
 {x:87.0,z:-119.95,y:1.04,tint:0xff883a,width:.60,length:3.2},
 {x:109.92,z:-95.41,y:7.46,tint:0xffb775,width:.87,length:5.7},
 {x:100.08,z:-95.41,y:7.46,tint:0xffdcc6,width:.85,length:5.4},
 {x:113.081,z:-126.65,y:3.22,tint:0xffa66b,width:1.28,length:6.42},
 {x:113.081,z:-103.35,y:3.22,tint:0xffdbb3,width:1.17,length:6.34},
]);
export const RESISTANCE_GLINTS=Object.freeze([
 {x:112,z:-15.33,y:1.04,tint:0xffaa64,width:1.71,length:5.8},
 {x:90,z:-28,y:1.9,tint:0xffc686,width:.82,length:4.7},
 {x:90,z:-16.5,y:1.9,tint:0xffefbf,width:.70,length:4.7},
 {x:120.5,z:-37,y:1.9,tint:0xffc686,width:.93,length:5.3},
 {x:116.02,z:-35.46,y:2.41,tint:0xffbd80,width:1.04,length:5.25},
 {x:93.73,z:-37.96,y:2.41,tint:0xffe6bc,width:.97,length:4.89},
]);
export const HELIX_GLINTS=Object.freeze([
 {x:114,z:73.92,y:9.99,tint:0xffd3aa,width:1.55,length:6.95},
 {x:96,z:73.92,y:9.46,tint:0xffb875,width:1.38,length:6.60},
 {x:109.15,z:75.02,y:5.97,tint:0xffdebc,width:1.70,length:6.55},
 {x:100.82,z:75.02,y:5.97,tint:0xffae6d,width:1.58,length:6.26},
 {x:116.01,z:50.58,y:2.78,tint:0xffd5a1,width:.95,length:4.7},
 {x:89.79,z:64.31,y:2.60,tint:0xffbc8b,width:.77,length:4.6},
]);
export function barrageGlintPlacement(l, x, z, eye=1.65){
 // Offset from the lamp toward the viewer, tuned for a broken sheen rather than a mirror image.
 const f=Math.min(.57,Math.max(.32,eye/(eye+l.y)+.13));
 return {x:l.x+(x-l.x)*f,z:l.z+(z-l.z)*f,
  angle:Math.atan2(l.x-x,l.z-z),y:.097};
}
export function attachBarrageGlints(T, root){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=64;canvas.height=256;
 const c=canvas.getContext('2d');if(!c)return null;
 let state=18377;const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<238;i++){
  const y=2+rand()*251,t=y/256,mask=Math.pow(Math.sin(Math.PI*t),1.25);
  const x=32+(rand()-.5)*(10+26*Math.pow(t,.85));
  const w=(2.7+rand()*15)*mask;
  const g=c.createLinearGradient(x-w,0,x+w,0);
  g.addColorStop(0,'rgba(255,255,255,0)');
  g.addColorStop(.55,'rgba(255,255,255,'+(.63*mask*(.35+rand()*.65))+')');
  g.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=g;c.fillRect(x-w,y,w*2,1.25+rand()*4.6);
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const geo=new T.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);
 const mat=new T.MeshBasicMaterial({map,transparent:true,opacity:.91,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false});
 const glowCanvas=document.createElement('canvas');glowCanvas.width=64;glowCanvas.height=64;
 const gc=glowCanvas.getContext('2d');const fade=gc.createRadialGradient(32,32,1,32,32,31);
 fade.addColorStop(0,'rgba(255,255,255,.82)');fade.addColorStop(.24,'rgba(255,255,255,.33)');fade.addColorStop(1,'rgba(255,255,255,0)');
 gc.fillStyle=fade;gc.fillRect(0,0,64,64);
 const glowMap=new T.CanvasTexture(glowCanvas),glowMat=new T.SpriteMaterial({map:glowMap,color:0xffa75b,transparent:true,opacity:.66,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 const halo=new T.Group();halo.name='Épars / diffusion des deux batteries';halo.visible=false;root.add(halo);
 for(const [x,y,z] of [[-150.6,5.92,119.83],[-138.6,7.60,119.83]]){
  for(const dx of [-.62,0,.62]){
   const light=new T.Sprite(glowMat);light.position.set(x+dx,y,z+.25);light.scale.set(1.02,1.02,1);halo.add(light);
  }
 }
 const mesh=new T.InstancedMesh(geo,mat,BARRAGE_GLINTS.length);
 mesh.name='Barrage / lueurs brisées sur le pavé humide';mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=4;root.add(mesh);
 const dummy=new T.Object3D();
 for(const [i,l] of BARRAGE_GLINTS.entries())mesh.setColorAt(i,new T.Color(l.tint));
 let active=BARRAGE_GLINTS;
 function update(x,z,enabled,place=0){
  mesh.visible=enabled;halo.visible=enabled&&!place;if(!enabled)return;
  const wanted=place===8?HELIX_GLINTS:place===7?RESISTANCE_GLINTS:place===6?ORDRE_GLINTS:place===5?FRET_GLINTS:place===4?RELAIS_GLINTS:place===3?ABRI_GLINTS:place===2?AEGIS_GLINTS:place?ATELIER_GLINTS:BARRAGE_GLINTS;
  if(wanted!==active){active=wanted;mesh.count=active.length;for(const [i,l] of active.entries())mesh.setColorAt(i,new T.Color(l.tint));mesh.instanceColor.needsUpdate=true;}
  for(const [i,l] of active.entries()){
   const p=barrageGlintPlacement(l,x,z);
   dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(0,p.angle,0);
   const length=Math.min(l.length,7.2);
   dummy.scale.set(l.width,1,length);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate=true;
 }
 return {update,dispose(){mesh.removeFromParent();halo.removeFromParent();mesh.dispose?.();mat.dispose();geo.dispose();map.dispose();glowMap.dispose();glowMat.dispose();}};
}
