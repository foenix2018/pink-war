const left=82.4,right=129.4,back=-83.19,front=-53.9;
const W=right-left,D=front-back;
const seeds=Object.freeze([
 [96.55,-64.25,2.38,.66,-.16],
 [102.35,-68.37,3.54,.87,.10],
 [110.56,-73.12,2.13,.77,-.32],
 [103.9,-75.84,2.70,1.04,-.18],
 [100.72,-78.06,2.31,.91,.26],
 [116.06,-76.09,2.87,.81,.21],
 [118.16,-70.86,1.27,.63,.24],
 [112.48,-62.59,2.16,.67,.29],
 [89.72,-72.40,1.78,.74,-.08],
 [97.22,-59.76,1.45,.62,-.13],
 [112.19,-65.94,1.58,.51,-.17],
]);
export const ASSAUT_FILM_SITES=Object.freeze(seeds.map(([x,z,rx,rz,angle])=>({x,y:12.071,z,rx,rz,angle})));
function rand(seed){return()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);}
function wrap(ctx,w,h,draw){
 const fx=x=>(x-left)*w/W, fz=z=>(z-back)*h/D;
 draw(fx,fz);
}
export function attachAssautPavement(T,mesh,{compact,renderer,reflectors,faceMap,sources}){
 const w=compact?768:1024,h=compact?480:640,owned=[],keep=o=>(owned.push(o),o);
 const can=document.createElement('canvas');can.width=w;can.height=h;const c=can.getContext('2d');
 const rough=document.createElement('canvas');rough.width=w;rough.height=h;const q=rough.getContext('2d');
 const random=rand(21763);
 const col=c.createLinearGradient(0,0,w,h);col.addColorStop(0,'#666a65');col.addColorStop(.35,'#535860');col.addColorStop(.65,'#68666a');col.addColorStop(1,'#595d62');c.fillStyle=col;c.fillRect(0,0,w,h);
 q.fillStyle='#c8c8c8';q.fillRect(0,0,w,h);
 for(let i=0;i<18500;i++){
  const x=random()*w,y=random()*h,s=.19+random()*.81,k=random()<.61?21:212;
  c.fillStyle='rgba('+k+','+k+','+k+','+(.04+random()*.22)+')';
  c.fillRect(x,y,s*(1+random()*2),s*(1+random()*3));
 }
 for(let i=0;i<860;i++){
  const x=random()*w,y=random()*h,o=3+random()*27,d=c.createRadialGradient(x,y,0,x,y,o);
  d.addColorStop(0,i%3?'#3c403e39':'#b8ab9539');d.addColorStop(1,'#5a514600');c.fillStyle=d;c.fillRect(x-o,y-o,2*o,2*o);
 }
 // Uneven slab cuts and repaired cracks that break across the old tarmac strip.
 wrap(c,w,h,(X,Z)=>{
  const crack=(pts,width=.9)=>{
   c.beginPath();for(const [i,[x,z]] of pts.entries())i?c.lineTo(X(x),Z(z)):c.moveTo(X(x),Z(z));
   c.lineWidth=width+2.2;c.strokeStyle='#8c8e8155';c.stroke();c.lineWidth=width;c.strokeStyle='#1b2527a6';c.stroke();
  };
  // Local casting breaks rather than lines traversing all the court. Wear
  // follows drainage and manoeuvres and is distinct from the free water patches.
  for(const [x,z,rx,rz,turn] of [[95.43,-74.6,6.1,2.4,-.19],[107.3,-69.0,5.7,2.16,.17],[117.4,-64.2,3.6,1.54,-.23],[101.3,-59.4,7.69,1.8,.06],[123.35,-77.5,4.4,1.09,.10]]){
   c.save();c.translate(X(x),Z(z));c.rotate(turn);c.scale(rx*w/W,rz*h/D);
   const k=c.createRadialGradient(-.19,.09,.16,0,0,1.04);
   k.addColorStop(0,'#2a313747');k.addColorStop(.65,'#2d353940');k.addColorStop(1,'#2e333800');
   c.fillStyle=k;c.beginPath();
   for(let i=0;i<=30;i++){
    const a=i*Math.PI/15,r=.93+.07*Math.cos(a*3+x)+.023*Math.sin(a*7+z);
    i?c.lineTo(r*Math.cos(a),r*Math.sin(a)):c.moveTo(r,0);
   }
   c.fill();c.restore();
  }
  for(const [z,x0,len,k] of [[-79.3,85.4,12.4,.07],[-77.2,110.4,11.6,.22],[-69.1,84.5,12.5,-.09],[-60.8,109.1,12.6,.17]]){
   const pts=Array.from({length:10},(_,j)=>[x0+j*len/9,z+(j/9)*k+(random()-.5)*.081]);
   crack(pts,.71);
  }
  for(const [x,z,len] of [[91.7,-68.33,2.4],[99.7,-62.9,1.5],[109.13,-71.14,3.1],[116.63,-65.12,3.6],[104.44,-77.1,1.9]]){
   const pts=[[x,z],[x+.42,z-.13],[x+.72,z+.09],[x+len*.66,z-.14],[x+len,z+.13]];
   crack(pts,.63);crack([[x+.72,z+.09],[x+.94,z+.41],[x+1.20,z+.66]],.54);
  }
  for(const [id,x,z,len] of [[0,96.00,-79.01,8.05],[1,87.85,-77.02,6.45],[2,118.61,-75.35,5.05]]){
   for(let j=0;j<20;j++){
    const a=x+j*(len/20), z0=z+(random()-.5)*.072;
    if(j%6===3)continue;
    c.fillStyle=id===0?'#b4a57e78':'#c5919659';c.fillRect(X(a),Z(z0),w*.012,h*.0043);
   }
  }
 });
 wrap(q,w,h,(X,Z)=>{
  for(const [x,z,rx,rz,a] of seeds){
   for(const can of [c,q]){
    can.save();can.translate(X(x),Z(z));can.rotate(a);can.scale(rx*w/W,rz*h/D);
    const grad=can.createRadialGradient(.1,.04,.05,0,0,1.27);
    if(can===q){grad.addColorStop(0,'#2d2d2d');grad.addColorStop(.73,'#656565');grad.addColorStop(1,'#aaaaaa00');}
    else{grad.addColorStop(0,'#273b4695');grad.addColorStop(.67,'#26323a6f');grad.addColorStop(1,'#25323c00');}
    can.fillStyle=grad;can.beginPath();
    for(let i=0;i<=26;i++){const t=i*2*Math.PI/26,r=1.09+.13*Math.cos(t*3+x)+.072*Math.cos(t*8+z);if(i)can.lineTo(r*Math.cos(t),r*Math.sin(t));else can.moveTo(r*Math.cos(t),r*Math.sin(t));}
    can.closePath();can.fill();can.restore();
   }
  }
 });
 // Feather the perimeter so this panel meets the extant ground instead of reading as a decal rectangle.
 const raw=c.getImageData(0,0,w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const f=Math.min(x/20,(w-1-x)/20,y/20,(h-1-y)/24,1);raw.data[(y*w+x)*4+3]=Math.round(255*Math.max(0,f));
 }
 c.putImageData(raw,0,0);
 const tex=keep(new T.CanvasTexture(can));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=compact?2:8;
 const rt=keep(new T.CanvasTexture(rough));
 const m=keep(new T.MeshStandardMaterial({color:0xbdb9b2,map:tex,bumpMap:tex,bumpScale:.033,roughness:.90,roughnessMap:rt,metalness:.055,transparent:true,opacity:.99,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
 const surface=mesh(keep(new T.PlaneGeometry(W,D)),m,(left+right)*.5,12.063,(back+front)*.5);surface.rotation.x=-Math.PI*.5;surface.receiveShadow=true;surface.name='ORDRE / dalles fendues et chaussée humide';surface.renderOrder=1;
 // Low-energy highlights break up over soaked concrete under the actual lamps.
 const l=document.createElement('canvas');l.width=w;l.height=h;const lc=l.getContext('2d'),noise=rand(2917);
 const beams=[[94.2,-75.15,1.36,3.15,'#edc08d'],[100.02,-79.23,1.09,2.80,'#ffd3a1'],[114.7,-77.2,1.24,2.95,'#efd5a1'],[122.17,-74.62,.79,2.13,'#e1ba96']];
 wrap(lc,w,h,(X,Z)=>{for(const [x,z,rx,rz,code] of beams){
  for(let i=0,n=compact?62:137;i<n;i++){
   const v=(noise()-.5)*2,u=(noise()-.5)*2;
   if(u*u+v*v>1||noise()<Math.abs(v)*.72)continue;
   lc.globalAlpha=(1-Math.abs(v))*(.035+noise()*.20);
   lc.fillStyle=code;const a=rx*(.015+noise()*.44),b=.018+noise()*.050;
   lc.fillRect(X(x+rx*u-a*.5),Z(z+rz*v),a*w/W,b*h/D);
  }
 }});
 const lt=keep(new T.CanvasTexture(l));lt.colorSpace=T.SRGBColorSpace;
 const lm=keep(new T.MeshBasicMaterial({map:lt,transparent:true,opacity:.86,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2}));
 const glints=mesh(keep(new T.PlaneGeometry(W,D)),lm,(left+right)*.5,12.068,(back+front)*.5);glints.rotation.x=-Math.PI*.5;glints.renderOrder=3;glints.userData.noWorldShadow=true;
 const mirror=!compact&&renderer?.isWebGLRenderer?createAssautWetReflection(T,renderer,m,reflectors,faceMap,sources):null;
 return {update:(camera,t)=>mirror?.update(camera,t),stats:()=>mirror?.stats()??{frames:0,compactOrWebGPU:true},dispose(){mirror?.dispose();for(const o of owned)o.dispose();}};
}
function createAssautWetReflection(T,renderer,material,reflectors,faceMap,sources){
 const world=new T.Scene();world.background=new T.Color(0x384551);
 const rt=new T.WebGLRenderTarget(256,192,{depthBuffer:true}),camera=new T.PerspectiveCamera(),box=new T.BoxGeometry(1,1,1);
 const matrix=new T.Matrix4(),vp=new T.Vector4(),sc=new T.Vector4(),eye=new T.Vector3(),forward=new T.Vector3(),at=new T.Vector3();
 const masonry=new T.MeshBasicMaterial({color:0xa3a5a0,map:faceMap}),dark=new T.MeshBasicMaterial({color:0x313744}),light=new T.MeshBasicMaterial({color:0xe9c9a0,toneMapped:false});
 for(const v of reflectors){
  const o=new T.Mesh(box,v.kind==='concrete'?masonry:dark);o.position.set(v.x,v.y+v.h/2,v.z);o.scale.set(v.w,v.h,v.d);world.add(o);
 }
 for(const [x,y,z,w] of sources){
  const o=new T.Mesh(box,light);o.position.set(x,y,z);o.scale.set(w,.083,.162);world.add(o);
 }
 let frames=0,last=-Infinity;
 const ready={value:0}, time={value:0};
 material.onBeforeCompile=shader=>{
  shader.uniforms.pwAssautMap={value:rt.texture};shader.uniforms.pwAssautMatrix={value:matrix};
  shader.uniforms.pwAssautReady=ready;shader.uniforms.pwAssautTime=time;
  shader.vertexShader='uniform mat4 pwAssautMatrix; varying vec4 pwAssautProjection; varying vec2 pwAssautWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vec4 pwAssautP=modelMatrix*vec4(transformed,1.0);pwAssautWorld=pwAssautP.xz;pwAssautProjection=pwAssautMatrix*pwAssautP;`);
  shader.fragmentShader='uniform sampler2D pwAssautMap; uniform float pwAssautReady; uniform float pwAssautTime; varying vec4 pwAssautProjection; varying vec2 pwAssautWorld;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 rp=pwAssautProjection.xy/max(.007,pwAssautProjection.w)*.5+.5;
   vec2 rj=vec2(sin(dot(pwAssautWorld,vec2(4.5,2.1))-pwAssautTime),sin(dot(pwAssautWorld,vec2(-2.2,5.7))+pwAssautTime))*.0023;
   vec3 tint=texture2D(pwAssautMap,clamp(rp+rj,.006,.994)).rgb;
   vec3 turn=texture2D(pwAssautMap,clamp(rp+rj+vec2(.004,.001),.006,.994)).rgb;
   float wet=1.0-smoothstep(.33,.67,texture2D(roughnessMap,vRoughnessMapUv).g);
   float clampRp=step(0.,rp.x)*step(0.,rp.y)*step(rp.x,1.)*step(rp.y,1.);
   outgoingLight=mix(outgoingLight,mix(tint,turn,.35)*.77,wet*.57*clampRp*pwAssautReady);
   #include <opaque_fragment>`);
 };
 material.customProgramCacheKey=()=> 'pw-m16-assaut-shallow-reflect-1';
 function update(source,t){
  if(!source?.isPerspectiveCamera||renderer.xr?.isPresenting)return;
  source.getWorldPosition(eye);source.getWorldDirection(forward);
  if(eye.y<12.15||eye.y>17.15||eye.x<82||eye.x>128||eye.z<-83||eye.z>-51||forward.z>-.12){ready.value=0;return;}
  time.value=t;if(t>=last&&t<last+.145&&ready.value)return;
  camera.position.set(eye.x,24.126-eye.y,eye.z);
  at.set(camera.position.x+forward.x,camera.position.y-forward.y,camera.position.z+forward.z);
  camera.up.set(0,-1,0);camera.lookAt(at);camera.projectionMatrix.copy(source.projectionMatrix);camera.projectionMatrixInverse.copy(source.projectionMatrixInverse);
  camera.updateMatrixWorld(true);matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const target=renderer.getRenderTarget(),useSc=renderer.getScissorTest();renderer.getViewport(vp);renderer.getScissor(sc);
  try{renderer.setRenderTarget(rt);renderer.setScissorTest(false);renderer.clear();renderer.render(world,camera);last=t;frames++;ready.value=1;}
  finally{renderer.setRenderTarget(target);renderer.setViewport(vp);renderer.setScissor(sc);renderer.setScissorTest(useSc);}
 }
 return {update,stats:()=>({frames,proxyMeshes:world.children.length}),dispose(){rt.dispose();box.dispose();masonry.dispose();dark.dispose();light.dispose();world.clear();}};

}
