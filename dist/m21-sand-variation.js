const TAU=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const frac=x=>x-Math.floor(x);
const rand=(x,z)=>frac(Math.sin(x*127.1+z*311.7)*43758.5453);
const wrap=(n,m)=>(n%m+m)%m;
const ease=n=>n*n*(3-2*n);
function periodic(x,z,n){
 const a=Math.floor(x*n),b=Math.floor(z*n),u=ease(x*n-a),v=ease(z*n-b);
 const k=(i,j)=>rand(wrap(i,n),wrap(j,n)+n*7);
 return mix(mix(k(a,b),k(a+1,b),u),mix(k(a,b+1),k(a+1,b+1),u),v);
}
// One seamless tile, but use locally curved coordinates in world space so the
// ripple direction, wavelength and contrast do not repeat across the dunes.
export function sandUV(x,z){
 const bend=4.2*Math.sin(z*.043+x*.026)+1.4*Math.sin(x*.117-z*.049);
 const spread=3*Math.sin(x*.037-z*.03)+1.7*Math.sin(z*.083+x*.041);
 return [(x+.23*z+bend)/21.5, (z-.17*x+spread)/24.6];
}
export function sandGrain(u,v){
 const bed=periodic(u+.018,v-.01,5),grit=periodic(u,v,17),dust=periodic(u,v,50);
 const mod=periodic(u-.317,v+.143,7),wander=periodic(u,v,4);
 const ridge=Math.sin(TAU*(v*23+u*5+.59*wander+.13*Math.sin(TAU*(2*u-v))));
 const grooves=.68*ridge+.32*Math.sin(TAU*(v*46+u*10+1.18*wander+.18));
 return 158+(bed-.5)*19+(grit-.5)*13+(dust-.5)*14+grooves*(2.2+mod*10);
}
