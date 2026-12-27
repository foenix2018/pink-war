import {isRefugeSphere,createGalleryRefugeSphere} from './gallery-refuge-spheres.js?v=1';
const disposeGroup=root=>{
 const geometries=new Set(),materials=new Set();
 root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m)materials.add(m);});
 for(const g of geometries)g.dispose();for(const m of materials)m.dispose();
 root.removeFromParent();
};
export async function nativeGalleryExtra(T,name,{low=false}={}){
 if(isRefugeSphere(name))return createGalleryRefugeSphere(T,name);
 if(name==='GHJU · CIVIL'||name==='LYLU · CIVIL'){
  const {createCivilHero}=await import('./lylu-civil-hideout.js?v=lylu-corps-9-biomeca-2');
  const stage=new T.Group(),characterId=name.startsWith('GHJU')?'ghju':'lylu';
  const actor=await createCivilHero(stage,{characterId,maxTextureEdge:768});
  actor.setStowed(null,[],false);
  const animate=(t,dt)=>actor.update(t,dt,{visible:true,moving:false,followCampaign:false});
  animate(0,.016);
  return {root:actor.root,front:true,source:name+' · personnage de la planque, sans armure',animate,dispose:()=>actor.dispose()};
 }
 if(name==='NOX-1'){
  // Parse the gameplay GLB independently. Do not mount or unlock NOX in the player's save.
  const [{GLTFLoader},{NOX_GLB},{applyRobotVariant}]=await Promise.all([
   import('./vendor/s19-gltf-loader.js'),import('./nox-soldier.js'),import('./nox-variant.js')]);
  const gltf=await new GLTFLoader().loadAsync(NOX_GLB);
  const root=new T.Group(),body=gltf.scene;
  root.name='NOX-1 · corps du laboratoire';body.rotation.y=Math.PI;root.add(body);
  // The unprocessed GLB is the shared CARG1 mesh. Use the same black/green
  // finish, visor and antenna retrofit as createNoxSoldier, never the base colors.
  applyRobotVariant({},root,body);
  const mixer=new T.AnimationMixer(body),idle=gltf.animations.find(c=>c.name==='nox_idle');
  if(idle)mixer.clipAction(idle).play();
  return {root,front:true,source:'NOX-1 · GLB et animation de repos du laboratoire',
   animate:(_t,dt)=>mixer.update(dt),dispose(){mixer.stopAllAction();mixer.uncacheRoot(body);disposeGroup(root);}};
 }
 if(name==='CERBÈRE-Ω'){
  const {makeCerbereModel}=await import('./m05-cerbere-model.js?v=cerbere-1');
  const root=makeCerbereModel(T);
  return {root,front:true,source:'CERBÈRE-Ω · quadrupède natif de la Ligne 9',
   animate:t=>root.userData.animate(t,0,true,{cerbereMode:'idle'},t),dispose:()=>disposeGroup(root)};
 }
 if(name==='BASTION-RX'){
  const {createBastionModel}=await import('./m10-bastion-model.js?v=2');
  const root=createBastionModel(T,{low}),pose={rx:{phase:1,reactorOpen:false,waveAt:null,changedAt:0}};
  const loaded=await root.userData.ready;
  return {root,front:true,glb:root.userData.asset,
   source:loaded?'BASTION-RX · unité de siège HELIX · 21 os':'BASTION-RX · châssis de secours',
   animate:t=>root.userData.animate(t,0,true,pose,t),dispose(){root.userData.dispose();root.removeFromParent();}};
 }
 if(name==='NYX-9'){
  const {createM15NyxArt}=await import('./m15-nyx-art.js');
  const assembly=new T.Group();createM15NyxArt(T,assembly,{low:true});
  const root=assembly.getObjectByName('NYX-9 / châssis réel');
  if(!root)throw Error('Châssis de NYX-9 introuvable.');
  return {root,front:true,source:'NYX-9 · châssis réel du laboratoire, sans leurres',dispose:()=>{assembly.attach(root);disposeGroup(assembly);}};
 }
 if(name==='CONVERGENCE PRIME'){
  const {makePrimeArt}=await import('./m20-prime-art.js');
  const assembly=new T.Group(),art=makePrimeArt(T,assembly,{low:true}),root=art.model;
  // The actual GLB replaces the provisional reactor. Wait before the camera measures its dimensions.
  const loaded=await art.ready;
  if(!root)throw Error('Noyau de CONVERGENCE PRIME introuvable.');
  return {root,source:loaded?'CONVERGENCE PRIME · noyau et anneaux natifs du combat':'CONVERGENCE PRIME · réacteur de secours (GLB indisponible)',dispose:()=>{art.root.attach(root);disposeGroup(assembly);}};
 }
 return null;
}
