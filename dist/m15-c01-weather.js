export function createC01Weather(T,parent,{x,y,z,groundAt,compact}){
 const group=new T.Group();group.name='C-01 / temps orageux et reflets';parent.add(group);
 const buffers=[],maps=[],mats=[];
 if(typeof document==='undefined')return{update(){},dispose(){group.removeFromParent();}};
 function texture(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');
  paint(ctx,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;
  maps.push(t);return t;
 }
 const fract=x=>x-Math.floor(x),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);
 function value(x,y){
  const u=Math.floor(x),v=Math.floor(y),f=smooth(x-u),g=smooth(y-v);
  const a=(i,j)=>fract(Math.sin(i*139.81+j*311.75)*49123.178);
  return mix(mix(a(u,v),a(u+1,v),f),mix(a(u,v+1),a(u+1,v+1),f),g);
 }
 const fbm=(u,v)=>.53*value(u,v)+.27*value(u*2.03+13,v*2.14)+.13*value(u*4.1,v*4.3+6)+.07*value(u*8.34,v*8.72);
 const reflection=texture(256,96,(ctx,w,h)=>{
  const im=ctx.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const u=i/w,v=j/h,d=Math.abs(2*u-1),f=fbm(u*19,v*6);
   const oval=Math.max(0,1-Math.pow(d,1.3))*Math.sin(v*Math.PI);
   const p=(j*w+i)*4;
   im.data[p]=245;im.data[p+1]=54;im.data[p+2]=77;im.data[p+3]=Math.min(180,oval*(.45+.50*f)*255*(.45+.45*Math.sin(j*1.65)**2));
  }
  ctx.putImageData(im,0,0);
 });
 function quad(w,h,x,y,z,t,o,rx=0){
  const g=new T.PlaneGeometry(w,h),m=new T.MeshBasicMaterial({map:t,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide,toneMapped:false});
  const obj=new T.Mesh(g,m);obj.position.set(x,y,z);obj.rotation.x=rx;obj.userData.noWorldShadow=true;group.add(obj);buffers.push(g);mats.push(m);return obj;
 }
 for(const side of [-1,1])for(const offset of [2.4,6.6,11.8,16.9]){
  const px=x+side*3.55,pz=z+offset;
  quad(1.48,4.42,px,groundAt(px,pz)+.088,pz,reflection,.60,-Math.PI/2);
 }
 quad(3.1,13,x,groundAt(x,z+10)+.082,z+10,reflection,.42,-Math.PI/2);
 return {update(player){group.visible=!player||Math.abs(player.x-x)<92&&player.z>74;},
  dispose(){group.removeFromParent();buffers.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());maps.forEach(t=>t.dispose());}};
}

