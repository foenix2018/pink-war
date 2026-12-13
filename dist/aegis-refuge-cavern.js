import {strataNoise} from './campaign-massif-sculpt.js?v=cretes-1';
import {COURTYARD_SHAFT,RESISTANCE_BANK,REFUGE_SUN_DIRECTION} from './aegis-resistance-layout.js';

const asset='./assets/cc0-m13/rocky_terrain_';
const halfWidth=30.3,southZ=54,northZ=-13.6;
const bayHalfWidth=4.25,bayBottom=.65,bayTop=3.45;
const bands=[-25,-11,-8.6,-6.7,-4.8,-3.0,-1.3,.15,1.9,3.8,5.02,6.1];
const {x,z,throat,lip,radius,skyRadius,treeFloor}=COURTYARD_SHAFT;
const tau=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const wobble=(s,t)=>Math.sin(s*1.93+t*.77)*.51+Math.sin(s*.81-t*2.35)*.33+Math.cos(s*3.35+t*.85)*.16;

export function createRefugeCavern(T,{low=false,referenceLight=false}={}){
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
 // The fracture field affects the wall's actual contour, not only its UVs.
 // Offset walls away from the floor footprint; the window jambs stay pinned.
 function fracture(u,h,v){
  const A=u*.72+h*.39+v*.17,B=v*.88-h*.49-u*.21;
  const bank=strataNoise(A,B,9.3,122),joint=strataNoise(A+h*.49,B-v*.15,3.37,127);
  const shear=Math.sin(h*1.03+u*.14-v*.077+(bank-.5)*3.2);
  return {bank,joint,shear};
 }
 function wallPoint(u,v,h,pin){
  if(pin||h===-25)return [u,h,v];
  const {bank,joint,shear}=fracture(u,h,v),n=(bank-.52)*2.1+(joint-.46)*1.12+shear*.18;
  const setback=.13+Math.abs(n)*1.73+.58*bank;
  const xx=Math.abs(u)===halfWidth?Math.sign(u)*setback:0;
  const zz=v===northZ?-setback:v===southZ?setback:0;
  const lift=(bank-.5)*.81+(joint-.5)*.66+shear*.16;
  return [u+xx,h+lift,v+zz];
 }
 function paint([u,h,v]){
  const {bank,joint,shear}=fracture(u,h,v);
  const layer=.60+.22*bank+.11*joint+.052*shear;
  const stain=Math.max(0,.43-bank)*.26, damp=Math.max(0,.27-joint)*.16;
  const exposure=.89+Math.min(1,Math.max(0,h/17))*.16;
  return [(layer*.62+stain)*exposure,(layer*.55+.08*damp)*exposure,(layer*.53+.08*damp)*exposure];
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
  const segments=Math.max(2,Math.ceil(distance/(low?2.6:1.83)));
  const points=Array.from({length:segments+1},(_,i)=>[mix(u0,u1,i/segments),mix(v0,v1,i/segments)]);
  const wall=bundle(side.id==='baie'?'embrasure de la baie':'front rocheux '+side.id,['sud','est'].includes(side.id)?cutaway:root);
  const wallUV=([u,h,v])=>[(Math.abs(u1-u0)>1?u:v)/14,h/12];
  const lines=low?[-25,-11,-7.2,-4.8,-2.4,.15,3.8,6.1]:bands;
  const levels=side.id==='baie'?[...lines.filter(h=>h<bayBottom),bayBottom,bayTop,...lines.filter(h=>h>bayTop)]:lines;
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
  const angle=Math.atan2(v-z,u-x),bed=fracture(u,row*1.6,v);
  const noise=(bed.bank-.5)*1.38+(bed.joint-.5)*.47+wobble(angle*1.74,row)*.42;
  const t=[0,.29,.61,.86,1][row],r=radius*(1+noise*.095);
  if(row===4)return [u,rimHeight(u,v),v];
  const u0=x+r*Math.cos(angle),v0=z+r*Math.sin(angle);
  const level=[throat,7.58,8.35,9.45][row]+(row?Math.abs(noise)*1.10:noise*.43);
  return [mix(u0,u,t),level,mix(v0,v,t)];
 }
 function chimneyPoint([u,v],row){
  if(!row)return roofPoint([u,v],0);
  const a=Math.atan2(v-z,u-x),R=mix(radius,skyRadius,row/4);
  const p=fracture(x+R*Math.cos(a),throat+row*2.7,z+R*Math.sin(a));
  const cleft=.17+.66*p.bank+.30*p.joint;
  const r=R+cleft*(.31+row*.13)+.11*Math.sin(a*5+row*.54);
  return [x+r*Math.cos(a)+row*.12,mix(throat,lip,row/4)+(p.joint-.5)*.72,z+r*Math.sin(a)-row*.09];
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
 const count=low?30:42,rows=[
  [front+.16,-.34,0],[front+.82,.59,.65],[front+1.86,1.94,1.32],
  [front+3.34,2.90,1.80],[front+5.58,4.58,1.23],[southZ+.83,8.5,0]
 ];
 function ledge(i,j){
  const u=mix(left-2,right+1.8,i/count),[baseV,baseY,rough]=rows[j];
  const p=fracture(u,baseY,baseV),field=strataNoise(u+baseY*.71,baseV*.67-baseY*.59,5.25,901);
  const split=Math.pow(Math.abs(field-.49)*2,.66),step=Math.sin(.72*u+.81*baseY+p.bank*2.7);
  // Retreat on one side of each oblique fracture; the face cannot project
  // through the lintels or past the edge of the original walkable court.
  const v=Math.max(front+.155,baseV+rough*((p.bank-.43)*2.46+(p.joint-.5)*1.53+split*.44+step*.54));
  const h=baseY+(j?(p.bank-.5)*1.68+(p.joint-.5)*.62+step*.48:0);
  return [u,h,v];
 }
 for(let i=0;i<count;i++)for(let j=0;j<rows.length-1;j++)
  bank.quad(ledge(i,j),ledge(i+1,j),ledge(i+1,j+1),ledge(i,j+1),([u,h,v])=>[u/12,(v+h*.65)/12],i+j);
 bank.finish();
 const daylight=new T.SpotLight(0xffe6d9,830,29,.34,.63,2);
 daylight.name='AEGIS / lumière du jour au cerisier';
 const sourceY=throat+.7,targetY=treeFloor+.2;
 const sunTravel=(sourceY-targetY)/REFUGE_SUN_DIRECTION[1];
 daylight.position.set(x+REFUGE_SUN_DIRECTION[0]*sunTravel,sourceY,z+REFUGE_SUN_DIRECTION[2]*sunTravel);
 daylight.target.position.set(x,targetY,z);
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
 const rays=new T.Mesh(lightGeometry,air);rays.name='AEGIS / poussière dans le puits';rays.visible=!referenceLight;root.add(rays);
 return {
  root,ready,setCutaway(on){cutaway.visible=!on;rays.visible=!on&&!referenceLight;},
  snapshot:()=>({stoneBatches:meshes.length,triangles:meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0),
   maps:textures.length,aperture:{x,z,throat,lip,radius,skyRadius},lightTarget:daylight.target.position.toArray()}),
  dispose(){disposed=true;root.removeFromParent();for(const mesh of meshes)mesh.geometry.dispose();stone.dispose();lightGeometry.dispose();air.dispose();for(const texture of textures)texture.dispose();}
 };
}
