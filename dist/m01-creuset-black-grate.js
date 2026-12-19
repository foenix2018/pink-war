import {descentGrateLightmap} from './m01-creuset-descent-lamps.js?v=1';
function blackIronSurface(T,low){
 const n=low?64:128,rgba=new Uint8Array(n*n*4),normal=new Uint8Array(n*n*4),depth=new Float32Array(n*n);
 const tile=(x,a)=>x-Math.floor(x/a)*a;
 const seam=(x,a)=>Math.min(tile(x,a),a-tile(x,a));
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const u=(i+.5)/n,v=(j+.5)/n,k=j*n+i,o=k*4;
  const long=seam(u,.25),cross=seam(v,.50),frame=seam(v,1);
  const lip=long<.038||cross<.072||frame<.047;
  const face=Math.max(0,1-Math.min(long/.038,cross/.072,frame/.047));
  const brushed=(Math.sin(i*1.53+Math.cos(j*.30))*.5+Math.sin(j*.73)*.5)*5;
  const edge=(Math.abs(long-.034)<.012||Math.abs(cross-.067)<.009)?8:0;
  let c=lip?25+face*9+brushed+edge*.65:10;
  if(seam(u,1)<.021&&frame<.040)c+=Math.sin(j*3.1)*12;
  rgba[o]=c*.84;rgba[o+1]=c;rgba[o+2]=c*1.18;rgba[o+3]=lip?255:0;
  depth[k]=lip?.63+face*.24:0;
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const o=(j*n+i)*4,s=(a,b)=>depth[((j+b+n)%n)*n+(i+a+n)%n],x=.3*(s(-1,0)-s(1,0)),y=.3*(s(0,-1)-s(0,1)),v=1/Math.hypot(x,y,1);
  normal[o]=128+127*x*v;normal[o+1]=128+127*y*v;normal[o+2]=128+127*v;normal[o+3]=255;
 }
 function texture(bytes,srgb){
  const t=new T.DataTexture(bytes,n,n);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;
  if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t;
 }
 return new T.MeshStandardMaterial({map:texture(rgba,true),normalMap:texture(normal,false),metalness:.70,roughness:.72,alphaTest:.47,vertexColors:true,side:T.FrontSide});
}
export function fitBlackGrate(T,{low,room,center,left,right,wx,wz,height,lampLayout}){
 const P=[],UV=[],UV1=[],C=[],I=[],row=[];
 const rampWidth=3.48,ferrous=blackIronSurface(T,low);
 let length=0;
 for(let j=1;j<center.length;j++){
  const [u,v]=center[j-1],[U,V]=center[j];
  const d=Math.hypot(wx(V)-wx(v),wz(U)-wz(u)),n=Math.ceil(d/1.82);
  for(let k=j===1?0:1;k<=n;k++){
   const t=k/n,between=([a,b],[A,B])=>[a+(A-a)*t,b+(B-b)*t];
   row.push([between(left[j-1],left[j]),between(right[j-1],right[j]),length+d*t]);
  }
  length+=d;
 }
 for(const floorShadow of [false,true]){
  const offset=P.length/3,shade=floorShadow?.10:1;
  for(const [a,b,long] of row)for(const [j,[u,v]] of [a,b].entries()){
   const x=wx(v),z=wz(u);
   P.push(x,height(u,v)+(floorShadow?.008:.055),z);
   // The sub-plate samples only the opaque top of one bar. Same draw batch.
   UV.push(floorShadow?0:(j*rampWidth)/.61,floorShadow?0:long/1.16);
   UV1.push(floorShadow?.01:j,floorShadow?.004:(.75+long/length*61.5)/64);
   C.push(shade,shade,shade);
  }
  for(let j=0;j<row.length-1;j++){
   const a=offset+j*2;
   I.push(a,a+2,a+3,a,a+3,a+1);
  }
 }
 const geo=new T.BufferGeometry();
 for(const [key,data,size] of [['position',P,3],['uv',UV,2],['color',C,3]])geo.setAttribute(key,new T.Float32BufferAttribute(data,size));
 geo.setIndex(I);geo.computeVertexNormals();
 if(geo.attributes.normal.getY(0)<0){for(let j=0;j<I.length;j+=3)[I[j+1],I[j+2]]=[I[j+2],I[j+1]];geo.setIndex(I);geo.computeVertexNormals();}
 geo.computeBoundingSphere();
 if(lampLayout){geo.setAttribute('uv1',new T.Float32BufferAttribute(UV1,2));ferrous.lightMap=descentGrateLightmap(T,lampLayout);ferrous.lightMap.channel=1;ferrous.lightMapIntensity=.49;}
 const mesh=new T.Mesh(geo,ferrous);mesh.name='Descente · caillebotis de fer noir';
 mesh.updateMatrix();mesh.matrixAutoUpdate=false;room.add(mesh);
 return {triangles:I.length/3,draw:1};
}
