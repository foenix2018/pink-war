import {createM07WoodPhoto} from './m07-hf-materials.js?v=1';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

export function m07MillDriveDatum(mill,height){
 const y=height(mill.x-7,mill.z)+2,z=mill.z+1;
 return {x:mill.x-6.44,y,z,wheelX:mill.x-7.4,wheelTip:mill.x-7.4+1.17};
}
export function m07MillDriveColliders(mill,height){
 const o=m07MillDriveDatum(mill,height);
 return [
  {id:'m07-palier',x:o.x+1.33,z:o.z,hx:.62,hz:.66,top:o.y+.42},
  {id:'m07-meule',x:o.x+2.25,z:o.z,hx:.77,hz:.75,top:o.y+.05},
 ].map(p=>{
  const y=height(p.x,p.z)-.04;
  return {...p,y,height:p.top-y,yaw:0,kind:'transmission du moulin',surface:'wood',navPad:.17,shadowTerrain:true};
 });
}
export function m07MillDriveApron(x,z){
 return x>=6.52&&x<=9.02&&z>=-28.17&&z<=-26.00;
}
function makeApron(T,at,ground){
 const pavement=new T.MeshStandardMaterial({name:'Atelier · pierre usée sous la meule',color:0x9a9585,roughness:.96});
 const p=new Float32Array(2*9*8*3),uv=new Float32Array(2*9*8*2),idx=[];
 const rng=(i,j)=>Math.sin(i*17.53+j*12.61);
 for(let half=0;half<2;half++)for(let row=0;row<9;row++)for(let j=0;j<8;j++){
  const i=half*72+row*8+j,x=6.54+(half*1.25)+j*1.21/7+.057*rng(row,half),z=-28.18+row*(2.18/8)+.051*rng(j,half);
  p.set([x,ground(x,z)+.027,z],i*3);uv.set([x*.49,z*.48],i*2);
  if(row&&j)idx.push(i-9,i-1,i-8,i-8,i-1,i);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));
 g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const slab=new T.Mesh(g,pavement);slab.name='Moulin · lit de grès au sol de la transmission';slab.receiveShadow=true;at.add(slab);
 return pavement;
}
export function mountM07MillDrive(T,scene,mill,height,{loader=new GLTFLoader(),low=false}={}){
 const datum=m07MillDriveDatum(mill,height),root=new T.Group();
 root.name='Moulin · transmission ancienne derrière la roue';
 root.position.set(datum.x,datum.y,datum.z);scene.add(root);
 const tl=new T.TextureLoader();
 const slate=tl.load('./assets/m07-ford-slate/schiste-roule.webp');
 slate.colorSpace=T.SRGBColorSpace;slate.wrapS=slate.wrapT=T.RepeatWrapping;
 const oakPhoto=createM07WoodPhoto(T,tl,{low});
 const pad=makeApron(T,scene,height);pad.map=slate;pad.needsUpdate=true;
 function dress(o,n){
  const g=o.geometry,pp=g.attributes.position,uv=new Float32Array(pp.count*2),q=new T.Vector3(),side=new T.Vector3();
  for(let i=0;i<pp.count;i++){
   q.fromBufferAttribute(pp,i).applyMatrix4(o.matrixWorld);
   side.fromBufferAttribute(g.attributes.normal,i).transformDirection(o.matrixWorld);
   if(n.includes('Chêne')){
    const u=q.y*.24+q.x*.34+q.z*.24,v=Math.abs(side.y)>.65?q.x*.81+q.z*.51:q.z*.78+q.x*.44;
    uv.set([u,v],i*2);
   }else{
    const top=Math.abs(side.y)>.64;
    uv.set([(.27+(top?q.x:q.z)*.114)%1,(.29+(top?q.z:q.y)*.129)%1],i*2);
   }
  }
  g.setAttribute('uv',new T.BufferAttribute(uv,2));
  if(n.includes('Chêne')){oakPhoto.bind(o.material);o.material.color.multiplyScalar(2.5);}
  else {o.material.map=slate;o.material.color.multiplyScalar(1.33);}
  o.material.needsUpdate=true;
 }
 const wood=oakPhoto.bind(new T.MeshStandardMaterial({name:'Chêne sombre',roughness:.92,color:0x584336}));
 const batches=[
  new T.CylinderGeometry(.132,.132,2.095,10).rotateZ(Math.PI/2).translate(1.09,0,0),
  new T.CylinderGeometry(.89,.89,.175,18).rotateZ(Math.PI/2).translate(1.48,0,0),
  new T.CylinderGeometry(.31,.38,.32,10).translate(2.24,-.93,0),
  new T.CylinderGeometry(.61,.65,.25,18).translate(2.24,-.27,0),
 ];
 for(const x of [.69,1.92])batches.push(new T.BoxGeometry(.37,1.46,.51).translate(x,-.81,0));
 for(const side of [-1,1])for(const x of [1.71,2.77])batches.push(new T.BoxGeometry(.20,1.08,.22).translate(x,-.984,side*.61));
 const skeleton=new T.Mesh(mergeGeometries(batches),wood);
 for(const q of batches)q.dispose();
 skeleton.receiveShadow=true;root.add(skeleton);
 let loaded=false,triangles=0,materials=0;
 const ready=new Promise(resolve=>{
  let settled=false;const complete=(ok)=>{if(settled)return;settled=true;clearTimeout(timer);resolve(ok);};
  const timer=setTimeout(()=>complete(false),6500);
  loader.load('./assets/m07-moulin/transmission-ancienne.glb',asset=>{
   asset.scene.updateMatrixWorld(true);
   asset.scene.traverse(o=>{
    if(!o.isMesh)return;
    const name=o.material.name;
    if(name.includes('Chêne')||name.includes('Grès')||name.includes('chaux'))dress(o,name);
    const g=o.geometry;triangles+=(g.index?.count??g.attributes.position.count)/3;
    o.receiveShadow=true;materials++;
   });
   if(materials){
    root.add(asset.scene);root.remove(skeleton);skeleton.geometry.dispose();oakPhoto.unbind(wood);wood.dispose();loaded=true;
   }
   complete(loaded);
  },undefined,()=>complete(false));
 });
 return {root,datum,ready,disposePhoto:()=>oakPhoto.dispose(),stats:()=>({blender:loaded,triangles,materials})};
}
