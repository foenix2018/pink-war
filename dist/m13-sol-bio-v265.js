import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const BIO_FLOOR_265=Object.freeze({x1:18,x2:62,z1:19,z2:49,y:8});
export function createQuartz265(T,compact){
 const N=compact?128:256,data=new Uint8Array(N*N*4);
 const rand=(x,y)=>{const a=Math.sin(x*12.971+y*73.817)*43758.5453;return a-Math.floor(a);};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x/N,v=y/N,n=rand(x,y),m=rand(x+7,y-12);
  const a=20*Math.sin((u+2*v)*6.283)+11*Math.cos((2*u-v)*6.283)+6*Math.sin((3*u+v)*6.283);
  const c=Math.min(232,Math.max(92,Math.round(174+a*.38+(n-.5)*35+(m>.975?23:m<.025?-21:0))));
  const i=4*(y*N+x);data[i]=c;data[i+1]=c+1;data[i+2]=c+3;data[i+3]=255;
 }
 const t=new T.DataTexture(data,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;
 t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;
 return t;
}
export function createM13BioFloor265(T,parent,M,{compact,materialsReady,steelTexture,legacy}){
 const root=new T.Group();root.name='N13 / Calepinage du BIO-LAB';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m13/refit265/'+name+'.glb.gz?v=265',import.meta.url),castShadow:()=>false});
 let disposed=false,fallback=false,quartz;
 const key='sol BIO-LAB';
 const ready=Promise.all([kit.set(key,{standard:'sol-biolab-v265',compact:'sol-biolab-v265-compact',limit:94_000}),materialsReady]).then(()=>{
  if(disposed)return false;
  const handle=kit.handle(key);
  if(!handle?.root){fallback=true;legacy();return false;}
  quartz=createQuartz265(T,compact);
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   const joint=/Joints/.test(m.name),metal=/acier|zinc/i.test(m.name),lane=/Couloir/.test(m.name),accent=/Repere/.test(m.name);
   m.side=T.DoubleSide;m.map=metal?steelTexture:quartz;m.emissiveMap=m.map;
   m.normalMap=(metal?M.steel:M.concrete).normalMap;m.normalScale?.set(metal?.19:.31,metal?.19:.31);
   m.roughnessMap=null;m.roughness=lane?.88:metal?.75:.91;
   m.color.setHex(joint?0x4c565d:lane?0x8996a2:accent?0xb7c9bd:metal?0xa9b8bf:0xa8afb4);
   m.emissive.setHex(joint?0x404d55:lane?0x7d8b98:accent?0x9aac9f:metal?0x9dabb5:0x9ba5a9);
   m.emissiveIntensity=joint?.17:lane?.27:.22;
   m.needsUpdate=true;
  });
  return true;
 });
 return {ready,stats:()=>({...kit.stats()[key],fallback,meters2:1320}),dispose(){
  disposed=true;kit.dispose();quartz?.dispose();root.removeFromParent();
 }};
}
