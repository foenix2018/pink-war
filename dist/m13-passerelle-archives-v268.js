import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const ARCHIVES_BRIDGE_268=Object.freeze({x1:-15,x2:13,z1:8.5,z2:15.5});
export function isBridgeRailDetail268(p){
 const B=ARCHIVES_BRIDGE_268;
 return p.kind==='beam'&&p.g==='cyl'&&p.a[0]===p.b[0]&&p.a[2]===p.b[2]&&
  p.a[0]>B.x1&&p.a[0]<B.x2&&(p.a[2]===B.z1||p.a[2]===B.z2);
}
export function archiveSteelMap268(T){
 const N=128,bytes=new Uint8Array(N*N*4);let seed=268;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let v=0;v<N;v++)for(let u=0;u<N;u++){
  const i=(v*N+u)*4;const a=2*Math.PI*u/N,b=2*Math.PI*v/N;
  const g=Math.round(131+5*Math.sin(3*a+2*b)+4*Math.cos(a-4*b)+5*Math.sin(2*a-b)+8*(rnd()-.5)+4*(rnd()-.5));
  bytes.set([g,g,g,255],i);
 }
 const t=new T.DataTexture(bytes,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 return t;
}
export function archiveDeckUV269(x,z){
 const b=ARCHIVES_BRIDGE_268;return [(x-b.x1)/(b.x2-b.x1),(z-b.z1)/(b.z2-b.z1)];
}
export function createArchivesBridge268(T,parent,M,{compact,light,legacy,viaduc}){
 const root=new T.Group();root.name='N13 / Passerelle des archives';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m13/refit268/'+name+'.glb.gz?v=268',import.meta.url),castShadow:()=>false});
 let disposed=false,fallback=false;
 const texture=archiveSteelMap268(T);
 let deckTex=null,deckNormal=null;
 const sources=[],key='passerelle des archives';
 const ready=Promise.all([kit.set(key,{standard:'standard',compact:'compact',limit:105000}),viaduc.ready,
  new T.TextureLoader().loadAsync(new URL('./assets/m13/refit269/acier-antiderapant'+(compact?'-compact':'')+'.webp?v=269b',import.meta.url).href).catch(()=>null)
 ]).then(([, ,t])=>{
  if(disposed){t?.dispose();return false;}
  deckTex=t;
  const h=kit.handle(key);
  if(!h?.root){fallback=true;legacy(root,ARCHIVES_BRIDGE_268);return false;}
  if(deckTex){
   deckTex.colorSpace=T.SRGBColorSpace;deckTex.anisotropy=compact?2:4;
   deckNormal=M.wornFloor.normalMap?.clone();
   if(deckNormal){deckNormal.repeat.set(28/1.65,7/1.65);deckNormal.anisotropy=compact?2:4;deckNormal.needsUpdate=true;}
  }
  h.root.traverse(o=>{
   if(!o.isMesh)return;
   o.userData.noWorldShadow=true;const m=o.material;m.side=T.DoubleSide;
   if(/Opaline/.test(m.name)){
    m.emissiveIntensity=.9;
   }else if(deckTex&&/grenaill/.test(m.name)){
    const pos=o.geometry.attributes.position,uv=o.geometry.attributes.uv;
    for(let i=0;i<pos.count;i++)uv.setXY(i,...archiveDeckUV269(pos.getX(i),pos.getZ(i)));
    uv.needsUpdate=true;m.map=deckTex;
    m.color.setHex(0xc3c7c9);m.metalness=.29;m.roughness=.68;
    m.normalMap=deckNormal;m.normalScale?.set(.30,.27);m.roughnessMap=null;
    m.emissiveMap=null;m.emissive.setHex(0x9ca9b9);m.emissiveIntensity=.076;
   }else{
    m.map=texture;m.emissiveMap=m.map;
    m.emissive.setHex(0x9ca9b9);m.emissiveIntensity=/Graphite/.test(m.name)?.08:.27;
    m.normalMap=/grenaill/.test(m.name)?M.wornFloor.normalMap:M.steel.normalMap;m.normalScale?.set(.18,.16);m.roughnessMap=null;
    m.color.setHex(/grenaill/.test(m.name)?0x8c969d:/Graphite/.test(m.name)?0x555f6a:0xbac7cd);
   }
   m.needsUpdate=true;
  });
  for(const x of [-10.65,7.65])for(const z of [8.78,15.22]){
   sources.push(light(x,8.35,z,0xffd0a6,compact?11:14,6.6));
  }
  return true;
 });
 return {ready,stats:()=>({...kit.stats()[key],fallback,patina:!!deckTex&&!fallback,emitters:sources.length}),dispose(){
  disposed=true;for(const l of sources)l.intensity=0;kit.dispose();texture.dispose();deckTex?.dispose();deckNormal?.dispose();
  if(fallback)root.traverse(o=>{if(o.isMesh)o.geometry.dispose();});root.removeFromParent();
 }};
}
