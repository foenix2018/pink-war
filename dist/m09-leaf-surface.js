const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const SILHOUETTES={
 heart:[0,.63,1,.93,.69,.34,0],
 lance:[0,.33,.68,.99,.87,.49,0],
 petal:[0,.42,.76,.98,1,.76,0]
};
const mix=(a,b,f)=>a+(b-a)*f;
function profile(spec,t){const x=t*(spec.length-1),k=Math.min(spec.length-2,Math.floor(x));return mix(spec[k],spec[k+1],x-k);}

// A real lamina: asymmetric curved margins, a raised central rib and bent tip.
// Profile is in leaf-local metres, so the same shape works for small shoots.
export function gardenLeafGeometry(T,start,end,halfWidth,{species='heart',roll=0,phase=0,low=false}={}){
 const a=new T.Vector3(...start),dir=new T.Vector3(...end).sub(a),length=dir.length();
 const tangent=dir.clone().normalize(),side=new T.Vector3().crossVectors(tangent,new T.Vector3(0,1,0));
 if(side.lengthSq()<.002)side.set(1,0,0);
 side.normalize().applyAxisAngle(tangent,clamp(roll,-1.2,1.2)*.62);
 const up=new T.Vector3().crossVectors(side,tangent).normalize();
 const outline=SILHOUETTES[species]??SILHOUETTES.heart;
 const rows=low?(species==='petal'||halfWidth<.13?3:4):6,columns=low||halfWidth<.20?2:4,positions=[],uv=[],indices=[];
 const w=halfWidth;
 for(let j=0;j<=rows;j++){
  const t=j/rows,shape=profile(outline,t);
  const mid=a.clone().addScaledVector(dir,t)
   .addScaledVector(up,Math.sin(t*Math.PI)*(species==='petal'?.20:.13)*length)
   .addScaledVector(up,-Math.pow(t,3)*length*(species==='petal'?-.06:.095))
   .addScaledVector(side,Math.sin(t*Math.PI)*(phase-.5)*w*.17);
  for(let i=0;i<=columns;i++){
   const k=i/columns*2-1;
   const uneven=1+.088*Math.sin(10.2*t+phase*6.28+k)-k*.085;
   const wave=(.035*Math.sin(t*23+phase*5+k*1.6)+.02*Math.sin(t*39+k*2))*w*shape*Math.abs(k);
   const p=mid.clone().addScaledVector(side,k*w*shape*uneven)
      .addScaledVector(up,-(Math.pow(Math.abs(k),.82)*.32+k*.07)*w*shape+wave);
   positions.push(...p.toArray());uv.push(i/columns,t);
  }
  if(j>0)for(let i=0;i<columns;i++){
   const b=j*(columns+1)+i,a=b-columns-1;if(j<rows)indices.push(a,b,b+1);if(j>1)indices.push(a,b+1,a+1);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(indices);g.computeVertexNormals();return g;
}

// Fine branching relief follows the same UVs as the three-dimensional midrib.
export function gardenLeafMaps(T,{low=false}={}){
 const w=64,h=96,rgba=new Uint8Array(w*h*4),normal=new Uint8Array(w*h*4);
 const depth=new Float32Array(w*h);
 function veins(u,v){
  const k=Math.abs(u-.5)*2, main=Math.exp(-k*k*270);
  const f=v*7.9-k*(1.34+.48*v)+.052*Math.sin(v*41-k*15);
  const branch=Math.pow(.5+.5*Math.cos(f*2*Math.PI),15)*Math.sin(Math.PI*v)*(.74-.35*k);
  const small=.028*Math.sin((u+v)*93)*Math.sin((u-v)*119);
  return main*.37+branch*.21+small;
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=(x+.5)/w,v=(y+.5)/h,i=y*w+x;depth[i]=veins(u,v);
  const rim=2*Math.abs(u-.5),base=.84-.063*rim**1.5+.045*Math.sin(v*3.1)+depth[i]*.32;
  const mottling=.023*Math.sin(u*48+v*33)*Math.cos(v*53-u*16);
  rgba.set([clamp((base+mottling)*255,0,255),clamp((base+mottling*.65+.019)*255,0,255),clamp((base-.034)*255,0,255),255],i*4);
 }
 if(!low)for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,l=depth[y*w+Math.max(0,x-1)],r=depth[y*w+Math.min(w-1,x+1)],b=depth[Math.max(0,y-1)*w+x],t=depth[Math.min(h-1,y+1)*w+x];
  const dx=(l-r)*2.1,dy=(b-t)*2.1,d=Math.hypot(dx,dy,1);
  normal.set([(dx/d*.5+.5)*255,(dy/d*.5+.5)*255,(1/d*.5+.5)*255,255],i*4);
 }
 const texture=data=>{const t=new T.DataTexture(data,w,h);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;};
 const map=texture(rgba),normalMap=low?null:texture(normal);
 return {map,normalMap,dispose(){map.dispose();normalMap?.dispose();}};
}

export function gardenTwigGeometry(T,start,end,r,r2){
 const a=new T.Vector3(...start),b=new T.Vector3(...end),t=b.clone().sub(a).normalize();
 const u=new T.Vector3().crossVectors(t,new T.Vector3(0,1,0));
 if(u.lengthSq()<.002)u.set(1,0,0);
 u.normalize();
 const v=new T.Vector3().crossVectors(t,u).normalize(),p=[];
 for(const axis of [u,v]){
  const ends=[a.clone().addScaledVector(axis,r),a.clone().addScaledVector(axis,-r),b.clone().addScaledVector(axis,-r2),b.clone().addScaledVector(axis,r2)];
  for(const i of [0,1,2,0,2,3])p.push(...ends[i].toArray());
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute([1,0,0,0,0,1,1,0,0,1,1,1,1,0,0,0,0,1,1,0,0,1,1,1],2));
 g.computeVertexNormals();return g;
}
