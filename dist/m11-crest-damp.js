import {FLOORS} from './m11-layout.js?v=clearance-1';

const crest=FLOORS.find(f=>f.id==='barrage');
export const CREST_DRAINS=Object.freeze([
 [-17.3,-37.4,2.1,.79,.18],[-7.9,-37.0,2.7,.73,-.17],[9.1,-37.4,2.4,.63,.18],
 [27.5,-38.0,3.0,.90,-.12],[43.1,-37.1,2.35,.67,.13],[55.3,-39.0,2.54,.73,-.22],
 [83.8,-36.95,2.24,.70,-.19],[101.1,-37.65,2.50,.95,.17],
].map(([x,z,rx,rz,yaw])=>Object.freeze({x,z,rx,rz,yaw})));

export function m11CrestDampFootprints(low=false){
 const n=low?11:17,y=crest.height+.009;
 return CREST_DRAINS.map((d,j)=>{
  const c=Math.cos(d.yaw),s=Math.sin(d.yaw);
  const outline=Array.from({length:n},(_,i)=>{
   const a=-i*2*Math.PI/n,k=.88+.16*Math.sin(i*3.1+j)+.08*Math.sin(i*5.61+2*j);
   const u=Math.cos(a)*d.rx*k,v=Math.sin(a)*d.rz*k;
   return [d.x+u*c-v*s,y,d.z+u*s+v*c];
  });
  return {...d,y,outline};
 });
}

// A thin damp skin keeps the concrete relief visible. One batch; translucent
// vertex colours soften irregular edges without a new texture or render target.
export function buildM11CrestDrainage(T,kit,{low=false}={}){
 const positions=[],rgba=[],indices=[];
 const salt=new T.Color(0x68728b),water=new T.Color(0x3c465d);
 const add=(x,y,z,colour,alpha)=>{
  const i=positions.length/3;positions.push(x,y,z);rgba.push(colour.r,colour.g,colour.b,alpha);return i;
 };
 const bays=m11CrestDampFootprints(low);
 for(const [j,{x,z,y,yaw,outline}] of bays.entries()){
  const center=add(x,y,z,water,.46),n=outline.length;
  const body=outline.map(([px,py,pz],i)=>add(x+(px-x)*.78,py,z+(pz-z)*.78,water,.32+.1*Math.sin(i*1.72+j)));
  const edge=outline.map(([px,py,pz])=>add(px,py,pz,salt,0));
  for(let i=0;i<n;i++){
   const k=(i+1)%n;
   indices.push(center,body[i],body[k],body[i],edge[i],edge[k],body[i],edge[k],body[k]);
  }
  kit.sector('Crête / caniveaux '+Math.floor(j/2));
  const box=(dx,dy,dz,w,h,d,m)=>kit.box([x+dx*Math.cos(yaw)-dz*Math.sin(yaw),crest.height+dy,z+dx*Math.sin(yaw)+dz*Math.cos(yaw)],[w,h,d],m,-yaw);
  // Flush cast frame, recessed dark throat, then transverse non-slip ribs.
  box(0,.009,0,.91,.022,.282,'edge');
  box(0,.024,0,.814,.010,.193,'rubber');
  for(let i=0;i<(low?7:10);i++){
   const n=low?7:10,dx=-.332+i*.664/(n-1);
   box(dx,.031,0,.027,.014,.190,'steel');
  }
  for(const dx of [-.426,.426])box(dx,.026,0,.039,.010,.078,'steel');
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 const material=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,transparent:true,opacity:.93,depthWrite:false,roughness:.27,metalness:.08});
 return {geometry,material,stats:{drains:bays.length,dampTriangles:indices.length/3}};
}
