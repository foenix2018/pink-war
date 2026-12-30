// N16: all actual physical scenery except known original Blender masters,
// approved character models, runtime/shader surfaces and dynamic scene displays.
export function eligibleN16Residual(o){
 if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.geometry.attributes.position.usage===35048||o.userData?.blenderSecurityReader||o.userData?.blenderResidualN16||o.userData?.n16ArchitectureV104)return null;
 const n=o.name||'',parents=[];let root=null;for(let p=o;p;p=p.parent){if(p.userData?.pwAnimatedS19Patrol===true)return null;parents.push(p.name||'');if(p.name==='M16 — Ce qui reste de nous')root=p;}
 if(!root)return null;
 const has=re=>parents.some(v=>re.test(v)),mats=Array.isArray(o.material)?o.material:[o.material],type=o.geometry.type,shape=n.split('|')[0];
 if(has(/^PINK \/ Mobilier des annexes|^N16 \/ pupitre du sas de sécurité|^N16 \/ boîtier écran du sas|Ombres de contact|Ombres douces/))return null;
 // Exact originals built/exported previously by Blender and stored in the repository as indexed JS meshes.
 if(/^mem-/.test(shape)||/^med-/.test(shape)||['archivePull','archiveLamp','conceptCarrier'].includes(shape)||/^PINK \/ tête de tunnel en béton coffré|^PINK \/ huisserie avec retours profonds|^PINK \/ visière de lampe pliée/.test(n))return null;
 if(!mats.some(m=>m?.isMeshStandardMaterial||m?.isMeshBasicMaterial||m?.isMeshStandardNodeMaterial||m?.isMeshBasicNodeMaterial||m?.isMeshPhysicalMaterial))return null;
 if(has(/^Objectif physique \//))return n==='Objectif / assemblage PBR'?'operator-fixtures':null;
 if(/\/ fragments$|^N16 \/ eau|^N16 \/ flaques|^N16 \/ traces de pluie|^N16 \/ humidité|^M16 \/ échappement|^Sas \/ lueurs|^PINK \/ ruissellement/.test(n))return null;
 if(type==='SphereGeometry'&&mats.some(m=>m?.isMeshBasicMaterial)&&!n){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();if(o.geometry.boundingSphere.radius>100)return null;}
 if((type==='PlaneGeometry'||type==='ShapeGeometry')&&mats.every(m=>m?.isMeshBasicMaterial&&m.transparent))return null;
 if(has(/^AEGIS \/ hélicoptère d’extraction/))return 'civil-evac-airframe';
 if(has(/^ORDRE \/ drone de patrouille/))return 'patrol-visuals';
 if(has(/^Éboulis \//)||/^Massif sculpté|^Voûte rocheuse|^Chemin \/|^AEGIS \/ lisière|^ORDRE \/ herbes/.test(n)||shape==='needles'||shape==='leaf')return 'landscape';
 if(has(/^M16 \/ sas de capture/))return 'security-structure';
 if(has(/^Rideau PINK \/ battant motorisé/))return 'motorized-gate';
 if(has(/^M16 \/ supports de lecture des archives/))return 'archive-reader-hardware';
 if(has(/^Calepinage technique \//)||/sol affleurant|^N16 \/ voie continue|^N16 \/ béton taloché|^N16 \/ raccord de béton/.test(n))return 'physical-decks';
 if(mats.some(m=>m?.isMeshPhysicalMaterial)&&/verre|vitrage|^$/.test(n))return 'physical-glazing';
 if(/^N16 \/ voussoir|^N16 \/ plafond|^N16 \/ couronne|^N16 \/ parement|^M16 \/ voûte|^M16 \/ toiture|^M16 \/ corniches|toit sur dalle|ouverture traversante/.test(n))return 'architectural-shells';
 if(/^N16 \/ conduite|^N16 \/ bride/.test(n))return 'mechanical-conduits';
 if(/^boxUV/.test(shape)||/^N16 \| paroi/.test(n))return 'architecture-panels';
 if(/^Mobilier fixe/.test(n))return 'fixed-equipment';
 if(o.isInstancedMesh&&n.includes('|'))return 'industrial-fixtures';
 if(n&&/PINK|AEGIS|ORDRE|N16|M16/.test(n))return 'fixed-assemblies';
 if(type==='PlaneGeometry'&&mats.some(m=>m?.isMeshBasicMaterial&&m.map))return 'physical-labels';
 if(type==='BoxGeometry'||type==='BufferGeometry'||type==='CylinderGeometry'||type==='ExtrudeGeometry'||type==='TorusGeometry'||type==='TubeGeometry'||type==='SphereGeometry'||type==='PlaneGeometry'||type==='ShapeGeometry'||type==='ConeGeometry')return 'fixed-assemblies';
 return null;
}
export function geometryKey(g){
 let a=2166136261,b=0x9e3779b9;const q=n=>{const x=Math.round(n*100000);a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2246822519)>>>0;};
 const attrs=['position','normal','uv','uv1','uv2','color'];for(const k of attrs){const v=g.attributes[k];q(v?.count||0);if(v)for(let i=0;i<v.count;i++){q(v.getX(i));if(v.itemSize>1)q(v.getY(i));if(v.itemSize>2)q(v.getZ(i));if(v.itemSize>3)q(v.getW(i));}}
 q(g.index?.count||0);if(g.index)for(const n of g.index.array)q(n);for(const x of g.groups||[]){q(x.start);q(x.count);q(x.materialIndex)}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');
}
