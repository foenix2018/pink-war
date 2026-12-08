import {loadM01ArchivesModel} from './m01-archives-model.js';
import {M02_FRONTAGES,M02_FRONTAGE_PROJECTION,M02_FRONTAGE_WIDTH,m02FrontageMount} from './m02-frontages-plan.js';

const url=new URL('./assets/m02-rue-devantures.glb.gz?v=n02-rue-1',import.meta.url);
export function createM02Frontages(T,parent,M,{low=false,load=()=>loadM01ArchivesModel(url)}={}){
 const mounted=[];let state='idle',triangles=0,meshes=0;
 const cube=new T.BoxGeometry();
 function attach(spec,front){
  const at=m02FrontageMount(spec,front);
  const pivot=new T.Group();pivot.position.set(at.x,0,at.z);pivot.rotation.y=at.yaw;
  pivot.name='Bas-Niveaux / '+spec.label;parent.add(pivot);
  const fallback=new T.Group();pivot.add(fallback);
  const p=(m,size,pos)=>{const a=new T.Mesh(cube,m);a.scale.set(...size);a.position.set(...pos);fallback.add(a);};
  p(M.dark,[2.08,2.52,.045],[0,1.52,.03]);
  const frame=spec.model==='Workshop'?M.rust:spec.model==='Pharmacy'?M.wall:M.iron;
  for(const x of [-1.04,1.04])p(frame,[.13,2.68,.17],[x,1.51,-.015]);
  p(frame,[2.18,.29,.135],[0,2.755,-.08]);
  p(M.iron,[2.18,.12,.24],[0,.197,-.037]);
  if(typeof document!=='undefined'){
   const canvas=document.createElement('canvas');canvas.width=192;canvas.height=28;
   const ctx=canvas.getContext('2d');ctx.clearRect(0,0,192,28);
   ctx.font='bold 22px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle=spec.model==='Workshop'?'#f4dbab':'#e7ebd8';ctx.fillText(spec.label,96,15,183);
   // One small, weathered transfer per business. No emissive light or network texture.
   ctx.globalCompositeOperation='destination-out';
   for(let i=0;i<31;i++)ctx.fillRect((i*41)%193,(i*17)%28,i%4+1,1);
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
   const label=new T.Mesh(new T.PlaneGeometry(1.71,.25),new T.MeshStandardMaterial({map:tex,color:0xe6e1d3,transparent:true,alphaTest:.3,roughness:.89,polygonOffset:true,polygonOffsetFactor:-1}));
   label.position.set(0,2.754,-.15);label.rotation.y=Math.PI;pivot.add(label);
  }
  mounted.push({spec,pivot,fallback});
  // Only the shallow outward face beyond the existing building hull is solid.
  return {x:front-spec.side*M02_FRONTAGE_PROJECTION*.5,z:at.z,hx:M02_FRONTAGE_PROJECTION*.5,hz:M02_FRONTAGE_WIDTH*.5,y:0,height:2.99,kind:'street-frontage',surface:'metal'};
 }
 return {
  attach,
  update(player){
   if(state!=='idle'||!player||!mounted.some(({pivot})=>Math.hypot(player.x-pivot.position.x,player.z-pivot.position.z)<26))return;
   state='loading';
   Promise.resolve().then(load).then(scene=>{
    scene.updateMatrixWorld(true);
    let tris=0,draws=0;
    const pending=mounted.map(({spec,pivot,fallback})=>{
     const node=scene.getObjectByName(spec.model);if(!node)throw Error('Devanture incomplète : '+spec.model);
     const model=new T.Group();model.name=spec.model;
     node.traverse(m=>{
      if(!m.isMesh)return;
      if(!m.geometry.hasAttribute('color')||Array.isArray(m.material))throw Error('Matériau de devanture invalide');
      const mesh=new T.Mesh(m.geometry,m.material);
      mesh.matrix.copy(m.matrixWorld);mesh.matrixAutoUpdate=false;
      mesh.receiveShadow=true;mesh.castShadow=!low;model.add(mesh);
      tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;draws++;
     });
     return {pivot,fallback,model};
    });
    if(!parent.parent||tris<1||tris>4200||draws>9||pending.length!==M02_FRONTAGES.length)throw Error('Budget des devantures dépassé');
    for(const {pivot,fallback,model} of pending){pivot.add(model);fallback.visible=false;}
    triangles=tris;meshes=draws;state='ready';
   }).catch(()=>{state='fallback';});
  },
  stats:()=>({state,sites:mounted.length,triangles,meshes}),
 };
}
