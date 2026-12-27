// N12 physical residual audit; imported authentic GLB/PWM, live effects and actors untouched.
export function eligibleN12Residual(o){
 if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.geometry.attributes.position.usage===35048||o.userData?.blenderAegisFitout||o.userData?.blenderResidualN12)return null;
 const n=o.name||'',parents=[];let root=null;for(let p=o;p;p=p.parent){if(p.userData?.pwAnimatedS19Patrol===true)return null;parents.push(p.name||'');if(p.name==='M12 — Refuge AEGIS')root=p;}
 const has=re=>parents.some(v=>re.test(v)),mats=Array.isArray(o.material)?o.material:[o.material];
 if(!root||has(/^M12 \/ équipements AEGIS Blender|^M12 · objets des survivants|^AEGIS \/ modules du noyau/))return null;
 if(!mats.some(m=>m?.isMeshStandardMaterial||m?.isMeshBasicMaterial||m?.isMeshStandardNodeMaterial||m?.isMeshBasicNodeMaterial||m?.isMeshPhysicalMaterial))return null;
 if(has(/^Authored functional service rooms/))return 'service-room-architecture';
 if(has(/^Calepinage technique \//))return 'industrial-decks';
 if(has(/^AEGIS \/ Portail, galerie et locaux civils/))return 'shell-structures';
 if(has(/^AEGIS \/ groupes auxiliaires du refuge/) && o.geometry.type==='BufferGeometry')return 'generator-housings';
 if(has(/^Objectif physique \//)&&n==='Objectif / assemblage PBR')return 'operator-fixtures';
 if(/^M12 \/ bâti du refuge/.test(n)||/^AEGIS \/ quartier nord/.test(n)||/^N12 \/ (guérites du portail AEGIS|toitures du refuge)/.test(n))return 'facades';
 if(has(/^ORDRE \/ transport cargo TAUR-12/))return 'cargo-vehicle';
 if(o.parent!==root)return null;
 if(/^AEGIS \/ (sol |liaison )/.test(n))return 'industrial-decks';
 if(/^AEGIS \/ (soubassement|versant rocheux|assise rocheuse|deux crêtes)/.test(n))return 'terrain';
 if(/^AEGIS \/ (panneaux vitrés du dôme|optiques des émetteurs)/.test(n))return 'dome-fixtures';
 if(/^AEGIS \/ plaque/.test(n))return 'sign-plates';
 if(o.isInstancedMesh){
  // Rain is a live particle batch; unlike authored glass it is intentionally never culled.
  if(!o.frustumCulled&&mats.some(m=>m?.transparent&&m.opacity<=.25))return null;
  if(['BoxGeometry','CylinderGeometry','ConeGeometry','IcosahedronGeometry','ExtrudeGeometry','PlaneGeometry','BufferGeometry'].includes(o.geometry.type))return ['ConeGeometry','IcosahedronGeometry'].includes(o.geometry.type)?'terrain-instances':o.geometry.type==='PlaneGeometry'?'road-markings':'architecture-instances';
 }
 if(n===''&&o.geometry.type==='BufferGeometry'&&mats.some(m=>m?.isMeshStandardMaterial&&!m.transparent))return 'shell-structures';
 return null;
}
export function geometryKey(g){
 let a=2166136261,b=0x9e3779b9;const q=n=>{const x=Math.round(n*100000);a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2246822519)>>>0;};
 const attrs=['position','normal','uv','uv1','uv2','color'];for(const k of attrs){const v=g.attributes[k];q(v?.count||0);if(v)for(let i=0;i<v.count;i++){q(v.getX(i));if(v.itemSize>1)q(v.getY(i));if(v.itemSize>2)q(v.getZ(i));if(v.itemSize>3)q(v.getW(i));}}
 q(g.index?.count||0);if(g.index)for(const n of g.index.array)q(n);for(const x of g.groups||[]){q(x.start);q(x.count);q(x.materialIndex)}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');
}
