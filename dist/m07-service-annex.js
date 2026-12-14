import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {bankSurfaceSampler} from './m07-cascade-bank.js';
import {Assembly} from './geo.js';

// Exterior utility only. The original roll-up shutter remains closed.
export const SERVICE_APRON=Object.freeze({x1:32.21,x2:42.12,z1:-7.99,z2:-5.18});
export const SERVICE_COOLER=Object.freeze({x:40.45,z:-7.52,x1:39.34,x2:41.56,z1:-7.97,z2:-7.05,h:1.56});
const drain=Object.freeze({x1:34.04,x2:38.76,z1:-6.82,z2:-6.58});
const p=SERVICE_COOLER;
export const isServiceApron=(x,z)=>x>SERVICE_APRON.x1-.12&&x<SERVICE_APRON.x2+.10&&z>SERVICE_APRON.z1-.11&&z<SERVICE_APRON.z2+.01;
const ease=(t)=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u);};
// The old sill is 0.52 m above the forecourt. Join its elevation to the
// existing courtyard with a real, local loading ramp used by the physics.
export function serviceApronGrade(x,z,natural){
 if(x<=32.52||x>=40.32||z<=-9.17||z>=-4.18)return natural;
 const w=ease((x-32.52)/1.69)*ease((40.32-x)/1.65)*ease((z+9.17)/1.06);
 const u=Math.max(0,Math.min(1,(z+7.86)/3.68));
 const drop=u-.11*Math.sin(2*Math.PI*u)/(2*Math.PI);
 const target=3.773-.573*drop;
 return natural+Math.max(0,target-natural)*w;
}
export function serviceCoolerDatum(terrain){
 const rim=[[p.x1,p.z1],[p.x2,p.z1],[p.x2,p.z2],[p.x1,p.z2]];
 const top=Math.max(...rim.map(([x,z])=>terrain(x,z)))+.109;
 return {rim,top,bottom:Math.min(...rim.map(([x,z])=>terrain(x,z)))-.04};
}
export function serviceCoolerCollider(terrain){
 const {top,bottom}=serviceCoolerDatum(terrain);
 return {id:'m07-condenseur-veille',kind:'condenseur VEILLE',x:(p.x1+p.x2)/2,z:(p.z1+p.z2)/2,
  hx:(p.x2-p.x1)/2,hz:(p.z2-p.z1)/2,y:bottom,top:top+p.h+.01,height:top+p.h+.01-bottom,
  ry:0,yaw:0,surface:'metal',navPad:.11,shadowTerrain:true};
}
export function serviceApronPlan(){
 const b=SERVICE_APRON,d=drain,seam=.016,tiles=[];
 for(const [z1,z2,cuts] of [[b.z1,-6.82,[b.x1,35.18,38.94,b.x2]],[-6.58,b.z2,[b.x1,36.98,39.16,b.x2]]]){
  for(let i=1;i<cuts.length;i++)tiles.push({x1:cuts[i-1]+(i===1?0:seam),x2:cuts[i]-(i===cuts.length-1?0:seam),z1,z2});
 }
 tiles.push({x1:b.x1,x2:d.x1,z1:d.z1,z2:d.z2},{x1:d.x2,x2:b.x2,z1:d.z1,z2:d.z2});
 return {tiles,drain:d,base:b};
}
function trim(poly,axis,at,sign){
 const out=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],inA=sign*(a[axis]-at)>=0,inB=sign*(b[axis]-at)>=0;
  if(inA)out.push(a);
  if(inA!==inB){const t=(at-a[axis])/(b[axis]-a[axis]);out.push(a.map((x,j)=>x+(b[j]-x)*t));}
 }
 return out;
}
export function geometryServiceDeck(T,terrain,r,lift){
 const {width,height,widthSegments:m,heightSegments:n}=terrain.geometry.parameters;
 const p=terrain.geometry.attributes.position,dx=width/m,dz=height/n,X=p.getX(0),Z=p.getZ(0);
 const fromX=Math.max(0,Math.floor((r.x1-X)/dx)),toX=Math.min(m-1,Math.floor((r.x2-X)/dx));
 const fromZ=Math.max(0,Math.floor((r.z1-Z)/dz)),toZ=Math.min(n-1,Math.floor((r.z2-Z)/dz));
 const positions=[],uv=[];
 const at=i=>[p.getX(i),p.getY(i),p.getZ(i)];
 for(let j=fromZ;j<=toZ;j++)for(let i=fromX;i<=toX;i++){
  const a=j*(m+1)+i,b=a+m+1,c=b+1,d=a+1;
  for(const tri of [[at(a),at(b),at(d)],[at(b),at(c),at(d)]]){
   const q=trim(trim(trim(trim(tri,0,r.x1,1),0,r.x2,-1),2,r.z1,1),2,r.z2,-1);
   for(let k=1;k+1<q.length;k++)for(const [x,y,z] of [q[0],q[k],q[k+1]]){
    positions.push(x,y+lift,z);uv.push(x/2.7,z/2.7);
   }
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 return g;
}
export function buildM07ServiceAnnex(T,scene,{terrain,parts,materials,terrainMesh,ground=3.8,low=false,loader=new GLTFLoader()}){
 const {courtFloor}=materials;
 const gray=new T.MeshStandardMaterial({name:'VEILLE · béton minéral du socle',color:0x777e78,roughness:.93});
 const graphite=new T.MeshStandardMaterial({name:'VEILLE · joints et fond de caniveau',color:0x2d3536,roughness:.91});
 const steel=new T.MeshStandardMaterial({name:'VEILLE · acier satiné des conduites',color:0x6a7774,metalness:.71,roughness:.50});
 const copper=new T.MeshStandardMaterial({name:'VEILLE · cuivre bruni',color:0x806444,metalness:.69,roughness:.59});
 const old=new T.MeshStandardMaterial({name:'VEILLE · carter de ventilation gris',color:0x697772,metalness:.40,roughness:.63});
 const glow=new T.MeshStandardMaterial({name:'VEILLE · applique de quai opaline',color:0xc2b895,emissive:0xc1a366,emissiveIntensity:.81,roughness:.66});
 const shape=serviceApronPlan(),d=shape.drain,Y=ground;
 const surface=bankSurfaceSampler(terrainMesh);
 const lay=(m,r,lift)=>{const a=new T.Mesh(geometryServiceDeck(T,terrainMesh,r,lift),m);a.receiveShadow=true;parts.push(a);};
 lay(graphite,shape.base,.017);
 for(const tile of shape.tiles)lay(courtFloor,tile,.032);
 for(const z of [d.z1+.023,d.z2-.023])lay(steel,{x1:d.x1,x2:d.x2,z1:z-.018,z2:z+.018},.037);
 const A=new Assembly(), b=(m,w,h,d,x,y,z,rx=0)=>{
  const g=new T.BoxGeometry(w,h,d).rotateX(rx).translate(x,y,z);A.add(g,m,null,false);g.dispose();
 };
 const tube=(m,a,b,r)=>{
  const u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u);
  const g=new T.CylinderGeometry(r,r,dir.length()+.006,low?7:10);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())).translate(...u.add(v).multiplyScalar(.5).toArray());A.add(g,m,null,false);g.dispose();
 };
 const n=low?42:56;
 for(let i=0;i<n;i++){
  const x=d.x1+(d.x2-d.x1)*(i+.5)/n,z=(d.z1+d.z2)/2;
  b(steel,.029,.015,d.z2-d.z1-.06,x,surface(x,z)+.028,z);
 }
 const {rim,top}=serviceCoolerDatum(terrain);
 const positions=[],uv=[];
 function tri(a,b,c){for(const [x,y,z] of [a,b,c]){positions.push(x,y,z);uv.push(x*.56,z*.56);}}
 const edge=(x,z)=>[x,Math.min(terrain(x,z),surface(x,z))-.023,z];
 const high=([x,z])=>[x,top-.037,z];
 const hood=rim.map(([x,z])=>[x===p.x1?x+.04:x-.04,top,z===p.z1?z+.04:z-.04]);
 tri(...[hood[0],hood[2],hood[1]]);tri(...[hood[0],hood[3],hood[2]]);
 for(let i=0;i<4;i++){
  const j=(i+1)%4,v=high(rim[i]),w=high(rim[j]),a=edge(...rim[i]),b=edge(...rim[j]);
  tri(a,v,b);tri(b,v,w);tri(v,hood[i],w);tri(w,hood[i],hood[j]);
 }
 const slab=new T.BufferGeometry();
 slab.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 slab.setAttribute('uv',new T.Float32BufferAttribute(uv,2));slab.computeVertexNormals();
 A.add(slab,gray,null,false);slab.dispose();
 // Two returns from the actual GLB pipe outlets, with sleeves and a
 // wall bracket terminating at the cold-room envelope.
 for(const [j,h] of [.615,.878].entries()){
  const x=p.x+1.098,z=p.z-.208,t=top+h;
  const path=[[x,t,z],[x+.105,t,z],[x+.16,t+.046,z],[x+.16,t+.30+j*.11,z],
   [x+.16,t+.355+j*.11,z-.058],[x+.16,t+.355+j*.11,-8.023]];
  for(let i=1;i<path.length;i++)tube(i===1?copper:steel,path[i-1],path[i],i===1?.036:.041);
  const q=path.at(-1),v=path.at(-2);
  tube(graphite,[q[0],q[1],-8.031],[q[0],q[1],-7.959],.077);
  b(steel,.168,.113,.061,q[0],q[1],-8.021);
  b(steel,.095,.07,Math.abs(v[2]+8)+.02,q[0],q[1]-.05,(v[2]-8)*.5);
 }
 // Covered rectangular inspection bulkhead, fixed to the original facade.
 b(steel,1.08,.182,.145,36.4,Y+3.066,-7.95);
 b(graphite,.982,.148,.176,36.4,Y+3.066,-7.88);
 b(glow,.81,.073,.018,36.4,Y+3.031,-7.782,.18);
 for(const x of [36.0,36.8])b(steel,.048,.077,.026,x,Y+3.031,-7.771);
 const shell=new T.Group();A.build(shell,{name:'VEILLE · socle, dégagement et raccords de l’annexe'});
 for(const k of A.items)k.geometry.dispose();
 shell.updateMatrixWorld(true);
 for(const m of shell.children){m.receiveShadow=true;parts.push(m);}
 const root=new T.Group();root.name='VEILLE · condenseur extérieur';root.position.set(p.x,top,p.z);scene.add(root);
 const placeholder=new T.Mesh(new T.BoxGeometry(1.95,1.49,.79),old);placeholder.position.y=.745;root.add(placeholder);
 let loaded=false;
 const ready=new Promise(resolve=>{
  loader.load('./assets/m07-service/condenseur-veille.glb?v=1',gltf=>{
   const model=gltf.scene;model.updateMatrixWorld(true);
   const bounds=new T.Box3().setFromObject(model);
   if(bounds.isEmpty()){resolve(false);return;}
   model.traverse(o=>{if(o.isMesh){o.castShadow=!low;o.receiveShadow=true;}});
   root.add(model);placeholder.removeFromParent();placeholder.geometry.dispose();old.dispose();loaded=true;resolve(true);
  },undefined,()=>resolve(false));
 });
 return {root,ready,stats:()=>({blender:loaded,top,drains:1})};
}
