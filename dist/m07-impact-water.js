// Two overlapping, asymmetric packets driven by the waterfall. Identical world
// coordinates in the two rendering paths; no projective or painted rings.
export const IMPACT_PACKETS=Object.freeze([
 Object.freeze({x:-2.38,z:.41,sx:.82,sz:1.04,k:3.64,speed:5.72,phase:.48,gain:.112,curl:.96}),
 Object.freeze({x:2.24,z:.72,sx:.91,sz:1.10,k:3.19,speed:4.83,phase:2.31,gain:.091,curl:-1.07}),
]);
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const tap=(z,r)=>(1-smooth(2.40,6.65,r))*smooth(-.94,.39,z);
export function sampleCascadeImpact(x,z,t,impact){
 let h=0,dx=0,dz=0,crest=0;
 for(const p of IMPACT_PACKETS){
  const u=(x-impact.x-p.x)*p.sx,v=(z-impact.z-p.z)*p.sz;
  const r=Math.sqrt(u*u+v*v+.16),m=tap(z-impact.z,r);
  const a=Math.sin(u*.87+v*.49-t*.79+p.phase)*p.curl;
  const q=r*p.k-t*p.speed+p.phase+a,amp=m*p.gain;
  const d=Math.cos(q)*amp*p.k/r,h0=Math.sin(q);
  h+=amp*h0;dx+=d*u*p.sx;dz+=d*v*p.sz;crest+=smooth(.55,.98,h0)*m;
 }
 return {h,dx,dz,crest:Math.min(1,crest)};
}
const num=x=>Number.isInteger(x)?x.toFixed(1):String(x);
const args=p=>['x','z','sx','sz','k','speed','phase','gain','curl'].map(k=>num(p[k])).join(',');
export const IMPACT_GLSL=`
#ifdef NERITIC_IMPACT
uniform vec2 impactOrigin;
vec4 cascadePacket(vec2 world,float time,float px,float pz,float sx,float sz,float k,float speed,float phase,float gain,float bend){
 vec2 v=(world-impactOrigin-vec2(px,pz))*vec2(sx,sz);
 float radius=sqrt(dot(v,v)+.16);
 float envelope=(1.0-smoothstep(2.40,6.65,radius))*smoothstep(-.94,.39,world.y-impactOrigin.y);
 float q=radius*k-time*speed+phase+sin(v.x*.87+v.y*.49-time*.79+phase)*bend;
 float s=sin(q),h=gain*envelope*s;
 vec2 slope=cos(q)*gain*envelope*k*(v/radius)*vec2(sx,sz);
 return vec4(h,slope,smoothstep(.55,.98,s)*envelope);
}
vec4 cascadeImpact(vec2 position,float time){
 return ${IMPACT_PACKETS.map(p=>`cascadePacket(position,time,${args(p)})`).join('+')};
}
#endif
`;
export function cascadeImpactNodes(S,world,time,impact){
 const {float,vec2,sin,cos,smoothstep}=S;
 let h=float(0),dx=float(0),dz=float(0),crest=float(0);
 for(const p of IMPACT_PACKETS){
  const v=world.sub(vec2(impact.x+p.x,impact.z+p.z)).mul(vec2(p.sx,p.sz));
  const radius=v.dot(v).add(.16).sqrt();
  const env=float(1).sub(smoothstep(2.40,6.65,radius)).mul(smoothstep(-.94,.39,world.y.sub(impact.z)));
  const q=radius.mul(p.k).sub(time.mul(p.speed)).add(p.phase).add(sin(v.x.mul(.87).add(v.y.mul(.49)).sub(time.mul(.79)).add(p.phase)).mul(p.curl));
  const s=sin(q),a=env.mul(p.gain),d=cos(q).mul(a).mul(p.k).div(radius);
  h=h.add(a.mul(s));dx=dx.add(d.mul(v.x).mul(p.sx));dz=dz.add(d.mul(v.y).mul(p.sz));crest=crest.add(smoothstep(.55,.98,s).mul(env));
 }
 return {h,dx,dz,crest:crest.clamp(0,1)};
}
