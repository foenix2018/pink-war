import {M07_ASHLAR_UV} from './m07-aqueduct-finish.js';

const clamp=t=>Math.max(0,Math.min(1,t));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const frac=x=>x-Math.floor(x);
const rect=[[-.80,-1.10],[0,-1.10],[.80,-1.10],[.80,-.18],[.80,1.10],[0,1.10],[-.80,1.10],[-.80,-.18]];
// On the exposed upstream face a narrow cutwater breaks the stream. Its nose
// does not project beyond the existing collision footprint into the channel.
const cut=[[-.80,-.67],[-.04,-1.10],[.80,-.62],[.80,-.17],[.78,1.10],[0,1.10],[-.78,1.10],[-.80,-.17]];
export function m07PileFootSpec(x,z,ground,water,river){
 const depth=water-ground,r=river.d;
 if(r<=2.4&&depth>.19)return {x,z,ground,water,kind:'courant',base:ground-.60,lift:Math.max(1.93,depth+1.12)};
 if(r<7.0&&depth>-.17)return {x,z,ground,water,kind:'berge',base:ground-.60,lift:1.55};
 return null;
}
export function makeM07PileFoot(T,{lift,base,water,kind,seed=0,shaftHeight=lift}){
 const footRows=11,upperRows=Math.ceil(Math.max(0,shaftHeight-lift)/.48),m=rect.length,step=2*m;
 const positions=[],colors=[],uv=[],indices=[];
 const [su,sv]=M07_ASHLAR_UV;
 const dry=new T.Color(0xd0cec2),wet=new T.Color(0x69716a),moss=new T.Color(0x77836a),c=new T.Color();
 const outline=(j,t)=>{
  const o=rect[j],n=cut[j],e=kind==='courant'?(1-smooth(.61,1,t)):.19*(1-smooth(.75,1,t));
  return [mix(o[0],n[0],e),mix(o[1],n[1],e)];
 };
 for(let i=0;i<=footRows+upperRows;i++){
  const y=i<=footRows?lift*i/footRows:mix(lift,shaftHeight,(i-footRows)/upperRows);
  const t=clamp(y/lift),ring=rect.map((_,k)=>outline(k,t));
  let along=0;
  for(let j=0;j<m;j++){
   const k=(j+1)%m,delta=Math.hypot(ring[k][0]-ring[j][0],ring[k][1]-ring[j][1]);
   for(const [j2,f] of [[j,0],[k,1]]){
    const o=ring[j2],flute=(1-smooth(.77,1,t))*.013*Math.sin(t*35+j2*5+seed);
    positions.push(o[0]+Math.sign(o[0])*flute,y,o[1]+Math.sign(o[1])*flute);
    const oscill=.13*Math.sin(o[0]*2.95+o[1]*3.05+seed*.5)+.047*Math.sin(j2*3.0+seed);
    const contact=base+y-water+oscill;
    const wetness=1-smooth(.02,kind==='courant'?.76:.51,contact);
    const stain=(1-smooth(.05,.46,Math.abs(contact-.16)))*(.25+.55*Math.sin(j2*1.77+y*2.15+seed)**2)*.49;
    c.copy(dry).lerp(wet,wetness*.76).lerp(moss,stain).multiplyScalar(.93+.097*Math.sin(y*17.3+j2*2.71+seed)**2);
    colors.push(c.r,c.g,c.b);
    uv.push((along+f*delta)/su+frac(seed*.173),y/sv+frac(seed*.029));
   }
   along+=delta;
   // Duplicated face corners preserve crisp cut stone without a horizontal
   // junction between the wet foundation and the upper shaft.
   if(i){const v=i*step+2*j;indices.push(v-step,v,v+1-step,v+1-step,v,v+1);}
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',positions,3],['color',colors,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(indices);g.computeVertexNormals();return g;
}
