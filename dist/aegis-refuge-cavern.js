import {COURTYARD_SHAFT,RESISTANCE_BANK} from './aegis-resistance-layout.js';

const asset='./assets/cc0-m13/rocky_terrain_';
const halfWidth=30.3,southZ=54,northZ=-13.6;
const bayHalfWidth=4.25,bayBottom=.65,bayTop=3.45;
const bands=[-25,-11,-7.2,-4.8,-2.4,.15,3.8,6.1];
const {x,z,throat,lip,radius,skyRadius,treeFloor}=COURTYARD_SHAFT;
const tau=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const wobble=(s,t)=>Math.sin(s*1.93+t*.77)*.51+Math.sin(s*.81-t*2.35)*.33+Math.cos(s*3.35+t*.85)*.16;

export function createRefugeCavern(T,{low=false}={}){
 const root=new T.Group();root.name='AEGIS / roche stratifiée et puits du cerisier';
 const cutaway=new T.Group();cutaway.name='AEGIS / voûte et roche masquées sur le plan';root.add(cutaway);
 const stone=new T.MeshStandardMaterial({name:'AEGIS / roche taillée',vertexColors:true,side:T.DoubleSide,roughness:.91,metalness:.015,emissive:0x16131a,emissiveIntensity:.26});
 const scan=new T.TextureLoader(),textures=[],meshes=[];
 let disposed=false;
 const channels=[['diff','map',T.SRGBColorSpace],['rough','roughnessMap',T.NoColorSpace]];
 if(!low)channels.push(['nor','normalMap',T.NoColorSpace]);
 const ready=Promise.all(channels.map(async([suffix,slot,space])=>{
  try{
   const texture=await scan.loadAsync(new URL(asset+suffix+'_512.jpg',import.meta.url).href);
   if(disposed){texture.dispose();return;}
   texture.colorSpace=space;texture.wrapS=texture.wrapT=T.RepeatWrapping;
   texture.anisotropy=low?2:4;textures.push(texture);
   stone[slot]=texture;stone.normalScale.set(.66,.66);stone.needsUpdate=true;
  }catch{/* Geometry and strata colours stay visible during offline play. */}
 }));
 // Each face meets its neighbour on the same perimeter, including the roof.
 // The back wall is divided around the only sightline towards the city.
 const sides=[
  {id:'est',a:[halfWidth,northZ],b:[halfWidth,southZ]},
  {id:'sud',a:[halfWidth,southZ],b:[-halfWidth,southZ]},
  {id:'ouest',a:[-halfWidth,southZ],b:[-halfWidth,northZ]},
  {id:'nord-est',a:[-halfWidth,northZ],b:[-bayHalfWidth,northZ]},
  {id:'baie',a:[-bayHalfWidth,northZ],b:[bayHalfWidth,northZ]},
  {id:'nord-ouest',a:[bayHalfWidth,northZ],b:[halfWidth,northZ]}
 ];
 const rimHeight=(u,v)=>10.4+Math.sin(u*.14+v*.097)*.73+Math.cos(u*.235-v*.19)*.45;
 function wallPoint(u,v,h,pin){
  if(pin||h===-25)return [u,h,v];
  const n=wobble(u*.44+v*.32,h),factor=(h>=6.1?.77:1)*n;
  return [u+(Math.abs(u)===halfWidth?factor*1.75:0),h+n*.67,v+(v===northZ||v===southZ?factor*1.65:0)];
 }
 function paint([u,h,v]){
  const bed=h+u*.16-v*.084;
  const layer=.69+.12*Math.sin(bed*1.76)+.09*Math.sin(bed*4.6)+.14*wobble(u*.38+v*.38,h*.61);
  const darkening=.93+Math.min(1,Math.max(0,h/17))*.16;
  return [layer*.62*darkening,layer*.54*darkening,layer*.53*darkening];
 }
 function bundle(name,parent){
  const pos=[],uv=[],rgba=[];
  function tri(p,q,r,project){
   for(const at of [p,q,r]){
    pos.push(...at);uv.push(...project(at));rgba.push(...paint(at));
   }
  }
  return {
   quad(a,b,c,d,project,i=0){
    if(i%2){tri(a,b,d,project);tri(b,c,d,project);}else{tri(a,b,c,project);tri(a,c,d,project);}
   },
   finish(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgba,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,stone);mesh.name='AEGIS / '+name;mesh.receiveShadow=!low;
    parent.add(mesh);meshes.push(mesh);return mesh;
   }
  };
 }
 const roof=bundle('voûte et puits ouvert',cutaway);
 const topUV=([u,,v])=>[u/9,v/9];
 const edges=sides.map(side=>{
  const [u0,v0]=side.a,[u1,v1]=side.b,distance=Math.hypot(u1-u0,v1-v0);
  const segments=Math.max(2,Math.ceil(distance/(low?2.45:1.75)));
  const points=Array.from({length:segments+1},(_,i)=>[mix(u0,u1,i/segments),mix(v0,v1,i/segments)]);
  const wall=bundle(side.id==='baie'?'embrasure de la baie':'front rocheux '+side.id,['sud','est'].includes(side.id)?cutaway:root);
  const wallUV=([u,h,v])=>[(Math.abs(u1-u0)>1?u:v)/14,h/12];
  const levels=side.id==='baie'?[...bands.slice(0,6),bayBottom,bayTop,...bands.slice(6)]:bands;
  const at=(i,h)=>wallPoint(...points[i],h,i===0||i===segments||side.id==='baie'&&h>=bayBottom&&h<=bayTop);
  for(let i=0;i<segments;i++){
   for(let j=1;j<levels.length;j++){
    if(side.id==='baie'&&levels[j]===bayTop)continue;
    wall.quad(at(i,levels[j-1]),at(i+1,levels[j-1]),at(i+1,levels[j]),at(i,levels[j]),wallUV,i+j);
   }
   const [u,v]=points[i],[nextU,nextV]=points[i+1];
   wall.quad(at(i,levels.at(-1)),at(i+1,levels.at(-1)),[nextU,rimHeight(nextU,nextV),nextV],[u,rimHeight(u,v),v],wallUV,i);
  }
  wall.finish();return points.slice(0,-1);
 }).flat();
 function roofPoint([u,v],row){
  const angle=Math.atan2(v-z,u-x),noise=wobble(angle*1.74,row);
  const t=[0,.29,.61,.86,1][row],r=radius*(1+noise*.095);
  if(row===4)return [u,rimHeight(u,v),v];
  const u0=x+r*Math.cos(angle),v0=z+r*Math.sin(angle);
  const level=[throat,7.58,8.35,9.45][row]+noise*(row?.87:.49);
  return [mix(u0,u,t),level,mix(v0,v,t)];
 }
 function chimneyPoint([u,v],row){
  if(!row)return roofPoint([u,v],0);
  const a=Math.atan2(v-z,u-x),noise=wobble(a*1.74,row*.73),r=mix(radius,skyRadius,row/4)*(1+noise*.12+.055*Math.sin(a*4+row*.36));
  return [x+r*Math.cos(a)+row*.12,mix(throat,lip,row/4)+noise*.65,z+r*Math.sin(a)-row*.09];
 }
 for(const [i,a] of edges.entries()){
  const b=edges[(i+1)%edges.length];
  for(let j=1;j<5;j++){
   roof.quad(roofPoint(a,j),roofPoint(b,j),roofPoint(b,j-1),roofPoint(a,j-1),topUV,i+j);
   roof.quad(chimneyPoint(a,j),chimneyPoint(b,j),chimneyPoint(b,j-1),chimneyPoint(a,j-1),
    ([u,h,v])=>[(u+v*.72)/5,h/5],i+j);
  }
 }
 roof.finish();
 // A fractured rock shoulder extends from the cavern wall over the back
 // of the new rooms, making their concrete lintels read as cut entrances.
 const {left,right,front}=RESISTANCE_BANK;
 const bank=bundle('affleurement du versant',cutaway);
 const count=low?24:34;
 function ledge(i,j){
  const u=mix(left-2,right+1.8,i/count),f=Math.sin(u*.39)*.58+Math.sin(u*.78+.6)*.29;
  const v=[front+.16,front+1.94,front+5.23,southZ+.83][j]+f*(j===3?0:1.55);
  const height=[-.34,.94,3.54,8.5][j]+wobble(i*.38,j)*[.24,.63,1.32,.90][j];
  return [u,height,v];
 }
 for(let i=0;i<count;i++)for(let j=0;j<3;j++)
  bank.quad(ledge(i,j),ledge(i+1,j),ledge(i+1,j+1),ledge(i,j+1),([u,h,v])=>[u/12,(v+h*.65)/12],i+j);
 bank.finish();
 const daylight=new T.SpotLight(0xffe6c6,1550,29,.28,.66,2);
 daylight.name='AEGIS / lumière du jour au cerisier';
 daylight.position.set(x+.38,throat+.7,z-.26);daylight.target.position.set(x,treeFloor+.2,z);
 root.add(daylight,daylight.target);
 // Optically thin dusty air. World-aligned feathering uses vertex alpha
 // and the same built-in material on both rendering backends.
 const positions=[],colors=[],indices=[];
 const slices=12,levels=[
  [lip+.3,skyRadius*.74,.105],[throat,2.52,.118],[3.1,3.15,.095],
  [treeFloor+.83,3.73,.060],[treeFloor+.09,4.0,0]
 ];
 // Three softly fading planes keep the shaft legible from either terrace
 // without shell-shaped transparent surfaces or overdraw across the room.
 for(let plane=0;plane<3;plane++){
  const a=(plane+.21)*Math.PI/3,dx=Math.cos(a),dz=Math.sin(a),start=positions.length/3;
  for(const [i,[height,width,opacity]] of levels.entries())for(let j=0;j<=slices;j++){
   const k=2*j/slices-1,r=k*width;
   positions.push(x+dx*r+(i===0?.34:0),height,z+dz*r);
   colors.push(1,.83,.62,opacity*(1-k*k)**2);
   if(i&&j){const v=start+i*(slices+1)+j;indices.push(v-1,v,v-slices-2,v,v-slices-1,v-slices-2);}
  }
 }
 const lightGeometry=new T.BufferGeometry();
 lightGeometry.setIndex(indices);lightGeometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 lightGeometry.setAttribute('color',new T.Float32BufferAttribute(colors,4));
 const air=new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,toneMapped:false,blending:T.AdditiveBlending});
 const rays=new T.Mesh(lightGeometry,air);rays.name='AEGIS / poussière dans le puits';root.add(rays);
 return {
  root,ready,setCutaway(on){cutaway.visible=!on;rays.visible=!on;},
  snapshot:()=>({stoneBatches:meshes.length,triangles:meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0),
   maps:textures.length,aperture:{x,z,throat,lip,radius,skyRadius},lightTarget:daylight.target.position.toArray()}),
  dispose(){disposed=true;root.removeFromParent();for(const mesh of meshes)mesh.geometry.dispose();stone.dispose();lightGeometry.dispose();air.dispose();for(const texture of textures)texture.dispose();}
 };
}
