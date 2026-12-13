// Static geological modelling. Metres in world space; no shaders and no gameplay dependencies.
export const unit=x=>Math.max(0,Math.min(1,x));
export const ease=(a,b,x)=>{const t=unit((x-a)/(b-a));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
function hash(i,j,s){
 let n=Math.imul(i+351,1597334677)^Math.imul(j+19,3812015801)^Math.imul(s,2798796415);
 n=Math.imul(n^(n>>>16),2246822519);
 return ((n^(n>>>13))>>>0)/4294967295;
}
export function strataNoise(x,z,span,seed){
 const a=Math.floor(x/span),b=Math.floor(z/span),u=ease(0,1,x/span-a),v=ease(0,1,z/span-b);
 return mix(mix(hash(a,b,seed),hash(a+1,b,seed),u),mix(hash(a,b+1,seed),hash(a+1,b+1,seed),u),v);
}
// Keep the skirt from the original profile, but turn the centre of each summit
// into an elongated convex ridge. A symmetric cone would have a cusp at r=0.
export function crownRadius(along,cross){
 const outer=Math.hypot(along,cross),width=1+.38*(1-ease(.34,1.08,outer));
 const r=Math.hypot(along/width,cross),cap=.79;
 if(r>=cap)return r;
 const t=r/cap;
 return cap*t*t*(2-t);
}
export function ridgeJoin(high,shoulder,scale=1){
 const len=7+scale*4,t=unit(1-(high-shoulder)/len);
 return high+shoulder*.19+.2025*len*t*t*ease(4,21,high);
}
// Unequal flanks and shoulders, with a damped high-frequency term only at the crown.
export function peakField(sites,{seed=1,scale=1,cut=1}={}){
 const peaks=sites.map(([x,z,h,w,d,a])=>[x,z,h*(1-.09*ease(59,158,h)),w,d,Math.cos(a),Math.sin(a)]);
 return (x,z)=>{
  const n=(v,seedOffset)=>strataNoise(x,z,v*scale,seed+seedOffset);
  const xw=x+(n(53,5)-.5)*34*scale,zw=z+(n(62,11)-.5)*27*scale;
  let main=0,under=0,brow=1;
  for(const [px,pz,h,w,d,c,s] of peaks){
   const dx=xw-px,dz=zw-pz,along=(dx*c+dz*s)/w,cross=(dz*c-dx*s)/d;
   const A=along*(along>=0?1.12:.9),B=cross*(cross>=0?1.09:.94);
   const r=crownRadius(A,B),hill=h*Math.pow(Math.max(0,1-.55*Math.pow(r,.88)),1.54);
   if(hill>=main){under=main;main=hill;brow=ease(.10,.82,Math.hypot(A,B));}else under=Math.max(under,hill);
  }
  const face=ease(7*scale,43*scale,main);
  const gullies=1-Math.abs(2*strataNoise(xw+zw*.42,zw*.76-xw*.21,24*scale,seed+40)-1);
  const fracture=(n(17,17)-.5)*10+(n(6.7,23)-.5)*4.7;
  return Math.max(0,ridgeJoin(main,under,scale)+scale*face*(.22+.78*brow)*(fracture-cut*12*gullies**6));
 };
}
// Useful for a bank or a face with an existing footprint. The irregular ribs do
// not introduce new colliders or stretch into the play area.
export function rockRib(x,y,z,seed=1,span=7){
 const G=(x+z*.37)/span,E=(y-z*.21)/span;
 const band=.5+.5*Math.sin(E*6+G*.55+3*strataNoise(x,z,span*1.6,seed+3));
 return .52*(strataNoise(x+y*.38,z-y*.41,span,seed)-.5)+.28*(strataNoise(x,z+y*.48,span*.48,seed+9)-.5)+.26*(band-.5);
}
export function snowDrift(x,y,z,ny,{line=50,width=24,seed=16,minNormal=.42}={}){
 const wind=.73*strataNoise(x+z*.42,z*.73,39,seed+11)+.27*strataNoise(x,z,9,seed+4);
 return ease(line-width,line+width,y+(wind-.5)*24)*ease(minNormal,.88,ny)*ease(.26,.65,wind);
}
// Distant multi-row shell. No vertical curtain, flat crest, shadows or alpha overdraw.
export function mountainHorizon(T,{low=false,bands,seed=1,vapor,aspect=1}){
 const verts=[],colors=[],ix=[],N=low?100:156,TAU=Math.PI*2;
 const bias=new T.Color(vapor),tmp=new T.Color();
 const layers=[[-.62,0],[-.37,.22],[-.16,.63],[0,1],[.22,.58],[.45,.17],[.66,0]];
 for(const [b,{radius,h,depth,tone,north=1,base=-45}] of bands.entries()){
  const first=verts.length/3,rock=new T.Color(tone);
  for(const [shift,gain] of layers)for(let i=0;i<N;i++){
   const a=i/N*TAU,s=Math.sin(a),c=Math.cos(a),x=c*radius,z=s*radius;
   const weather=strataNoise(x,z,radius*.32,seed+b*23);
   const broken=strataNoise(x,z,radius*.101,seed+11+b*17);
   const acclivity=1+(north-1)*ease(.1,1,-s);
   const crest=h*(.18+.79*weather**1.13+.28*broken)*acclivity;
   const cut=Math.abs(2*strataNoise(x,z,radius*.078,seed+33)-1);
   const weave=depth*(.16*(weather-.5)+.17*broken+shift*(.82+.31*broken));
   const r=radius+weave,y=base+gain*(crest-15*(1-cut)**5)+rockRib(x,base+gain*crest,z,seed+b,18)*gain*12;
   verts.push(c*r*aspect,y,s*r);
   const sediment=rockRib(c*r,y,s*r,seed+b*23,22);
   tmp.copy(bias).lerp(rock,gain*(.59+broken*.33)).multiplyScalar(1+sediment*.28*gain);
   colors.push(tmp.r,tmp.g,tmp.b);
  }
  for(let j=0;j<layers.length-1;j++)for(let i=0;i<N;i++){
   const a=first+j*N+i,n=first+j*N+(i+1)%N;ix.push(a,n,a+N,n,n+N,a+N);
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();return g;
}

export const ridge06=peakField([[-258,-344,97,177,128,-.39],[65,-466,123,238,140,.27],[427,-249,126,207,146,-.52],[-379,285,83,187,115,.54],[379,368,71,160,119,-.2]],{seed:606,scale:2.1,cut:.78});
export const ridge07=peakField([[-109,-204,110,57,79,-.56],[60,-279,153,100,81,.32],[249,-151,129,75,117,-.74],[-250,105,73,71,112,.58],[142,243,92,115,91,-.56]],{seed:710,scale:1.55,cut:.71});
export const ridge14=peakField([[-203,-229,135,90,75,-.51],[-163,-241,116,82,70,.23],[-68,-259,144,82,83,.17],[-104,-246,126,76,80,-.23],[107,-282,151,108,90,-.31],[148,-259,125,94,83,.46],[215,-136,112,75,92,.62],[-227,101,132,81,91,-.21],[172,230,106,82,76,.54],[-119,256,89,109,66,.31]],{seed:1407,scale:1.55,cut:1.21});
export const ridge15=peakField([[-169,-279,166,96,60,-.54],[-120,-304,136,68,67,-.28],[-25,-318,222,91,67,.34],[15,-308,195,77,66,.31],[121,-291,176,77,67,.58],[154,-310,151,72,78,-.19],[-275,-105,150,87,76,.35],[-302,-112,141,74,72,.19],[291,-99,177,66,81,-.52],[-296,135,125,66,84,.5],[274,159,123,72,61,-.38],[-30,295,122,104,57,.38]],{seed:1504,scale:1.1,cut:1.25});
export const ridge20=peakField([[-238,-155,115,72,97,-.66],[-106,-265,126,112,73,.26],[32,-281,117,79,65,-.33],[64,-289,99,61,72,.25],[175,-282,112,86,78,-.31],[244,-177,109,67,97,.40],[267,69,106,70,111,-.42],[-241,183,117,78,79,.45],[-66,267,99,112,64,-.25],[140,250,114,83,65,.53]],{seed:2066,scale:1.25,cut:1.04});
const basalt19=peakField([[-143,41,58,77,63,-.58],[-151,-89,108,52,77,.36],[-195,-177,128,79,81,-.32],[-226,-194,110,65,68,.08],[132,-22,73,53,71,.34],[155,-138,105,73,83,-.44],[246,-200,117,55,94,.22]],{seed:1924,scale:1.04,cut:1.3});
// N19's later indoor branches run well beyond the early central canyon.
// Lift only the distant banks of the exterior and leave all four route grades alone.
export function citadelOuterMassif(x,z){
 const mask=ease(92,142,Math.abs(x))*ease(-258,-208,z);
 return mask>0?basalt19(x,z)*mask:0;
}
export function thresholdOuterMassif(x,z){
 const w=ease(260,281,x)*ease(-368,-347,z)*ease(-244,-266,z)*ease(320,304,x);
 // The axis of the bridge and its narrow apron remain at their original grade.
 const shield=ease(12,28,Math.abs(z+344.7));
 return w*shield>0?w*shield*(rockRib(x,0,z,1925,9)*15+(strataNoise(x,z,29,1933)-.47)*24):0;
}
