// N14 physical residual only; all original authored PWM/GLB and animated actors preserved.
export function eligibleN14Residual(o){
 if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.geometry.attributes.position.usage===35048||o.userData?.blenderTowerEquipment||o.userData?.blenderResidualN14)return null;
 const n=o.name||'',parents=[];let root=null;for(let p=o;p;p=p.parent){if(p.userData?.pwAnimatedS19Patrol===true)return null;parents.push(p.name||'');if(p.name==='M14 — Tour de convergence')root=p;}
 const has=re=>parents.some(v=>re.test(v)),mats=Array.isArray(o.material)?o.material:[o.material];
 if(!root||has(/^M14 \/ équipements de la Tour modélisés Blender|^M14 \/ équipements d’origine en secours|^Secours \/|Ombres de contact|Ombres douces|^Carte de briefing|écrans de surveillance intégrés|^Affichage mural/))return null;
 if(!mats.some(m=>m?.isMeshStandardMaterial||m?.isMeshBasicMaterial||m?.isMeshStandardNodeMaterial||m?.isMeshBasicNodeMaterial||m?.isMeshPhysicalMaterial))return null;
 if(has(/^ORDRE \/ drone de patrouille/))return 'patrol-visuals';
 if(has(/^Objectif physique \//)&&n==='Objectif / assemblage PBR')return 'operator-fixtures';
 if(has(/^PINK WARS \/ .*plaque physique/))return 'mounted-signs';
 if(has(/^Calepinage technique \//))return 'industrial-decks';
 if(has(/^Faisceaux électriques /))return 'cable-looms';
 if(has(/^Ascenseur central \/ cage/))return 'lift-cabin';
 if(has(/^CONVERGENCE \/ chambre de couplage optique/))return 'convergence-machine';
 if(o.parent!==root)return null;
 if(/^M14 \/ sol /.test(n))return 'industrial-decks';
 if(/^Massif \/ crêtes/.test(n))return 'terrain';
 if(/^Verrière levage/.test(n))return 'lift-glazing';
 if(/^CONVERGENCE \//.test(n))return 'core-chamber';
 if(/^M14 \/ Ossature sculptée/.test(n))return 'spire';
 if(/^N14 \/ toit|^N14 \/ parois plissées|^M14 \/ abris techniques/.test(n))return 'architectural-shells';
 if(o.isInstancedMesh&&n.includes('|')){
  if(/^boxUV/.test(n))return 'architecture-panels';
  return 'industrial-fixtures';
 }
 // Fixed ramp/slab shells and physical evacuation craft parts.
 if(!n&&o.geometry.type==='BoxGeometry')return 'structural-ramps';
 if(!n&&o.geometry.type==='CylinderGeometry')return 'support-platforms';
 if(!n&&o.geometry.type==='ExtrudeGeometry')return 'evacuation-vehicle';
 if(!n&&o.geometry.type==='TorusGeometry')return 'core-chamber';
 // Sky dome is not a physical object; never model atmospherics in Blender.
 return null;
}
export function geometryKey(g){
 let a=2166136261,b=0x9e3779b9;const q=n=>{const x=Math.round(n*100000);a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2246822519)>>>0;};
 const attrs=['position','normal','uv','uv1','uv2','color'];for(const k of attrs){const v=g.attributes[k];q(v?.count||0);if(v)for(let i=0;i<v.count;i++){q(v.getX(i));if(v.itemSize>1)q(v.getY(i));if(v.itemSize>2)q(v.getZ(i));if(v.itemSize>3)q(v.getW(i));}}
 q(g.index?.count||0);if(g.index)for(const n of g.index.array)q(n);for(const x of g.groups||[]){q(x.start);q(x.count);q(x.materialIndex)}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');
}
