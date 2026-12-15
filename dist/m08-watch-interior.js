// Surface finishes for the inside only. All endpoints come from the watch
// tower plan; there are no new walkable slabs, ceilings or collisions.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const hash=(x,y)=>{let n=Math.imul(x+151,1597334677)^Math.imul(y+223,3812015801);n=Math.imul(n^(n>>>16),2246822519);return ((n^(n>>>13))>>>0)/4294967295;};
function grainMaps(T,isSteel){
 const W=128,H=256,gray=new Float32Array(W*H),relief=new Float32Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x,U=x/W,V=y/H;
  const n=hash(x,y)-.5,f=hash(x,19)-.5,a=Math.PI*2;
  const cloud=Math.sin(a*(U+V+.10*Math.sin(3*a*V)))+Math.cos(a*(2*U-3*V));
  const streak=Math.sin(a*(39*V+.14*Math.sin(a*U)))*.85+Math.sin(a*(63*V-U))*.46;
  const pore=hash(x+301,y+509)<.016;
  gray[i]=isSteel ? 226+cloud*4+f*10+n*10+streak*3 : 209+cloud*10+n*29+streak*5-(pore?32:0);
  relief[i]=isSteel ? n*.16+f*.23+streak*.046 : n*.22+streak*.17-(pore?.41:0);
 }
 const col=new Uint8Array(W*H*4),nor=new Uint8Array(col.length);
 const h=(x,y)=>relief[((y+H)%H)*W+(x+W)%W];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x,t=4*i,g=clamp(gray[i],60,255),dx=(h(x-1,y)-h(x+1,y))*.82,dy=(h(x,y-1)-h(x,y+1))*.82,l=Math.hypot(dx,dy,1);
  col.set([g,g,g,255],t);nor.set([128+127*dx/l,128+127*dy/l,128+127/l,255],t);
 }
 const make=(buf,label,srgb)=>{
  const t=new T.DataTexture(buf,W,H,T.RGBAFormat);
  t.name=label;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
  if(srgb)t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.needsUpdate=true;return t;
 };
 return [make(col,isSteel?'Tôle technique / grain':'Béton coffré / grain',true),make(nor,isSteel?'Tôle technique / relief':'Béton coffré / microrelief',false)];
}
export function createWatchInteriorMaterials(T,envMap){
 const concrete=grainMaps(T,false),metal=grainMaps(T,true);
 const owned=[];
 function mat(name,minColor,metalness,roughness,spread,tile,maps,relief){
  const m=new T.MeshStandardMaterial({name,color:minColor,metalness,roughness,envMap,envMapIntensity:spread,
   map:maps?.[0]??null,normalMap:maps?.[1]??null,normalScale:new T.Vector2(relief??0,relief??0)});
  m.userData.tile=tile;owned.push(m);return m;
 }
 const M={
  backing:mat('Tour / fond de joint',0x2d353d,.04,.89,.16,2),
  form:mat('Tour / béton coffré',0x737b80,.035,.87,.23,2.77,concrete,.48),
  alternate:mat('Tour / béton repris',0x687278,.035,.88,.20,2.77,concrete,.50),
  base:mat('Tour / plinthe anti-choc',0x434d56,.29,.71,.37,1.18,metal,.28),
  deck:mat('Tour / dalle technique antidérapante',0x555f67,.44,.69,.45,1.42,metal,.38),
  ceiling:mat('Tour / cassettes de plafond',0x67747b,.54,.52,.73,1.44,metal,.25),
  liner:mat('Tour / doublage acier sous baie',0x535f68,.61,.58,.61,1.37,metal,.23),
  trim:mat('Tour / fixations inox satiné',0x78858e,.76,.40,.77,1.26),
 };
 return {...M,dispose(){for(const t of [...concrete,...metal])t.dispose();for(const m of owned)m.dispose();}};
}

