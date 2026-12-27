// N10 physical static scene. The real preexisting Blender refits, PwM models, 
// living actors, optical surfaces, particle systems and dynamic scenery effects remain intact.
export function eligibleN10Residual(o){
 if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.geometry.attributes.position.usage===35048||o.userData?.blenderHelixService||o.userData?.blenderResidualN10)return null;
 const names=[];let root=null;for(let p=o;p;p=p.parent){if(p.userData?.pwAnimatedS19Patrol===true)return null;names.push(p.name||'');if(p.name==='COURONNE HELIX')root=p;}
 const has=re=>names.some(n=>re.test(n)),mats=Array.isArray(o.material)?o.material:[o.material];
 if(!root||has(/^Blender HELIX \/|M10 · équipements de service HELIX Blender|ADRIAN KESSLER|^HELIX \/ repli|^HELIX \/ soutènement ouest historique|surface de la fontaine|Double hélice · chambre optique|Chambre optique · hélice|nappe de brume|fond de brume/i))return null;
 const imported=/^(HELIX \/ (entrée de l’héliport|Circulations hautes|esplanade · bassin, dalles et borne|volées et palier de la terrasse|entrée vitrée et poste d’accueil|entrée ouest du laboratoire|laboratoire ouest aménagé|circulation et seuil du noyau|seuil et liaison des archives est|circulation des archives|sortie des archives et poste de sûreté|navette d’évacuation du quai|accès à la Couronne haute|hall meublé en Blender|seuil et passerelle AEGIS|arrivée et service AEGIS|première travée de l’annexe|Esplanade, galerie et terrasses|seuil de l’annexe BASTION|travée centrale de l’annexe|voûtes montantes vitrées)|BASTION \/ Enveloppe et rives|AEGIS \/ Quai de transit et secours)$/;
 if(has(imported))return null;
 if(!mats.some(m=>m?.isMeshStandardMaterial||m?.isMeshBasicMaterial||m?.isMeshStandardNodeMaterial||m?.isMeshBasicNodeMaterial))return null;
 if(has(/^Vesper · façades et étages éclairés|^Vesper · toits, antennes et balises/))return 'skyline';
 if(has(/^Sas HELIX \/|^Fixation \/|^Commande \/|^Portiques HELIX \/ indicateurs|^Voyant intégré/))return 'mechanisms';
 if(has(/^Authored functional service rooms|^Calepinage technique \/|^HELIX \/ Annexe des essais de blindage/))return 'annex-structure';
 if(has(/^Couronne HELIX \/ liaisons de Kessler/))return 'kessler-terminals';
 if(has(/^M10 \/ fontaine/)){if(o.instanceMatrix?.usage===35048)return null;return 'fountain-fixtures';}
 if(has(/^Luminaires \/|^FPS \/ couronne|^AEGIS \/ éclairage/))return 'lighting-fixtures';
 if(has(/^HELIX \/ circuit fermé|^Faisceaux électriques/))return 'services';
 if(has(/^PINK WARS \/|^Objectif physique|^PW \/ /))return 'furnishings';
 if(has(/^HELIX \/ Couronne · enveloppe/))return 'crown';
 if(has(/^HELIX \/ Coiffes|^N10 \/ volumes supérieurs|^HELIX \/ Marquise|^HELIX \/ pli|^HELIX \/ rebords|^HELIX \/ ville moyenne/))return 'structure';
 if(has(/^HELIX \/ décor groupé|^Couronne \/ boxes|^Couronne \/ verre|^Escalier \/|^Platelage HELIX|^HELIX \/ feuillage découpé/))return 'environment';
 // Anonymous, genuinely opaque architectural surfaces, columns and assemblies.
 // Animated sculpture mesh is authored while retaining its rotation; its FX remain runtime.
 if(o.parent===root){
   if(o.userData?.phase||mats.some(m=>m?.transparent&&m.isMeshBasicMaterial)||o.instanceMatrix?.usage===35048)return null;
   if(o.geometry.type==='TorusKnotGeometry')return 'environment';
   if(mats.some(m=>m?.isMeshStandardMaterial||m?.isMeshStandardNodeMaterial))return 'environment';
   if(o.geometry.type==='BufferGeometry'&&!mats.some(m=>m?.transparent))return 'mechanisms';
 }
 // Original central shaft and rings: preserve transforms and animation, omit
 // the transparent holographic beam, projected halo and animated actors.
 for(let p=o.parent;p&&p!==root;p=p.parent){
   if(p.userData?.radius!==undefined&&p.userData?.phase!==undefined)return null;
   if(p.userData?.core&&p.userData?.rings)return mats.some(m=>m?.transparent)?null:'crown';
 }
 return null;
}
export function geometryKey(g){
 let a=2166136261,b=0x9e3779b9;const q=n=>{const x=Math.round(n*100000);a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2246822519)>>>0;};
 const attrs=['position','normal','uv','uv1','uv2','color'];for(const k of attrs){const v=g.attributes[k];q(v?.count||0);if(v)for(let i=0;i<v.count;i++){q(v.getX(i));if(v.itemSize>1)q(v.getY(i));if(v.itemSize>2)q(v.getZ(i));if(v.itemSize>3)q(v.getW(i));}}
 q(g.index?.count||0);if(g.index)for(const n of g.index.array)q(n);for(const x of g.groups||[]){q(x.start);q(x.count);q(x.materialIndex)}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');
}
