const TAU=Math.PI*2;
export function planM19OrdreCrown(feature){
 const samples=20,cx=feature.x,cz=feature.z+.56,y=feature.y;
 const profile=[[4.82,3.98,9.96],[5.28,4.42,10.17],[5.36,4.52,10.79],[5.16,4.24,11.31],[4.62,3.70,11.56],[4.36,3.45,11.30],[4.47,3.56,10.35],[4.82,3.98,9.96]];
 const at=(k,i)=>{const a=i/samples*TAU,[rx,rz,h]=profile[k];return [cx+Math.cos(a)*rx,y+h,cz+Math.sin(a)*rz];};
 const looms=[-1,1].flatMap(s=>Array.from({length:3},(_,i)=>{
  const o=(i-1)*.34;
  return [[cx+s*(3.25+o),y+10.14,cz-2.85],[cx+s*(4.60+o),y+9.60,cz-1.42],[cx+s*(5.72+o),y+7.82,cz+.29],[cx+s*(5.80+o),y+7.51,cz+1.23],[cx+s*5.31,y+8.29+i*.22,cz+1.53]];
 }));
 return {feature,samples,profile,at,looms};
}
export function attachM19OrdreCrown(T,root,feature,mats){
 const p=planM19OrdreCrown(feature),buckets=new Map(),parts=[];
 function tri(k,...a){if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(...a.flat());}
 function quad(k,a,b,c,d){tri(k,a,b,c);tri(k,a,c,d);}
 for(let i=1;i<=p.samples;i++)for(let j=1;j<p.profile.length;j++){
  const k=j===2&&i%5!==0?'redPaint':j===6&&i%4!==0?'ordreFilament':j%2?'steel':'dark';
  quad(k,p.at(j-1,i-1),p.at(j,i-1),p.at(j,i),p.at(j-1,i));
 }
 for(const [i,points] of p.looms.entries()){
  const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
  const g=new T.TubeGeometry(curve,10,.126+i%3*.020,7,false);
  const a=g.getAttribute('position'),ix=g.index;
  for(let n=0;n<ix.count;n+=3){
   const ps=[0,1,2].map(j=>{const k=ix.getX(n+j);return[a.getX(k),a.getY(k),a.getZ(k)];});
   tri(i%3===0?'steel':'rubber',...ps);
  }
  g.dispose();
 }
 for(const [k,a] of buckets){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(a.flatMap((v,i)=>i%3===0?[(a[i]+a[i+2])*.34,a[i+1]*.43]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,mats[k]);
  o.name='M19 / couronne du projecteur ORDRE / '+k;o.userData.noWorldShadow=true;o.receiveShadow=true;root.add(o);parts.push(o);
 }
 return {stats:{arcs:p.samples,looms:p.looms.length,triangles:[...buckets.values()].reduce((s,a)=>s+a.length/9,0),batches:parts.length},dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}}};
}
