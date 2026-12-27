export function activeMatrices(o){return o.isInstancedMesh?Array.from(o.instanceMatrix.array.slice(0,o.count*16)):null;}
export function activeInstanceCount(o){return o.isInstancedMesh?o.count:1;}
export function eligibleN19Residual(o){
 if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.geometry.attributes.position.usage===35048||o.userData?.blenderResidualN19)return null;
 const n=o.name||'',parents=[];for(let p=o;p;p=p.parent){if(p.userData?.pwAnimatedS19Patrol===true)return null;parents.push(p.name||'');}
 const has=re=>parents.some(v=>re.test(v)),mats=Array.isArray(o.material)?o.material:[o.material],type=o.geometry.type;
 if(has(/^Chapitre 19 \/ citadelle Blender$|^N19 Blender|^Intérieur |^ORDRE \/ REC-04|^ORDRE · Défenses|^GAB-1 \/|^CAR-14 \/|^SY-05 \/|^P-07 \/|^Ciel \/|^Écran \/|^Forge \/ coulée|^Bassin \/ eau|^05 \/ écume|^02 \/ reflet/))return null;
 if(!mats.some(m=>m?.isMeshStandardMaterial||m?.isMeshBasicMaterial||m?.isMeshPhysicalMaterial||m?.isMeshStandardNodeMaterial))return null;
 if(mats.every(m=>m?.transparent)&&!has(/^Citadelle \/ vie \/ usine$/))return null;
 if(type==='PlaneGeometry'&&mats.some(m=>m?.map||m?.transparent))return null;
 if(type==='SphereGeometry'&&mats.every(m=>m?.isMeshBasicMaterial)&&!has(/^19 bis \/ 03/))return null;
 if(has(/^19 bis \/ découverte$/)){
  if(n==='19bis / ciel continu'||n==='19bis / eau de ruissellement')return null;
  if(n==='19bis / terrain de marche'||/^Éboulis|^N19 \/ escarpements/.test(n)||has(/^Éboulis/))return 'island-landscape';
  if(has(/^19 bis \/ citadelle monumentale$/))return 'citadel-facade';
  if(has(/^19bis \/ sas de reconnaissance$/))return 'recon-sas';
  if(has(/^19 bis \/ 02 Première ligne/))return 'front-architecture';
  if(has(/^19 bis \/ 03 Checkpoint/))return 'rail-architecture';
  return 'viaduct-and-island';
 }
 if(has(/^Citadelle \/ vie \/ forge$/)&&/^04 \/ (chariots|roues|repères)/.test(n))return 'forge-carriers';
 if(has(/^Citadelle \/ vie \/ bassin$/)&&has(/^05 \/ volant P-05$/))return 'basin-valve';
 if(has(/^Citadelle \/ vie \/ usine$/)&&!mats.every(m=>m?.isMeshBasicMaterial)&&type!=='PlaneGeometry'){
  // Authored physical guardrails, carrier fixtures and transparent stationary covers.
  return 'factory-service';
 }
 return null;
}
export function geometryKey(g){
 let a=2166136261,b=0x9e3779b9;const q=n=>{const x=Math.round(n*100000);a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2246822519)>>>0;};
 const attrs=['position','normal','uv','uv1','uv2','color'];for(const k of attrs){const v=g.attributes[k];q(v?.count||0);if(v)for(let i=0;i<v.count;i++){q(v.getX(i));if(v.itemSize>1)q(v.getY(i));if(v.itemSize>2)q(v.getZ(i));if(v.itemSize>3)q(v.getW(i));}}
 q(g.index?.count||0);if(g.index)for(const n of g.index.array)q(n);for(const x of g.groups||[]){q(x.start);q(x.count);q(x.materialIndex)}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');
}