export function paintWatchInterior(M,a,{quad, floorRect, ceilRect, piece,low}) {
 const {p,door:d,floor,hole,Y}=a,{x,z,top}=p;
 const counts={wallPanels:0,deckPanels:0,ceilingPanels:0};
 // Planar faces with inward normals and continuous UV scale across seams.
 function face(direction,at,lo,hi,a,b,m){
  if(hi-lo<.013||b-a<.014)return;
  const H=[0,b-a,0],span=hi-lo;
  if(direction==='north')quad(m,[lo,a,at],[span,0,0],H);
  if(direction==='south')quad(m,[hi,a,at],[-span,0,0],H);
  if(direction==='east')quad(m,[at,a,lo],[0,0,span],H);
  if(direction==='west')quad(m,[at,a,hi],[0,0,-span],H);
 }
 const shaft=[
  ['north',z-1.44,x-1.362,x+1.362,0,Y-.239],
  ['south',z+1.44,x-1.362,x+1.362,0,Y-.239],
  ['east',x+1.36,z-1.44,z+1.44,0,Y-.239],
  ['west',x-1.36,z-1.44,d.z-d.w/2,0,Y-.239],
  ['west',x-1.36,d.z+d.w/2,z+1.44,0,Y-.239],
  ['west',x-1.36,d.z-d.w/2,d.z+d.w/2,d.h,Y-.239],
 ];
 for(const [k,[dir,at,lo,hi,base,end]] of shaft.entries()){
  const eps=dir==='north'||dir==='west'?1:-1;
  face(dir,at+eps*.006,lo,hi,base,end,M.backing);
  const split=[base,...[.83,2.04,3.38,4.76,5.63].filter(t=>t>base+.30&&t<end-.33),end];
  for(let i=1;i<split.length;i++){
   const y1=split[i-1]+.008,y2=split[i]-.008;
   const breaks=hi-lo>2.26?[lo,lo+(hi-lo)*[.43,.68,.39,.60][(i+k)%4],hi]:[lo,hi];
   for(let j=1;j<breaks.length;j++){
    const u1=breaks[j-1]+(j===1?0:.008),u2=breaks[j]-(j===breaks.length-1?0:.008);
    face(dir,at+eps*.010,u1,u2,y1,y2,(k+i+j)%5===0?M.alternate:M.form);counts.wallPanels++;
    if(u2-u1>.69&&(i+k+j)%3!==1){
     const u=u1+.19*(u2-u1),y=y2-.15;
     face(dir,at+eps*.012,u-.025,u+.025,y-.024,y+.024,M.backing);
     if(!low)face(dir,at+eps*.013,u-.015,u+.015,y-.013,y+.013,M.trim);
    }
   }
  }
  if(base===0)face(dir,at+eps*.028,lo,hi,.014,.305,M.base);
 }
 const tiles=(cells,height,plane,back,topMat,attr)=>{
  for(const [x1,x2,z1,z2] of cells){
   plane(back,x1,x2,z1,z2,height);
   const count=Math.max(1,Math.ceil((z2-z1)/1.07)),interval=(z2-z1)/count;
   for(let n=0;n<count;n++){
    const zA=z1+n*interval,zB=zA+interval,mid=x1+(x2-x1)*(n%2?.42:.62);
    const cols=x2-x1>1.55?[[x1,mid],[mid,x2]]:[[x1,x2]];
    for(const [a,b] of cols){
     plane(topMat,a+.008,b-.008,zA+.006,zB-.006,height+(attr==='ceilingPanels'?-.008:.003));
     counts[attr]++;
    }
   }
  }
 };
 tiles([[x-1.338,x+1.337,z-1.419,z+1.419]],.011,floorRect,M.backing,M.deck,'deckPanels');
 const cabin=floor.map(f=>[Math.max(x-1.95,f.x1),Math.min(x+1.95,f.x2),Math.max(z-1.95,f.z1),Math.min(z+1.95,f.z2)]);
 tiles(cabin,Y+.001,floorRect,M.backing,M.deck,'deckPanels');
 tiles([[x-1.95,x+1.95,z-1.95,z+1.95]],top-.189,ceilRect,M.backing,M.ceiling,'ceilingPanels');
 const inner=1.959,W=1.887;
 for(const [dir,at,lo,hi,eps] of [['north',z-inner,x-W,x+W,1],['south',z+inner,x-W,x+W,-1],
  ['east',x+inner,z-W,z+W,-1],['west',x-inner,z-W,z+W,1]]){
  face(dir,at,lo,hi,Y+.039,Y+.95,M.backing);
  const n=Math.ceil((hi-lo)/1.07);
  for(let i=0;i<n;i++)face(dir,at+eps*.008,lo+(hi-lo)*i/n+.009,lo+(hi-lo)*(i+1)/n-.009,Y+.07,Y+.889,M.liner);
  face(dir,at+eps*.017,lo,hi,Y+.902,Y+.951,M.trim);
 }
 // Flush edging is confined to the solid side of the opening.
 for(const X of [hole.x1-.047,hole.x2+.047])piece(M.trim,X,Y+.003,(hole.z1+hole.z2)/2,.069,.010,hole.z2-hole.z1-.025);
 piece(M.trim,(hole.x1+hole.x2)/2,Y+.003,hole.z2+.046,hole.x2-hole.x1-.02,.010,.079);
 return counts;
}
