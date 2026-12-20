// The folded-sheet pattern is painted once and reused by every ceiling.
// Four cassettes per repeat, with a shifted seam, narrow folded edges and
// irregular black oxide rather than the old long cloudy grain.
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function hash(x,y){
 let a=Math.imul(x^717,2246822519)^Math.imul(y^1897,3266489917);a=Math.imul(a^(a>>>13),668265263);
 return ((a^(a>>>16))>>>0)/4294967296;
}
function field(u,v,n,m){
 const x=u*n,y=v*m,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,P=a*a*(3-2*a),Q=b*b*(3-2*b);
 const h=(dx,dy)=>hash((i+dx)%n,(j+dy)%m);
 return (h(0,0)*(1-P)+h(1,0)*P)*(1-Q)+(h(0,1)*(1-P)+h(1,1)*P)*Q;
}
export function makeCeilingSkin(T,low){
 const n=low?64:128,bytes=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x+.5)/n,v=(y+.5)/n,row=v<.5?0:1,shift=row?.175:0;
  const col=Math.floor((u+shift)*2),X=((u+shift)*2)%1,Y=(v*2)%1;
  const dx=Math.min(X,1-X),dy=Math.min(Y,1-Y),edge=Math.min(dx,dy);
  const factory=hash(col%2,row),fine=field(u,v,24,21),mid=field(u,v,9,13);
  const stain=field(u,v,6,5),rivet=Math.hypot(dx-.083,dy-.090);
  let dark=126+factory*23+(fine-.5)*12+(mid-.5)*15+(stain-.5)*7;
  if(edge<.021)dark-=61;
  else if(edge<.051)dark+=(X>.5)!==(Y>.5)?17:7;
  if(rivet<.037)dark+=rivet<.025?31:-19;
  // Only one sheet in each repeat contains shallow pressed strengthening pleats.
  if((col%2)===row&&X>.13&&X<.88&&Y>.19&&Y<.82){
   const f=((X-.14)*7)%1;
   dark+=f<.15?-25:f>.78?11:0;
  }
  const i=(y*n+x)*4;
  bytes[i]=clamp(dark*.948,0,255);bytes[i+1]=clamp(dark*.983,0,255);bytes[i+2]=clamp(dark*1.024,0,255);bytes[i+3]=255;
 }
 const t=new T.DataTexture(bytes,n,n);
 t.name='Creuset · cassettes noires à plis et joints';t.colorSpace=T.SRGBColorSpace;
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
 t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;
 return t;
}
