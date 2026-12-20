// Fixed exit ramp skin. Art follows the existing authoritative collision
// plane; the removable cassettes and the sill don't participate in gameplay.
export function fitExitTread(T,{low,rooms,wx,wz,wh}){
 const N=low?64:128,base=new Uint8Array(N*N*4),relief=new Uint8Array(N*N*4);
 const fract=x=>x-Math.floor(x),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 // Texture tile in metres: broken transverse chequers, brushing/albedo and
 // long-wave rough evidence, not tall bars on top of a sloping plane.
 const texture=(x,y)=>{
  const row=Math.floor(y*8),ux=fract(x*6+(row%2)*.5)-.5,uy=fract(y*8)-.5;
  const p=Math.abs(ux)+1.55*Math.abs(uy);
  return clamp((.53-p)*11,0,1)*.86;
 };
 const step=1/N;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const n=(j*N+i)*4,x=i/N,y=j/N,d=texture(x,y);
  const grain=fract(Math.sin(i*37.927+j*58.812)*49152.419);
  const brushing=4.2*Math.sin(y*Math.PI*62+.38*Math.sin(x*6.283))
   +2.7*Math.sin(y*Math.PI*30+.7*Math.cos(x*6.283));
  const oxide=5.8*Math.sin(x*12.566+y*6.283)*Math.sin(y*12.566);
  const k=58+18*d+brushing*.61+oxide*.54+(grain-.5)*6;
  base.set([k*.92,k*.96,k,255],n);
  const dx=(texture(fract(x+step),y)-texture(fract(x-step),y))*.38;
  const dy=(texture(x,fract(y+step))-texture(x,fract(y-step)))*.38;
  const r=Math.hypot(dx,dy,1);
  relief.set([128-127*dx/r,128-127*dy/r,128+127/r,255],n);
 }
 function data(bytes){
  const t=new T.DataTexture(bytes,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
  return t;
 }
 const col=data(base);col.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshStandardMaterial({name:'Sortie · tôle noire gaufrée des cassettes / walk',color:0xffffff,
   map:col,normalMap:data(relief),normalScale:new T.Vector2(.59,.59),metalness:.43,roughness:.79,vertexColors:true});
 const positions=[],uv=[],rgb=[],index=[],sections=[];
 const S=350/1505,color=new T.Color();
 function sheet(u,U,v,V,offset,tone,bias=0){
  const j=positions.length/3;color.setHex(tone);
  for(const [a,b] of [[u,v],[U,v],[U,V],[u,V]]){
   const x=wx(b),z=wz(a);
   positions.push(x,wh(a,b)+offset,z);
   uv.push((b-402)*S*.78+bias,(a-1465)*S*.67);
   rgb.push(color.r,color.g,color.b);
  }
  index.push(j,j+2,j+1,j,j+3,j+2);
 }
 const from=1465,to=1505,panels=8;
 // Tiny channels remain visible between cassettes, without profiled ribs
 // proud of the deck. Two different scales of brushing break repetition.
 for(let i=0;i<panels;i++){
  const a=from+(to-from)*i/panels,b=from+(to-from)*(i+1)/panels;
  const u=a+(i?.072:0),U=b-(i===panels-1?0:.072);
  sheet(a,b,391.05,412.95,.009,0x64666b);
  sheet(u,U,392.38,411.62,.017,i%3===0?0xc1c4cb:0xb1b5be,i*.137);
  sheet(u,U,391.05,392.31,.014,0x95999f,i*.071);
  sheet(u,U,411.69,412.95,.014,0x95999f,i*.071);
  sections.push([a,b]);
 }
 // The two short sill covers sit on the landing side of each grade break.
 sheet(1463.73,1465,391.03,412.97,.016,0x999da6,.035);
 sheet(1505,1506.55,391.03,412.97,.016,0xa1a5ac,.035);
 const mesh=new T.BufferGeometry();
 for(const [key,arr,k] of [['position',positions,3],['uv',uv,2],['color',rgb,3]])mesh.setAttribute(key,new T.Float32BufferAttribute(arr,k));
 mesh.setIndex(index);mesh.computeVertexNormals();mesh.computeBoundingSphere();
 const o=new T.Mesh(mesh,mat);o.name='Remontée · cassettes antidérapantes affleurantes';
 o.userData.sections=sections;o.userData.atlasBytes=base.byteLength+relief.byteLength;rooms[7].add(o);
 return {triangles:index.length/3,draw:1};
}
