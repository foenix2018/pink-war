// N15 physical surfaces only, independent of streamed PINK Blender packets.
const STREAM=new Set(['lab-suite-0','lab-suite-1','lab-suite-2','lab-suite-3','archives-suite-0','archives-suite-1','archives-suite-2','archives-suite-3','pods-suite-0','pods-suite-1','data-suite-0','data-suite-1','data-suite-2','data-suite-3','destruct-suite-0','destruct-suite-1','destruct-suite-2','destruct-suite-3','access','security','arena','security-yard','lab-yard','archive-yard','data-yard','evac-yard','archive-pods','pods-data','data-destruct','nyx-lab','plenum-lab','plenum-archives','plenum-data','plenum-destruct']);
export function eligibleN15Residual(o){
 if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.geometry.attributes.position.usage===35048||o.userData?.blenderFamilyRegister||o.userData?.blenderResidualN15||o.userData?.m15OwnedGeometry)return null;
 const n=o.name||'',parents=[];let root=null;for(let p=o;p;p=p.parent){if(p.userData?.pwAnimatedS19Patrol===true)return null;parents.push(p.name||'');if(['M15 — Les quatre enfants / massif PINK','ZonesCalmesCh15','M15 · Laboratoire de rémanence / sas ouest'].includes(p.name))root=p;}
 const has=re=>parents.some(v=>re.test(v)),mats=Array.isArray(o.material)?o.material:[o.material];
 if(!root||has(/^M15 \/ Massif PINK, atelier Blender|^PINK \/ Mobilier des annexes|^Phase Enfants \/ quatre caissons Blender|^Phase Enfants \/ cadres de secours|corps en tenue de stase|teint et traits du concept|Ombres de contact|Ombres douces|^Cascade|^Bassin naturel/))return null;
 if(!mats.some(m=>m?.isMeshStandardMaterial||m?.isMeshBasicMaterial||m?.isMeshStandardNodeMaterial||m?.isMeshBasicNodeMaterial||m?.isMeshPhysicalMaterial))return null;
 if(n.startsWith('roc-')||STREAM.has(n.split('|')[5]))return null;
 if(root.name==='ZonesCalmesCh15'){
  if(o.geometry.type==='ConeGeometry'&&mats.some(m=>m?.transparent))return null;
  return 'gold-register-physical';
 }
 if(root.name==='M15 · Laboratoire de rémanence / sas ouest'){
  if(o.geometry.type==='PlaneGeometry'&&mats.some(m=>m?.isMeshBasicMaterial&&!m.map))return null;
  return 'nyx-lab-structure';
 }
 if(has(/^Éboulis \/ éclats, pierres et blocs/))return 'terrain-scree';
 if(has(/^Identification unique du site C-01/))return 'mounted-signs';
 if(has(/^ORDRE \/ drone de patrouille/))return 'patrol-visuals';
 if(has(/^Objectif physique \//))return n==='Objectif / assemblage PBR'?'operator-fixtures':null;
 if(has(/^PINK WARS \/ .*plaque physique/))return 'mounted-signs';
 if(has(/^Calepinage technique \//))return 'industrial-decks';
 if(has(/^Porte \/ m15-access/))return 'access-door-physical';
 if(has(/^N15 \/ archives familiales de la Phase Enfants/)){
  if(/^Ailleurs \/ enregistrement|^Empreinte de Gabrielle|^Empreinte de Carla/.test(n))return null;
  return 'family-memory-physical';
 }
 if(has(/^PINK \/ Salle de hibernation de Gabrielle et Carla/))return 'blue-lab-hardware';
 if(has(/\/ vitrage incliné/))return 'stasis-glazing';
 if(has(/^ORDRE \/ laboratoire C-01/)){
  if(o.geometry.type==='PlaneGeometry'&&mats.some(m=>m?.isMeshBasicMaterial))return null;
  return 'c01-facade';
 }
 // No cinematic or character meshes outside the physical scopes above.
 if(o.parent!==root){
  if(!o.parent.name&&['BoxGeometry','BufferGeometry','TorusGeometry','CylinderGeometry','SphereGeometry','ExtrudeGeometry'].includes(o.geometry.type))return 'fixed-assemblies';
  return null;
 }
 if(o.isInstancedMesh&&n.includes('|')){
  if(/^boxUV/.test(n))return 'architecture-panels';
  return 'industrial-fixtures';
 }
 if(/^Abri alpin \/ vitrage|^PINK \/ baie d’observation/.test(n))return 'architectural-glazing';
 if(/^Massif PINK \/ roche|^Voûte rocheuse/.test(n))return 'terrain';
 if(/^Chemin \/ sol|dalle intérieure affleurante/.test(n))return 'industrial-decks';
 if(/^Abri alpin \/ pan |^M15 \/ portails|^M15 \/ parois|^N15 \/ Toit|^N15 \/ Sas-tranche|^N15 \/ dôme thermique/.test(n))return 'architectural-shells';
 if(!n&&o.geometry.type==='SphereGeometry'&&mats.some(m=>m?.isMeshBasicMaterial))return null;
 if(!n&&o.geometry.type==='PlaneGeometry'&&mats.some(m=>m?.isMeshBasicMaterial||m?.transparent))return null;
 if(!n&&['BufferGeometry','BoxGeometry','PlaneGeometry','CylinderGeometry','TorusGeometry','ExtrudeGeometry','SphereGeometry'].includes(o.geometry.type))return 'fixed-assemblies';
 return null;
}
export function geometryKey(g){
 let a=2166136261,b=0x9e3779b9;const q=n=>{const x=Math.round(n*100000);a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2246822519)>>>0;};
 const attrs=['position','normal','uv','uv1','uv2','color'];for(const k of attrs){const v=g.attributes[k];q(v?.count||0);if(v)for(let i=0;i<v.count;i++){q(v.getX(i));if(v.itemSize>1)q(v.getY(i));if(v.itemSize>2)q(v.getZ(i));if(v.itemSize>3)q(v.getW(i));}}
 q(g.index?.count||0);if(g.index)for(const n of g.index.array)q(n);for(const x of g.groups||[]){q(x.start);q(x.count);q(x.materialIndex)}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');
}
