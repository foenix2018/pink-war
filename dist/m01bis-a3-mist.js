const TAU=Math.PI*2;
const saturate=n=>Math.min(1,Math.max(0,n));
const smooth=(a,b,x)=>{const u=saturate((x-a)/(b-a));return u*u*(3-2*u);};
export const MIST_ORIGIN=Object.freeze({x:105.2,z:-91.1,base:-37,top:21});
export const MIST_SHELLS=Object.freeze([
 Object.freeze({rx:28.2,rz:14.5,crest:.7,depth:13.8,strength:.89}),
 Object.freeze({rx:44.5,rz:25.8,crest:4.7,depth:17.3,strength:.88}),
 Object.freeze({rx:78.5,rz:41.5,crest:8.4,depth:19.2,strength:.98})
]);
export const MIST_FOG=Object.freeze({color:0x9ba4ad,density:.032});
function zoneFog(x,z){
 return smooth(83.4,91.2,x)*(1-smooth(125.5,133.7,x))*smooth(-110.5,-100.8,z)*(1-smooth(-79.1,-74.7,z));
}
export function a3MistStrength(x,z){
 const route=(1-smooth(1.30,2.75,Math.abs(x-118.55)))*smooth(-86.72,-83.35,z);
 return zoneFog(x,z)*(1-route);
}
export function a3MistDensity(y,u,i){
 const {crest,depth,strength}=MIST_SHELLS[i],a=u*TAU;
 const layer=crest+1.77*Math.sin(3*a+i*.84)+.93*Math.sin(8*a-i*1.1)+.52*Math.cos(13*a+i*1.8);
 const n=.89+.067*Math.sin(5*a+y*.36+i)+.044*Math.cos(11*a-y*.29+i*2);
 return saturate(strength*n*(1-smooth(layer-depth*.66,layer+depth*.46,y)));
}
function makeTexture(T,i,low){
 const w=low?128:256,h=low?64:112,data=new Uint8Array(w*h*4);
 for(let v=0;v<h;v++)for(let u=0;u<w;u++){
  const t=u/w,y=MIST_ORIGIN.base+(MIST_ORIGIN.top-MIST_ORIGIN.base)*v/(h-1),k=(v*w+u)*4;
  const warm=.5+.5*Math.cos(t*TAU-.65),fine=.6*Math.sin(t*TAU*13+y*.86+i);
  const relief=10*smooth(-14,12,y)+i*4.2;
  data[k]=Math.round(144+warm*26+relief+fine);
  data[k+1]=Math.round(151+warm*20+relief+fine);
  data[k+2]=Math.round(164+warm*9+relief+fine);
  data[k+3]=Math.round(a3MistDensity(y,t,i)*255);
 }
 const t=new T.DataTexture(data,w,h,T.RGBAFormat,T.UnsignedByteType);
 t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;
 t.generateMipmaps=false;t.needsUpdate=true;return t;
}
const VALLEY_BOUNDS=Object.freeze({x:72,z:-120,w:91,d:68});
const rampY=x=>.018+4.782*saturate((x-86.4)/20);
export function a3LowMistDensity(x,z,i){
 const terrace=smooth(103.2,107.8,x);
 const north=-93.68-5.0*terrace,south=-90.94+5.0*terrace;
 const cross=Math.max(north-z,z-south,0);
 if(cross===0)return 0;
 const edgeOffset=.36*Math.sin(x*.71+z*.22+i)+.24*Math.cos(z*.67+i*2);
 const outer=smooth(.29,7.40,cross+edgeOffset)
  *smooth(VALLEY_BOUNDS.x,VALLEY_BOUNDS.x+9,x)
  *(1-smooth(VALLEY_BOUNDS.x+VALLEY_BOUNDS.w-18,VALLEY_BOUNDS.x+VALLEY_BOUNDS.w,x))
  *smooth(VALLEY_BOUNDS.z,VALLEY_BOUNDS.z+9,z)
  *(1-smooth(VALLEY_BOUNDS.z+VALLEY_BOUNDS.d-10,VALLEY_BOUNDS.z+VALLEY_BOUNDS.d,z));
 const corridorWidth=1.75+8.50*smooth(-78.4,-69.1,z);
 const corridor=smooth(corridorWidth,corridorWidth+3.35,Math.abs(x-118.55));
 const descent=smooth(-86.91,-84.97,z)*(1-smooth(-60.5,-56.4,z));
 return (i===0?.73:.79)*outer*(1-descent*(1-corridor));
}
function makeValleyBank(T,i,low){
 const {x,z,w,d}=VALLEY_BOUNDS,nu=low?128:256,nv=low?96:160,pix=new Uint8Array(nu*nv*4);
 for(let v=0;v<nv;v++)for(let u=0;u<nu;u++){
  const X=x+w*u/(nu-1),Z=z+d*v/(nv-1),k=4*(u+nu*v);
  const c=Math.sin(X*.98+Z*.38+i*2)*2.1+Math.cos(X*.23-Z*.69)*2.7;
  pix[k]=162+i*6+c;pix[k+1]=170+i*5+c;pix[k+2]=182+i*5+c;
  pix[k+3]=255*a3LowMistDensity(X,Z,i);
 }
 const map=new T.DataTexture(pix,nu,nv,T.RGBAFormat,T.UnsignedByteType);
 map.colorSpace=T.SRGBColorSpace;map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
 const geom=new T.PlaneGeometry(w,d,low?21:40,1);
 geom.rotateX(-Math.PI*.5);geom.translate(x+w*.5,0,z+d*.5);
 const pts=geom.attributes.position,uv=geom.attributes.uv;
 for(let j=0;j<pts.count;j++){
  const X=pts.getX(j),Z=pts.getZ(j);
  pts.setY(j,rampY(X)-(i===0?2.45:1.04));
  uv.setXY(j,(X-x)/w,(Z-z)/d);
 }
 geom.computeBoundingSphere();
 const mat=new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,
  depthWrite:false,alphaTest:.008,opacity:1,fog:false,toneMapped:false});
 const bank=new T.Mesh(geom,mat);bank.name='Brume de vallée / nappe basse '+(i+1);
 bank.renderOrder=14+i;bank.userData.noWorldShadow=true;return bank;
}
export function makeA3Mist(T,scene,{low=false}={}){
 const group=new T.Group();group.name='A3 / brume extérieure de vallée';group.visible=false;scene.add(group);
 const shells=MIST_SHELLS.map(({rx,rz},i)=>{
  const geometry=new T.CylinderGeometry(1,1,MIST_ORIGIN.top-MIST_ORIGIN.base,low?48:72,1,true);
  geometry.scale(rx,1,rz);geometry.translate(MIST_ORIGIN.x,(MIST_ORIGIN.base+MIST_ORIGIN.top)*.5,MIST_ORIGIN.z);
  const material=new T.MeshBasicMaterial({map:makeTexture(T,i,low),transparent:true,side:T.BackSide,
   depthWrite:false,alphaTest:.008,opacity:1,fog:false,toneMapped:false});
  const shell=new T.Mesh(geometry,material);shell.name='Brume de vallée / couche '+(i+1);
  shell.renderOrder=10+(MIST_SHELLS.length-1-i);shell.userData.noWorldShadow=true;group.add(shell);
  return shell;
 });
 const banks=[makeValleyBank(T,0,low),makeValleyBank(T,1,low)];group.add(...banks);
 function update(x,z,enabled=true){
  const k=enabled?a3MistStrength(x,z):0;
  const lowGain=enabled?zoneFog(x,z):0;
  group.visible=k>.012||lowGain>.012;
  for(const s of shells)s.material.opacity=k;
  for(const s of banks)s.material.opacity=lowGain;
  return k;
 }
 return {group,update};
}
