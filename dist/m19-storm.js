import {CITADEL} from './m19-citadel.js';

// Weather is anchored above the citadel, never on a foreground surface.
export const M19_STORM=Object.freeze({x:CITADEL.x,y:CITADEL.spire+18,z:CITADEL.z,period:19.2});
const flash=(t,center,width)=>Math.max(0,1-Math.abs(t-center)/width);
export function stormPulse(time,reduced=false){
 if(reduced)return .08;
 const t=((Number(time)||0)%M19_STORM.period+M19_STORM.period)%M19_STORM.period;
 return .10+.60*flash(t,2.4,.33)+.45*flash(t,10.4,.43)+.40*flash(t,15.2,.39);
}
const prng=n=>{const s=Math.sin(n*17.183+7.748)*43271.7531;return s-Math.floor(s);};
export function stormForks(compact=false){
 const out=[],seg=(a,b)=>out.push(...a,...b);
 for(let k=0;k<(compact?2:4);k++){
  let p=[-86+k*52,11+prng(k)*13,-12+k*5];
  for(let i=0;i<8;i++){
   const u=prng(i+k*12);
   const next=[p[0]+(prng(i*3+k*13)-.58)*15,p[1]-3.2-u*3.8,p[2]+(u-.45)*12];
   seg(p,next);
   if(i===2||i===4){
    const dir=k%2?-1:1,mid=[p[0]+dir*(9+u*5),p[1]-5,p[2]+u*6],end=[mid[0]+dir*9,mid[1]-5,mid[2]+3];seg(p,mid);seg(mid,end);
   }
   p=next;
  }
 }
 return out;
}
export function attachM19Storm(T,root,{compact=false}={}){
 const group=new T.Group();group.name='M19 · tempête au-dessus d’ORDRE';group.position.set(M19_STORM.x,M19_STORM.y,M19_STORM.z);root.add(group);
 const wire=new T.BufferGeometry();wire.setAttribute('position',new T.Float32BufferAttribute(stormForks(compact),3));
 const lineMat=new T.LineBasicMaterial({color:0xff9ad6,transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending});
 const lines=new T.LineSegments(wire,lineMat);lines.frustumCulled=false;group.add(lines);
 const canvas=globalThis.document?.createElement('canvas'),clouds=[];
 let tex=null,cloudMat=null;
 if(canvas){
  canvas.width=compact?256:512;canvas.height=canvas.width/2;const c=canvas.getContext('2d');
  if(c){
   c.scale(canvas.width/512,canvas.height/256);
   // Uneven lobes, with transparent margins for an unobtrusive layered horizon.
   for(let i=0;i<21;i++){
    const x=54+i*20,y=90+prng(3*i)*70,r=34+prng(7*i)*28,g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba(169,39,105,.24)');g.addColorStop(.59,'rgba(82,31,86,.18)');g.addColorStop(1,'rgba(40,23,68,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
   }
   tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
   cloudMat=new T.SpriteMaterial({map:tex,color:0xff9acc,transparent:true,opacity:.70,depthWrite:false,toneMapped:false});
   for(const [x,y,z,wide] of [[-25,5,0,260],[47,11,-15,228]]){
    const cloud=new T.Sprite(cloudMat);cloud.position.set(x,y,z);cloud.scale.set(wide,wide*.46,1);group.add(cloud);clouds.push(cloud);
   }
  }
 }
 return {update(time,reduced){
  const p=stormPulse(time,reduced);
  lineMat.opacity=.032+p*.86;if(cloudMat)cloudMat.opacity=.62+p*.27;
 },stats:{forks:compact?2:4,cloudSheets:clouds.length,flashRate:'trois impulsions espacées'},dispose(){
  group.removeFromParent();wire.dispose();lineMat.dispose();cloudMat?.dispose();tex?.dispose();
 }};
}
