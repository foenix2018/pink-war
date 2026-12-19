import {finishM07StoneGeometry} from './m07-aqueduct-finish.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
export const EAST_FROM=8;
const ring=(y,w,d,c)=>[[-w+c,-d],[w-c,-d],[w,-d+c],[w,d-c],[w-c,d],[-w+c,d],[-w,d-c],[-w,-d+c]].map(([x,z])=>[x,y,z]);

// Chamfered courses share their concealed seams. No buried bottom cap.
function courses(T,profiles){
 const rings=profiles.map(q=>ring(...q)),xyz=[],tri=(a,b,c)=>xyz.push(...a,...b,...c);
 for(let j=1;j<rings.length;j++){
  const a=rings[j-1],b=rings[j];
  for(let k=0;k<8;k++){const n=(k+1)%8;tri(a[k],b[k],b[n]);tri(a[k],b[n],a[n]);}
 }
 const top=rings.at(-1),center=[0,top[0][1],0];
 for(let k=0;k<8;k++)tri(center,top[(k+1)%8],top[k]);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.computeVertexNormals();
 return g;
}

// Cosmetic profile fits inside the original walk/load-bearing volume.
// y is local to the same g-.6 datum as the old pier.
export function eastPierProfile(h,impost){
 const shoulder=clamp(impost,1.30,h-.42);
 return [[0,1.08,1.37,.11],[.67,1.08,1.37,.11],[.71,1.03,1.31,.10],
  [.76,1.06,1.34,.10],[.88,1.06,1.34,.10],[1.04,.80,1.10,.10],
  [shoulder-.19,.80,1.10,.10],[shoulder-.10,.94,1.25,.12],
  [shoulder+.10,.94,1.25,.12],[shoulder+.18,.80,1.10,.10],[h,.80,1.10,.06]]
  .sort((a,b)=>a[0]-b[0]);
}

function tint(g,fn){
 const p=g.attributes.position,c=g.attributes.color;
 for(let i=0;i<p.count;i++){
  const [r,g,b]=fn(p.getX(i),p.getY(i),p.getZ(i));
  c.setXYZ(i,c.getX(i)*r,c.getY(i)*g,c.getZ(i)*b);
 }
}
export function buildEastPier(T,h,impost,seed){
 const g=courses(T,eastPierProfile(h,impost));
 finishM07StoneGeometry(T,g,{ashlar:true,base:0,seed});
 tint(g,(x,y,z)=>{
  const damp=clamp((1.9-y+.20*Math.sin(x*5+z*2+seed))/2.3,0,.67);
  const ledge=1+.14*Math.max(0,1-Math.abs(y-impost-.06)/.21);
  return [ledge*(1-.19*damp),ledge*(1-.08*damp),ledge*(1-.29*damp)];
 });
 return g;
}

export function detailEastWedge(g,k,n,mortar,seed){
 const depth=(.5+.5*Math.sin(k*2.7+seed))*.026;
 const p=g.attributes.position;
 if(!mortar){
  for(let i=0;i<p.count;i++){
   const z=p.getZ(i);p.setZ(i,z+Math.sign(z)*(depth+(k===Math.floor(n/2)?.075:0)));
  }
  g.computeVertexNormals();
 }
 const a=mortar?.73:k===Math.floor(n/2)?1.15:.94+.085*Math.sin(k*7.7+seed);
 tint(g,()=>[a,a*.995,a*(mortar?.97:1.02)]);
 return g;
}

// Real joints between individual stones, with underlap contained within deck.
export function eastCoping(T,span,seed){
 const out=[],n=5;
 for(let i=0;i<n;i++){
  const w=(span/n-.026)*.5,h=.22+.025*Math.sin(seed+i*6.9);
  const g=courses(T,[[0,w,1.19,.075],[.052,w,1.40,.074],[h-.035,w,1.39,.08],[h,w-.044,1.30,.079]]);
  finishM07StoneGeometry(T,g,{ashlar:true,seed:seed+i*1.6});
  tint(g,(_x,y,_z)=>{const a=.84+.18*y/h;return[a,a,a*.97];});
  out.push({u:span*((i+.5)/n-.5),g});
 }
 return out;
}
