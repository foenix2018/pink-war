// Only physical visible N07 geometry. Preserve existing imported authored GLBs and effects.
export function eligibleM07Natural(o){
 if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.userData?.blenderAuthored||o.userData?.blenderStatic||o.userData?.blenderNatural)return null;
 const names=[];for(let p=o;p;p=p.parent){names.push(p.name||'');if(!p.visible)return null;}
 const mats=Array.isArray(o.material)?o.material:[o.material],standard=mats.some(m=>m?.isMeshStandardMaterial);
 if(!standard||names.some(n=>/N07-modèle-|équipements de terrain Blender|Chablis|pylône effondré et ancré|Camion AEGIS · lisière|treuil du gué en acier patiné|vanne murale du moulin|Moulin · transmission ancienne derrière la roue|VEILLE · brancard de la cour|VEILLE · condenseur extérieur|VEILLE · fret de récupération/.test(n)))return null;
 const name=o.name||'', mn=mats.map(m=>m?.name||'').join(' '), has=re=>names.some(n=>re.test(n));
 if(has(/Cascade des Sources · nappe unique/)||/eau de suintement|embruns|foam|water|ruissellement liquide/i.test(mn))return null;
 if(has(/terrain \/ forêt/))return 'terrain';
 if(has(/Forêt · vallon continu|Rivière · fond et berges|Cascade · raccord naturel/))return 'terrain-edge';
 if(has(/Branches Sources|Forêt vivante/)||/Écorce sapin|Écorce hetre|Feuillage sapin|Feuillage hetre/.test(mn))return 'trees';
 if(has(/Sous-bois vivant|carex, couvre-sol|Sous-bois · entrée forestière/)||/feuilles du lierre/i.test(mn))return 'vegetation';
 if(has(/grotte · galerie stratifiée|grotte · voûte humide|Grotte · galerie technique est|Grotte · baie de synchronisation|Grotte · anciennes marques/))return 'cave';
 if(has(/Grotte · bouche rocheuse|Grotte · strates et dalles|Rivière · galets|Cascade des Sources · blocs|Sous-bois · affleurements/))return 'rocks';
 if(has(/ancienne galerie haute|Sources \/ bords et ruissellement|Moulin · lit de grès|Moulin des Sources · chemin|Rive ouest · sente|Rive ouest · éclats|Rive est · sentier|Moulin · accès en terre|Moulin · seuil|Gué · dalles|Treuil · assise|Rive ouest · assise|Lisière · chaussée/))return 'paths';
 if(has(/VEILLE · salle des serveurs|VEILLE · résine grise|Cour VEILLE · dalle|VEILLE · quatre repères|Centre de la Cascade \/ annexe d’examen|Centre \/ journal de service/)||/VEILLE ·.*caniveau|VEILLE · joints et fond de caniveau/.test(mn))return 'service';
 if(has(/VESPER \/ voiture civile cabossée|Rive ouest · fûts de maintenance/))return 'props';
 if(has(/Détecteurs ORDRE · affleurants/))return 'props';
 return null;
}
export function geometryKey(g){
 let a=2166136261,b=0x9e3779b9;const q=n=>{const x=Math.round(n*100000);a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2246822519)>>>0;};
 const attrs=['position','normal','uv','uv1','uv2','color'];for(const k of attrs){const v=g.attributes[k];q(v?.count||0);if(v)for(let i=0;i<v.count;i++){q(v.getX(i));if(v.itemSize>1)q(v.getY(i));if(v.itemSize>2)q(v.getZ(i));if(v.itemSize>3)q(v.getW(i));}}
 q(g.index?.count||0);if(g.index)for(const n of g.index.array)q(n);for(const x of g.groups||[]){q(x.start);q(x.count);q(x.materialIndex)}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');
}
