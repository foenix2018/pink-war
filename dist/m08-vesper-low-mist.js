// Fixed world-space fog, confined to the base of Vesper's background buildings.
// Existing facade height grading colors the generic skyline and two low sheets
// carry that same air through the gaps and in front of the authored towers.
export const JANUS_CITY_FOG=Object.freeze({
 mist:0x59798b, horizon:0x343b47, fogBase:6.5, clear:36.0
});
export const VESPER_MIST_LAYERS=Object.freeze([
 {radius:167,base:-1.35,top:30.2,amp:3.2,opacity:.56,phase:.28,color:0x7794a7},
 {radius:259,base:-1.55,top:36.7,amp:4.7,opacity:.42,phase:1.75,color:0x7090a4},
].map(Object.freeze));

const TAU=Math.PI*2;
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function vesperMistAlpha(u,v,p){
 const a=u*TAU;
 // Several periodic horizontal scales. The bank dissolves vertically: no hard
 // cutoff and no empty repeat at the 0/360-degree panorama seam.
 const drift=.53+.13*Math.cos(a*3+p)+.08*Math.sin(a*7-p)+.12*Math.cos(a*17+2*p+v*5)
  +.07*Math.sin(a*31+p-v*9)+.035*Math.cos(a*49+v*10);
 const density=smooth(v/.065)*(1-smooth((v-.09)/.91))**1.05;
 const shelves=.73+.15*Math.sin(v*18+a*9+p)+.12*Math.sin(v*36-a*13);
 return Math.max(0,Math.min(1,drift*density*shelves));
}
function ring(T,layer,segments){
 const vertices=[],uv=[],indices=[];
 for(let i=0;i<=segments;i++){
  const u=i/segments,a=TAU*u,c=Math.cos(a),s=Math.sin(a);
  const t=layer.top+layer.amp*(.66*Math.sin(a*5+layer.phase)+.34*Math.cos(a*11-layer.phase));
  const r=layer.radius+2.2*Math.sin(a*5+.71*layer.phase);
  vertices.push(c*r,layer.base,s*r,c*r,t,s*r);
  uv.push(u,0,u,1);
  if(i<segments){const j=i*2;indices.push(j,j+1,j+2,j+2,j+1,j+3);}
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(indices);g.computeBoundingSphere();
 return g;
}
export function attachVesperLowMist(T,root,{low}={}){
 const group=new T.Group();group.name='Vesper / brume aux pieds des tours';root.add(group);
 const segments=low?56:96;
 const parts=VESPER_MIST_LAYERS.map((p,index)=>{
  const w=256,h=48,data=new Uint8Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=(y*w+x)*4;
   data[k]=data[k+1]=data[k+2]=255;
   data[k+3]=Math.round(255*vesperMistAlpha(x/w,y/(h-1),p.phase));
  }
  const map=new T.DataTexture(data,w,h);
  map.needsUpdate=true;map.generateMipmaps=true;map.wrapS=T.RepeatWrapping;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  const g=ring(T,p,segments);
  const m=new T.MeshBasicMaterial({color:p.color,map,opacity:p.opacity,transparent:true,depthTest:true,depthWrite:false,
   side:T.DoubleSide,forceSinglePass:true,toneMapped:false,fog:false});
  const o=new T.Mesh(g,m);
  o.name='Vesper / nappe '+(index===0?'des rues proches':'du second plan');
  o.userData.noWorldShadow=true;o.renderOrder=-2-index;group.add(o);
  return {g,m,map};
 });
 return {stats:()=>({layers:parts.length,triangles:parts.length*segments*2,minRadius:VESPER_MIST_LAYERS[0].radius}),
  dispose(){group.removeFromParent();for(const {g,m,map} of parts){g.dispose();m.dispose();map.dispose();}}};
}
