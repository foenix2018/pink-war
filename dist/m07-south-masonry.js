import {finishM07StoneGeometry} from './m07-aqueduct-finish.js';

const lerp=(a,b,t)=>a+(b-a)*t;
const frac=x=>x-Math.floor(x);
const rand=(i,j)=>frac(Math.sin(i*37.412+j*31.21+7.13)*41739.125);

function ring(w,d,c){
 return [[-w+c,-d],[-w,-d+c],[-w,d-c],[-w+c,d],[w-c,d],[w,d-c],[w,-d+c],[w-c,-d]];
}
export function southPierGeometry(T,h,seed){
 // All courses fall inside the original collision margin: ±1.15 m / ±1.45 m.
 const layers=[[0,1.08,1.39],[.49,1.08,1.39],[.65,.96,1.30],[.71,.96,1.30],[.82,.81,1.12],[h-.40,.79,1.10],[h-.25,.89,1.19],[h,.89,1.19]];
 const p=[],push=(a,b,c)=>p.push(...a,...b,...c);
 for(let i=1;i<layers.length;i++){
  const [ly,lx,lz]=layers[i-1],[hy,hx,hz]=layers[i];
  const a=ring(lx,lz,.103).map(([x,z])=>[x,ly,z]),b=ring(hx,hz,.103).map(([x,z])=>[x,hy,z]);
  // Subdivide the high shaft, so dampness and fading are spatially resolved.
  const n=Math.max(1,Math.ceil((hy-ly)/.59));
  for(let k=0;k<n;k++)for(let s=0;s<8;s++){
   const j=(s+1)%8, at=(i,t)=>[lerp(a[i][0],b[i][0],t),lerp(ly,hy,t),lerp(a[i][2],b[i][2],t)];
   const lo=k/n,hi=(k+1)/n;
   push(at(s,lo),at(j,lo),at(s,hi));push(at(j,lo),at(j,hi),at(s,hi));
  }
  if(i===layers.length-1)for(let k=1;k+1<8;k++)push(b[0],b[k],b[k+1]);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
 finishM07StoneGeometry(T,g,{ashlar:true,base:0,seed});
 const pos=g.attributes.position,col=g.attributes.color,uv=g.attributes.uv,n=g.attributes.normal;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),across=Math.abs(n.getX(i))>Math.abs(n.getZ(i))?z:x;
  const streak=.68+.22*Math.sin(across*2.7+seed)*Math.sin(y*.62+1)+.10*Math.sin(across*6.9+y*.9);
  const wet=Math.max(0,1-y/2.5),gray=.88+.16*streak;
  col.setXYZ(i,col.getX(i)*gray*(1-.12*wet),col.getY(i)*gray*(1-.04*wet),col.getZ(i)*gray*(1-.17*wet));
  // Offset each face and skew at large scale without bending the masonry beds.
  const f=Math.abs(n.getX(i))>.45?(n.getX(i)>0?.23:.74):(n.getZ(i)>0?.57:.03);
  uv.setXY(i,uv.getX(i)+f+Math.sin(y*.61+seed)*.022,uv.getY(i));
 }
 return g;
}

export function southCourseParts(span,seed){
 // Split stone coping with recessed joints, above the old deck, no false plates
 // attached underneath. Two longitudinal drip edges hold the top silhouette.
 const out=[];
 for(const side of [-1,1]){
  let cursor=-span/2+.011,i=0;
  while(cursor<span/2-.022){
   const step=Math.min(span/2-.011-cursor,.68+.58*rand(seed+i,side));
   if(step<.08)break;
   out.push({u:cursor+step/2,w:step-.015,z:side*1.03,d:.35+.055*rand(seed+i,4),h:.16+.068*rand(seed+i,8)});
   cursor+=step;i++;
  }
 }
 return out;
}

export function southCopingGeometry(T,q,seed){
 const g=new T.BoxGeometry(q.w,q.h,q.d,2,1,1).toNonIndexed(),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(y>0)p.setXYZ(i,x*(1-.025*rand(seed,3)),y-.012*(1+Math.sin(x*13+z*2+seed)),z*.94);
 }
 g.computeVertexNormals();
 return finishM07StoneGeometry(T,g,{seed});
}

export function southMoellon(T,seed,w,h,d){
 const g=new T.DodecahedronGeometry(1,0),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const f=.85+.23*rand(seed,x*2+y*3+z*5);
  p.setXYZ(i,x*w*.54*f,Math.max(-.59,Math.min(.70,y))*h*f,z*d*.54*f);
 }
 g.computeVertexNormals();
 return finishM07StoneGeometry(T,g,{seed});
}
