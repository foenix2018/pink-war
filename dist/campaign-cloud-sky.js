// Equirectangular cloud bank baked once per view (one lightweight texture).
// Illumination follows the scene's key light. No probes, shadow work, animation
// or network access are needed for the sky, including on the mobile profile.
const TAU=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const sat=x=>Math.max(0,Math.min(1,x));
function smooth(a,b,n){const t=sat((n-a)/(b-a));return t*t*(3-2*t);}
const profile=(top,horizon,bottom,shade,light,crisp,cover,breaks,sunTint)=>Object.freeze({top,horizon,bottom,shade,light,crisp,cover,breaks,sunTint});
const P={
 0:profile(0x608cb9,0xc0c9d2,0x6a7280,0x7d8ca5,0xf2f1e8,1.34,.49,.55,.25),
 1:profile(0x5d7396,0xc8ab94,0x726772,0x656e87,0xead0b3,1.25,.39,.61,.41),
 2:profile(0x253750,0x6c828f,0x303743,0x344c64,0xa0b9c9,1.50,.50,.53,.18),
 3:profile(0x132033,0x626173,0x2d2f3c,0x263344,0x71829a,1.20,.57,.45,.16),
 4:profile(0x566879,0xafbac2,0x525d67,0x667687,0xc3cbd2,1.45,.64,.32,.13),
 5:profile(0x405e78,0xaabdc7,0x40535e,0x637c8e,0xc0ced9,1.52,.68,.38,.13),
 6:profile(0x53476b,0xc0997d,0x59494f,0x756075,0xf1c6a2,1.28,.43,.65,.43),
 7:profile(0x596f92,0xb6b8ad,0x515e58,0x7b8799,0xe3e1cf,1.30,.48,.54,.27),
 8:profile(0x181831,0x6b5b79,0x2a2338,0x332c47,0x7b739a,1.35,.46,.54,.22),
 9:profile(0x526581,0xc4aa95,0x626276,0x687588,0xf0d4b8,1.16,.41,.69,.36),
 10:profile(0x41456f,0xc69ba0,0x65576c,0x615773,0xe1b4bd,1.25,.49,.53,.41),
 11:profile(0x252a42,0x756479,0x423e53,0x33394c,0x9b839f,1.40,.70,.38,.20),
 12:profile(0x16243d,0x607492,0x263144,0x2d3852,0x8d9fbd,1.38,.49,.53,.23),
 13:profile(0x344665,0x9b919e,0x4e4b59,0x59637c,0xbcaeb8,1.45,.62,.44,.25),
 14:profile(0x30456a,0x8791a6,0x4a556d,0x566883,0xbebfd0,1.31,.43,.58,.23),
 15:profile(0x2f2c51,0xa37e9b,0x504760,0x605674,0xe2afbc,1.38,.59,.63,.40),
 16:profile(0x426073,0x9fafac,0x476367,0x596e7c,0xc6cdc0,1.53,.61,.46,.30),
 17:profile(0x656e79,0xb7bac2,0x64666c,0x7e8189,0xdddedf,1.53,.66,.33,.13),
 18:profile(0x4d718d,0xb1c3d1,0x52626d,0x6a7c92,0xe3e8ec,1.29,.50,.58,.24),
 19:profile(0x20182e,0x765468,0x403548,0x423348,0xa87289,1.37,.54,.58,.28),
 20:profile(0x2f3759,0xb190a2,0x534f63,0x626680,0xe5bac6,1.40,.59,.50,.32),
 arena:profile(0x252137,0x735165,0x332333,0x47374e,0xa5748b,1.27,.55,.49,.25),
 refuge:profile(0x567c9f,0xbdcbd4,0x657785,0x697f99,0xe5eef0,1.26,.46,.61,.26),
 epilogue:profile(0x627694,0xdbbca8,0x927c86,0x888499,0xffdbbb,1.31,.40,.65,.43),
};
export const CLOUD_PROFILES=Object.freeze(P);
const rgb=h=>[h>>16&255,h>>8&255,h&255];
function lattice(x,y,z,seed){
 let h=Math.imul(x,0x19bb53d3)^Math.imul(y,0x174fa4a7)^Math.imul(z,0x1b24712d)^seed;
 h=Math.imul(h^h>>>15,0x2c1b3c6d);h=Math.imul(h^h>>>12,0x297a2d39);
 return ((h^h>>>15)>>>0)/4294967295;
}
function noise(x,y,z,seed){
 const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);
 const u=smooth(0,1,x-X),v=smooth(0,1,y-Y),w=smooth(0,1,z-Z);
 const a=mix(lattice(X,Y,Z,seed),lattice(X+1,Y,Z,seed),u),b=mix(lattice(X,Y+1,Z,seed),lattice(X+1,Y+1,Z,seed),u);
 const c=mix(lattice(X,Y,Z+1,seed),lattice(X+1,Y,Z+1,seed),u),d=mix(lattice(X,Y+1,Z+1,seed),lattice(X+1,Y+1,Z+1,seed),u);
 return mix(mix(a,b,v),mix(c,d,v),w);
}
function density(x,y,z,s){
 return .55*noise(x,y,z,s)+.26*noise(2.13*x,2.13*y,2.13*z,s+91)+.13*noise(4.31*x,4.31*y,4.31*z,s+187)+.06*noise(8.67*x,8.67*y,8.67*z,s+211);
}
export function bakeCloudPanorama(id,{width=512,light=[-.50,.36,-.70],fog=null}={}){
 const q=P[id]||P[18],height=width>>1,pix=new Uint8Array(width*height*4);
 const seed=(typeof id==='number'?id:id==='epilogue'?29:id==='arena'?51:44)*81419+79261,
  zen=rgb(q.top),horizon=rgb(q.horizon),bottom=rgb(q.bottom),shade=rgb(q.shade),lit=rgb(q.light);
 if(fog!=null)rgb(fog).forEach((v,i)=>horizon[i]=mix(horizon[i],v,.27));
 const norm=Math.hypot(...light)||1,[lx,ly,lz]=light.map(c=>c/norm),key=rgb(q.light);
 const cs=Array.from({length:width},(_,x)=>Math.cos(((x+.5)/width-.5)*TAU));
 const sn=Array.from({length:width},(_,x)=>Math.sin(((x+.5)/width-.5)*TAU));
 for(let row=0;row<height;row++){
  const lat=((row+.5)/height-.5)*Math.PI,H=Math.sin(lat),R=Math.cos(lat),above=Math.max(0,H);
  const a=smooth(-.36,0,H),zenWeight=1-Math.exp(-above*3.1),silhouette=smooth(-.027,.12,H);
  for(let col=0;col<width;col++){
   const x=cs[col]*R,z=sn[col]*R;
   const dot=Math.max(0,x*lx+H*ly+z*lz);
   const fall=above>.01?Math.pow(dot,5.4)*q.sunTint:0;
   let cloud=0,edge=0;
   if(H>-.027){
    // Project separate cirrostratus veil and lower clouds on near-horizontal layers.
    // The soft denominator keeps the horizon continuous without noisy repetition.
    const project=1.36/(.23+above),nx=x*project*q.crisp,nz=z*project*.69,ny=H*.65;
    const d=density(nx,ny,nz,seed);
    const lip=.73-q.cover*.51;
    const main=smooth(lip-.034,lip+.142,d);
    const curl=noise(nx*1.7+.3,.83+H*1.3,nz*2.7+.8,seed+65);
    const high=smooth(.49,.81,noise(x*5.2,above*1.6,z*13,seed+7))*.32*(1-main)*q.breaks;
    const bulk=density(nx+lx*.13,ny+ly*.10,nz+lz*.13,seed);
    edge=sat(.46+2.7*(d-bulk)+.28*dot-.48*main+.21*curl);
    cloud=silhouette*(main*.96+high);
   }
   const i=(row*width+col)*4;
   for(let c=0;c<3;c++){
    const sky=mix(bottom[c],mix(horizon[c],zen[c],zenWeight),a);
    const litSky=mix(sky,key[c],fall*.76);
    const scattering=mix(shade[c],lit[c],edge);
    pix[i+c]=Math.round(mix(litSky,mix(scattering,horizon[c],(1-silhouette)*.55),cloud));
   }
   pix[i+3]=255;
  }
 }
 return {pixels:pix,width,height};
}
export function buildCampaignCloudSky(T,scene,id,{low=false,light=null,fog=null,surface=false}={}){
 const dir=light??[-.50,.36,-.70],fogHex=fog??scene.fog?.color?.getHex();
 const {pixels,width,height}=bakeCloudPanorama(id,{width:low?384:512,light:dir,fog:fogHex});
 const texture=new T.DataTexture(pixels,width,height,T.RGBAFormat);
 texture.name='Pink Wars · ciel nuageux / '+id;
 texture.mapping=surface?T.UVMapping:T.EquirectangularReflectionMapping;
 texture.colorSpace=T.SRGBColorSpace;
 texture.wrapS=T.RepeatWrapping;
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearFilter;texture.needsUpdate=true;
 return texture;
}
export function attachCloudFallback(T,scene,id,options={}){
 const texture=buildCampaignCloudSky(T,scene,id,options);
 scene.background=texture;
 return {texture,dispose(){if(scene.background===texture)scene.background=null;texture.dispose();}};
}

// Three.js's BackSide sphere reads azimuth mirrored versus the background map.
export function cloudDomeUV(geometry){
 const uv=geometry.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
 return geometry;
}
// Even when an analysis/drone camera has a short far distance the sky remains behind
// the whole view, drawn first, with no collisions or shadow contribution.
export function placeSkyDome(dome,camera){
 camera.getWorldPosition(dome.position);
 const radius=dome.geometry.parameters?.radius||1;
 dome.scale.setScalar(Math.min(1,camera.far*.82/radius));
}
