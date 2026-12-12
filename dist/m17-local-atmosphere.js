// Local world-space atmospheric source. Fixed buffers; no lights or gameplay collision changes.
export const SOURCE_M17=Object.freeze({name:'M17 / poussière au pied de la façade éventrée',drift:Object.freeze([0.9, 3.9]),rise:0.54,tone:Object.freeze([0.35, 0.28, 0.21]),opacity:0.36,radius:30,period:3.25});
export const SOURCE_CARREFOUR=Object.freeze({
 name:'M17 / fumée du brasero du Carrefour',drift:Object.freeze([-.38,1.08]),rise:2.22,
 tone:Object.freeze([.64,.59,.56]),opacity:.53,radius:28,period:3.60,quads:7,compactQuads:4
});
export function createM17Source(T,root,at,{compact=false,spec=SOURCE_M17}={}){
 const count=compact?(spec.compactQuads??5):(spec.quads??9), vertices=count*4;
 const pixels=new Uint8Array(32*32*4);
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){
  const u=(x-15.5)/15.5,v=(y-15.5)/15.5;
  const r=Math.hypot(u,v),noise=.80+.13*Math.cos(u*11+v*7)+.07*Math.sin(u*19-v*11),i=(y*32+x)*4;
  pixels[i]=pixels[i+1]=pixels[i+2]=255;pixels[i+3]=Math.round(255*Math.max(0,1-r)**1.85*noise);
 }
 const map=new T.DataTexture(pixels,32,32);map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
 const points=new Float32Array(vertices*3),values=new Float32Array(vertices*4),uv=new Float32Array(vertices*2),idx=[];
 const cx=[-1,1,1,-1],cy=[-1,-1,1,1];
 for(let i=0;i<count;i++){
  const a=i*4;idx.push(a,a+1,a+2,a,a+2,a+3);
  for(let k=0;k<4;k++){const v=a+k;uv[v*2]=(1+cx[k])/2;uv[v*2+1]=(1+cy[k])/2;values.set(spec.tone,v*4);}
 }
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage),colors=new T.BufferAttribute(values,4).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',pos);geo.setAttribute('color',colors);geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(idx);
 geo.boundingSphere=new T.Sphere(new T.Vector3(spec.drift[0]*.5,spec.rise*.5,spec.drift[1]*.5),Math.hypot(spec.drift[0],spec.rise,spec.drift[1])*.60+1.85);
 const mat=new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,opacity:.78,depthWrite:false,toneMapped:true});
 const mesh=new T.Mesh(geo,mat);mesh.name=spec.name;mesh.visible=false;
 const [x,y,z]=at;mesh.position.set(x,y,z);root.add(mesh);
 let stationary=false,stopped=false;
 return {
  update(time,camera,player,{reduced=false,powered=true}={}){
   if(stopped)return;
   const distance=camera&&player?Math.hypot(x-player.x,z-player.z,(player.elevation??y)-y):Infinity;
   mesh.visible=!!powered&&distance<spec.radius;if(!mesh.visible)return;
   const sample=reduced?1.87:Math.floor((Number.isFinite(time)?time:0)*24)/24;
   const fade=Math.min(1,(spec.radius-distance)/(spec.radius*.22));
   stationary=reduced;
   const m=camera.matrixWorld.elements,rx=m[0],ry=m[1],rz=m[2],ux=m[4],uy=m[5],uz=m[6];
   for(let i=0;i<count;i++){
    const f=sample/spec.period+i/count,life=f-Math.floor(f),p=life*life;
    const pulse=Math.sin(Math.PI*life)**1.6;
    const wx=spec.drift[0]*p+.27*life*Math.sin(i*12.7+life*3.1),wy=spec.rise*life,wz=spec.drift[1]*p+.21*life*Math.cos(i*5.7+life*3.4);
    const scale=.17+life*(spec.rise<1?1.24:.96),stretch=spec.rise<1?.52:1.04;
    const opacity=spec.opacity*pulse*fade*(reduced?.40:1);
    for(let k=0;k<4;k++){
     const v=i*4+k,s=cx[k]*scale,h=cy[k]*scale*stretch;
     points[v*3]=wx+rx*s+ux*h;points[v*3+1]=wy+ry*s+uy*h;points[v*3+2]=wz+rz*s+uz*h;values[v*4+3]=opacity;
    }
   }
   pos.needsUpdate=colors.needsUpdate=true;
  },
  stats:()=>({source:spec.name,at:[x,y,z],visible:mesh.visible,quads:count,draws:mesh.visible?1:0,reduced:stationary,shader:'standard',limit:spec.radius}),
  dispose(){if(stopped)return;stopped=true;mesh.removeFromParent();geo.dispose();mat.dispose();map.dispose();}
 };
}
