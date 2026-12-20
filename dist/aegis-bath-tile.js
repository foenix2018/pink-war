// One re-usable ceramic atlas. At one UV repeat per 1.16 m it reads as
// 58 cm porcelain squares. Joints and bevels are in the texture, not meshes.
const maps=new WeakMap();
export const BATH_TILE_METRES=1.16;
export function bathSleepZone(p){
 if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z))return false;
 const y=p.elevation??0;
 if(Math.abs(y+4.6)<.5)return p.x>=-12.73&&p.x<=-3.47&&p.z>=-4.78&&p.z<=4.62;
 return Math.abs(y)<.5&&p.x>=-8.20&&p.x<=-4.55&&p.z>=-11.35&&p.z<=4.45;
}
export function bathTileAtlas(T,low=false){
 let a=maps.get(T);
 if(!a){
  const n=256,d=new Uint8Array(n*n*4),g=new Uint8Array(n*n*4);
  const height=(x,y)=>Math.min(1,Math.min(x&127,y&127,127-(x&127),127-(y&127))*.24);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const h=height(x,y),tile=(x>>7)+2*(y>>7),fleck=((x*29^y*31^Math.imul(x,y)*17)&31)-15;
   const stone=4*Math.sin(x*.078+y*.035)*Math.cos(y*.11)+3*Math.cos((y-x)*.08);
   const v=h<.4?87+fleck*.32:155+tile*3+stone+fleck*.49+(h<.97?9:0);
   const i=(y*n+x)*4;d.set([v-5,v+2,v+5,255],i);
   const nx=(height(x-1,y)-height(x+1,y))*.72,ny=(height(x,y-1)-height(x,y+1))*.72;
   const inv=1/Math.hypot(nx,ny,1);g.set([128+nx*inv*127,128+ny*inv*127,128+inv*127,255],i);
  }
  const texture=(data,srgb)=>{
   const m=new T.DataTexture(data,n,n);m.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
   m.wrapS=m.wrapT=T.RepeatWrapping;m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;m.generateMipmaps=true;m.anisotropy=4;m.needsUpdate=true;
   return m;
  };
  a={map:texture(d,true),normalMap:texture(g,false)};maps.set(T,a);
 }
 return low?{map:a.map}:a;
}
