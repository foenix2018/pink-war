import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {merge} from './geo.js';
import {finishMaterial} from './aegis-material-finishes.js';

export const CLINIC_BYTES=453232;
export const CLINIC_MODELS=Object.freeze(['clinic-bed','clinic-cabinet','clinic-curtain','clinic-sink']);
export function loadAegisClinicKit(read){
 return loadAegisAssemblyKit({
  url:new URL('./assets/aegis-blender/clinique.glb.gz',import.meta.url),
  size:CLINIC_BYTES,names:CLINIC_MODELS,finishes:['Graphite','Steel','Blanket','Mattress','Linen','Enamel']
 },read);
}
const BED_BAYS=[14.2,18.5,22.8];
const contour=(T,loops,options)=>{
 const [outer,...holes]=loops;
 const path=(p,pts)=>{p.moveTo(...pts[0]);for(const at of pts.slice(1))p.lineTo(...at);p.closePath();return p;};
 const shape=path(new T.Shape(),outer);
 for(const points of holes)shape.holes.push(path(new T.Path(),points));
 return new T.ExtrudeGeometry(shape,options);
};
function reshapeClinic(T,mounted,result,{dark,satin,curtain,steel,partitions,low}){
 const options={depth:.039,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:1,curveSegments:2,steps:1};
 const panel=contour(T,[[[-.416,.509],[-.396,.736],[-.35,.785],[.35,.785],[.396,.736],[.416,.509],[.331,.456],[-.331,.456]],
  [[-.166,.724],[-.147,.743],[.147,.743],[.166,.724],[.166,.695],[.147,.678],[-.147,.678],[-.166,.695]]],options);
 const insert=contour(T,[[[-.256,.552],[-.25,.601],[-.216,.626],[.216,.626],[.25,.601],[.256,.552],[.218,.524],[-.218,.524]]],
  {...options,depth:.010,bevelSize:.009,bevelThickness:.005});
 const crown=contour(T,[[[-.378,2.035],[-.348,2.082],[.348,2.082],[.378,2.035],[.378,2.016],[-.378,2.016]]],
   {...options,depth:.69,bevelSize:.012,bevelThickness:.012});
 const additions=new Map([
  [dark,BED_BAYS.map(x=>panel.clone().translate(x,0,-8.8+1.079))],
  [satin,BED_BAYS.map(x=>insert.clone().translate(x,0,-8.8+1.130))],
  [steel,[-1.572,-.786,0,.786,1.572].map(x=>crown.clone().translate(x,0,-.344).rotateY(-Math.PI/2).translate(25.7,0,-7.6))],
  [curtain,partitions.slice(0,2).map(p=>clinicDrapery(T,p,low))]
 ]);
 panel.dispose();insert.dispose();crown.dispose();
 let triangles=0,replaced=0;
 for(const mesh of mounted.children){
  if(!mesh.isMesh||!additions.has(mesh.material))continue;
  const old=mesh.geometry,positions=old.attributes.position,normals=old.attributes.normal,map=old.attributes.uv;
  const pos=[],nrm=[],uv=[];
  const oldFace=(x,y,z)=>mesh.material===dark
    ? y>.43&&y<.69&&Math.abs(z-(-8.8+1.126))<.043&&BED_BAYS.some(b=>Math.abs(x-b)<.425)
    : mesh.material===satin
    ? y>.51&&y<.64&&Math.abs(z-(-8.8+1.168))<.026&&BED_BAYS.some(b=>Math.abs(x-b)<.23)
    : mesh.material===steel
    ? y>2.038&&x>25.28&&x<26.12&&Math.abs(z+7.6)<2.005
    : y>.15&&y<1.69&&partitions.slice(0,2).some(p=>Math.abs(x-p.x)<.027&&Math.abs(z-p.z)<.694);
  for(let i=0;i<positions.count;i+=3){
   // Static coordinates and original materials identify just the replaced components.
   if([i,i+1,i+2].every(j=>oldFace(positions.getX(j),positions.getY(j),positions.getZ(j)))){replaced++;continue;}
   for(let j=i;j<i+3;j++){pos.push(positions.getX(j),positions.getY(j),positions.getZ(j));nrm.push(normals.getX(j),normals.getY(j),normals.getZ(j));uv.push(map.getX(j),map.getY(j));}
  }
  const remaining=new T.BufferGeometry();
  remaining.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  remaining.setAttribute('normal',new T.Float32BufferAttribute(nrm,3));
  remaining.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  mesh.geometry=merge([remaining,...additions.get(mesh.material)]);
  mesh.geometry.computeBoundingSphere();triangles+=(mesh.geometry.attributes.position.count-old.attributes.position.count)/3;
  result.geometries[result.geometries.indexOf(old)]=mesh.geometry;
  old.dispose();remaining.dispose();
 }
 for(const list of additions.values())for(const g of list)g.dispose();
 return {triangles,replaced};
}
export function clinicDrapery(T,p,low){
 const rows=low?3:5,columns=low?22:34,geometry=new T.PlaneGeometry(1,1,columns,rows);
 const positions=geometry.attributes.position;
 for(let v=0;v<=rows;v++)for(let u=0;u<=columns;u++){
  const t=u/columns,h=v/rows,z=(t-.5)*1.383;
  const wave=Math.sin(t*Math.PI*20+.35),fold=(.017+.023*h)*wave+.004*Math.sin(t*46+2*h);
  const scallop=.034*Math.sin(t*11+.45)**2+.013*Math.sin(t*44);
  positions.setXYZ(v*(columns+1)+u,p.x+fold,1.678-h*(1.495-scallop),p.z+z);
 }
 geometry.computeVertexNormals();
 const flat=geometry.toNonIndexed();geometry.dispose();return flat;
}
export function compactClinicFootboard(T){
 const shell=contour(T,[[[-.416,.455],[-.385,.634],[-.339,.689],[.339,.689],[.385,.634],[.416,.455],[.323,.408],[-.323,.408]],
 [[-.143,.653],[.143,.653],[.153,.640],[.153,.613],[-.153,.613],[-.153,.640]]],
 {depth:.037,bevelEnabled:true,bevelSize:.011,bevelThickness:.011,bevelSegments:1,curveSegments:2,steps:1});
 return shell;
}
export function attachAegisClinic(T,root,kit,materials,{low=false,finishes,partitions=[]}={}){
 const mounted=new T.Group();mounted.name='Clinique AEGIS / mobilier Blender';root.add(mounted);
 const owns=[];
 function mat(color,roughness,metalness=0,more={}){
  const m=new T.MeshStandardMaterial({color,roughness,metalness,...more});owns.push(m);return m;
 }
 const curtain=mat(0x57867e,.92,0,{side:T.DoubleSide});
 curtain.map=materials.get('Tissu neutre')?.map??null;
 const porcelain=finishMaterial(mat(0xb9c9c4,.44,.12),finishes,'enamel');
 const satin=finishMaterial(mat(0xd0d8c8,.35,.19),finishes,'enamel');
 const memory=materials.get('Tissu neutre')||mat(0xb3b6aa,.95);
 const dark=materials.get('Cadres anthracite')||mat(0x2d3b3d,.6,.16);
 const steel=materials.get('Métal brossé')||mat(0x68797b,.48,.54);
 const point=(name,x,z,yaw=0)=>{const a=new T.Group();a.position.set(x,0,z);a.rotation.y=yaw;mounted.add(a);return [name,a];};
 const placements=[
  ...BED_BAYS.map(x=>point('clinic-bed',x,-8.8)),
  point('clinic-cabinet',25.7,-7.6,-Math.PI/2),
  ...partitions.slice(0,2).map(p=>point('clinic-curtain',p.x,p.z)),
  point('clinic-sink',partitions[2].x,partitions[2].z)
 ];
 try{
  const result=kit.mount(T,mounted,placements,{Graphite:dark,Steel:steel,Blanket:curtain,Mattress:memory,Linen:satin,Enamel:porcelain},{low});
  const shapes=reshapeClinic(T,mounted,result,{dark,satin,curtain,steel,partitions,low});
  return {stats:()=>({assemblies:result.assemblies,batches:result.batches,triangles:result.triangles+shapes.triangles,originalTriangles:result.triangles,reshapedFaces:shapes.replaced}),dispose(){mounted.removeFromParent();for(const g of result.geometries)g.dispose();for(const m of owns)m.dispose();}};
 }catch(error){mounted.removeFromParent();for(const m of owns)m.dispose();throw error;}
 finally{for(const [,anchor] of placements)anchor.removeFromParent();}
}
