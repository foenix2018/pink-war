const fract=x=>x-Math.floor(x);
const clamp=x=>Math.min(1,Math.max(0,x));
const rows=[0,.17,.48,.76,1];

export function m07MillWallProfile(length,height,seed=0){
 const n=Math.max(4,Math.min(25,Math.ceil(length/.49)));
 const loss=Math.min(.48,height*.14),profile=[];
 for(let i=0;i<=n;i++){
  const t=i/n,wave=(.5+.5*Math.sin(i*1.72+seed))*.42, chip=fract(Math.sin(i*18.31+seed*3.1)*42353)*.21;
  const collapse=Math.exp(-((t-.72-.11*Math.sin(seed))**2)/.024)*.66;
  const damaged=(i===Math.floor(n*.31)||i===Math.floor(n*.84))?0:Math.min(1,.12+collapse+chip+wave);
  profile.push({x:(t-.5)*length,y:height*.5-loss*damaged});
 }
 return profile;
}

export function buildM07MillWall(T,w,h,d,seed){
 const alongZ=d>w,length=Math.max(w,d),depth=Math.min(w,d);
 const profiles=m07MillWallProfile(length,h,seed),position=[];
 const point=(p,t,side,i)=>{
  const bite=t===1?(Math.sin(i*3.17+seed)*.5+.5)*.043:0;
  const y=-h*.5+t*(p.y+h*.5),z=side*(depth*.5-bite);
  return [p.x,y,z];
 };
 const face=(a,b,c,e)=>position.push(...a,...b,...c,...a,...c,...e);
 for(let i=1;i<profiles.length;i++){
  const a=profiles[i-1],b=profiles[i];
  for(let j=1;j<rows.length;j++){
   const l=rows[j-1],r=rows[j];
   face(point(a,l,1,i-1),point(b,l,1,i),point(b,r,1,i),point(a,r,1,i-1));
   face(point(b,l,-1,i),point(a,l,-1,i-1),point(a,r,-1,i-1),point(b,r,-1,i));
  }
  face(point(a,1,1,i-1),point(b,1,1,i),point(b,1,-1,i),point(a,1,-1,i-1));
  face(point(a,0,-1,i-1),point(b,0,-1,i),point(b,0,1,i),point(a,0,1,i-1));
 }
 for(const i of [0,profiles.length-1]){
  const p=profiles[i],side=i===0?-1:1;
  for(let j=1;j<rows.length;j++){
   const l=rows[j-1],r=rows[j];face(point(p,l,side,i),point(p,l,-side,i),point(p,r,-side,i),point(p,r,side,i));
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(position,3));
 if(alongZ)g.rotateY(Math.PI*.5);
 g.computeVertexNormals();
 return g;
}

export function finishM07MillStone(T,g,{height,seed=0}){
 const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2),color=new Float32Array(p.count*3);
 const hue=new T.Color(0xe4ddca),wet=new T.Color(0x9b9f82),lichen=new T.Color(0xb2b18e),c=new T.Color();
 const uShift=fract(seed*.618),vShift=fract(seed*.211);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ny=n.getY(i);
  const xFace=Math.abs(n.getX(i))>Math.abs(n.getZ(i)),horizontal=Math.abs(ny)>.66;
  uv[2*i]=(horizontal?x:xFace?z:x)/4.5+uShift;
  uv[2*i+1]=(horizontal?z:y+height*.5)/2.8+vShift;
  const fromGround=y+height*.5,stain=clamp(1-fromGround/1.26),band=.66+.25*Math.sin((x+z)*1.7+seed*.17);
  c.copy(hue).lerp(wet,stain*band*.84);
  const top=clamp(ny),growth=clamp(.24+.27*Math.sin(x*1.26+z*.87+seed));
  c.lerp(lichen,top*growth);color.set([c.r,c.g,c.b],3*i);
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(color,3));return g;
}

export function createM07MillFinish(T,{low=false}={}){
 const material=new T.MeshStandardMaterial({name:'Moulin des Sources · moellons et joints à la chaux',vertexColors:true,roughness:.94});
 const loader=new T.TextureLoader(),jobs=[];
 for(const [slot,name] of [['map','diff'],['normalMap','normal']]){
  let settled;jobs.push(new Promise(r=>{settled=r;}));
  const map=loader.load(new URL('./assets/m07-moulin/moellons-'+name+'.webp',import.meta.url).href,settled,undefined,()=>{material[slot]=null;material.needsUpdate=true;settled();});
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=name==='diff'?T.SRGBColorSpace:T.NoColorSpace;map.anisotropy=low?2:4;material[slot]=map;
 }
 material.normalScale.set(.66,.66);
 return {material,ready:Promise.all(jobs)};
}
