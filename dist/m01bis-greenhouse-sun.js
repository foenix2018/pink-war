// Fixed morning sun through two intact west-roof panes of the Grande Serre GLB.
// A single directional vector drives both the shafts and their floor footprints.
export const M01_MORNING_LIGHT=Object.freeze([-11,25,11]);
const RECEIVER=.054;
const bay=(n)=>-41.36+n*4.33;
const rib=(i)=>110.68+17.36*i/14;
const arch=(x)=>5.39+Math.sqrt(Math.max(0,1-((x-119.2)/9)**2))*4.40;
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const mid=(a,b)=>blend(a,b,.5);
export function planGreenhouseSun(){
 return [2,3].map(i=>{
  const x=rib(i)+.12,xx=rib(i+1)-.12,z=bay(2)+.18,zz=bay(3)-.18;
  // A slightly inset pane leaves the actual ribs and purlins in shadow.
  const source=[[x,arch(x)-.038,z],[xx,arch(xx)-.038,z],[xx,arch(xx)-.038,zz],[x,arch(x)-.038,zz]];
  const [sx,sy,sz]=M01_MORNING_LIGHT;
  const footprint=source.map(([px,py,pz])=>{
   const t=(py-RECEIVER)/sy;
   return [px-sx*t,RECEIVER,pz-sz*t];
  });
  return {source,footprint};
 });
}
export function attachGreenhouseSun(T,building,{low=false}={}){
 const group=new T.Group();group.name='Soleil · lumière filtrée par la verrière';building.add(group);
 const panes=planGreenhouseSun();
 const smooth=(x)=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
 function map(ground){
  const n=64,data=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=(x+.5)/n,v=(y+.5)/n;
   const side=smooth(Math.min(u,1-u)*(ground?8:3.4));
   const along=ground?smooth(Math.min(v,1-v)*9):smooth(v*6)*smooth((1-v)*6)*(.62+.38*v);
   const modulation=ground?1:.92+.065*Math.sin(u*29+v*1.6)+.015*Math.sin(91*u-v*8);
   const i=(y*n+x)*4;
   data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(255*side*along*modulation);
  }
  const tex=new T.DataTexture(data,n,n);tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
  return tex;
 }
 function batch(name,quads,{ground=false}={}){
  const positions=[],uv=[];
  const tex=map(ground);
  for(const quad of quads)for(const i of [0,1,2,0,2,3]){
   positions.push(...quad[i]);uv.push(i===1||i===2?1:0,i<2?1:0);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.computeBoundingSphere();
  const mat=new T.MeshBasicMaterial({map:tex,color:ground?0xffd69a:0xffe6bf,
   opacity:ground?.36:low?.13:.105,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  const obj=new T.Mesh(geo,mat);obj.name=name;obj.renderOrder=ground?4:6;group.add(obj);
  return obj;
 }
 const quads=[];
 for(const {source:s,footprint:f} of panes){
  const sheet=(a,b,c,d)=>quads.push([mid(s[a],s[b]),mid(s[c],s[d]),mid(f[c],f[d]),mid(f[a],f[b])]);
  // Intersecting soft ribbons hold volume from side views without a post-process.
  sheet(0,1,3,2);sheet(0,3,1,2);
  if(!low)quads.push([blend(s[0],s[3],.19),blend(s[2],s[1],.19),blend(f[2],f[1],.19),blend(f[0],f[3],.19)]);
 }
 const floor=batch('Soleil · empreinte des deux vitres',panes.map(p=>p.footprint),{ground:true});
 const shaft=batch('Soleil · faisceaux visibles dans la serre',quads);
 return {group,panes,dispose(){for(const mesh of [floor,shaft]){mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose();}group.removeFromParent();}};
}
