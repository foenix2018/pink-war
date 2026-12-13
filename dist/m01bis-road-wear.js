const bounds=Object.freeze({x:16.381,z:-97.709,w:36.638,d:21.598,y:.0033});
export const WEST_ROAD_BOUNDS=bounds;
export const WEST_ROAD_MATERIAL='Patine du béton fracassé · bitume mouillé';
const repairs=[
 [27.9,-80.2,2.4,.74,.27], [42.4,-84.7,3.8,.66,-.10], [48.3,-87.9,1.52,1.33,.02],
 [21.7,-88.8,1.2,.69,.11], [33.7,-90.1,2.33,.54,-.22]
];
const piles=[[21.52,-90.84],[25.36,-91.07],[33.65,-92.63],[38.46,-92.91]];
function randGenerator(value){
 let seed=value;return()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function surfaceColor(x,z){
 const wave=.028*Math.sin(x*2.7+z*.91)*Math.sin(z*1.72-x*.65)+.035*Math.cos(z*1.2+x*1.47);
 const tracks=.095*Math.max(0,1-Math.abs(z+85.8+.23*Math.sin(x*.17))/.42)
             +.085*Math.max(0,1-Math.abs(z+87.17+.24*Math.sin(x*.17))/.34);
 let dust=0;
 for(const [a,b] of piles)dust=Math.max(dust,.42*Math.exp(-((x-a)**2*.36+(z-b)**2*.96)));
 const v=.85+wave-tracks+dust*.42;
 return [v+.135*dust,v+.013*dust,v-.10*dust];
}
export function attachWestRoad(T,parent,{low=false,loader:providedLoader}={}){
 let original;
 parent.traverse(o=>{if(o.isMesh&&o.material?.name===WEST_ROAD_MATERIAL)original=o;});
 if(!original)return {root:null,ready:Promise.resolve(false),setEnabled(){}};
 const root=new T.Group();root.name='Cour06 / chaussée et reprises d’enrobé';parent.add(root);
 const p=new T.PlaneGeometry(bounds.w,bounds.d,low?40:65,low?25:38);
 p.rotateX(-Math.PI/2);p.translate(bounds.x+bounds.w*.5,bounds.y,bounds.z+bounds.d*.5);
 const pos=p.attributes.position,uv=p.attributes.uv,rgb=new Float32Array(pos.count*3);
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i);
  uv.setXY(i,x/1.53,z/1.53);
  rgb.set(surfaceColor(x,z),3*i);
 }
 p.setAttribute('color',new T.BufferAttribute(rgb,3));
 const mat=new T.MeshStandardMaterial({color:0x797470,roughness:.96,metalness:0,envMapIntensity:.12,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const road=new T.Mesh(p,mat);road.name='Enrobé à granulats de l’îlot';road.receiveShadow=true;root.add(road);
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas'),s=low?.60:1;
  c.width=Math.floor(768*s);c.height=Math.floor(448*s);
  const a=c.getContext('2d');const rng=randGenerator(9477);
  const ux=x=>(x-bounds.x)*c.width/bounds.w,vy=z=>(z-bounds.z)*c.height/bounds.d;
  function alter(x,z,rx,rz,rot){
   a.save();a.translate(ux(x),vy(z));a.rotate(rot);a.scale(rx*c.width/bounds.w,rz*c.height/bounds.d);
   a.beginPath();
   for(let i=0;i<19;i++){const t=i*6.28318530718/19,r=.82+rng()*.28;const xx=Math.cos(t)*r,yy=Math.sin(t)*r;i?a.lineTo(xx,yy):a.moveTo(xx,yy);}
   a.closePath();a.fillStyle='rgba(25,23,23,.31)';a.fill();a.lineWidth=.014;a.strokeStyle='rgba(90,80,68,.54)';a.stroke();
   a.restore();
  }
  for(const rez of repairs)alter(...rez);
  for(const [x,z,len] of [[24.6,-89.3,1.8],[34.6,-84.25,2.3],[39.7,-91.04,1.2],[48.9,-89.27,1.25],[29.44,-91.6,1.47]]){
   let u=ux(x),v=vy(z);a.beginPath();a.moveTo(u,v);
   for(let j=0;j<12;j++){u+=(rng()-.51)*8.0*s;v+=5.2*len*s;a.lineTo(u,v);}
   a.lineWidth=1.36*s;a.strokeStyle='rgba(21,19,17,.70)';a.stroke();
   a.lineWidth=.5*s;a.strokeStyle='rgba(121,109,91,.59)';a.stroke();
  }
  for(const [x,z] of piles)for(let k=0;k<(low?170:320);k++){
   const r=rng()**1.65,u=ux(x+(rng()-.5)*8*r),v=vy(z+(rng()-.53)*5*r);
   a.fillStyle=k%3?'rgba(130,113,91,.30)':'rgba(41,32,28,.41)';
   a.fillRect(u,v,.7+1.6*rng(),.55+.95*rng());
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=low?2:4;
  const detail=new T.Mesh(new T.PlaneGeometry(bounds.w,bounds.d),new T.MeshStandardMaterial({
   map,transparent:true,opacity:.91,depthWrite:false,roughness:1,metalness:0,envMapIntensity:0
  }));
  detail.position.set(bounds.x+bounds.w*.5,bounds.y+.0027,bounds.z+bounds.d*.5);detail.rotation.x=-Math.PI*.5;detail.receiveShadow=true;
  root.add(detail);
 }
 const ready=Promise.resolve().then(async()=>{
  if(typeof document==='undefined')return false;
  const loader=providedLoader??new T.TextureLoader();
  const maps=await Promise.all(['diff','normal','rough'].map(async type=>{
   try{
    const t=await loader.loadAsync(new URL('./assets/cc0/asphalt_03_'+type+'_512.jpg',import.meta.url).href);
    t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=type==='diff'?T.SRGBColorSpace:T.NoColorSpace;
    t.anisotropy=low?4:8;t.needsUpdate=true;return t;
   }catch{return null;}
  }));
  const [diff,normal,rough]=maps;
  if(diff){mat.map=diff;mat.color.setHex(0xc0c0c0);}
  if(normal){mat.normalMap=normal;mat.normalScale.set(.67,.67);}
  if(rough)mat.roughnessMap=rough;
  mat.needsUpdate=true;return !!diff;
 });
 // The Blender slab remains in place below the replaceable top finish and retains its vertical edge.
 function setEnabled(v){root.visible=v;}
 return {root,original,ready,setEnabled};
}
