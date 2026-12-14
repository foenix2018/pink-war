import {finishM07MillStone} from './m07-mill-finish.js';

const R=Object.freeze([
 // South-west failure: full moellons closest to the worn break, chips farther out.
 [-5.10,5.98,.65,.25,.43,.27],[-4.53,5.83,.42,.18,.39,-.47],
 [-5.28,6.51,.45,.17,.30,-.76],[-4.71,6.54,.36,.15,.23,.54],
 [-3.99,5.91,.56,.27,.39,-.16],[-4.22,6.68,.22,.11,.21,.33],
 [-3.53,6.28,.32,.13,.24,.70],[-5.19,7.00,.20,.08,.15,1.34],
 // The two groups stop before the four-metre entrance.
 [-2.68,5.90,.66,.23,.41,-.27],[-2.15,6.25,.36,.15,.28,.59],
 [-2.94,6.40,.26,.12,.19,.32],[-2.53,6.61,.21,.09,.16,-.71],
 [4.52,5.88,.71,.29,.45,.44],[5.16,6.12,.53,.20,.38,-.41],
 [4.07,6.41,.38,.16,.29,-.58],[4.70,6.52,.40,.15,.26,.22],
 [5.26,6.56,.23,.10,.20,.88],[4.47,6.92,.17,.08,.15,-.33],
 // Silt at the outer foot, away from the wheel's swept volume.
 [-6.91,-3.50,.52,.21,.34,.64],[-7.26,-3.96,.28,.11,.24,.96],
 [-6.81,-4.17,.29,.12,.25,-.49],
 [5.17,-2.61,.59,.22,.39,-.83],[5.03,-3.25,.41,.16,.28,.59],
 [4.52,-2.97,.28,.12,.23,-.27],[5.21,-1.96,.21,.09,.17,.38],
].map(Object.freeze));

const pointBoxDistance=(x,z,o)=>{
 const dx=x-o.x,dz=z-o.z,c=Math.cos(o.ry??0),s=Math.sin(o.ry??0),
   a=dx*c-dz*s,b=dx*s+dz*c;
 return Math.hypot(Math.max(0,Math.abs(a)-Math.max(.05,o.hx-.35)),Math.max(0,Math.abs(b)-Math.max(.05,o.hz-.35)));
};
export function planM07MillRubble(mill,{heightAt,pathAt,waterAt,solids=[]}){
 const out=[];
 for(const [i,[ox,oz,w,h,d,yaw]] of R.entries()){
  const x=mill.x+ox,z=mill.z+oz,radius=.51*Math.hypot(w,d);
  if(pathAt(x,z)<2.10+radius)continue;
  if(ox>-.85-radius&&ox<2.8+radius&&oz>3.1-radius&&oz<7.5+radius)continue;
  if(Math.hypot(ox+3.45,oz-3.20)<1.07+radius||Math.hypot(ox-1,oz-2)<1.19+radius)continue;
  if(Math.abs(ox+7.4)<.97+radius&&Math.abs(oz-1)<2.55+radius)continue;
  if(solids.some(s=>pointBoxDistance(x,z,s)<radius+.045))continue;
  if(out.some(o=>Math.hypot(x-o.x,z-o.z)<(radius+o.radius)*.76))continue;
  const samples=[[0,0],[1,1],[1,-1],[-1,1],[-1,-1]].map(([u,v])=>{
   const dx=u*w*.49,dz=v*d*.49;
   return heightAt(x+Math.cos(yaw)*dx+Math.sin(yaw)*dz,z-Math.sin(yaw)*dx+Math.cos(yaw)*dz);
  });
  const base=Math.min(...samples);
  if(base<waterAt(x,z)+.02||Math.max(...samples)-base>h*.59+.05)continue;
  out.push({x,y:base-.033,z,w,h,d,yaw,radius,seed:(i+1)*1.7027});
 }
 return out;
}
export function m07MillRubbleOccupies(plan,x,z,padding=.12){
 return plan.some(p=>{
  const dx=x-p.x,dz=z-p.z;
  if(Math.abs(dx)>p.radius+padding||Math.abs(dz)>p.radius+padding)return false;
  const cs=Math.cos(p.yaw),sn=Math.sin(p.yaw);
  return Math.abs(dx*cs-dz*sn)<=p.w*.5+padding&&Math.abs(dx*sn+dz*cs)<=p.d*.5+padding;
 });
}

export function buildM07FallenStone(T,p){
 const {w,h,d,seed}=p;
 const noise=i=>{const f=Math.sin(i*37.1+seed*12.98)*43218.7;return f-Math.floor(f);};
 const s=[
 [-.47,-.28],[-.26,-.50],[.29,-.46],[.50,-.22],[.46,.31],[.22,.50],[-.30,.46],[-.50,.17],
 ];
 const floor=s.map(([x,z])=>[x*w,0,z*d]);
 const ridge=s.map(([x,z],i)=>{
  const shrink=.72+noise(i)*.21;
  return [x*w*shrink,h*(.58+.42*noise(i+9)),z*d*shrink];
 });
 const data=[],mid=[w*(noise(32)-.5)*.24,h*.88,d*(noise(27)-.5)*.21],zero=[0,0,0];
 const tri=(a,b,c)=>data.push(...a,...b,...c);
 for(let i=0;i<floor.length;i++){
  const j=(i+1)%floor.length;
  tri(floor[i],ridge[i],ridge[j]);tri(floor[i],ridge[j],floor[j]);
  tri(zero,floor[i],floor[j]);tri(mid,ridge[j],ridge[i]);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data,3));g.computeVertexNormals();
 return finishM07MillStone(T,g,{height:h,seed});
}
