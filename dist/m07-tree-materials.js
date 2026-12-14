export function createM07ProcMaterials(T,species,{airy=false}={}){
 const bark=new T.MeshStandardMaterial({name:'Écorce '+species,vertexColors:true,roughness:.93});
 const leaf=new T.MeshStandardMaterial({name:'Feuillage '+species,vertexColors:true,roughness:.83,side:T.DoubleSide});
 const loader=new T.TextureLoader();
 const loads=[];
 const texture=(material,slot,kind,srgb,wrap)=>{
  let done;loads.push(new Promise(resolve=>{done=resolve;}));
  const t=loader.load(new URL('./assets/m07-proctree/'+species+'-'+kind+'.webp',import.meta.url).href,done,undefined,()=>{
    material[slot]=null;if(material===leaf&&slot==='map'){if(airy)material.visible=false;else material.alphaTest=0;}
    material.needsUpdate=true;done();
  });
  t.flipY=false;t.wrapS=t.wrapT=wrap?T.RepeatWrapping:T.ClampToEdgeWrapping;
  t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;material[slot]=t;
 };
 texture(bark,'map','bark',true,true);texture(bark,'normalMap','normal',false,true);bark.normalScale.set(.48,.48);
 texture(leaf,'map',airy?'ramilles':'leaf',true,false);leaf.alphaTest=airy?.34:.43;
 return {materials:[bark,leaf],ready:Promise.all(loads)};
}

// Keep coherent groves and open continuous spaces, with a stable half-count.
// Selection happens after the legacy scatter; it cannot re-seed rocks or undergrowth.
export function thinM07Trees(points,rank,count=Math.floor(points.length/2)){
 const keep=new Set(points.map((tree,i)=>({i,score:rank(tree)}))
  .sort((a,b)=>b.score-a.score||a.i-b.i).slice(0,count).map(x=>x.i));
 return points.filter((_,i)=>keep.has(i));
}
