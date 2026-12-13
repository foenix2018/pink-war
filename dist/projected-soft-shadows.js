import {shadowOverlay} from './shadow-reach-policy.js';
import {watchShadowMode,shadowsEnabled,shadowAppearance} from './shadow-options.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function hull(points){
 const sorted=[...points].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),a=[],b=[];
 for(const point of sorted){while(a.length>=2&&turn(a.at(-2),a.at(-1),point)<=0)a.pop();a.push(point);}
 for(const point of sorted.reverse()){while(b.length>=2&&turn(b.at(-2),b.at(-1),point)<=0)b.pop();b.push(point);}
 return a.slice(0,-1).concat(b.slice(0,-1));
}
function cap(dx,dz,maxReach){
 const n=Math.hypot(dx,dz),r=n>maxReach?maxReach/n:1;
 return [dx*r,dz*r];
}
// The photoscanned/Blender scene stays untouched: this is a small texture
// overlay. Only approved casters on the same flat receiver are admitted.
export function projectedFootprint(box,receiver,{direction,light,maxReach=10}={}){
 const by=box.y??0,top=by+box.height,floor=receiver.y;
 if(Math.abs(by-floor)>.13||top-floor<.24||box.hx<=0||box.hz<=0)return null;
 let dx,dz;
 if(light){
  const dy=light.y-top,d=Math.hypot(light.x-box.x,light.z-box.z);
  if(dy<.85||d>10)return null;
  [dx,dz]=cap((box.x-light.x)*(top-floor)/dy,(box.z-light.z)*(top-floor)/dy,maxReach);
 }else{
  if(!direction||direction.y<.3)return null;
  [dx,dz]=cap(-direction.x*(top-floor)/direction.y,-direction.z*(top-floor)/direction.y,maxReach);
 }
 const corners=[[box.x-box.hx,box.z-box.hz],[box.x+box.hx,box.z-box.hz],[box.x+box.hx,box.z+box.hz],[box.x-box.hx,box.z+box.hz]];
 return {points:hull([...corners,...corners.map(([x,z])=>[x+dx,z+dz])]),dx,dz};
}
export function bakeSoftShadowTile(receiver,boxes,{size=160,direction,lights=[],maxReach=10,opacity=.19,feather=.52}={}){
 const {x1,x2,z1,z2}=receiver,w=x2-x1,d=z2-z1;
 const pixels=new Uint8Array(size*size*4);
 const footprints=[];
 for(const b of boxes){
  if(b.x+b.hx<x1||b.x-b.hx>x2||b.z+b.hz<z1||b.z-b.hz>z2)continue;
  const light=lights.reduce((a,l)=>!a||Math.hypot(l.x-b.x,l.z-b.z)<Math.hypot(a.x-b.x,a.z-b.z)?l:a,null);
  const p=projectedFootprint(b,receiver,{direction,light,maxReach});
  if(!p)continue;
  footprints.push(p);
  const edge=p.points.map(([x,z],i)=>{
   const [u,v]=p.points[(i+1)%p.points.length],length=Math.hypot(u-x,v-z);
   return {x,z,dx:(u-x)/length,dz:(v-z)/length};
  });
  const a=clamp(Math.floor((Math.min(...p.points.map(q=>q[0]))-feather-x1)/w*size),0,size-1);
  const c=clamp(Math.ceil((Math.max(...p.points.map(q=>q[0]))+feather-x1)/w*size),0,size-1);
  const k=clamp(Math.floor((Math.min(...p.points.map(q=>q[1]))-feather-z1)/d*size),0,size-1);
  const m=clamp(Math.ceil((Math.max(...p.points.map(q=>q[1]))+feather-z1)/d*size),0,size-1);
  for(let j=k;j<=m;j++)for(let i=a;i<=c;i++){
   const x=x1+(i+.5)*w/size,z=z1+(j+.5)*d/size;
   let dist=Infinity;
   for(const e of edge)dist=Math.min(dist,(z-e.z)*e.dx-(x-e.x)*e.dz);
   const v=clamp(.5+dist/(2*feather),0,1),offset=((size-1-j)*size+i)*4+3;
   pixels[offset]=Math.max(pixels[offset],Math.round(255*opacity*v*v*(3-2*v)));
  }
 }
 return {pixels,casters:footprints.length};
}

export function createProjectedShadows(T,parent,receivers,boxes,options={}){
 const root=new T.Group();root.name='Ombres douces / projection statique';parent.add(root);
 const size=options.size??160;
 let casters=0,triangles=0,tiles=0,built=false,managed=options.active!==false;
 const owned=[];
 function build(){
  if(built)return;built=true;
  for(const area of receivers){
   const tile=bakeSoftShadowTile(area,boxes,options);
   if(!tile.casters)continue;
   const texture=new T.DataTexture(tile.pixels,size,size);
   texture.magFilter=texture.minFilter=T.LinearFilter;texture.needsUpdate=true;
   const {x1,x2,z1,z2,y}=area,geometry=new T.PlaneGeometry(x2-x1,z2-z1);
   const material=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false});
   const plane=new T.Mesh(geometry,shadowOverlay(material));
   plane.name='Projection douce / '+(area.id||'décor');plane.rotation.x=-Math.PI/2;plane.position.set((x1+x2)/2,y+.016,(z1+z2)/2);plane.renderOrder=2;
   root.add(plane);owned.push({texture,geometry,material});casters+=tile.casters;triangles+=2;tiles++;
  }
 }
 let master=true;
 function sync(){root.visible=managed&&master;if(root.visible){build();for(const o of owned)o.material.opacity=shadowAppearance().projection;}}
 const unwatch=watchShadowMode(()=>{master=shadowsEnabled();sync();});
 return {root,setActive(on){managed=!!on;sync();},stats:()=>({visible:root.visible,casters,tiles,triangles,shadowPasses:0}),dispose(){unwatch();root.removeFromParent();for(const o of owned){o.texture.dispose();o.geometry.dispose();o.material.dispose();}}};
}
