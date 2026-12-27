// Remaining physical displays/indicators and initially empty plant/mineral LOD templates.
export function eligibleM07Residual(o){
 if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.userData?.blenderAuthored||o.userData?.blenderStatic||o.userData?.blenderNatural||o.userData?.blenderResidual)return null;
 const names=[];for(let p=o;p;p=p.parent){if(p.userData?.pwAnimatedS19Patrol===true)return null;names.push(p.name||'');if(!p.visible&&p.userData?.pwS19FallbackHidden!==true)return null;}
 const mats=Array.isArray(o.material)?o.material:[o.material],standard=mats.some(m=>m?.isMeshStandardMaterial),basic=mats.some(m=>m?.isMeshBasicMaterial&&!m.transparent),has=re=>names.some(n=>re.test(n));
 if(o.isInstancedMesh&&o.parent?.isScene&&!o.name&&standard){
  const m=mats[0];if(m.roughness===1&&m.alphaTest>.4)return 'fern';
  if(Math.abs(m.roughness-.94)<.001&&m.metalness===0)return 'rock-lod';
 }
 if(basic&&has(/Fixation \/|Objectif physique|Centre \/ journal de service|Authored functional service rooms|Centre de la Cascade \/ annexe d’examen/)&&!has(/N07-modèle-/))return 'indicators';
 return null;
}
export function geometryKey(g){
 let a=2166136261,b=0x9e3779b9;const q=n=>{const x=Math.round(n*100000);a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2246822519)>>>0;};
 const attrs=['position','normal','uv','uv1','uv2','color'];for(const k of attrs){const v=g.attributes[k];q(v?.count||0);if(v)for(let i=0;i<v.count;i++){q(v.getX(i));if(v.itemSize>1)q(v.getY(i));if(v.itemSize>2)q(v.getZ(i));if(v.itemSize>3)q(v.getW(i));}}
 q(g.index?.count||0);if(g.index)for(const n of g.index.array)q(n);for(const x of g.groups||[]){q(x.start);q(x.count);q(x.materialIndex)}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');
}
