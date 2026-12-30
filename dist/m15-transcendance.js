const GLB='./assets/m15-memoire/caisson-transcendance.glb?v=99-clinical';
const GLB_COMPACT='./assets/m15-memoire/caisson-transcendance-compact.glb?v=99-clinical';
const SHELL_POINTS=[[-.54,.61],[.54,.61],[.80,.89],[.94,1.52],[.97,2.65],[.92,3.54],[.71,4.14],[.48,4.38],[-.48,4.38],[-.71,4.14],[-.92,3.54],[-.97,2.65],[-.94,1.52],[-.80,.89]];
const glassDepth=y=>1.36-y*.40;
const colors=[0xb8a68f,0xacc7ce,0xed73ad,0x70bdff];

function pane(T,side){
 const pts=side<0?[SHELL_POINTS[0],...SHELL_POINTS.slice(8).reverse()]:SHELL_POINTS.slice(1,8);
 const outline=[[0,.71],...pts.map(([x,y])=>[x*.91,2.5+(y-2.5)*.918]),[0,4.20]];
 const shape=new T.Shape();outline.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
 const g=new T.ShapeGeometry(shape),p=g.getAttribute('position');
 for(let i=0;i<p.count;i++)p.setZ(i,glassDepth(p.getY(i))+.267);
 p.needsUpdate=true;g.computeVertexNormals();return g;
}
export function createTranscendance(T,{root,pods,compact=false}){
 const staticRoot=new T.Group();staticRoot.name='Phase Enfants / quatre caissons Blender';
 root.add(staticRoot);
 const fallback=new T.Group();fallback.name='Phase Enfants / cadres de secours';root.add(fallback);
 const geo=[],mats=[],states=new Map();
 const own=m=>{mats.push(m);return m;};
 const stub=own(new T.MeshStandardMaterial({color:0x5c7583,roughness:.51,metalness:.43}));
 const glassGeom=[pane(T,-1),pane(T,1)];geo.push(...glassGeom);
 for(const [i,pod] of pods.entries()){
  const {x,y,z}=pod,c=colors[i],container=new T.Group();container.position.set(x,y,z);container.name=pod.label+' / vitrage incliné';root.add(container);
  const g=new T.BoxGeometry(3.41,.4,3.21);geo.push(g);const stand=new T.Mesh(g,stub);stand.position.set(x,y+.22,z);fallback.add(stand);
  const glass=own(new T.MeshPhysicalMaterial({color:c,roughness:.18,metalness:.08,transparent:true,opacity:.245,depthWrite:false,side:T.DoubleSide}));
  const doors=[-1,1].map((q,j)=>{const leaf=new T.Group();leaf.position.x=q*.91;
   const o=new T.Mesh(glassGeom[j],glass);o.position.x=-q*.91;leaf.add(o);container.add(leaf);return {leaf,q};});
  const lampMat=own(new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.52,metalness:.21,roughness:.32}));
  const lg=new T.BoxGeometry(.37,.067,.071);geo.push(lg);const indicator=new T.Mesh(lg,lampMat);
  indicator.position.set(.56,.82,1.55);container.add(indicator);
  states.set(pod.id,{container,doors,indicatorMat:lampMat,color:c});
 }
 let loaded=false,disposed=false,modelMeshes=0,source=null;
 const ready=Promise.all([import('./vendor/s19-gltf-loader.js'),import('./vendor/addons/libs/meshopt_decoder.module.js')]).then(([{GLTFLoader},{MeshoptDecoder}])=>new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(new URL(compact?GLB_COMPACT:GLB,import.meta.url).href)).then(gltf=>{
  source=gltf.scene;source.updateMatrixWorld(true);
  if(disposed){source.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});return;}
  source.traverse(o=>{
   if(!o.isMesh)return;const mesh=new T.InstancedMesh(o.geometry,o.material,pods.length);
   for(const [i,p] of pods.entries()){const m=new T.Matrix4().makeTranslation(p.x,p.y,p.z).multiply(o.matrixWorld);mesh.setMatrixAt(i,m);}
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=!compact;staticRoot.add(mesh);modelMeshes++;
  });
  loaded=modelMeshes>0;fallback.visible=!loaded;
 }).catch(()=>{});
 return {states,ready,stats:()=>({loaded,instances:pods.length,modelMeshes}),dispose(){
  disposed=true;staticRoot.removeFromParent();fallback.removeFromParent();for(const q of states.values())q.container.removeFromParent();
  for(const g of geo)g.dispose();for(const m of mats)m.dispose();
  for(const o of staticRoot.children)o.dispose();
  source?.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});
 }};
}
