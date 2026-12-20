// Compact PBR material for the Creuset. Chipped black oxide reflects existing
// lights more strongly along the grain. A shared, low-energy static probe lifts
// the dark side of the metal; it is not a screen-space mirror or a new light.
const clamp=x=>Math.min(1,Math.max(0,x));
const hash=(x,y,k)=>{let n=Math.imul(x+14311,374761393)^Math.imul(y+1447,668265263)^Math.imul(k+77,2654435761);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
function noise(u,v,U,V,seed){
 const x=u*U,y=v*V,X=Math.floor(x),Y=Math.floor(y),a=x-X,b=y-Y;
 const s=a*a*(3-2*a),t=b*b*(3-2*b);
 const h=(dx,dy)=>hash((X+dx+U)%U,(Y+dy+V)%V,seed);
 return (h(0,0)*(1-s)+h(1,0)*s)*(1-t)+(h(0,1)*(1-s)+h(1,1)*s)*t;
}
function map(T,bytes,w,h,label){
 const t=new T.DataTexture(bytes,w,h);t.name=label;
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
 t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;return t;
}
// Distinct plates, conduit and castings share a reflectance map. Splitting
// the previous color allocation keeps the same mobile texel and shader budget.
function steelColor(T,w,h,kind){
 const bytes=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=(x+.5)/w,v=(y+.5)/h,i=(y*w+x)*4;
  const mottling=noise(u,v,6,7,141+kind),fine=noise(u,v,w/2,h/2,126+kind);
  const slit=(q,k)=>Math.max(0,1-Math.abs(q-Math.round(q))*k);
  let dark;
  if(kind===0){
   const brushed=noise(u,v+u,4,h/2,45);
   const scrape=slit((v+.012*noise(u,v,6,9,125))*6-u*2,8)*clamp((noise(u,v,5,8,66)-.53)*3);
   dark=134+14*fine+17*(mottling-.5)+17*(brushed-.5)+32*scrape;
  }else if(kind===1){
   const turning=slit(v*11,4)*(.35+.65*noise(u,v,5,9,65));
   dark=137+16*fine+28*(mottling-.5)+30*turning;
  }else{
   const pores=Math.pow(hash(x,y,75),7);
   dark=117+32*fine+28*(mottling-.5)-29*pores;
  }
  bytes[i]=dark*.959;bytes[i+1]=dark*.986;bytes[i+2]=dark*1.016;bytes[i+3]=255;
 }
 const t=map(T,bytes,w,h,['Creuset · acier noir brossé','Creuset · acier noir tourné','Creuset · fer noir moulé'][kind]);t.colorSpace=T.SRGBColorSpace;return t;
}
export function makeSatinSteel(T,low){
 const n=low?64:128,packed=new Uint8Array(n*n*4);
 const relief=low?null:new Uint8Array(n*n*4),height=low?null:new Float32Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x+.5)/n,v=(y+.5)/n,i=y*n+x,j=i*4;
  const fine=noise(u,v,low?24:47,low?26:51,13);
  const patches=noise(u,v,11,13,11);
  const strain=noise(u,v+u,12,low?29:51,71);
  const score=clamp((strain-.55)*2.75)*clamp((noise(u,v,11,17,7)-.21)*1.8);
  const pit=Math.max(0,Math.pow(noise(u,v,low?29:51,low?29:51,17),8)-.25)*1.6;
  packed[j]=255;packed[j+1]=Math.round(Math.max(112,171+56*patches-102*score+24*pit));
  packed[j+2]=Math.round(Math.min(255,154+53*fine+62*score));packed[j+3]=255;
  if(height)height[i]=fine*.024+score*.032-pit*.042;
 }
 if(relief)for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const h=(a,b)=>height[((y+b+n)%n)*n+(x+a+n)%n];
  const dx=(h(-1,0)-h(1,0))*.78,dy=(h(0,-1)-h(0,1))*.78,d=1/Math.hypot(dx,dy,1),i=(y*n+x)*4;
  relief[i]=128+127*dx*d;relief[i+1]=128+127*dy*d;relief[i+2]=128+127*d;relief[i+3]=255;
 }
 const w=low?64:128,h=w/2,image=new Uint8Array(w*h*4);
 const lobes=[[.34,.235,.088,.055,151],[.78,.31,.038,.085,126],[.07,.449,.092,.032,57]];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=(x+.5)/w,v=(y+.5)/h,i=(y*w+x)*4;
  let L=26+20*Math.pow(Math.sin(Math.PI*v),4);
  for(const [a,b,r,s,k] of lobes){
   const dx=Math.abs(u-a);L+=k*Math.exp(-((Math.min(dx,1-dx)/r)**4+((v-b)/s)**4)*2.8);
  }
  image[i]=Math.min(245,L*.93);image[i+1]=Math.min(245,L*.97);image[i+2]=Math.min(245,L*1.04);image[i+3]=255;
 }
 const env=map(T,image,w,h,'Creuset · lumière d’atelier (statique)');
 env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;env.wrapT=T.ClampToEdgeWrapping;
 env.generateMipmaps=false;env.minFilter=T.LinearFilter;
 const finishes=[steelColor(T,n,n/2,0),steelColor(T,n/2,n/2,1),steelColor(T,n/2,n/2,2)];
 return {packed:map(T,packed,n,n,'Creuset · satin, rugosité et métal'),finishes,relief:relief?map(T,relief,n,n,'Creuset · micro-rayures du fer'):null,env,bytes:packed.byteLength+n*n*4+(relief?.byteLength??0)+image.byteLength};
}
// The old welded kits do not all carry a named material. Tag their metal
// by the authored assembly, never by sampling a pixel or classifying stone.
const SPECIAL=/^(Assemblage · sas|Sécurité · linteau|Arène · sas A07|Contrôle · armoires|Fonderie · (?:conduites|rigoles|plénum|bascule et creuset)|Descente · (?:caillebotis|ancrages|treuils|poste de secours)|Passerelles \/ appuis)/;
export function applySatinSteel(rooms,kit){
 const seen=new Set();let satin=0,floor=0,turned=0,cast=0;
 for(const room of rooms)room.traverse(o=>{
  const m=o.material;
  if(!o.isMesh||!m?.isMeshStandardMaterial||m.transparent||seen.has(m))return;
  const n=m.name??'';
  if(!/fer noir|tôle noire/.test(n)&&!SPECIAL.test(o.name)&&!SPECIAL.test(o.parent?.name??''))return;
  if(m.emissive?.getHex()&&m.emissiveIntensity>0&&!SPECIAL.test(o.name))return;
  seen.add(m);
  if(n.endsWith('tôle noire du plafond')&&m.map?.name==='Creuset · cassettes noires à plis et joints'){
   // Broad roofing sheets are satin, not a metre-scale mirror of machining pits.
   // Their structural seams live in the colour pattern; no extra map fetches here.
   m.roughness=.74;m.metalness=.53;m.envMap=kit.env;m.envMapIntensity=.49;
   satin++;
  }else if(/\/ (floor|walk|underseam)$/.test(n)){
   // Leave the coarse tread and seams intact underfoot. This is a soft satin
   // fill, dimmer than on the iron grating, never a polished mirror.
   m.envMap=kit.env;m.envMapIntensity=.23;
   if(/\/ floor$/.test(n)){m.normalScale.multiplyScalar(1.48);}
   floor++;
  }else{
   const kind=/ \/ tube$/.test(n)||/conduites|rouleaux/.test(o.name)?1:/\/ (coal|dark|panel|ochre)$/.test(n)?2:0;
   m.roughnessMap=kit.packed;m.metalnessMap=kit.packed;
   m.roughness=[.66,.53,.90][kind];
   m.metalness=[.70,.88,.57][kind];
   if(m.map?.name==='Creuset · grain de préparation'){
    if(m.emissiveMap===m.map)m.emissiveMap=kit.finishes[kind];
    m.map=kit.finishes[kind];
   }
   if(!m.normalMap&&kit.relief){m.normalMap=kit.relief;m.normalScale.set(.25,.25);}
   m.envMap=kit.env;m.envMapIntensity=[.99,1.10,.66][kind];
   if(kind===1)turned++;else if(kind===2)cast++;
   satin++;
  }
  m.needsUpdate=true;
 });
 return {satin,floor,turned,cast,bytes:kit.bytes};
}
