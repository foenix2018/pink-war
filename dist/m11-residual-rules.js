// Re-author only physical N11 shapes: keep authentic imported Blender sectors,
// cinematic weather, water, shadows, actors and dynamic render effects unchanged.
export function eligibleN11Residual(o){
 if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.geometry.attributes.position.usage===35048||o.userData?.blenderVesperFitout||o.userData?.blenderResidualN11)return null;
 const names=[];let root=null;for(let p=o;p;p=p.parent){if(p.userData?.pwAnimatedS19Patrol===true)return null;names.push(p.name||'');if(p.name==='Vesper · La Traversée')root=p;}
 const has=re=>names.some(n=>re.test(n)),mats=Array.isArray(o.material)?o.material:[o.material];
 if(!root||has(/^M11 \/ équipements et installations Blender|^M11 \/ mobilier des locaux|^Atmosphère locale|^Orage distant|^Brouillard de retombée|^N11 · brume|^N11 · filaments du rejet|^Ombres douces|^Barrage \/ nappe du déversoir|^Gorge \/ eau et écume|^Barrage \/ ruissellement|Néon \/ halo/i))return null;
 const imported=/^M11 \/ (Tour est et roches d’aval|Quai de sortie HELIX|Local de surveillance|Voirie du quartier civil|Intérieurs des postes civils|Rive ouest du barrage|Escalier du barrage|Passerelles et escalier AEGIS|Venelles de secours et seuils|Relais A, coque et raccord|Relais B, coque et raccord|Relais C et vannes, coque et raccord|Toits de secours|Relief sculpté du bassin)$/;
 if(has(imported)||!mats.some(m=>m?.isMeshStandardMaterial||m?.isMeshBasicMaterial||m?.isMeshStandardNodeMaterial||m?.isMeshBasicNodeMaterial))return null;
 if(has(/^M11 \/ Cellule/))return 'crossing-cells';
 if(has(/^Authored functional service rooms/))return 'annex-structure';
 if(has(/^Luminaires \/|^Relais · tubes de la fenêtre/))return 'lighting-fixtures';
 if(has(/^Calepinage technique \/|^M11 \/ (helix|civils) \/ dalle/))return 'decks';
 if(has(/^M11 \/ Façades de sortie|^M11 \/ Barrage \/ cabine/))return 'facades';
 if(has(/^M11 \/ Barrage \/ voûte|^M11 \/ Retenue \/ silhouettes/))return 'dam-structure';
 if(has(/^Barrage · volants|^Voyant intégré Vesper|^Balise \/ état/))return 'hydraulic-fixtures';
 return null;
}
export function geometryKey(g){
 let a=2166136261,b=0x9e3779b9;const q=n=>{const x=Math.round(n*100000);a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2246822519)>>>0;};
 const attrs=['position','normal','uv','uv1','uv2','color'];for(const k of attrs){const v=g.attributes[k];q(v?.count||0);if(v)for(let i=0;i<v.count;i++){q(v.getX(i));if(v.itemSize>1)q(v.getY(i));if(v.itemSize>2)q(v.getZ(i));if(v.itemSize>3)q(v.getW(i));}}
 q(g.index?.count||0);if(g.index)for(const n of g.index.array)q(n);for(const x of g.groups||[]){q(x.start);q(x.count);q(x.materialIndex)}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');
}
