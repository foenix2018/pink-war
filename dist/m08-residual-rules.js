// Final N08 static audit: real root batches and physical object templates, not game FX or actor limbs.
export function eligibleN08Residual(o){
 if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.geometry.attributes.position.usage===35048||o.userData?.blenderOperatorEquipment||o.userData?.blenderUtilityEquipment||o.userData?.blenderStaticN08||o.userData?.blenderResidualN08)return null;
 const names=[];let janusRoot=null;for(let p=o;p;p=p.parent){if(p.userData?.pwAnimatedS19Patrol===true)return null;names.push(p.name||'');if(p.name==='M08 / Les ordres de JANUS')janusRoot=p;if(!p.visible&&p.userData?.pwS19FallbackHidden!==true)return null;}
 const has=re=>names.some(n=>re.test(n)),mats=Array.isArray(o.material)?o.material:[o.material];
 if(has(/^Horizon · vesper-rain-towers/))return 'skyline';
 if(!janusRoot||has(/ORDRE · humains augmentés|Blender \/|M08 · équipement JANUS Blender|matériel utilitaire JANUS Blender|AEGIS \/ parabole|Ateliers JANUS \/ bras de convoyage|JANUS \/ cœur d’interconnexion|JANUS \/ rangées des archives|JANUS \/ archives groupées|JANUS \/ consoles de surveillance|ruissellement du quai|pluie extérieure|brume|mist|arc portal|nano|particules|embruns|reflet dynamique|rayon lumineux|spotlight|searchlight/i))return null;
 if(!mats.some(m=>m?.isMeshStandardMaterial||m?.isMeshBasicMaterial&&!m.transparent))return null;
 // Anonymous patrol actors have a transparent cone under their moving group. Keep actor geometry/effects.
 for(let p=o.parent;p&&p!==janusRoot;p=p.parent){if(!p.name&&p.children.some(c=>c.geometry?.type==='ConeGeometry'&&c.material?.transparent))return null;}
 if(has(/Fixation \/|Objectif physique/))return 'objective-fixtures';
 if(has(/Escalier \/|rampe-passerelle|rampe-toit/))return 'stairs';
 if(has(/JANUS \/ alimentation et caméras extérieures/))return 'camera-housings';
 if(has(/JANUS \/ rouleaux usinés/))return 'rollers';
 if(o.parent===janusRoot&&o.isInstancedMesh)return 'building-templates';
 if(o.parent===janusRoot&&o.geometry.type==='BufferGeometry')return 'building-batches';
 if(o.parent===janusRoot)return 'building-fixtures';
 return 'remaining-physical';
}
export function geometryKey(g){
 let a=2166136261,b=0x9e3779b9;const q=n=>{const x=Math.round(n*100000);a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2246822519)>>>0;};
 const attrs=['position','normal','uv','uv1','uv2','color'];for(const k of attrs){const v=g.attributes[k];q(v?.count||0);if(v)for(let i=0;i<v.count;i++){q(v.getX(i));if(v.itemSize>1)q(v.getY(i));if(v.itemSize>2)q(v.getZ(i));if(v.itemSize>3)q(v.getW(i));}}
 q(g.index?.count||0);if(g.index)for(const n of g.index.array)q(n);for(const x of g.groups||[]){q(x.start);q(x.count);q(x.materialIndex)}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');
}
