// M17 residual physical scenery, scoped to the legacy art root only.
// All original streamed Blender packets remain intact.
export function activeMatrices(o){const a=o.instanceMatrix?.array;if(!a)return null;const out=[];for(let i=0;i<o.count*16;i+=16){let sum=0;for(let c=0;c<3;c++)for(let r=0;r<3;r++)sum+=Math.abs(a[i+c*4+r]);if(sum>1e-8)for(let k=0;k<16;k++)out.push(a[i+k]);}return out;}
export function activeInstanceCount(o){if(!o.isInstancedMesh)return 1;const a=o.instanceMatrix.array;let n=0;for(let i=0;i<o.count*16;i+=16){let sum=0;for(let c=0;c<3;c++)for(let r=0;r<3;r++)sum+=Math.abs(a[i+c*4+r]);if(sum>1e-8)n++;}return n;}
export function eligibleN17Residual(o){
 if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.geometry.attributes.position.usage===35048||o.userData?.blenderResidualN17)return null;
 const n=o.name||'',parents=[];let root=null;for(let p=o;p;p=p.parent){if(p.userData?.pwAnimatedS19Patrol===true)return null;parents.push(p.name||'');if(!p.visible&&p.userData?.pwS19FallbackHidden!==true)return null;if(p.name==='M17 — Le soulèvement des hommes')root=p;}
 if(!root||activeInstanceCount(o)===0)return null;
 const has=re=>parents.some(v=>re.test(v)),mats=Array.isArray(o.material)?o.material:[o.material],type=o.geometry.type;
 if(has(/^civ_|^AEGIS · accueil$|^Les Épars$|^Services civils$|^Habitante$|^Habitant$|^Technicienne civile$|^Guetteur des Épars$|Ombres de contact|Ombres douces|^Réponses civiles|^Reflets lointains/))return null;
 if(!mats.some(m=>m?.isMeshStandardMaterial||m?.isMeshBasicMaterial||m?.isMeshStandardNodeMaterial||m?.isMeshBasicNodeMaterial||m?.isMeshPhysicalMaterial))return null;
 if(has(/^Objectif physique \//))return n==='Objectif / assemblage PBR'?'operator-fixtures':null;
 if(type==='SphereGeometry'&&mats.some(m=>m?.isMeshBasicMaterial)&&!n){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();if(o.geometry.boundingSphere.radius>100)return null;}
 if((type==='PlaneGeometry'||type==='ShapeGeometry')&&mats.every(m=>m?.isMeshBasicMaterial&&(m.transparent||m.map)))return null;
 if(has(/^AEGIS \/ poste de transmission PINK|^VESPER \/ relais public de quartier|^Appuis des relais civils du lointain|^Mâts discrets des liaisons urbaines/))return 'civil-relay';
 if(has(/^VESPER \/ rassemblement et appels civils/))return null;
 if(has(/^ORDRE \/ drone de patrouille/))return 'patrol-visuals';
 if(/\/ fragments$|^N17 \/ eau|^N17 \/ flaques|^N17 \/ traces de pluie|^N17 \/ humidité|^M17 \/ échappement|^PINK \/ ruissellement/.test(n))return null;
 if(has(/^Éboulis \//)||/^Massif sculpté|^Voûte rocheuse|^Chemin \/|^AEGIS \/ lisière|^ORDRE \/ herbes/.test(n))return 'landscape';
 if(/^Voie urbaine|^Calepinage technique \//.test(n))return 'physical-decks';
 if(/^boxUV/.test(n)||/^N17 \| paroi/.test(n))return 'architecture-panels';
 if(o.isInstancedMesh&&n.includes('|'))return 'industrial-fixtures';
 if(/^N17 \/ conduite|^N17 \/ bride/.test(n))return 'mechanical-conduits';
 if(mats.some(m=>m?.isMeshPhysicalMaterial))return 'physical-glazing';
 if(['BoxGeometry','BufferGeometry','CylinderGeometry','ExtrudeGeometry','TorusGeometry','TubeGeometry','SphereGeometry','PlaneGeometry','ShapeGeometry','ConeGeometry'].includes(type))return 'fixed-assemblies';
 return null;
}
export function geometryKey(g){
 let a=2166136261,b=0x9e3779b9;const q=n=>{const x=Math.round(n*100000);a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2246822519)>>>0;};
 const attrs=['position','normal','uv','uv1','uv2','color'];for(const k of attrs){const v=g.attributes[k];q(v?.count||0);if(v)for(let i=0;i<v.count;i++){q(v.getX(i));if(v.itemSize>1)q(v.getY(i));if(v.itemSize>2)q(v.getZ(i));if(v.itemSize>3)q(v.getW(i));}}
 q(g.index?.count||0);if(g.index)for(const n of g.index.array)q(n);for(const x of g.groups||[]){q(x.start);q(x.count);q(x.materialIndex)}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');
}
