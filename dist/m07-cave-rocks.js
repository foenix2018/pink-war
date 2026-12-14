import {CAVE_ROCK_DATA} from './m07-cave-rock-data.js';
import {caveRockBand} from './m07-cave-finish.js';

const GALLERY=[
 // Normal towards untouched wall/ceiling; sizes, yaw and strata vary by site.
 [.18,-.89,.50,.92,.72,.44,.31],
 [.29,-.53,.85,.82,1.05,.69,-.21],
 [.39,-.92,.39,1.18,.78,.62,.44],
 [.48,.04,1,1.08,.82,.86,-.25],
 [.57,-.82,.57,1.38,.83,.66,.23],
 [.66,-.12,.99,1.20,.95,.79,-.26],
 [.77,-.89,.48,1.02,.92,.59,-.15],
 [.89,-.27,.96,1.36,1.16,.83,.31],
];
const VAULT=[
 // Stay behind the modelled room rather than occupying its functional floor.
 [-4.4,-2.0,.62,1.52,1.20,.95,-.22],
 [-3.1,-3.9,.53,1.65,1.32,1.22,.19],
 [-1.4,-5.1,.10,1.43,.93,.91,.05],
 [3.8,-3.3,.49,1.82,1.34,.83,.33],
 [4.6,-1.7,.98,1.48,1.16,.85,-.56],
 [4.9,1.9,.23,1.48,.93,.79,-.23],
 [-4.0,3.55,.09,1.32,.90,.77,.13],
];
export function buildM07CaveRockwork(T,scene,tube,curve,vault,ch,floor,{low=false,geology}={}){
 const positions=[],indices=[],colors=[],uv=[],pieces=[];
 const ray=new T.Raycaster(),up=new T.Vector3(0,1,0);
 tube.updateMatrixWorld(true);vault.updateMatrixWorld(true);
 function placed(shell,origin,dir,a,b,depth,twist,i,where,curveCenter=null){
  ray.set(origin,dir);
  const hit=ray.intersectObject(shell,false)[0];
  if(!hit)return;
  // Sink every perimeter vertex into the sampled shell, including its
  // irregularities. Higher rings are solid Blender volumes, not decals.
  let u=new T.Vector3().crossVectors(up,dir);
  if(u.lengthSq()<.025)u.set(1,0,0);
  u.normalize().applyAxisAngle(dir,twist);
  const v=new T.Vector3().crossVectors(dir,u).normalize(),inward=dir.clone().negate();
  // u/v must face the inward hemisphere to preserve the exported mesh winding.
  v.negate();
  const [verts,tris]=CAVE_ROCK_DATA[i%CAVE_ROCK_DATA.length],base=positions.length/3;
  let minY=Infinity,extent=0;
  for(let k=0;k<verts.length;k++){
   const [x,y,z]=verts[k];
   const offset=u.clone().multiplyScalar(x*a).addScaledVector(v,y*b);
   ray.set(origin.clone().add(offset),dir);
   const seat=ray.intersectObject(shell,false)[0]?.point??hit.point.clone().add(offset);
   const p=seat.clone().addScaledVector(inward,z*depth);
   // Lower shoulders cannot enter the walk lane. A rounded clamp at the
   // ceiling keeps the formation above player clearance everywhere.
   if(curveCenter&&p.y<floor+2.42){
    const c=curveCenter,dx=p.x-c.x,dz=p.z-c.z,dd=Math.hypot(dx,dz);
    if(Math.abs(dir.y)>.69)p.y=floor+2.42+(Math.max(-1,z)*.013+1.013)*.035;
    else if(dd>0&&dd<2.08){p.x=c.x+dx*2.08/dd;p.z=c.z+dz*2.08/dd;}
   }
   if(!curveCenter&&p.y<floor+2.43){
    const d=Math.hypot(p.x-ch.x,p.z-ch.z);
    if(d>0&&d<4.35){p.x=ch.x+(p.x-ch.x)*4.35/d;p.z=ch.z+(p.z-ch.z)*4.35/d;}
   }
   positions.push(...p.toArray());uv.push(p.x*.37+p.z*.43,p.y*.65);
   const bnd=caveRockBand(p.x,p.y-floor,p.z,.47+.19*Math.sin(i*3.1+k*.59));
   const variation=1.00+.06*Math.sin(p.y*8.6+p.z*.53);
   colors.push(bnd.r*variation,bnd.g*variation,bnd.b*variation);
   minY=Math.min(minY,p.y-floor);extent=Math.max(extent,z*depth);
  }
  for(const tri of tris)indices.push(...tri.map(k=>k+base));
  pieces.push({where,depth:extent,minY,triangles:tris.length,firstVertex:base,vertices:verts.length});
 }
 GALLERY.forEach(([t,side,rise,w,h,d,yaw],i)=>{
  const c=curve.getPointAt(t),tangent=curve.getTangentAt(t);
  const dir=new T.Vector3(-tangent.z*side,rise,tangent.x*side).normalize();
  placed(tube,c,dir,w,h,d*(low?.94:1),yaw,i,'galerie',c);
 });
 VAULT.forEach(([x,z,y,w,h,d,yaw],i)=>{
  const dir=new T.Vector3(x,y,z).normalize();
  placed(vault,new T.Vector3(ch.x,floor+1.32,ch.z),dir,w,h,d,yaw,i+1,'relais');
 });
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',positions,3],['color',colors,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
 const mat=new T.MeshStandardMaterial({name:'Schiste fracturé de la grotte',vertexColors:true,roughness:.88});
 geology?.bind(mat,{wet:true});
 const mesh=new T.Mesh(g,mat);mesh.name='Grotte · strates et dalles rocheuses sculptées';mesh.receiveShadow=true;scene.add(mesh);
 return {mesh,pieces,stats:{gallery:pieces.filter(p=>p.where==='galerie').length,vault:pieces.filter(p=>p.where==='relais').length,batches:1,triangles:indices.length/3}};
}
