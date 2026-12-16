// Directional, seamless panorama: no finite dome, sector gate, or camera position.
export function makeM01Sky(T,doc=globalThis.document){
 let seed=7212;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function canvas(w,h){const surface=doc.createElement('canvas');surface.width=w;surface.height=h;return surface;}
 const sky=canvas(512,256),sg=sky.getContext('2d'),img=sg.createImageData(sky.width,sky.height);
 const grid=Array.from({length:64},()=>Array.from({length:64},rng));
 const smooth=x=>x*x*(3-2*x);
 function value(x,y){
  const u=Math.floor(x),v=Math.floor(y),a=smooth(x-u),b=smooth(y-v);
  const c=grid[v&63],d=grid[(v+1)&63];
  return (c[u&63]*(1-a)+c[(u+1)&63]*a)*(1-b)+(d[u&63]*(1-a)+d[(u+1)&63]*a)*b;
 }
 for(let y=0;y<256;y++)for(let x=0;x<512;x++){
  const u=x/512,v=y/256,glow=Math.exp(-(Math.sin(Math.PI*(u-.76))**2*14.3+(v-.50)**2*33));
  const sample=q=>.42*value(q*9,v*11)+.34*value(q*21+v*3,v*24)+.17*value(q*48,v*43)+.07*value(q*94,v*90);
  const blend=smooth(u),strata=sample(u)*(1-blend)+sample(u-1)*blend;
  const cloud=Math.max(0,Math.min(1,(strata-.31)*1.94)),horizon=Math.max(0,1-Math.abs(v-.72)*2);
  const index=(y*512+x)*4;
  const cold=60+77*horizon+cloud*57,mauve=glow*(.56+cloud*.55);
  img.data[index]=cold+mauve*111;img.data[index+1]=cold*.85+mauve*34;
  img.data[index+2]=cold*.99+mauve*78;img.data[index+3]=255;
 }
 sg.putImageData(img,0,0);
 const tex=new T.CanvasTexture(sky);
 tex.colorSpace=T.SRGBColorSpace;
 tex.mapping=T.EquirectangularReflectionMapping;
 return tex;
}
