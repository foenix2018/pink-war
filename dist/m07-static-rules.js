// Physical source selection from the actual N07 inventory, no effects or avatars.
export function eligibleM07Static(o){
 if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.userData?.blenderAuthored||o.userData?.blenderStatic||o.isInstancedMesh&&o.count===0)return null;
 const names=[];for(let p=o;p;p=p.parent){names.push(p.name||'');if(!p.visible)return null;}
 const mats=Array.isArray(o.material)?o.material:[o.material],standard=mats.some(m=>m?.isMeshStandardMaterial),opaque=mats.some(m=>m?.isMeshStandardMaterial&&!m.transparent),t=o.geometry.type,n=o.name||'';
 if(!standard||mats.some(m=>/eau|water|foam|suintement|embruns|lierre|feuillage|feuilles mortes/i.test(m?.name||'')))return null;
 if(names.some(v=>/N07-modèle-|équipements de terrain Blender|Forêt vivante|Sous-bois vivant|carex, couvre-sol|Branches Sources|grotte · galerie stratifiée|grotte · voûte humide|Rivière ·|Cascade des Sources|Forêt · vallon continu|terrain \/ forêt/.test(v)))return null;
 // Preserve authored source GLBs, unless a runtime assembly is explicitly selected below.
 if(o.userData?.m07RuinsStatic||names.includes('ruines'))return 'ruins';
 if(o.userData?.m07CentreStatic)return 'structures';
 if(names.some(v=>v==='Authored functional service rooms'))return 'structures';
 if(names.some(v=>v.startsWith('Calepinage technique')||v.includes('Cour VEILLE · dalle')||v.includes('VEILLE · résine grise')))return 'floors';
 if(names.some(v=>v.includes('plaque physique')||v.startsWith('Objectif physique')))return 'docs';
 if(names.some(v=>v.startsWith('Fixation /')||v.startsWith('Turbine · bouton')))return 'hardware';
 if(names.some(v=>v==='VEILLE · ambulance à l’échelle'))return 'ambulance';
 if(names.some(v=>v==='VEILLE · porte de transfert coulissante'))return 'doors';
 if(names.some(v=>v==='Centre de la Cascade / annexe d’examen'))return 'fittings';
 if(names.some(v=>/Centre · marquise|Sortie VEILLE · liaison|Lisière · chaussée|Relais · desserte|Grotte · éclairage de service/.test(v)))return 'structures';
 if(!opaque)return null;
 if(['BoxGeometry','CylinderGeometry','TorusGeometry','ConeGeometry','LatheGeometry','PlaneGeometry','SphereGeometry'].includes(t)){
  // Three anonymous portal effects at the scene origin have physical-looking dark rims, but no deployed world position.
  if(names.filter(Boolean).length===0||o.parent?.isGroup&&!o.parent.name&&o.parent.parent?.isScene)return null;
  return 'hardware';
 }
 return null;
}
export function geometryKey(g){
 let a=2166136261,b=0x9e3779b9;const q=n=>{const x=Math.round(n*100000);a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2246822519)>>>0;};
 const attrs=['position','normal','uv','uv1','uv2','color'];for(const k of attrs){const v=g.attributes[k];q(v?.count||0);if(v)for(let i=0;i<v.count;i++){q(v.getX(i));if(v.itemSize>1)q(v.getY(i));if(v.itemSize>2)q(v.getZ(i));if(v.itemSize>3)q(v.getW(i));}}
 q(g.index?.count||0);if(g.index)for(const n of g.index.array)q(n);for(const x of g.groups||[]){q(x.start);q(x.count);q(x.materialIndex)}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');
}
