// Service-side masonry ribs on the Data Ring and Sentinel Hall. These
// are outside the central encounter and do not touch the Citadel massing.
export function planM19OuterWingRibs(walls){
 return walls.flatMap(w=>{
  const id=w.id.startsWith('wall-1-1-')?'ring':w.id.startsWith('wall-5-1-')?'hall':'';
  if(!id||!w.id.endsWith('-n')||w.w<8)return [];
  return [{id,w,front:w.z+w.d/2-.022,half:w.w/2-.35,reach:id==='ring'?.91:1.04,
   volume:id==='ring'?[[-1,0],[-.83,.39],[-.53,.81],[-.05,1],[.31,.88],[.72,.34],[1,0]]
    :[[-1,0],[-.79,.65],[-.43,.88],[.03,.82],[.32,1],[.81,.49],[1,0]],
   heights:id==='ring'?[[2.91,0,.0],[3.68,.64,.0],[5.51,1.0,.07],[7.41,.84,.12],[10.61,.64,.04],[11.52,0,.0]]
    :[[2.72,0,0],[4.12,.66,.03],[5.49,.46,-.04],[7.50,.95,-.10],[9.90,.84,-.04],[11.57,0,0]]}];
 });
}
export function attachM19OuterWingRibs(T,walls,{mats,mesh}){
 const all=planM19OuterWingRibs(walls),parts=[],batches=new Map(),d=(a,b)=>a.map((v,i)=>v-b[i]);let triangles=0;
 function add(m,a,b,c){
  const u=d(b,a),v=d(c,a),nz=u[0]*v[1]-u[1]*v[0];
  if(Math.abs(nz)<1e-8)return;if(nz<0)[b,c]=[c,b];
  if(!batches.has(m))batches.set(m,{p:[],uv:[]});const batch=batches.get(m);
  for(const p of [a,b,c]){batch.p.push(...p);batch.uv.push(p[0]*.39,p[1]*.39);}
  triangles++;
 }
 for(const p of all){
  const pt=([x,g],[h,v,s])=>[p.w.x+p.half*(x+s*(1-Math.abs(x))),p.w.y+h,p.front+p.reach*g*v];
  for(let i=1;i<p.volume.length;i++)for(let j=1;j<p.heights.length;j++){
   const L=p.volume[i-1],R=p.volume[i],A=p.heights[j-1],B=p.heights[j],
    a=pt(L,A),b=pt(R,A),c=pt(R,B),e=pt(L,B);
   const m=(j===1||j===p.heights.length-1)?'dark':p.id==='ring'?(i%3===0?'steel':'concrete'):(j===3?'steel':'paint');
   add(m,a,b,c);add(m,a,c,e);
  }
 }
 for(const [m,b] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));g.computeVertexNormals();
  const o=mesh(g,mats[m],0,0,0);o.receiveShadow=true;o.name='M19 / façades des ailes de service';parts.push(o);
 }
 return {stats:{facades:all.length,triangles,batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}}};
}
