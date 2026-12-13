// Cutscene-only resolution. Keep the requested performance mode and do not
// change either mission rendering or the stage-dependent cinematic framing.
export function filmPixelRatio(profile,dpr,w,h,gameRatio,quality){
 if(quality==='low'||quality==='performance'||profile.headset)return gameRatio;
 const phone=!!profile.phone,pixels=phone?1550000:2850000;
 const ratio=Math.min(Math.max(1,dpr||1),phone?2.16:1.75,Math.sqrt(pixels/Math.max(1,w*h)));
 return Math.max(gameRatio,ratio);
}

const wrap=(x,n)=>(x%n+n)%n;
const frac=x=>x-Math.floor(x);
const rand=(x,y,n)=>frac(Math.sin(x*127.1+y*311.7+n*73.9)*43758.5453);
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
const clamp=x=>Math.min(1,Math.max(0,x));
function field(u,v,n,seed){
 const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),a=ease(frac(x)),b=ease(frac(y));
 const g=(dx,dy)=>rand(wrap(i+dx,n),wrap(j+dy,n),seed);
 return lerp(lerp(g(0,0),g(1,0),a),lerp(g(0,1),g(1,1),a),b);
}

export function detailGrain(u,v){
 const mottled=field(u,v,5,21)*.48+field(u,v,13,57)*.32+field(u,v,39,73)*.20;
 const granule=field(u,v,119,123)*.61+field(u,v,233,154)*.39;
 return {
  height:granule*.46+field(u,v,57,37)*.31+mottled*.23,
  value:clamp(.65+mottled*.30+(granule-.5)*.21),
  roughness:clamp(.66+mottled*.24+(granule-.5)*.13),
 };
}

// PBR detail is local and tileable. Only two RGBA maps and no network request.
// Existing material colors continue to define the rooftop and vault palette.
export function createFilmSurfacePack(T,{compact=false}={}){
 const size=compact?256:512,bytes=size*size*4;
 const grain=new Float32Array(size*size),albedo=new Uint8Array(bytes),normal=new Uint8Array(bytes);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const k=y*size+x,{height,value,roughness}=detailGrain(x/size,y/size),u=k*4;
  grain[k]=height;
  albedo[u]=albedo[u+1]=albedo[u+2]=Math.round(255*value);albedo[u+3]=255;
  normal[u+3]=Math.round(255*roughness);
 }
 const at=(x,y)=>grain[wrap(y,size)*size+wrap(x,size)];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4,dx=(at(x-1,y)-at(x+1,y))*1.78,dy=(at(x,y+1)-at(x,y-1))*1.78,k=1/Math.hypot(dx,dy,1);
  normal[i]=Math.round((dx*k*.5+.5)*255);normal[i+1]=Math.round((dy*k*.5+.5)*255);normal[i+2]=Math.round((k*.5+.5)*255);
 }
 function image(data,srgb){
  const m=new T.DataTexture(data,size,size,T.RGBAFormat);m.name=srgb?'Épilogue / albédo détaillé':'Épilogue / relief minéral';
  if(srgb)m.colorSpace=T.SRGBColorSpace;
  m.wrapS=m.wrapT=T.RepeatWrapping;m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;
  m.generateMipmaps=true;m.anisotropy=compact?4:8;m.needsUpdate=true;return m;
 }
 const color=image(albedo,true),relief=image(normal,false);
 return {size,color,relief,apply(material,{strength=.50,tint=true}={}){
  if(tint)material.map=color;material.normalMap=relief;material.normalScale.setScalar(strength);material.needsUpdate=true;
 },dispose(){color.dispose();relief.dispose();}};
}

export function morningRoofUses(buildings){
 return buildings.filter(b=>b.row<3&&b.col>1&&b.col<13&&(b.row+b.col)%3!==1).map(b=>{
  const h=b.at(b.top),surface=b.service?b.top+.32:b.top+.035;
  return {x:h.x,z:h.z,w:h.w,d:h.d,surface,service:b.service,i:b.i};
 });
}

export function dressMorningRoofs(buildings,box,{frame,solar,black,gravel}){
 let panels=0,vents=0;
 for(const {x,z,w,d,surface:y,service,i} of morningRoofUses(buildings)){
  const padX=x-w*.33,padZ=z+d*.25;
  // Stay outside the centered service housings and existing façade scaffolds.
  const tw=Math.min(1.70,w*.21),td=Math.min(2.42,d*.24);
  if(i%2===0){
   box(gravel,padX,y+.057,padZ,tw+.16,.11,td+.13);
   box(frame,padX,y+.14,padZ,tw*.93,.104,td);
   box(black,padX,y+.242,padZ,tw*.87,.102,td*.92);
   for(const j of [-1,0,1]){
    const zz=padZ+j*td*.29;
    box(solar,padX,y+.30,zz,tw*.82,.028,td*.251);
    box(frame,padX,y+.319,zz,tw*.80,.015,.022);
    panels++;
   }
  }else{
   const u=service?padX:x+w*.16;
   for(const j of [-1,1]){
    const zz=padZ+j*td*.26;
    box(gravel,u,y+.058,zz,.92,.116,.81);
    box(frame,u,y+.295,zz,.71,.37,.65);
    box(black,u,y+.512,zz,.84,.105,.76);
    for(let k=0;k<4;k++)box(frame,u-.265+k*.169,y+.56,zz,.046,.026,.64);
    vents++;
   }
  }
 }
 return {panels,vents};
}
