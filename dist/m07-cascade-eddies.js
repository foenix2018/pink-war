// Aerated impact and outward drift over the basin. One horizontal foam batch;
// no rings, decal lines on the banks, or extra surface below the water.
const TAU=Math.PI*2;
const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=(a,b,t)=>{const s=clamp((t-a)/(b-a));return s*s*(3-2*s);};
const frac=x=>x-Math.floor(x);
const hash=(x,y)=>{const a=(Math.imul(x+123,198491317)^Math.imul(y+57,6542989))>>>0;return ((a^(a>>>13))>>>0)/4294967296;};
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),a=smooth(0,1,frac(x)),b=smooth(0,1,frac(y));
 return (hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b;
}
export function cascadeEddyPose(index,count,time,reduced,x,z){
 const r=hash(index,7),side=index%2?1:-1,lane=hash(index,12);
 const age=reduced?(index+.5)/count:frac(index/count+time*(.17+.075*r));
 const span=.42+age*.68;
 const bend=Math.sin(age*3.9+lane*2.7)*(.21+.55*age)*side;
 const drift=(.83+2.55*lane+age*(1.60+lane*.71)+bend)*side;
 return {x:x+drift,z:z+.73+age*(4.95+lane*1.14)+r*.36,
   scale:span,angle:side*(.29+(.72+lane*.83)*age)+r*.29,
   alpha:smooth(0,.18,age)*(1-smooth(.54,1,age))*(.47+.28*r),age};
}
export function cascadeImpactPose(index,time,reduced,x,z){
 const lane=[-.75,-.26,.21,.69][index],amp=reduced?0:1;
 const breath=Math.sin(time*(1.3+index*.17)+index*2.13)*amp;
 return {x:x+lane*5.08+.12*breath,z:z+.36+.38*(1-Math.abs(lane))+.08*breath,
  width:3.26+Math.abs(lane)*.42+.22*breath,length:2.18+(.24+.14*breath)*(1-Math.abs(lane)),
  angle:lane*.16+.055*breath,alpha:.94+.051*breath};
}
export function makeCascadeFoamAtlas(T){
 const size=128,w=size*2,h=size*2,pixels=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const tile=(x>=size?1:0)+(y>=size?2:0),u=((x%size+.5)/size-.5)*2,v=((y%size+.5)/size-.5)*2;
  const ox=31+tile*27,oz=8+tile*41,n=noise(u*5.7+ox,v*4.3+oz),
   grain=noise(u*42+ox,v*39+oz),m=noise(u*15.3+ox,v*16.1+oz),
   d=Math.hypot(u*(tile?.88:1),v*(tile?1.18:.97));
  const tail=tile===0?1-smooth(.49,1.05,d+(n-.5)*.24):1-smooth(.22,.97,d+(n-.5)*.28);
  const pinch=.64+.36*Math.sin(u*2.9+tile)*Math.sin(v*1.1+tile);
  const torn=tile===0?smooth(.14,.66,.47*n+.34*m+.27*grain):smooth(.31,.62,.48*n+.37*m+.25*grain);
  const keys=noise(u*(tile?21:17)+v*7+ox,v*(tile?19:18)+oz);
  const lace=1-smooth(.055,.175,Math.abs(keys-.53));
  const cells=smooth(.41,.70,m*.64+n*.36);
  const eddy=1-smooth(.12,.74,Math.abs(Math.sin(v*10+u*(tile*3-5)+.72*Math.atan2(v,u+.03)+n*4)));
  const edge=(1-smooth(.85,.96,Math.abs(u)))*(1-smooth(.85,.96,Math.abs(v)));
  const core=tile===0?(.10+.46*cells+.76*lace)*(.52+.70*torn):(.14+.72*eddy+.58*lace)*torn*pinch;
  const alpha=clamp(Math.pow(tail,.60)*edge*core);
  const i=(y*w+x)*4,t=230+Math.round(grain*24);
  pixels.set([t-11,t-3,t,Math.round(alpha*255)],i);
 }
 const tex=new T.DataTexture(pixels,w,h,T.RGBAFormat);
 tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}
export function attachCascadeEddies(T,root,{x,z,y,low=false,terrain,water=()=>y,surfaceHeight=()=>0}){
 const impact=4,drift=low?13:24,count=impact+drift,grid=low?4:5,stride=grid*grid,vertices=count*stride;
 const geometry=new T.BufferGeometry(),positions=new Float32Array(vertices*3),colors=new Float32Array(vertices*4),uv=new Float32Array(vertices*2),idx=[];
 const add=(n,array,size,dynamic=false)=>{
  const a=new T.BufferAttribute(array,size);
  if(dynamic)a.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute(n,a);
 };
 for(let i=0;i<count;i++){
  const k=i*stride,t=i<impact?0:1+(i%3),s=(t%2)*.5,b=Math.floor(t/2)*.5;
  for(let j=0;j<stride;j++){
   const col=j%grid,row=Math.floor(j/grid),f=col/(grid-1),q=row/(grid-1);
   uv.set([s+.004+f*.492,b+.495-q*.491],(k+j)*2);
   colors.set([1,.99,.96,0],(k+j)*4);
   if(row&&col){const v=k+j;idx.push(v-grid-1,v-grid,v-1,v-1,v-grid,v);}
  }
 }
 add('position',positions,3,true);add('color',colors,4,true);add('uv',uv,2);geometry.setIndex(idx);
 const atlas=makeCascadeFoamAtlas(T);
 const mat=new T.MeshBasicMaterial({map:atlas,vertexColors:true,transparent:true,opacity:.94,depthWrite:false,alphaTest:.008,toneMapped:false});
 const mesh=new T.Mesh(geometry,mat);
 mesh.name='Cascade des Sources · écume d’impact et remous de surface';mesh.frustumCulled=false;mesh.visible=false;
 mesh.renderOrder=10;root.add(mesh);
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 let last=-1,previousMode=null;
 function update(t,eye){
  const was=mesh.visible;mesh.visible=!!(eye&&Math.hypot(eye.x-x,eye.z-z)<45);
  if(!mesh.visible)return;
  const reduced=!!motion?.matches;
  if(was&&reduced===previousMode&&(reduced||t>=last&&t-last<1/(low?29:45)))return;
  last=t;previousMode=reduced;
  for(let i=0;i<count;i++){
   const k=i*stride;
   const patch=i<impact?cascadeImpactPose(i,t,reduced,x,z):cascadeEddyPose(i-impact,drift,t,reduced,x,z);
   const {angle,alpha}=patch,c=Math.cos(angle),s=Math.sin(angle);
   const w=patch.width??patch.scale*.90,l=patch.length??patch.scale*(1.27+.54*hash(i,25));
   for(let j=0;j<stride;j++){
    const u=(j%grid/(grid-1)-.5)*w,v=(.5-Math.floor(j/grid)/(grid-1))*l,px=patch.x+u*c-v*s,pz=patch.z+u*s+v*c,h=water(px,pz);
    positions.set([px,h+surfaceHeight(px,pz,t)+.018,pz],(k+j)*3);
    const depth=terrain?h-terrain(px,pz):1;
    colors[(k+j)*4+3]=alpha*smooth(.018,.36,depth);
   }
  }
  geometry.attributes.position.needsUpdate=true;geometry.attributes.color.needsUpdate=true;
 }
 return {mesh,update,stats:()=>({source:'pied de la nappe',impact,strands:drift,drawCalls:1,triangles:count*(grid-1)**2*2}),dispose(){root.remove(mesh);geometry.dispose();mat.dispose();atlas.dispose();}};
}
