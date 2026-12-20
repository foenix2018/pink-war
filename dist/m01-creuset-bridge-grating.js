// The bridge is solid to movement. Only the steel lattice is cut out of its
// visible surface: no collision debris, transparent sort or part per bar.
export function bridgeGrating(T,low){
 const n=low?64:128,bytes=new Uint8Array(n*n*4);
 const fract=x=>x-Math.floor(x);
 const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x+.5)/n,v=(y+.5)/n,U=Math.abs(fract(u*4)-.5),V=Math.abs(fract(v*4)-.5);
  const a=1-smooth(.16,.19,U),b=1-smooth(.112,.152,V),bar=Math.max(a,b);
  const edge=Math.max(a*smooth(.063,.17,U),b*smooth(.038,.121,V));
  const fleck=(Math.sin(u*311+v*173)*Math.sin(u*187-v*284)+1)*.5;
  const worn=.53+Math.sin(u*42+Math.sin(v*19))*.24+Math.cos(v*37-u*11)*.19;
  const shoulder=a>.5&&b>.5?6:0;
  const val=54+edge*78+worn*19+fleck*12+shoulder,q=(y*n+x)*4;
  bytes[q]=val*.92;bytes[q+1]=val;bytes[q+2]=val*1.04;bytes[q+3]=Math.max(0,Math.min(255,bar*255));
 }
 const map=new T.DataTexture(bytes,n,n);
 map.name='Passerelles · atlas ajouré, acier piqué';
 map.wrapS=map.wrapT=T.RepeatWrapping;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
 return map;
}
