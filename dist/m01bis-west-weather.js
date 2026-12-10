// One painted sky plane, a wet-ground atlas and a small set of rain lines.
// All weather coordinates are in the new sector, never over the ward.
export function makeWestWeather(T,scene,{low=false}={}){
 const group=new T.Group();group.name='Boutique ouest / pluie et horizon';group.visible=false;scene.add(group);
 let seed=7212;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function canvas(w,h){const b=document.createElement('canvas');b.width=w;b.height=h;return b;}
 function tex(b){const t=new T.CanvasTexture(b);t.colorSpace=T.SRGBColorSpace;t.anisotropy=low?2:4;return t;}
 const sky=canvas(512,256),sg=sky.getContext('2d'),img=sg.createImageData(sky.width,sky.height);
 const grid=Array.from({length:64},()=>Array.from({length:64},rng));
 const smooth=x=>x*x*(3-2*x);
 function value(x,y){
  const u=Math.floor(x),v=Math.floor(y),a=smooth(x-u),b=smooth(y-v);
  const c=grid[v&63],d=grid[(v+1)&63];
  return (c[u&63]*(1-a)+c[(u+1)&63]*a)*(1-b)+(d[u&63]*(1-a)+d[(u+1)&63]*a)*b;
 }
 for(let y=0;y<256;y++)for(let x=0;x<512;x++){
  const u=x/512,v=y/256,glow=Math.exp(-((u-.76)**2*141+(v-.50)**2*33));
  const strata=(.42*value(u*9,v*11)+.34*value(u*21+v*3,v*24)+.17*value(u*48,v*43)+.07*value(u*94,v*90));
  const cloud=Math.max(0,Math.min(1,(strata-.31)*1.94)),horizon=Math.max(0,1-Math.abs(v-.72)*2);
  const index=(y*512+x)*4;
  const cold=60+77*horizon+cloud*57,mauve=glow*(.56+cloud*.55);
  img.data[index]=cold+mauve*111;img.data[index+1]=cold*.85+mauve*34;
  img.data[index+2]=cold*.99+mauve*78;img.data[index+3]=255;
 }
 sg.putImageData(img,0,0);
 const background=new T.Mesh(new T.SphereGeometry(94,32,16),new T.MeshBasicMaterial({map:tex(sky),side:T.BackSide,fog:false,toneMapped:false,depthWrite:false}));
 background.renderOrder=-50;background.frustumCulled=false;group.add(background);
 const W=448,H=320,L=36.64,D=27.8,ox=16.38,oz=-97.72;
 const u=x=>(x-ox)*W/L,v=z=>(z-oz)*H/D;
 const ground=canvas(W,H),g=ground.getContext('2d');
 function trace(x,z,rx,rz,rgb,a){
  g.save();g.translate(u(x),v(z));g.scale(rx*W/L,rz*H/D);
  const p=g.createRadialGradient(0,0,.03,0,0,1);
  p.addColorStop(0,'rgba('+rgb+','+a+')');p.addColorStop(.28,'rgba('+rgb+','+(a*.87)+')');p.addColorStop(1,'rgba('+rgb+',0)');
  g.fillStyle=p;g.fillRect(-1,-1,2,2);g.restore();
 }
 for(let i=0;i<164;i++){
   const x=17+rng()*35,z=-92.4+rng()*21.6;
   trace(x,z,.22+rng()*1.51,.12+rng()*.51,i%4?'22,19,25':'73,75,90',.15+rng()*.37);
 }
 for(const [x,z,rgb,w,l,a] of [
   [25.32,-72.6,'248,74,158',.42,3.8,.51],[24.6,-71.95,'230,52,134',.45,3.26,.41],
   [26.03,-71.35,'252,172,78',.32,2.52,.46],[27.3,-81.65,'244,71,150',.52,4.0,.62],
   [39.45,-87.21,'232,77,145',.49,4.5,.70],[46.57,-88.4,'245,69,166',.54,4.5,.67],
   [34.5,-85.1,'202,117,185',1.64,5.4,.53],[32.11,-78.79,'155,158,183',1.25,4.1,.38]
 ]){
  for(let i=0;i<142;i++){
   const k=rng(),j=rng()-.5;trace(x+j*w*(.52+k),z+k*l,.12+rng()*.47,.029+rng()*.126,rgb,a*(1-k)*(.31+rng()*.92));
  }
 }
 for(const [x,z,rx,rz] of [[24.8,-72.2,1.51,.83],[30.94,-73.63,.93,.6],[30.95,-82.5,2.44,.63],[34.3,-86.40,.75,.73]]){
  trace(x,z,rx,rz,'8,7,9',.71);
 }
 for(const [x,z] of [[25.4,-77.1],[31.7,-78.5],[30.7,-87.1],[35.8,-82.5],[29,-73.45]]){
  let x1=x,z1=z;g.beginPath();g.moveTo(u(x),v(z));
  for(let i=0;i<10;i++){x1+=(rng()-.48)*.66;z1-=(.11+rng()*.21);g.lineTo(u(x1),v(z1));}
  g.strokeStyle='rgba(15,14,17,.75)';g.lineWidth=.92;g.stroke();
 }
 // Pale puddle borders reflect the sky; these broken edges stay flat.
 for(let i=0;i<38;i++){
    const x=22+rng()*27,z=-89.42+rng()*12.6;
    trace(x,z,.35+rng()*1.2,.09+rng()*.24,'123,117,148',.055+rng()*.17);
 }
 const mirrored=new T.Mesh(new T.PlaneGeometry(L,D),new T.MeshBasicMaterial({
  map:tex(ground),transparent:true,opacity:.94,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2
 }));
 mirrored.rotation.x=-Math.PI*.5;mirrored.position.set(ox+L*.5,.030,oz+D*.5);group.add(mirrored);
 const n=low?144:228,drop=new Float32Array(n*6);
 const seeds=Array.from({length:n},()=>[rng(),rng(),rng()*12,6+rng()*3]);
 const rainGeom=new T.BufferGeometry(),rainBuf=new T.BufferAttribute(drop,3).setUsage(T.DynamicDrawUsage);
 rainGeom.setAttribute('position',rainBuf);
 const rain=new T.LineSegments(rainGeom,new T.LineBasicMaterial({color:0xc9bed8,transparent:true,opacity:low?.24:.31,depthWrite:false}));
 rain.frustumCulled=false;group.add(rain);
 function step(x,z,t,dry=false){
  rain.visible=!dry;
  background.position.set(x,0,z);
  background.rotation.y=(z>-73&&x>110?-.24:-1.87)* Math.max(0,Math.min(1,(x-87)/17));
  for(let i=0;i<n;i++){
   const [u,v,h,s]=seeds[i],xx=Math.max(17,Math.min(x>89?125.2:x>50?84.9:51,x-11+22*u));
   let zz=Math.max(-99,Math.min(x>50?-74.8:-76.45,z-12+22*v));
   if(xx<106)zz=Math.max(-96,zz);
   // No visible rain under the A3 cabin roof or its canvas.
   if(xx>109.68&&xx<121.16&&zz<-95.0)zz=-94.70+v*5.2;
   if(xx>109.6&&xx<114.45&&zz<-92.75&&zz>-95.0)zz=-92.69+v*4.9;
   const y=((h-t*s)%11+11)%11;
   const k=i*6;drop[k]=xx+.065*y;drop[k+1]=y+(xx>104?4.80:0);drop[k+2]=zz;drop[k+3]=drop[k]+.023;drop[k+4]=drop[k+1]+.31;drop[k+5]=zz+.04;
  }
  rainBuf.needsUpdate=true;
 }
 return {group,step};
}
export function attachWestPatina(T,building){
 const n=256,c=document.createElement('canvas');c.width=c.height=n;const ctx=c.getContext('2d'),rgba=ctx.createImageData(n,n);
 let seed=1046;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const grid=Array.from({length:40},()=>Array.from({length:40},rand));
 function valueNoise(x,y){
  const u=Math.floor(x),v=Math.floor(y),a=x-u,b=y-v;
  return (grid[v][u]*(1-a)+grid[v][u+1]*a)*(1-b)+(grid[v+1][u]*(1-a)+grid[v+1][u+1]*a)*b;
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const broad=(.48*valueNoise(x*.018,y*.018)+.32*valueNoise(x*.047,y*.051)+.2*valueNoise(x*.126,y*.117))-.5;
   const pock=(rand()-.5)*47+(x%2===0&&y%2?7:-2);
   const marks=Math.max(0,Math.sin(.21*x+.047*y)*Math.sin(.037*x-.17*y)-.68)*97;
   const t=Math.max(68,Math.min(238,175+broad*33+pock-marks));
   const j=4*(x+y*n);rgba.data[j]=t;rgba.data[j+1]=t*.97;rgba.data[j+2]=t*.92;rgba.data[j+3]=255;
 }
 ctx.putImageData(rgba,0,0);
 const patina=new T.CanvasTexture(c);patina.colorSpace=T.SRGBColorSpace;patina.flipY=false;patina.wrapS=patina.wrapT=T.RepeatWrapping;patina.anisotropy=2;
 building.traverse(o=>{
   if(!o.isMesh||!o.material)return;
   const m=o.material;
   if(/^(Peinture écaillée boîte|Patine du béton fracassé|Tissu effiloché|Métal nu rouille)/.test(m.name)){
    m.map=patina;m.needsUpdate=true;
   }
 });
}
