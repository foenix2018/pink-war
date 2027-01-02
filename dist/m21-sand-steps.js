import {createFootfallCadence} from './player-footfall-cadence.js?v=allure-1';
const CAP=108,G=2,FACE=G*G*6;
export function createTracks(T,scene,meshHeight){
 const canvas=document.createElement('canvas');canvas.width=48;canvas.height=96;
 const c=canvas.getContext('2d');c.translate(24,49);
 // A stamped heel and forefoot rather than opaque decals; slight directional shadow.
 const tread=(x,y,w,h,ang)=>{c.save();c.translate(x,y);c.rotate(ang);c.beginPath();c.roundRect(-w/2,-h/2,w,h,[3,3,3,3]);c.fill();c.restore();};
 c.fillStyle='#777777df';tread(-1,-16,28,44,.12);tread(2,23,19,23,-.06);
 for(let i=0;i<5;i++){c.fillStyle=i%2?'#b3b3b3b6':'#4a4a4ade';tread(-2,-30+i*7,20,2.1,-.12);}
 for(let i=0;i<3;i++){c.fillStyle='#494949ac';tread(2,17+i*6,14,2,-.08);}
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const xyz=new Float32Array(CAP*FACE*3),uv=new Float32Array(CAP*FACE*2),alpha=new Float32Array(CAP*FACE*4);
 const geo=new T.BufferGeometry();
 for(const [name,arr,sz] of [['position',xyz,3],['uv',uv,2],['color',alpha,4]])geo.setAttribute(name,new T.BufferAttribute(arr,sz).setUsage(T.DynamicDrawUsage));
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.64,depthWrite:false,vertexColors:true,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:T.DoubleSide});
 const o=new T.Mesh(geo,mat);o.name='N21 · semelles alternées';o.frustumCulled=false;o.renderOrder=1;scene.add(o);geo.setDrawRange(0,0);
 let serial=0;const cadence=createFootfallCadence();
 function mark(x,z,yaw,foot){
  const n=serial%CAP;serial++;const side=foot%2===0?-.134:.134,c=Math.cos(yaw),s=Math.sin(yaw);
  x+=side*c;z-=side*s;
  const lat=.112,len=.211;let i=n*FACE;
  for(let y=0;y<G;y++)for(let x0=0;x0<G;x0++)for(const [a,b] of [[0,0],[0,1],[1,0],[1,0],[0,1],[1,1]]){
   const u=(x0+a)/G,v=(y+b)/G,dx=(u*2-1)*lat,dz=(v*2-1)*len;
   const wx=x+dx*c+dz*s,wz=z-dx*s+dz*c;
   xyz.set([wx,meshHeight(wx,wz)+.022,wz],i*3);uv.set([u,1-v],i*2);alpha.set([1,1,1,.95],i*4);i++;
  }
  for(const name of ['position','uv','color']){
   const a=geo.attributes[name];a.addUpdateRange(n*FACE*a.itemSize,FACE*a.itemSize);a.needsUpdate=true;
  }
  geo.setDrawRange(0,Math.min(CAP,serial)*FACE);
 }
 return {get count(){return Math.min(serial,CAP);},step(p,yaw,dt,enabled=true){
  const contact=cadence.step(dt,p);
  if(!contact)return null;
  const foot=contact.foot+1; // existing nonzero alternating index for print/dust
  if(enabled&&contact.kind==='step')mark(p.x,p.z,yaw,foot);
  return {...contact,foot};
 },reset(clear=false){cadence.reset();if(clear){serial=0;geo.setDrawRange(0,0);}}, mesh:o};
}
