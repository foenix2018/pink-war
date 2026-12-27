// N08 JANUS | architecture from Blender, original mission/physics unchanged.
export async function prepareM08Architecture(T, scene, {low=false}={}){
 const report={ready:false,active:false,variant:low?'compact':'full',zones:0,triangles:0,drawCalls:0,visible:0,materials:0,existingFinishes:0,failed:[]},root=new T.Group();root.name='JANUS / architecture Blender PBR';
 const base=new URL('./assets/m08-architecture/',import.meta.url), maps=new Map(), mats=new Map(), parts=[],textures=new Set(),pending=[];let disposed=false;
 const materialKeys=['panel','concrete','concreteDark','darkSteel','steel','ceiling','floorConcrete','darkFloor','wetAsphalt','rubber','amber','lightTrim'];
 const loader=new T.TextureLoader();
 function mapSet(key){if(maps.has(key))return maps.get(key);const data={};for(const [slot,channel] of [['map','base'],['normalMap','normal'],['roughnessMap','rough']]){let resolve;pending.push(new Promise(r=>resolve=r));const tex=loader.load(new URL('textures/'+key+'-'+channel+(low?'-256':'')+'.png',base).href,resolve,undefined,()=>{resolve();report.failed.push(key+'/'+channel);});tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=slot==='map'?T.SRGBColorSpace:T.NoColorSpace;tex.flipY=false;tex.anisotropy=low?2:4;data[slot]=tex;textures.add(tex);}maps.set(key,data);return data;}
 function materialFor(source){const key=source.name.replace(/\.\d+$/,'');if(mats.has(key))return mats.get(key);const t=mapSet(key);const m=new T.MeshStandardMaterial({name:'JANUS PBR | '+key,color:0xffffff,...t,roughness:1,metalness:source.metalness,side:T.DoubleSide});m.normalScale.set(key.startsWith('concrete')?.50:.34,key.startsWith('concrete')?.50:.34);mats.set(key,m);return m;}
 // The old walls/floors keep their geometric tessellation and UVs, not an overlay that changes walk height.
 const surfaceFamilies={panel:'panel',concreteDark:'concreteDark',wallJanus:'concrete',agedSteel:'darkSteel',steel:'steel',plate:'panel',graphite:'darkSteel',quayConcrete:'floorConcrete',walkConcrete:'floorConcrete',resin:'darkFloor',roofMembrane:'darkFloor',controlTile:'floorConcrete',archiveDeck:'darkFloor',joinStone:'floorConcrete',wet:'wetAsphalt',courtAsphalt:'wetAsphalt',asphalt:'wetAsphalt',shopHDSheet:'panel',shopHDFrame:'darkSteel',shopHDTrim:'steel',shopHDInset:'darkSteel',archiveGirder:'darkSteel',archiveRail:'steel',eastHDPipe:'steel',eastHDCollar:'darkSteel',commandSteel:'steel',commandDark:'darkSteel'};
 function upgradeSurfaces(M){let count=0;const shared=new Map();for(const [name,key] of Object.entries(surfaceFamilies)){
  const m=M[name];if(!m?.isMaterial||!maps.has(key))continue;
  if(!shared.has(key)){const t=mapSet(key),clone={};for(const [slot,tex] of Object.entries(t)){const c=tex.clone();c.flipY=true;c.needsUpdate=true;clone[slot]=c;textures.add(c);}shared.set(key,clone);}
  const t=shared.get(key);m.map=t.map;m.normalMap=t.normalMap;m.roughnessMap=t.roughnessMap;m.color.setHex(0xffffff);m.roughness=key==='wetAsphalt'?(name==='wet'?.55:.83):1;if(name==='panel')m.metalness=.24;if(name==='plate')m.metalness=.40;
  const scale=(name==='quayConcrete'||name==='walkConcrete'||key==='wetAsphalt')?.28:(key.startsWith('concrete')?.47:.30);m.normalScale?.set(scale,scale);m.needsUpdate=true;count++;
 }report.existingFinishes=count;}
 try{const response=await fetch(new URL(low?'manifest-compact.json':'manifest.json',base));if(!response.ok)throw Error('Missing Blender manifest');const manifest=await response.json();const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');for(const key of new Set(Object.values(surfaceFamilies)))mapSet(key);
 const loaded=await Promise.all(manifest.map(async d=>{const gltf=await new GLTFLoader().loadAsync(new URL(d.file,base).href);const node=gltf.scene;node.name='JANUS | '+d.zone;node.traverse(o=>{if(o.isMesh){const prior=o.material;o.material=materialFor(prior);prior.dispose();o.receiveShadow=true;o.castShadow=!low;o.userData.blenderArchitecture=true;}});return{node,d};}));
 for(const row of loaded){parts.push(row);root.add(row.node);report.triangles+=row.d.triangles;report.drawCalls+=row.d.draws;}await Promise.all(pending);report.zones=parts.length;report.materials=maps.size;report.ready=true;
 }catch(e){report.failed.push(String(e));}
 function apply(M){if(disposed||report.active||!report.ready||report.failed.length)return false;upgradeSurfaces(M);scene.add(root);report.active=true;return true;}
 function update(camera){if(!report.active||!camera?.position)return;let v=0;for(const {node,d}of parts){const [x1,z1,x2,z2]=d.bounds,p=camera.position,dx=Math.max(x1-p.x,0,p.x-x2),dz=Math.max(z1-p.z,0,p.z-z2);node.visible=Math.hypot(dx,dz)<(low?37:80);if(node.visible)v++;}report.visible=v;}
 function dispose(){disposed=true;root.removeFromParent();root.traverse(o=>o.geometry?.dispose());mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}
 return {report,apply,update,dispose};
}
