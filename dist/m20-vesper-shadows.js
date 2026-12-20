import {MORNING_CAPS,MORNING_VENTS} from './m20-morning-roof-fixtures.js';
import {MORNING_ROOF} from './m20-morning-roof.js';

// One world-space sun direction for light, roof and urban shadows. The
// overlay works on WebGPU and WebGL without a second full-scene render.
export const VESPER_SUN=Object.freeze({x:-.32,y:.47,z:-.82});
const planeZ=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function hull(points){
 const s=points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),a=[],b=[];
 for(const point of s){while(a.length>=2&&planeZ(a.at(-2),a.at(-1),point)<=0)a.pop();a.push(point);}
 for(const point of s.reverse()){while(b.length>=2&&planeZ(b.at(-2),b.at(-1),point)<=0)b.pop();b.push(point);}
 return a.slice(0,-1).concat(b.slice(0,-1));
}
export function sunProjection(x,y,z,floor=0,direction=VESPER_SUN){
 const scale=Math.max(0,y-floor)/direction.y;
 return [x-direction.x*scale,z-direction.z*scale];
}
export function boxSunFootprint({x,z,w,d,y,h},floor,direction=VESPER_SUN){
 const low=Math.max(floor,y),high=Math.max(low,y+h),points=[];
 for(const height of [low,high])for(const a of [-1,1])for(const b of [-1,1])points.push(sunProjection(x+a*w*.5,height,z+b*d*.5,floor,direction));
 return hull(points);
}
function surface(T,area,canvas,name,opacity){
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;
 const geo=new T.PlaneGeometry(area.x1-area.x0,area.z1-area.z0);geo.computeBoundingSphere();
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false,opacity});
 const mesh=new T.Mesh(geo,mat);mesh.rotation.x=-Math.PI*.5;mesh.position.set((area.x0+area.x1)/2,area.y,(area.z0+area.z1)/2);mesh.name=name;mesh.renderOrder=1;
 return {mesh,tex,dispose(){mesh.removeFromParent();tex.dispose();geo.dispose();mat.dispose();}};
}
function canvas(size){const c=document.createElement('canvas');c.width=size;c.height=size;return c;}
function mapper(ctx,size,area){
 const sx=size/(area.x1-area.x0),sz=size/(area.z1-area.z0);
 const at=p=>[(p[0]-area.x0)*sx,(p[1]-area.z0)*sz];
 function solid(points,alpha=.72){
  if(points.length<3)return;ctx.fillStyle='rgba(16,19,32,'+alpha+')';ctx.beginPath();
  points.forEach((v,i)=>{const [x,y]=at(v);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});ctx.closePath();ctx.fill();
 }
 function trace(points,width,alpha=.7){
  if(points.length<2)return;ctx.strokeStyle='rgba(16,19,32,'+alpha+')';ctx.lineWidth=width*(sx+sz)/2;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
  points.forEach((v,i)=>{const [x,y]=at(v);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});ctx.stroke();
 }
 function ellipse(p,rx,rz,a=0,alpha=.79){
  const [x,y]=at(p);ctx.fillStyle='rgba(13,17,29,'+alpha+')';
  ctx.beginPath();ctx.ellipse(x,y,Math.max(1,rx*sx),Math.max(1,rz*sz),a,0,Math.PI*2);ctx.fill();
 }
 return {solid,trace,ellipse,sx,sz};
}
export function createVesperStreetShadows(T,parent,blocks,ground,compact=false){
 const size=compact?512:1024,area={x0:-94,x1:94,z0:-154,z1:12,y:ground+.174};
 const c=canvas(size),ctx=c.getContext('2d'),paint=mapper(ctx,size,area);
 let casters=0;
 ctx.shadowColor='rgba(20,24,40,.34)';ctx.shadowBlur=compact?1.35:2.6;
 const direction=VESPER_SUN;
 for(const b of blocks){
  if(Math.abs(b.x)>103||b.z<-164)continue;
  paint.solid(boxSunFootprint({x:b.x,z:b.z,w:b.w,d:b.d,y:ground,h:b.top-ground},ground,direction),.43);
  casters++;
 }
 const surf=surface(T,area,c,'Vesper / ombres portées sur les rues',.91);
 parent.add(surf.mesh);return {stats:{casters,draws:1,texture:size},dispose:surf.dispose};
}
const JOINTS=[
 ['pelvis','chest',.26],['leftShoulder','rightShoulder',.154],['leftHip','rightHip',.147],
 ['leftHip','leftKnee',.128],['rightHip','rightKnee',.128],
 ['leftKnee','leftAnkle',.109],['rightKnee','rightAnkle',.109],
 ['leftShoulder','leftElbow',.122],['rightShoulder','rightElbow',.122],
 ['leftElbow','leftWrist',.084],['rightElbow','rightWrist',.084],
 ['leftAnkle','leftToe',.128],['rightAnkle','rightToe',.128],
];
export function createVesperRoofShadows(T,parent,{compact=false}={}){
 const area={...MORNING_ROOF,y:MORNING_ROOF.top+.0018},size=compact?512:768;
 const still=canvas(size),dst=canvas(size),ctx=still.getContext('2d'),now=dst.getContext('2d'),paint=mapper(ctx,size,area),dyn=mapper(now,size,area);
 const point=(x,y,z)=>sunProjection(x,y,z,MORNING_ROOF.top);
 // Geometry from the actual parapet and vent layouts; long rail lines remain visually anchored.
 ctx.shadowColor='rgba(20,24,40,.46)';ctx.shadowBlur=compact?1.7:2.5;
 for(const r of MORNING_CAPS){
  const front=r.axis==='x',p=(u,y,v=0)=>point(r.x+(front?u:v),y,r.z+(front?v:u));
  const span=r.length-.17,n=front?9:8;
  const w=front?r.length:.41,d=front?.49:r.length;
  paint.solid(boxSunFootprint({x:r.x,z:r.z,w,d,y:0,h:r.top},MORNING_ROOF.top),.63);
  paint.trace([p(-span/2,.922),p(span/2,.922)],.074,.75);
  paint.trace([p(-span/2,.565),p(span/2,.565)],.042,.71);
  for(let i=0;i<=n;i++){
   const u=(i/n-.5)*span;
   paint.trace([p(u,r.top),p(u,.895)],.057,.72);
   if(i<n)for(let k=1;k<=5;k++){
    const s=u+(span/n)*(k/6);
    paint.trace([p(s,.54),p(s,.91)],.023,.61);
   }
  }
 }
 for(const v of MORNING_VENTS)paint.solid(boxSunFootprint({...v,y:.04},MORNING_ROOF.top),.82);
 const surf=surface(T,area,dst,'Épilogue / ombres du soleil sur les dalles',.89);parent.add(surf.mesh);
 let lastKey='',last=-Infinity,updates=0,actors=0;
 function update(t,shot,heroes,props,visible){
  surf.mesh.visible=visible&&shot!=='ghju-profile';
  if(!surf.mesh.visible)return;
  const active=t<7.03||(shot==='rear-tracking'&&t>=35.62&&t<=36.79);
  const key=active?'motion':shot;
  if((active&&key===lastKey&&t-last<1/(compact?21:30))||(!active&&lastKey===key))return;
  last=t;lastKey=key;actors=0;
  now.clearRect(0,0,size,size);now.shadowBlur=0;now.drawImage(still,0,0);
  now.shadowColor='rgba(15,21,37,.59)';now.shadowBlur=compact?2.45:3.75;
  for(const hero of heroes){
   if(!hero?.model.root.visible||!hero.model.jointPositions)continue;
   actors++;
   const j=hero.model.jointPositions(),project=v=>point(v.x,v.y,v.z);
   for(const [a,b,width] of JOINTS)if(j[a]&&j[b])dyn.trace([project(j[a]),project(j[b])],width,.69);
   if(j.chest&&j.leftShoulder&&j.rightShoulder&&j.pelvis&&j.leftHip&&j.rightHip)dyn.solid([project(j.leftShoulder),project(j.rightShoulder),project(j.rightHip),project(j.pelvis),project(j.leftHip)],.64);
   if(j.head)dyn.ellipse(project(j.head),.112,.205,-.29,.74);
   for(const side of ['left','right']){
    const f=j[side+'Ankle'],toe=j[side+'Toe'];
    if(f&&toe&&f.y<.29){now.shadowBlur=compact?2:3;dyn.ellipse([f.x*.50+toe.x*.50,f.z*.50+toe.z*.50],.112,.169,0,.74);now.shadowBlur=compact?2.45:3.75;}
   }
  }
  for(const p of props)if(p&&p.y<.35)dyn.ellipse(point(p.x,p.y,p.z),p.rx||.12,p.rz||.18,.34,.65);
  surf.tex.needsUpdate=true;updates++;
 }
 return {update,stats:()=>({updates,actors,texture:size,draws:surf.mesh.visible?1:0,triangles:2,shadowPasses:0}),dispose:surf.dispose};
}
