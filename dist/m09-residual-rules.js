// All physical N09 scene templates not previously authored in Blender. 
// Water motion, mist, bloom, airborne petals, actor/animation effects remain runtime.
export function eligibleN09Residual(o){
 if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.geometry.attributes.position.usage===35048||o.userData?.blenderBotanicalEquipment||o.userData?.blenderJanusAnnex||o.userData?.blenderResidualN09)return null;
 const names=[];let root=null;for(let p=o;p;p=p.parent){if(p.userData?.pwAnimatedS19Patrol===true)return null;names.push(p.name||'');if(p.name==='N09 · Les Jardins suspendus · Blender')root=p;}
 const has=re=>names.some(n=>re.test(n)),mats=Array.isArray(o.material)?o.material:[o.material];
 if(!root||has(/^Blender \/|M09 · équipements de culture Blender|M09 · JANUS et annexes Blender|Serres · vannes et manomètres|JANUS · régulateurs du socle|Atmosphère locale|Cascade ·|Bassin ·|Canal du déversoir|Pétales dans le vent|Volume du projecteur|halo|brume|mist|poussière|rayon lumineux|embruns/i))return null;
 if(!mats.some(m=>m?.isMeshStandardMaterial||m?.isMeshBasicMaterial||m?.isMeshStandardNodeMaterial||m?.isMeshBasicNodeMaterial))return null;
 if(has(/^Vesper · façades et étages éclairés|^Vesper · toits, antennes et balises/))return 'skyline';
 if(has(/^N09 \/ Conservatoire des cimes/)){if(o.isInstancedMesh)return null;return 'conservatory';}
 if(has(/^N09 \/ Irrigation et jardins botaniques/))return 'botanical';
 if(has(/^M09 \/ serre suspendue|^N09 \/ toiture de service/))return 'roofs';
 if(has(/^Authored functional service rooms/))return 'annex-structure';
 if(has(/^Sas ORDRE · chariots et rail supérieur/))return 'door-fittings';
 if(has(/^Passerelles · bacs filtrants/))return 'bridge-gardens';
 if(has(/^Jardins · suspentes|^Jardins \/ inserts antidérapants/))return 'passage-services';
 if(has(/^Jardins \/ finitions des jardinières|^Jardins \/ couronnements/))return 'fixtures';
 if(has(/^ORDRE · contrôle du complexe/))return 'control-displays';
 if(has(/^Objectif \d+/))return 'objective-fixtures';
 if(has(/^Jardins \/ sous-faces cultivées/))return 'hanging-gardens';
 if(has(/^Serres · glissières et bac de service/))return 'irrigation-service';
 if(o.parent===root&&o.isInstancedMesh&&['TubeGeometry','CylinderGeometry'].includes(o.geometry.type))return 'irrigation-service';
 return null;
}
export function geometryKey(g){
 let a=2166136261,b=0x9e3779b9;const q=n=>{const x=Math.round(n*100000);a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2246822519)>>>0;};
 const attrs=['position','normal','uv','uv1','uv2','color'];for(const k of attrs){const v=g.attributes[k];q(v?.count||0);if(v)for(let i=0;i<v.count;i++){q(v.getX(i));if(v.itemSize>1)q(v.getY(i));if(v.itemSize>2)q(v.getZ(i));if(v.itemSize>3)q(v.getW(i));}}
 q(g.index?.count||0);if(g.index)for(const n of g.index.array)q(n);for(const x of g.groups||[]){q(x.start);q(x.count);q(x.materialIndex)}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');
}
