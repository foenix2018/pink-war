(()=>{const S=window.__S;S.updateMatrixWorld(true);const out=[];window.__L=[];
const garde=/AEGIS 07 \/|Quartier|Annexe|Boutique|Carrefour|Terrasse|A3 \/|Archives|Grande serre|Vesper 01|Véhicule|FPTL|M01bis/;
for(const top of S.children){if(!(garde.test(top.name)||(top.isMesh&&!top.name)||(top.type==='Group'&&!top.name)))continue;
 top.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position)return;const g=o.geometry,n=(g.index?.count??g.attributes.position.count)/3*(o.count??1);let chemin=o.name,q=o.parent;while(q&&q!==top){if(q.name)chemin=q.name+' > '+chemin;q=q.parent;}
  const ms=Array.isArray(o.material)?o.material:[o.material],m=ms[0];const b=new window.__T.Box3().setFromObject(o);
  window.__L.push(o);out.push([window.__L.length-1,(top.name||'?').slice(0,24),chemin.slice(0,90),Math.round(n),ms.map(m=>[m.name||m.type,m.color?.getHexString(),m.map?(m.map.name||m.map.image?.currentSrc?.split('/').pop()||m.map.image?.src?.split('/').pop()||'canvas'):'',+(m.roughness??-1).toFixed(2),+(m.metalness??-1).toFixed(2),m.emissive?.getHexString()+'x'+(m.emissiveIntensity??''),m.transparent?+m.opacity.toFixed(2):1,m.side,m.vertexColors?'vc':''].join('|')).join(' & '),[b.min.x,b.max.x,b.min.y,b.max.y,b.min.z,b.max.z].map(v=>+v.toFixed(1)).join(' '),o.isInstancedMesh?'inst'+o.count:'',o.visible?1:0]);});}
return out;})()
