import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {createM13BioService} from './m13-bio-service.js';
export const BIO_MUR_261='mur-biolab-v261';
export const bioWallSignal261=done=>done?0x79dcb8:0xda84a8;
export function buildBrushed261(T,compact){
 const size=compact?128:256,data=new Uint8Array(size*size*4);
 const seed=(i,j)=>{const a=Math.sin(i*12.971+j*73.817)*43758.5453;return a-Math.floor(a);};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,i=(y*size+x)*4;
  const broad=7*Math.sin((u+v)*6.283)+5*Math.cos((2*u-v)*6.283);
  const stroke=seed(y,19)>.91?Math.max(0,Math.sin((u+seed(y,11))*6.283))*16:0;
  const c=Math.round(145+broad+12*(seed(y,46)-.5)+9*(seed(x,y)-.5)+stroke);
  data[i]=c;data[i+1]=c+3;data[i+2]=c+7;data[i+3]=255;
 }
 const t=new T.DataTexture(data,size,size);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
 t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;
 return t;
}
export function createM13BioMur261(T,parent,M,{compact,light,materialsReady,steelTexture,sky}){
 const root=new T.Group();root.name='N13 / Mur des cuves BIO-LAB';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m13/refit261/'+name+'.glb.gz?v=261',import.meta.url),castShadow:()=>false});
 let disposed=false,fallback=null,done=false,statusMat=null;
 const sources=[],key='mur des cuves';
 function setScanned(val){done=!!val;if(statusMat){statusMat.color.setHex(bioWallSignal261(done));statusMat.emissive.setHex(bioWallSignal261(done));}}
 const ready=Promise.all([kit.set(key,{standard:BIO_MUR_261,compact:BIO_MUR_261+'-compact',limit:135_000}),materialsReady]).then(async()=>{
  if(disposed)return false;
  const handle=kit.handle(key);
  if(!handle?.root){fallback=createM13BioService(T,root,M);await fallback.ready;return false;}
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   m.side=T.DoubleSide;
   const lamp=/Opaline/.test(m.name),status=/Voyant/.test(m.name),panel=/Beton/.test(m.name),screen=/Ecran/.test(m.name);
   if(/Vitre/.test(m.name)){
    m.transparent=true;m.opacity=.31;m.depthWrite=false;m.roughness=.21;m.metalness=.19;
    const bg=sky?.();if(bg?.isTexture){m.envMap=bg;m.envMapIntensity=.55;}
    o.renderOrder=3;m.needsUpdate=true;return;
   }
   m.roughnessMap=null;
   if(lamp){m.emissive.setHex(0xe4f0ff);m.emissiveIntensity=.9;m.roughness=.42;}
   else if(status){m.emissiveIntensity=.66;statusMat=m;}
   else{
    m.map=steelTexture;m.emissiveMap=steelTexture;m.roughness=screen?.65:.78;
    if(screen){m.color.setHex(0x415462);m.emissive.setHex(0x3d5d70);m.emissiveIntensity=.33;}
    else if(panel){m.color.setHex(0x829396);m.emissive.setHex(0x899398);m.emissiveIntensity=.32;}
    else if(/Graphite/.test(m.name)){m.color.setHex(0x4d6373);m.emissive.setHex(0x637681);m.emissiveIntensity=.31;}
    else{m.color.setHex(0x758a9d);m.emissive.setHex(0x8195a3);m.emissiveIntensity=.29;}
   }
   m.needsUpdate=true;
  });
  setScanned(done);
  for(const [x,c] of [[27,0xd3eaff],[53,0xffd9be]]){const l=light(x,12.725,20.55,c,78,13);l.bio260=true;sources.push(l);}
  return true;
 });
 return {ready,setScanned,stats:()=>({...kit.stats()[key],mode:fallback?fallback.stats().mode:'blender',fallback:!!fallback,emitters:sources.length,scan:done?'validé':'en attente'}),dispose(){
  disposed=true;for(const s of sources)s.intensity=0;fallback?.dispose();kit.dispose();root.removeFromParent();
 }};
}
