(()=>{const S=window.__S,A=window.__A.root;S.updateMatrixWorld(true);const out=[];window.__L=[];
const fam=S.children.filter(o=>o.type==='Group'&&!o.name&&!o.isScene);const tops=[...A.children,...fam];
tops.forEach((top,ti)=>{const nz=(top.name||'séance de sport');
 const voir=o=>{const g=o.geometry;if(!g?.attributes?.position)return;const n=(g.index?.count??g.attributes.position.count)/3*(o.count??1);if(!n)return;let chemin=o.name,q=o.parent;while(q&&q!==top){if(q.name)chemin=q.name+' > '+chemin;q=q.parent;}
  let vis=true;for(let p=o;p;p=p.parent)if(!p.visible)vis=false;
  const ms=Array.isArray(o.material)?o.material:[o.material];const b=new window.__T.Box3().setFromObject(o);
  window.__L.push(o);out.push([window.__L.length-1,nz,chemin.slice(0,160),Math.round(n),ms.map(m=>[m.name||m.type,m.color?.getHexString()]),o.isSkinnedMesh?1:0,o.isInstancedMesh?o.count:0,vis?1:0,[b.min.x,b.max.x,b.min.y,b.max.y,b.min.z,b.max.z].map(v=>+v.toFixed(2))]);};
 if(top.isMesh)voir(top);else top.traverse(o=>{if(o.isMesh)voir(o);});});
return out;})()
