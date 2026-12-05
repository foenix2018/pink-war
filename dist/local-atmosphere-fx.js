// Fixed-cap environmental atmospherics. Only clients with an authored
// source opt in. No post-process flash, point light, collision, or save state.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const wrap=x=>x-Math.floor(x);
const rand=i=>wrap(Math.sin(i*12.9898+78.233)*43758.5453);
const modes={
 steam:{color:0xc2cec9,life:4.7,rate:.76,rise:1.55,spread:.88,opacity:.32,range:35},
 mist:{color:0xb5c9d4,life:9.8,rate:.42,rise:.45,spread:1.36,opacity:.31,range:54},
 smoke:{color:0x877b7c,life:7.7,rate:.46,rise:1.85,spread:.82,opacity:.28,range:45},
 flame:{color:0xffac57,life:1.04,rate:2.8,rise:.69,spread:.24,opacity:.76,range:25},
 sparks:{color:0xffbc70,life:.43,rate:2.1,rise:.64,spread:.37,opacity:.68,range:24},
};
export function planLocalAtmosphere(sources,{low=false}={}){
 const limits=low?10:17,list=sources.slice(0,4).map((s,i)=>{
  if(!modes[s.kind]||!s.at.every(Number.isFinite))throw Error('Local FX needs a defined mode and position');
  const spec={...modes[s.kind],...s,i};
  const ceiling=s.kind==='sparks'||s.kind==='flame'?(low?3:6):(low?5:9);
  return {...spec,count:Math.min(ceiling,Math.max(1,s.count??ceiling))};
 });
 let used=0;return list.flatMap(s=>{const count=Math.min(s.count,limits-used);used+=count;return count>0?[{...s,count}]:[];});
}
export function localAtmosphereSample(s,index,t,{reduced=false}={}){
 const k=s.i*113+index*17+2,r=rand(k),step=1/s.rate,age=((reduced?0:Math.max(t,0))+index*step*.71+rand(k+3)*s.life)%s.life;
 const f=clamp(age/s.life,0,1),base=s.size??1;
 if(s.kind==='flame'){
  const peak=Math.sin(Math.PI*f)**.76;
  return {x:s.at[0]+(r-.5)*s.spread+(reduced?0:Math.sin(t*5+k)*.10*f),y:s.at[1]+s.rise*f,z:s.at[2]+(rand(k+5)-.5)*.24,
   sx:base*(.34+.44*peak),sy:base*(.72+.65*peak),r:(r-.5)*.24,opacity:s.opacity*peak*(reduced?.65:.92)};
 }
 if(s.kind==='sparks'){
  const envelope=.48+.52*Math.sin((Math.floor(t/(s.life*4))*.95+1)**1.11);
  const a=rand(k+1)*Math.PI*2;
  return {x:s.at[0]+Math.cos(a)*f*s.spread,y:s.at[1]+s.rise*f-1.10*f*f,z:s.at[2]+Math.sin(a)*f*s.spread,
   sx:(.033+.025*r)*base,sy:(.11+.15*r)*(1-f*.56)*base,r:rand(k+2)*2.1-1.05,opacity:reduced?0:s.opacity*(1-f)**2*Math.max(0,envelope+.02)};
 }
 const [dx,dz]=s.wind??[.84,.32];
 const angle=rand(k+1)*Math.PI*2,wobble=s.spread*(.25+f*.79);
 const envelope= Math.sin(Math.PI*f)**1.28*(.73+.27*rand(k+2));
 return {x:s.at[0]+dx*f+Math.cos(angle)*f*wobble,y:s.at[1]+s.rise*f+(r-.5)*.24,
  z:s.at[2]+dz*f+Math.sin(angle)*f*wobble,sx:base*(.56+f*1.52),sy:base*(.42+f*(s.kind==='mist'?.66:1.40)),
  r:(r-.5)*3+(reduced?0:.32*f),opacity:s.opacity*envelope*(reduced?.72:1)};
}
function texture(T,k){
 const S=64,d=new Uint8Array(S*S*4);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
  const u=(2*x+1)/S-1,v=(2*y+1)/S-1,n=(y*S+x)*4;
  const r=Math.hypot(u,v),warp=.10*Math.sin(x*.31+y*.14)+.079*Math.sin(x*.51-y*.45)+.046*Math.sin(x*.87+y*.62);
  const height=(1-v)*.5,tongue=Math.pow(1-height,.63),bent=u+(height*height)*.23*Math.sin(height*8.2);
  const fire=Math.max(0,1-Math.abs(bent)/(tongue*.59+.018))**1.53 * Math.sin(Math.PI*height)**.77;
  const base=k==='spark'?Math.exp(-(u*u*9+v*v*3.4))*Math.max(0,1-r*.94)
   :k==='fire'?fire:Math.max(0,1-r*(1.025+warp))**1.74*Math.max(0,1-r);
  d[n]=255;d[n+1]=k==='fire'?Math.round(120+124*(1-height)):255;
  d[n+2]=k==='fire'?Math.round(42+183*(1-height)**2):255;d[n+3]=Math.round(255*base);
 }
 const tex=new T.DataTexture(d,S,S,T.RGBAFormat);tex.needsUpdate=true;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;return tex;
}
export function createLocalAtmosphere(T,root,sources,{low=false}={}){
 const group=new T.Group();group.name='Atmosphère locale / sources fixes';root.add(group);
 const list=planLocalAtmosphere(sources,{low}),textures=new Map(),entries=[];
 const match=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 for(const cfg of list){
  const sparks=cfg.kind==='sparks',flame=cfg.kind==='flame',k=sparks?'spark':flame?'fire':'soft';
  if(!textures.has(k))textures.set(k,texture(T,k));
  const particles=[];
  for(let i=0;i<cfg.count;i++){
   const m=new T.SpriteMaterial({map:textures.get(k),color:cfg.color,transparent:true,opacity:0,depthWrite:false,alphaTest:.008,
    blending:sparks||flame?T.AdditiveBlending:T.NormalBlending,toneMapped:!sparks&&!flame});
   const sprite=new T.Sprite(m);sprite.name=cfg.label??cfg.kind;sprite.visible=false;sprite.userData.noWorldShadow=true;group.add(sprite);particles.push(sprite);
  }
  entries.push({cfg,particles});
 }
 let shown=0,last=-Infinity,lastEnabled=null,lastReduced=null;
 return {
  update(t,camera,{enabled=true,reduced=!!match?.matches}={}){
   if(t>=last&&t-last<(low?.078:.034)&&enabled===lastEnabled&&reduced===lastReduced&&last!==-Infinity)return;
   last=t;lastEnabled=enabled;lastReduced=reduced;shown=0;
   for(const {cfg,particles} of entries){
    const c=camera?.position??camera,p=cfg.at;
    const distance=c?Math.hypot(c.x-p[0],c.y-p[1],c.z-p[2]):0;
    const near=enabled&&distance<cfg.range&&(!reduced||cfg.kind!=='sparks');
    for(let i=0;i<particles.length;i++){
     const v=particles[i];if(!near){v.visible=false;continue;}
     const e=localAtmosphereSample(cfg,i,t,{reduced}),fade=1-clamp((distance/cfg.range-.66)/.34,0,1);
     v.visible=e.opacity*fade>.014;
     if(!v.visible)continue;
     v.position.set(e.x,e.y,e.z);v.scale.set(e.sx,e.sy,1);v.material.rotation=e.r;v.material.opacity=e.opacity*fade;shown++;
    }
   }
  },
  stats:()=>({sources:list.length,billboards:entries.reduce((n,x)=>n+x.particles.length,0),visible:shown,low}),
  dispose(){for(const {particles} of entries)for(const o of particles)o.material.dispose();for(const t of textures.values())t.dispose();group.removeFromParent();}
 };
}

