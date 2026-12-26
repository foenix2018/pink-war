// PINK WARS N05: Blender-authored station equipment, verified Poly Haven CC0.
// Replaces visual fallback only when all authored placements and template roots validate.
export async function installM05StationEquipmentLot3(T,root,{low,records,legacy}) {
 const report={ready:false,variant:low?'compact':'normal',placements:0,cargo:0,trianglesUnique:0,batchesUnique:0};let source=null;
 try{
  const counts={};for(const r of records){counts[r.kind]=(counts[r.kind]||0)+1;}
  if(counts.TICKET!==2||counts.VENDING!==1||counts.KIOSK!==4||counts.STRETCHER!==2||counts.REEL!==1||counts.HALL_CRATES!==1||counts.JANUS_RACK!==4||(counts.STALL_RED||0)+(counts.STALL_BLUE||0)!==11||counts.TRACK_JUNCTION!==2)throw Error('Incorrect N05 survey: '+JSON.stringify(counts));
  if(!legacy?.children.length)throw Error('Legacy group missing');
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const file=low?'n05-station-equipment-lot3-compact.glb':'n05-station-equipment-lot3.glb';source=(await new GLTFLoader().loadAsync(new URL('./assets/m05/obj/'+file,import.meta.url).href)).scene;
  if(!root.parent)throw Error('World removed during download');
  const keys=['TICKET','VENDING','STALL_BLUE','STALL_RED','KIOSK','JANUS_RACK','REEL','STRETCHER','HALL_CRATES','MARKET_CRATE','MARKET_CARTON','TRACK_JUNCTION'];
  const parts=Object.fromEntries(keys.map(k=>[k,source.getObjectByName(k)]));if(Object.values(parts).some(o=>!o))throw Error('Blender template missing');
  source.updateMatrixWorld(true);
  for(const [k,p] of Object.entries(parts)){p.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.userData.noWorldShadow=true;report.batchesUnique++;report.trianglesUnique+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});}
  const final=new T.Group();final.name='N05 / équipements de station, Halles et JANUS';
  // Room-based rendering only on the compact profile. Adjacent rooms remain visible.
  // Unknown position or creator outside walkable rooms fails open.
  const neighborhoods={
   hall:['rue','escalier','hall','local','couloir1','secours'],
   market:['halles','couloir2','couloirE','abri'],
   quay:['quai','couloirE','abri','tunnel'],
   vent:['ventilation','tunnel','quai','pompes'],
   janus:['chambre','voie','orme','cabine','sas'],
   track:['voie','sas','chambre']
  };
  const areas=Object.fromEntries(Object.keys(neighborhoods).map(k=>{const g=new T.Group();g.name='N05 / secteur '+k;final.add(g);return [k,g];}));
  const areaFor=k=>k.startsWith('STALL_')||k==='KIOSK'?'market':k==='VENDING'?'quay':k==='REEL'?'vent':k==='JANUS_RACK'?'janus':k==='TRACK_JUNCTION'?'track':'hall';
  let lastVisibility='';
  function updateVisibility(eyeRoom,playerRoom){
   if(!low)return;
   const key=eyeRoom+'|'+playerRoom;if(key===lastVisibility)return;lastVisibility=key;
   for(const [k,g] of Object.entries(areas))g.visible=!eyeRoom||!playerRoom||neighborhoods[k].includes(eyeRoom)||neighborhoods[k].includes(playerRoom);
  }
  // Real CC0 goods use the same mesh and PBR materials for every occurrence.
  const boxOf=k=>new T.Box3().setFromObject(parts[k]),height=k=>boxOf(k).getSize(new T.Vector3()).y;
  const cargo=[], boxCache=Object.fromEntries(keys.map(k=>[k,boxOf(k)]));
  function appendCargo(parent,key,x,y,z,yaw=0,scale=1){cargo.push({parent,key,x,y:y-boxCache[key].min.y*scale,z,yaw,scale});}
  for(const r of records) {
   const node=parts[r.kind].clone(true);node.name='N05 / '+r.kind+' @ '+r.x+','+r.z;node.position.set(r.x,r.y,r.z);node.rotation.set(0,r.yaw,0);
   areas[areaFor(r.kind)].add(node);report.placements++;
   if(r.kind.startsWith('STALL_')){
    appendCargo(node,'MARKET_CRATE',-.74,1.10,-.04,0,1.0);appendCargo(node,'MARKET_CARTON',.15,1.10,-.04,.04,1.0);appendCargo(node,'MARKET_CARTON',.66,1.10,.02,-.08,.82);
    appendCargo(node,'MARKET_CRATE',-.15,.2755,0,Math.PI,1.04);
   }
   if(r.kind==='HALL_CRATES'){
    // All parcel layers are grounded at the exact previous 1.6m containment footprint.
    const H=height('MARKET_CARTON')*1.25,pallet=boxOf('HALL_CRATES').max.y;
    for(let i=0;i<2;i++)for(const x of [-.40,.40])for(const z of [-.31,.31])appendCargo(node,'MARKET_CARTON',x,pallet+i*H,z,0,1.25);
    for(const x of [-.40,.40])appendCargo(node,'MARKET_CRATE',x,pallet+2*H,.02,0,1.15);
   }
  }
  // Instance goods in small spatial bins, preserving detail and frustum rejection.
  final.updateMatrixWorld(true);
  const bins=new Map(),tmp=new T.Object3D(),m=new T.Matrix4(),local=new T.Matrix4(),inverse=new T.Matrix4();
  for(const c of cargo){
   tmp.position.set(c.x,c.y,c.z);tmp.rotation.set(0,c.yaw,0);tmp.scale.setScalar(c.scale);tmp.updateMatrix();
   const area=c.parent.position.x<20?'hall':'market';
   const k=c.key+' / '+area+' '+Math.floor(c.parent.position.x/14)+':'+Math.floor(c.parent.position.z/14);
   if(!bins.has(k))bins.set(k,{key:c.key,area,matrices:[]});
   bins.get(k).matrices.push(new T.Matrix4().multiplyMatrices(c.parent.matrixWorld,tmp.matrix));report.cargo++;
  }
  for(const [bin,{key,area,matrices}] of bins){
   const sourceRoot=parts[key];inverse.copy(sourceRoot.matrixWorld).invert();sourceRoot.traverse(o=>{if(!o.isMesh)return;
    local.multiplyMatrices(inverse,o.matrixWorld);
    const inst=new T.InstancedMesh(o.geometry,o.material,matrices.length);inst.name='N05 / CC0 '+bin;inst.castShadow=false;inst.receiveShadow=true;inst.userData.noWorldShadow=true;
    matrices.forEach((v,i)=>inst.setMatrixAt(i,m.multiplyMatrices(v,local)));inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();areas[area].add(inst);
   });
  }
  // Atomic commit. Original game device groups and JANUS animated lights are untouched.
  root.add(final);legacy.visible=false;for(const r of records)for(const o of r.old||[])o.visible=false;
  report.ready=true;report.counts=counts;return {...report,updateVisibility};
 }catch(error){if(source){const g=new Set(),m=new Set(),t=new Set();source.traverse(o=>{if(o.geometry)g.add(o.geometry);for(const mat of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){m.add(mat);for(const v of Object.values(mat))if(v?.isTexture)t.add(v);}});g.forEach(x=>x.dispose());m.forEach(x=>x.dispose());t.forEach(x=>x.dispose());}console.warn('[N05 kit 3]',error?.message||error);return {...report,error:String(error?.message||error)};}
}
