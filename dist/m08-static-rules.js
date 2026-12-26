// N08 physical construction and fixtures; existing Blender models, actors and FX excluded.
export function eligibleN08Static(o){
 if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.userData?.blenderOperatorEquipment||o.userData?.blenderStaticN08)return null;
 const names=[];for(let p=o;p;p=p.parent){names.push(p.name||'');if(!p.visible)return null;}
 const has=re=>names.some(n=>re.test(n)),mats=Array.isArray(o.material)?o.material:[o.material];
 if(!has(/M08 \/ Les ordres de JANUS/))return null;
 if(has(/Blender \/|M08 · équipement JANUS Blender|AEGIS \/ parabole|Ateliers JANUS \/ bras de convoyage/))return null;
 if(!mats.some(m=>m?.isMeshStandardMaterial||m?.isMeshBasicMaterial&&!m.transparent))return null;
 if(has(/^Porte \/|^Accès de service \/|Portes coulissantes des tours/))return 'doors';
 if(has(/PINK WARS.*plaque physique/))return 'signs';
 if(has(/Authored functional service rooms/))return 'rooms';
 if(has(/Architecture \/ industrial|JANUS · grillage galvanisé|Barreaux \/ acier satiné|N08 \/ couronne de commandement/))return 'architecture';
 if(has(/Calepinage technique|Sol · raccord|JANUS \/ sol|HELIX \/ sol/))return 'floors';
 if(has(/Luminaires \/ tubes néon/))return 'fixtures';
 if(has(/Faisceaux électriques \/ serveurs|JANUS \/ faisceaux de service|JANUS \/ gaines du couloir|JANUS \/ ventilation du couloir|JANUS \/ Faisceau du sas|JANUS \/ Faisceau galerie|AEGIS \/ câbles et presse|HELIX \/ gaines/))return 'conduits';
 return null;
}
export function geometryKey(g){
 let a=2166136261,b=0x9e3779b9;const q=n=>{const x=Math.round(n*100000);a=Math.imul(a^x,16777619)>>>0;b=Math.imul(b^x,2246822519)>>>0;};
 const attrs=['position','normal','uv','uv1','uv2','color'];for(const k of attrs){const v=g.attributes[k];q(v?.count||0);if(v)for(let i=0;i<v.count;i++){q(v.getX(i));if(v.itemSize>1)q(v.getY(i));if(v.itemSize>2)q(v.getZ(i));if(v.itemSize>3)q(v.getW(i));}}
 q(g.index?.count||0);if(g.index)for(const n of g.index.array)q(n);for(const x of g.groups||[]){q(x.start);q(x.count);q(x.materialIndex)}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');
}
