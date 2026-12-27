import {smooth,reducedInteractionMotion} from './interaction-motion.js';
import {createNanoMotePool,nanoNoise as rnd} from './nano-particle-visual.js?v=organique-1';
// Display-only: reaches the new silhouette before the existing .25 s equip cooldown.
export const NANO_SWAP_SOLID_AT=.218;
export const NANO_SWAP_END=.365;
export function nanoWeaponSwap(game){
 const s=game?.nanoWeaponSwap;
 if(!s||game.state!=='playing'||game.player?.hp<=0||game.nanoEmitterUnavailable||game.inHideout||game.missionLevel===13||s.to!==game.weaponIndex)return null;
 const age=game.time-s.at;
 return age>=0&&age<NANO_SWAP_END?{...s,age}:null;
}
export function nanoSwapStage(age,{reduced=reducedInteractionMotion()}={}){
 const clamp=v=>Math.max(0,Math.min(1,v));
 if(reduced)return {from:age<.095,travel:1,visible:true,opacity:.2*(1-smooth(age/NANO_SWAP_END)),beam:0};
 if(age<.095)return {from:true,travel:smooth(age/.095),visible:false,opacity:1,beam:0};
 if(age<.125)return {from:false,travel:0,visible:false,opacity:.9,beam:clamp((age-.095)/.030)};
 const p=clamp((age-.125)/(NANO_SWAP_SOLID_AT-.125));
 return {from:false,travel:smooth(p),visible:age>=NANO_SWAP_SOLID_AT,opacity:1-smooth((age-NANO_SWAP_SOLID_AT)/(NANO_SWAP_END-NANO_SWAP_SOLID_AT)),beam:1-clamp((age-.228)/.07)};
}
export function createNanoWeaponCloud(T,root,count=156){
 const reduced=reducedInteractionMotion();if(reduced)count=Math.min(36,count);
 const old=new Float32Array(count*3),next=new Float32Array(count*3);
 const motes=createNanoMotePool(T,root,count,'Échange nano / matière lumineuse organique');
 const v=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),inverse=new T.Matrix4();
 let key=null;
 function sample(model,out,exclude){
  const parts=[];root.updateWorldMatrix(true,false);inverse.copy(root.matrixWorld).invert();model.updateWorldMatrix(true,true);
  model.traverse(o=>{
   if(!o.isMesh||!o.geometry?.attributes.position?.count||o.name==='Guide laser')return;
   for(let n=o;n&&n!==model;n=n.parent)if(exclude.has(n))return;
   const pixels=o.geometry.attributes.position,index=o.geometry.index,m=inverse.clone().multiply(o.matrixWorld);
   parts.push({a:pixels,index,m,weight:Math.min(128,pixels.count)});
  });
  const total=parts.reduce((s,n)=>s+n.weight,0);
  for(let i=0;i<count;i++){
   let k=rnd(i+3)*total,part=parts[0];
   for(const candidate of parts){part=candidate;k-=candidate.weight;if(k<0)break;}
   if(part){
    // Sample the surface rather than snapping every mote onto angular vertices.
    const n=Math.floor((part.index?.count??part.a.count)/3);
    if(n>0){
     const t=Math.floor(rnd(i+337)*n)*3,idx=j=>part.index?part.index.getX(t+j):t+j;
     a.fromBufferAttribute(part.a,idx(0));b.fromBufferAttribute(part.a,idx(1));c.fromBufferAttribute(part.a,idx(2));
     const u=Math.sqrt(rnd(i+231)),w=rnd(i+527);
     v.copy(a).multiplyScalar(1-u).addScaledVector(b,u*(1-w)).addScaledVector(c,u*w);
    }else v.fromBufferAttribute(part.a,Math.floor(rnd(i+337)*part.a.count));
    v.applyMatrix4(part.m);
   }else v.set((rnd(i+100)-.5)*.09,rnd(i+200)*.1,-.38*rnd(i+30));
   v.toArray(out,i*3);
  }
 }
 return {
  update(s,models,exclude,tint,version){
   if(!s||!models[s.from]||!models[s.to]){motes.hide();key=null;return;}
   const id=s.id+':'+version;
   if(key!==id){key=id;sample(models[s.from],old,exclude);sample(models[s.to],next,exclude);}
   motes.tint(tint);
   const f=nanoSwapStage(s.age,{reduced}),target=f.from?old:next;
   for(let i=0;i<count;i++){
    const j=i*3,t=reduced?1:f.from?f.travel:Math.max(0,Math.min(1,(f.travel-i%9*.022)/.824));
    const u=reduced?1:f.from?1-t*.37:t,scatter=reduced?0:f.from?Math.sin(t*2.35)*.19:(1-t)**1.3*.17;
    const a=5.5*t+i*2.399963,drift=.88+.12*Math.sin(a*1.7);
    const x=target[j]*u+Math.cos(a)*scatter*(.3+rnd(i))*drift;
    const y=target[j+1]*u+(.05+Math.sin(a)*.6)*scatter;
    const z=target[j+2]*u+(rnd(i+132)-.5)*scatter;
    const twinkle=reduced?1:.74+.26*Math.sin(s.age*39+i*2.7)**2;
    const size=(.018+.016*rnd(i+205))*(i%13===0?1.32:1)*twinkle*(.76+.24*f.opacity);
    const slender=i%7===0?1.46:1.04+.22*rnd(i+65);
    motes.put(i,x,y,z,size,size*slender,size*.86,a*.61);
   }
   motes.finish(count,.94*f.opacity);
  },
  dispose(){motes.dispose();}
 };
}
