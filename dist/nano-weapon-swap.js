// Display-only: reaches the new silhouette before the existing .25 s equip cooldown.
export const NANO_SWAP_SOLID_AT=.218;
export const NANO_SWAP_END=.365;
export function nanoWeaponSwap(game){
 const s=game?.nanoWeaponSwap;
 if(!s||game.state!=='playing'||game.player?.hp<=0||game.nanoEmitterUnavailable||game.inHideout||game.missionLevel===13||s.to!==game.weaponIndex)return null;
 const age=game.time-s.at;
 return age>=0&&age<NANO_SWAP_END?{...s,age}:null;
}
export function nanoSwapStage(age){
 const clamp=v=>Math.max(0,Math.min(1,v));
 if(age<.095)return {from:true,travel:clamp(age/.095),visible:false,opacity:1,beam:0};
 if(age<.125)return {from:false,travel:0,visible:false,opacity:.9,beam:clamp((age-.095)/.030)};
 const p=clamp((age-.125)/(NANO_SWAP_SOLID_AT-.125));
 return {from:false,travel:p,visible:age>=NANO_SWAP_SOLID_AT,opacity:1-clamp((age-NANO_SWAP_SOLID_AT)/(NANO_SWAP_END-NANO_SWAP_SOLID_AT)),beam:1-clamp((age-.228)/.07)};
}
const rnd=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x);};
export function createNanoWeaponCloud(T,root,count=116){
 const vertices=new Float32Array(count*3),scales=new Float32Array(count*3),old=new Float32Array(count*3),next=new Float32Array(count*3);
 const attr=new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage);
 const rgb=new T.BufferAttribute(scales,3);
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',attr);geometry.setAttribute('color',rgb);
 // Shared procedural soft dots; no image files and no lights on the player.
 const size=32,texels=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4,d=Math.hypot((x+.5)/16-1,(y+.5)/16-1);
  texels[i]=texels[i+1]=texels[i+2]=255;texels[i+3]=255*Math.max(0,1-d)**1.55;
 }
 const tex=new T.DataTexture(texels,size,size);tex.needsUpdate=true;tex.magFilter=T.LinearFilter;
 const material=new T.PointsMaterial({map:tex,color:0xffffff,vertexColors:true,size:.041,transparent:true,opacity:.96,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 const points=new T.Points(geometry,material);points.name='Échange nano / silhouette en particules';points.visible=false;points.frustumCulled=false;root.add(points);
 const v=new T.Vector3(),inverse=new T.Matrix4(),color=new T.Color(),hot=new T.Color(0xffffff);
 let key=null;
 function sample(model,out,exclude){
  const parts=[];root.updateWorldMatrix(true,false);inverse.copy(root.matrixWorld).invert();model.updateWorldMatrix(true,true);
  model.traverse(o=>{
   if(!o.isMesh||!o.geometry?.attributes.position||o.name==='Guide laser')return;
   for(let n=o;n&&n!==model;n=n.parent)if(exclude.has(n))return;
   const a=o.geometry.attributes.position, m=inverse.clone().multiply(o.matrixWorld);
   parts.push({a,m,weight:Math.min(128,a.count)});
  });
  const total=parts.reduce((s,n)=>s+n.weight,0);
  for(let i=0;i<count;i++){
   let k=rnd(i+3)*total,part=parts[0];
   for(const candidate of parts){part=candidate;k-=candidate.weight;if(k<0)break;}
   if(part)v.fromBufferAttribute(part.a,Math.floor(rnd(i+337)*part.a.count)).applyMatrix4(part.m);
   else v.set((rnd(i+100)-.5)*.09,rnd(i+200)*.1,-.38*rnd(i+30));
   v.toArray(out,i*3);
  }
 }
 return {
  update(s,models,exclude,tint,version){
   if(!s||!models[s.from]||!models[s.to]){points.visible=false;key=null;return;}
   const id=s.id+':'+version;
   if(key!==id){key=id;sample(models[s.from],old,exclude);sample(models[s.to],next,exclude);for(let i=0;i<count;i++){color.setHex(tint).lerp(hot,i%9===0?.85:i%3===0?.38:.05);color.toArray(scales,i*3);}rgb.needsUpdate=true;}
   const f=nanoSwapStage(s.age),target=f.from?old:next;
   for(let i=0;i<count;i++){
    const j=i*3, t=f.from?f.travel:Math.max(0,Math.min(1,(f.travel-i%9*.022)/.824));
    const u=f.from?1-t*.37:t,scatter=f.from?Math.sin(t*2.35)*.19:(1-t)**1.3*.17;
    const a=5.5*t+i*2.399963;
    vertices[j]=target[j]*u+Math.cos(a)*scatter*(.3+rnd(i));
    vertices[j+1]=target[j+1]*u+(.05+Math.sin(a)*.6)*scatter;
    vertices[j+2]=target[j+2]*u+(rnd(i+132)-.5)*scatter;
   }
   attr.needsUpdate=true;material.opacity=.97*f.opacity;points.visible=true;
  },
  dispose(){root.remove(points);geometry.dispose();material.dispose();tex.dispose();}
 };
}
