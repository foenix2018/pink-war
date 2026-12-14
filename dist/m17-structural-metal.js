import {M17_SUN} from './m17-daylight.js?v=1';
export const STRUCTURAL_METAL=Object.freeze({
 'Acier porteur Vesper':0,'Zinc galvanisé Vesper':1,'Acier nu Vesper':2,'Acier jaune':3,
});
const clamp=(v)=>Math.max(0,Math.min(1,v));
export function structuralMetalUV(slot,x,y,z,axis,domain){
 // Grain follows the longest direction of each surface.
 const longitudinal=(domain==='aegis'?[(x+90)/38,y/1.2,(z-30)/29]:[(x+17)/54,y/18,(z+146)/139])[axis];
 const side=(domain==='aegis'?[(z-29)/30+.08*y,.12+(x+90)/54+.0028*(z-42),(x+91)/44+.06*y]:[.47+.004*(z+89)+.011*y,.49+.0098*(x-9)+.0055*(z+95),.40+.0176*(x-9)+.0068*y])[axis];
 const edge=12/512,span=1-2*edge;
 return [((slot%2)+edge+span*clamp(longitudinal))/2,
  (Math.floor(slot/2)+edge+span*clamp(side))/2];
}
export function mapM17StructuralMetal(T,g,slot,domain){
 const out=g.index?g.toNonIndexed():g;
 const p=out.getAttribute('position'),uv=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i+=3){
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(let k=i;k<i+3;k++){
   const v=[p.getX(k),p.getY(k),p.getZ(k)];
   for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],v[j]);hi[j]=Math.max(hi[j],v[j]);}
  }
  const span=hi.map((h,j)=>h-lo[j]),axis=span.indexOf(Math.max(...span));
  for(let k=i;k<i+3;k++)uv.set(structuralMetalUV(slot,p.getX(k),p.getY(k),p.getZ(k),axis,domain),k*2);
 }
 out.setAttribute('uv',new T.BufferAttribute(uv,2));
 if(out!==g)g.dispose();
 return out;
}

export function createM17StructuralSky(T){
 // Broad reflections from the day sky, same azimuth as the actual directional
 // sun. The sun's sharp specular lobe is already handled by the scene light.
 const w=160,h=80,rgba=new Uint16Array(w*h*4);
 const norm=Math.hypot(...M17_SUN),u=M17_SUN.map(v=>v/norm),half=T.DataUtils.toHalfFloat;
 for(let j=0;j<h;j++){
  const lat=((j+.5)/h-.5)*Math.PI,y=Math.sin(lat),R=Math.cos(lat);
  for(let i=0;i<w;i++){
   const t=((i+.5)/w-.5)*Math.PI*2,x=Math.cos(t)*R,z=Math.sin(t)*R;
   const dot=clamp(x*u[0]+y*u[1]+z*u[2]),sky=clamp((y+.065)*1.45);
   const clouds=Math.max(0,.52*Math.sin(6*x+4*z+2*y)+.24*Math.sin(13*z-5*x+3*y)+.18*Math.cos(8*x-6*z));
   const ground=.104+.048*Math.sin(z*12+x*6)**2;
   const horizon=Math.exp(-((y-.075)**2)*21)*.29,bright=.44*Math.pow(dot,5.9)*sky+.12*clouds;
   const value=(ground*(1-sky)+.61*sky+horizon+bright),b=(j*w+i)*4;
   rgba[b]=half(value*(.91+.08*clouds)+.12*bright);
   rgba[b+1]=half(value*(.96+.12*sky)+.05*bright);
   rgba[b+2]=half(value*(1.015+.31*sky)-.11*bright);
   rgba[b+3]=half(1);
  }
 }
 const tex=new T.DataTexture(rgba,w,h,T.RGBAFormat,T.HalfFloatType);
 tex.name='M17 · ciel de jour HDR pour le métal';
 tex.mapping=T.EquirectangularReflectionMapping;
 tex.colorSpace=T.LinearSRGBColorSpace;
 tex.wrapS=T.RepeatWrapping;
 tex.magFilter=tex.minFilter=T.LinearFilter;
 tex.needsUpdate=true;
 return tex;
}