// A single distant sky trace. It stays behind the gameplay silhouette, fades
// once, never repeats inside the same weather cycle, and adds no cast light.
export function createDistantStormTrace(T,root,points,{low=false,onFlash=null}={}){
 const group=new T.Group();group.name='Orage distant / éclair local';root.add(group);
 const color=new T.LineBasicMaterial({color:0xc8d4ff,transparent:true,opacity:0,depthWrite:false,toneMapped:false,fog:false});
 const branch=pts=>{const o=new T.Line(new T.BufferGeometry().setFromPoints(pts.map(p=>new T.Vector3(...p))),color);group.add(o);return o;};
 branch(points);
 let sounded=-1;
 if(!low&&points.length>=5){
  const p=points[2];branch([p,[p[0]+5,p[1]-8,p[2]+.35],[p[0]+7,p[1]-16,p[2]+1.0]]);
 }
 const match=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 return {update(time,{reduced=!!match?.matches}={}){
  const cycle=time%33,age=cycle-9.6,opacity=age>=0&&age<.78?.37*Math.sin(Math.PI*Math.min(1,age/.78))**.66:0;
  color.opacity=reduced?0:opacity;group.visible=color.opacity>.012;
  const cycleIndex=Math.floor(time/33);
  if(group.visible&&sounded!==cycleIndex){sounded=cycleIndex;const [x,y,z]=points[0];onFlash?.({x,y,z});}
 },stats:()=>({branches:group.children.length,visible:group.visible,castsLight:false}),dispose(){for(const o of group.children)o.geometry.dispose();color.dispose();group.removeFromParent();}};
}
