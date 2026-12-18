// The approved Nano Sparks V2 demo ported from its small HTML5 canvas to
// the same 3D space as the severed cable. No fullscreen canvas, light or RAF.
export const RELAY_SPARKS_V2=Object.freeze({
 minInterval:.07,jitter:.24,defaultIntensity:2,drag:.96,decayMin:.045,decayJitter:.045,
 flashDecay:.65,branchChance:.5,branchSteps:4,haloRadius:.16,coreRadius:.009,
 reference:'https://chatgpt.com/c/6b2564dd-b898-83eb-bf7f-f16d7dd59d04?messageId=1ce5708e-5671-4fdb-86cb-214f626309ad'
});
const W=.014; // World scale of one canvas pixel in the approved low-intensity preset.
const activeFor=.56, maxAge=.94;
function makeGlowTexture(T){
 const N=48,bytes=new Uint8Array(N*N*4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const r=Math.hypot((x+.5)/N-.5,(y+.5)/N-.5)*2;
  const core=Math.max(0,1-r/.085)**.6;
  const s=Math.max(0,(r-.2)/.8), f=Math.min(1,r/.2);
  const a=r<.2?.60-.35*f:.25*Math.max(0,1-s)**1.95;
  const o=(y*N+x)*4;
  bytes.set([255,30+150*(1-f)+36*core,125+95*(1-f)+25*core,Math.min(255,255*(a+.65*core))],o);
 }
 const t=new T.DataTexture(bytes,N,N);t.colorSpace=T.SRGBColorSpace;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;
 return t;
}
export function attachRelaySparksV2(T,parent,{low=false,maxSites=3}={}){
 maxSites=Math.max(1,Math.min(8,maxSites|0));
 const recipe=RELAY_SPARKS_V2,poolMax=low?14:22,maxVertices=2*(poolMax+maxSites*recipe.branchSteps);
 const buffer=new Float32Array(maxVertices*3),rgb=new Float32Array(maxVertices*3);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(buffer,3).setUsage(T.DynamicDrawUsage));
 g.setAttribute('color',new T.BufferAttribute(rgb,3).setUsage(T.DynamicDrawUsage));
 const lines=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.91,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
 lines.name='Nano Sparks V2 / filet rose et micro-arcs';lines.frustumCulled=false;lines.visible=false;parent.add(lines);
 const tex=makeGlowTexture(T);
 const glow=Array.from({length:maxSites},()=>new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})));
 for(const s of glow){s.name='Nano Sparks V2 / halo de rupture';s.visible=false;parent.add(s);}
 const bursts=[],ps=[];let seed=74191043;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function emit(b){
  b.next+=recipe.minInterval+rand()*recipe.jitter;
  b.flashAt=b.age;
  const count=1+Math.floor(rand()*(b.intensity+1));
  for(let i=0;i<count&&ps.length<poolMax;i++){
   const a=rand()*Math.PI*2,v=(.8+rand()*2.5)*W*60,h=(rand()-.5)*.11;
   ps.push({x:b.x,y:b.y,z:b.z,gain:b.gain,vx:b.tx*Math.cos(a)*v+b.nx*(.145+h),vy:(Math.sin(a)*v+.6*W*60)*b.gain,
    vz:b.tz*Math.cos(a)*v+b.nz*(.145+h),life:1,decay:(recipe.decayMin+rand()*recipe.decayJitter)*60});
  }
  b.branch=null;
  if(rand()<recipe.branchChance){
   const axis=rand()*Math.PI*2,steps=[];
   for(let i=1;i<=recipe.branchSteps;i++){
    const u=(Math.cos(axis)*i*2+(rand()-.5)*3)*W;
    steps.push([b.x+b.tx*u+b.nx*.014*i,b.y+(Math.sin(axis)*i*2+(rand()-.5)*3)*W,b.z+b.tz*u+b.nz*.014*i]);
   }
   b.branch=steps;
  }
 }
 function trigger(id,spot,normal,{intensity=recipe.defaultIntensity, gain=1,duration=activeFor}={}){
  if(!glow[id]||bursts.some(x=>x.id===id))return false;
  const [x,y,z]=spot;let nx=normal?.x??0,nz=normal?.z??0;
  if(Math.hypot(nx,nz)<.1){nx=x-74.4;nz=z+86.12;}
  const length=Math.hypot(nx,nz)||1;nx/=length;nz/=length;
  const burst={id,x,y,z,nx,nz,tx:-nz,tz:nx,age:0,next:0,flashAt:0,branch:null,intensity,gain,duration};
  bursts.push(burst);emit(burst);update(0);return true;
 }
 function update(dt){
  if(!bursts.length&&!ps.length)return;
  let n=0;
  function line(x,y,z,X,Y,Z,r,g,b){
   if(n+2>maxVertices)return;
   const o=n*3;buffer[o]=x;buffer[o+1]=y;buffer[o+2]=z;
   buffer[o+3]=X;buffer[o+4]=Y;buffer[o+5]=Z;
   rgb[o]=r;rgb[o+1]=g;rgb[o+2]=b;rgb[o+3]=r*.53;rgb[o+4]=g*.39;rgb[o+5]=b*.48;n+=2;
  }
  for(let i=bursts.length-1;i>=0;i--){
   const b=bursts[i];b.age+=dt;
   const sprite=glow[b.id];
   if(b.age>Math.min(maxAge,b.duration+.38)){bursts.splice(i,1);sprite.visible=false;continue;}
   if(b.age<=b.duration&&b.age>=b.next)emit(b);
   const elapsed=b.age-b.flashAt,flash=recipe.flashDecay**(elapsed*60);
   if(flash>.04){
    sprite.visible=true;sprite.position.set(b.x,b.y,b.z).addScaledVector({x:b.nx,y:0,z:b.nz},.018);
    sprite.scale.setScalar(recipe.haloRadius*2*flash**.13*b.gain);sprite.material.opacity=flash*.73;
    if(flash>.36&&b.branch){
     let px=b.x,py=b.y,pz=b.z;
     for(const [x,y,z] of b.branch){line(x,y,z,px,py,pz,flash*.94,flash*.48,flash*.69);px=x;py=y;pz=z;}
    }
   }else sprite.visible=false;
  }
  const drag=recipe.drag**(dt*60);
  for(let i=ps.length-1;i>=0;i--){
   const p=ps[i];p.life-=p.decay*dt;
   if(p.life<=0){ps.splice(i,1);continue;}
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
   p.vx*=drag;p.vz*=drag;p.vy-=.12*W*3600*dt;
   const life=p.life,trailing=.031;
   line(p.x,p.y,p.z,p.x-p.vx*trailing,p.y-p.vy*trailing,p.z-p.vz*trailing,life*.98*p.gain,life*(.25+.49*life)*p.gain,life*.73*p.gain);
  }
  g.setDrawRange(0,n);lines.visible=n>0;
  g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;
 }
 function reset(){
  bursts.length=ps.length=0;lines.visible=false;g.setDrawRange(0,0);
  for(const s of glow){s.visible=false;s.material.opacity=0;}
 }
 function dispose(){
  reset();lines.removeFromParent();g.dispose();lines.material.dispose();
  for(const s of glow){s.removeFromParent();s.material.dispose();}tex.dispose();
 }
 return {trigger,update,reset,dispose,available:()=>glow.findIndex((_,id)=>!bursts.some(b=>b.id===id)),stats:()=>({visible:lines.visible||glow.some(s=>s.visible),spots:bursts.map(b=>[b.id,b.x,b.y,b.z])})};
}
