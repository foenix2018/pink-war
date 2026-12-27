// M13 physical remainder: preexisting Blender PWM/GLB and animated people retained.
export function eligibleN13Residual(o){
 if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.geometry.attributes.position.usage===35048||o.userData?.blenderLabFitout||o.userData?.blenderResidualN13)return null;
 const n=o.name||'',parents=[];let root=null;for(let p=o;p;p=p.parent){if(p.userData?.pwAnimatedS19Patrol===true)return null;parents.push(p.name||'');if(p.name==='M13 — ORDRE BIO-LAB')root=p;}
 const has=re=>parents.some(v=>re.test(v)),mats=Array.isArray(o.material)?o.material:[o.material];
 if(!root||has(/^M13 \/ équipements laboratoire Blender|^M13 · mobilier des vies contrôlées|^Silhouette en stase|^Secteur 13 \/ |^M13 \/ mobilier du quartier|Ombres de contact|Ombres douces|condensation des extracteurs|^Eau du bassin|cascade|^Écume/))return null;
 if(!mats.some(m=>m?.isMeshStandardMaterial||m?.isMeshBasicMaterial||m?.isMeshStandardNodeMaterial||m?.isMeshBasicNodeMaterial||m?.isMeshPhysicalMaterial))return null;
 // Preserve genuine loaded PWM machinery; the residual is only the native assembly.
 if(has(/^ORDRE \/ drone de patrouille/))return 'patrol-visuals';
 if(has(/^Objectif physique \//)&&n==='Objectif / assemblage PBR')return 'operator-fixtures';
 if(has(/^PINK WARS \/ .*plaque physique/))return 'mounted-signs';
 if(has(/^Calepinage technique \//))return 'industrial-decks';
 if(has(/^M13 \/ secteur habité du Directoire/)&&o.parent?.name==='Podium résidentiel du Directoire')return 'civic-facades';
 if(has(/^M13 \/ (enveloppes du complexe suspendu|socles porteurs des annexes)/))return 'support-structures';
 // Six open ventilators have animated hubs and five blades each, with
 // authored group transforms. Keep rotating groups and replace visual geometry only.
 if(o.parent?.parent===root&&!o.parent.name&&['ExtrudeGeometry','CylinderGeometry'].includes(o.geometry.type))return 'ventilator-rotation';
 if(o.parent!==root)return null;
 if(/^M13 \/ sol /.test(n)||/^r-(security|research|stase|reactor)$/.test(n))return 'industrial-decks';
 if(/^N13 \/ (anneau blindé|toitures des annexes)/.test(n))return 'support-structures';
 if(/^massif Vesper|^BIO-LAB \/ crêtes/.test(n))return 'terrain';
 if(/^VTOL ·/.test(n))return 'evacuation-vehicle';
 if(/-vitrage$/.test(n))return 'sample-vessels';
 if(o.isInstancedMesh&&n.includes('|')){
  if(/^(bioTank|containment)/.test(n)||/\|containment/.test(n))return 'containment-supports';
  if(/^(rock|needles)/.test(n)||/\|terrainRock\|/.test(n))return 'terrain-instances';
  if(/^boxUV/.test(n))return 'architecture-panels';
  return 'industrial-fixtures';
 }
 // The visors are physical transparent shells, not a projected image.
 // Wet patches and water are live surface effects and remain runtime.
 if(n===''&&o.geometry.type==='CylinderGeometry'&&mats.some(m=>m?.transparent))return 'containment-glass';
 if(n===''&&['CylinderGeometry','TorusGeometry'].includes(o.geometry.type)&&mats.some(m=>m?.isMeshStandardMaterial&&!m.transparent))return 'ventilator-housings';
 return null;
}
export function geometryKey(g){
 let a=2166136261,b=0x9e3779b9;const q=n=>{const x=Math.round(n*100000);a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2246822519)>>>0;};
 const attrs=['position','normal','uv','uv1','uv2','color'];for(const k of attrs){const v=g.attributes[k];q(v?.count||0);if(v)for(let i=0;i<v.count;i++){q(v.getX(i));if(v.itemSize>1)q(v.getY(i));if(v.itemSize>2)q(v.getZ(i));if(v.itemSize>3)q(v.getW(i));}}
 q(g.index?.count||0);if(g.index)for(const n of g.index.array)q(n);for(const x of g.groups||[]){q(x.start);q(x.count);q(x.materialIndex)}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');
}
