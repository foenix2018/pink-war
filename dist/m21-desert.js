import {sandGrain,sandUV} from './m21-sand-variation.js?v=1';
import {mountDesertRocks} from './m21-desert-rocks.js?v=1';
// Les Sables muets: approved surface from the playable prototype.
const PI=Math.PI,TAU=2*PI,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export const SABLES_START=Object.freeze({x:-145,z:155}),SABLES_SHAFT=Object.freeze({x:22,z:155-Math.sqrt(250**2-167**2)}),SIZE=500;
const SHAFT=SABLES_SHAFT;
export function buildSablesDesert(T,renderer){
function rng(seed){return ()=>{seed=(1664525*seed+1013904223)|0;return (seed>>>0)/4294967296}}
const rnd=rng(4843);
const mat=(c,r=.78,m=.05,other={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...other});
const glow=(c,int=1)=>mat(c,.75,0,{emissive:c,emissiveIntensity:int});
const p6=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,12);
function cube(g,m,x,y,z,w,h,d){const o=new T.Mesh(p6,m);o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o;}
function rod(g,m,a,b,r=.04){let x=new T.Vector3(...a),y=new T.Vector3(...b),v=y.clone().sub(x),o=new T.Mesh(cyl,m);o.position.copy(x).addScaledVector(v,.5);o.scale.set(r,v.length(),r);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());g.add(o);return o;}
function heightBase(x,z){
 const q=x*.72-z*.69,u=x*.69+z*.72;
 const ridge=q*.045+.52*Math.sin(u*.030)+.24*Math.sin(z*.062);
 const add=7.6*Math.pow(.5+.5*Math.sin(ridge),2.35);
 const wave=3.0*Math.sin(x*.018+z*.011)+2.5*Math.sin(z*.025-x*.011)+1.05*Math.sin(u*.085+Math.sin(q*.043))+.44*Math.sin(z*.125+x*.087);
 return add+wave+6;
}
const pitY=heightBase(SHAFT.x,SHAFT.z)-.65;
function terrain(x,z){
 const d=Math.hypot(x-SHAFT.x,z-SHAFT.z),b=heightBase(x,z);
 return lerp(pitY,b,smooth(4.0,12.0,d)) -.24*Math.exp(-((d-6)*(d-6))/5)*Math.sin(Math.atan2(z-SHAFT.z,x-SHAFT.x)*3+.4);
}
function surfaceTexture(type){
 const dim=256,c=document.createElement('canvas');c.width=c.height=dim;
 const ctx=c.getContext('2d'),im=ctx.createImageData(dim,dim),roll=rng(6325+type);
 for(let y=0;y<dim;y++)for(let x=0;x<dim;x++){
  const u=x/dim,v=y/dim,i=(y*dim+x)*4;
  const n=roll()-.5,F=Math.sin(TAU*(u+v*2)),G=Math.sin(TAU*(u*3-v*5)),weft=Math.sin(TAU*(v*8+u*2+.14*F+.12*G));
  const strata=4*F+3*G+3*Math.sin(TAU*(6*u+4*v)),pits=roll()>.981?-35:0;
  let k=type===0?sandGrain(u,v)+n*11+pits*.4:type===1?150+strata*2+n*43+pits*1.6:164+strata*2+n*27+pits;
  im.data[i]=k+(type===0?19:3);im.data[i+1]=k+(type===0?6:1);im.data[i+2]=k+(type===0?-12:-1);im.data[i+3]=255;
 }
 ctx.putImageData(im,0,0);
 const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,(renderer.capabilities?.getMaxAnisotropy?.()||4));return tex;
}
const sandTex=surfaceTexture(0),walkTex=surfaceTexture(1),steelTex=surfaceTexture(2);
walkTex.repeat.set(6,14);steelTex.repeat.set(2,2);
const granite=mat(0xe4d9c8,.97,0,{map:walkTex,vertexColors:true,bumpMap:walkTex,bumpScale:.035,emissive:0x40342c,emissiveIntensity:.18}),concrete=mat(0x7f8487,.96,.04,{map:walkTex}),darkSteel=mat(0x54636c,.68,.44,{map:steelTex}),alloy=mat(0xa6a7a4,.57,.60,{map:steelTex}),oxid=mat(0x83533a,.85,.32,{map:steelTex}),rubber=mat(0x252a2d,.87,.02,{map:steelTex});
const teal=glow(0x4ab4af,1.0),amber=glow(0xf5a865,1.3);
const muted=mat(0x687d8b,.76,.19,{map:steelTex});
const nightr=new T.Color(0x1d2541),moonDir=new T.Vector3(.62,.27,-.74).normalize();
function sky(scene){
 const shell=new T.Mesh(new T.SphereGeometry(640,28,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{moon:{value:moonDir}},
 vertexShader:'varying vec3 q; void main(){q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 q;uniform vec3 moon;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,364.7)))*43758.5453);}
 void main(){vec3 v=normalize(q);float up=clamp(v.y,0.,1.);float md=max(0.,dot(v,moon));
 vec3 k=mix(vec3(.23,.252,.32),vec3(.025,.051,.101),pow(up,.38));
 k+=vec3(.25,.135,.071)*exp(-up*15.)*(.25+.75*pow(max(0.,dot(normalize(vec3(v.x,0.,v.z)),vec3(-.4,0.,-.91))),3.0));
 vec2 uv=vec2(atan(v.z,v.x),asin(v.y))*257.;vec2 id=floor(uv), f=fract(uv)-.5;float st=h(id);
 k+=vec3(.54,.65,1.)*smoothstep(.9965,.9996,st)*(1.-smoothstep(.035,.23,length(f)))*smoothstep(.06,.3,up);
 k+=vec3(.20,.25,.35)*pow(md,170.);k+=vec3(.87,.86,.73)*smoothstep(.99982,.99994,md);
 gl_FragColor=vec4(k,1.);}`}));
 shell.frustumCulled=false;scene.add(shell);return shell;
}
function makeTerrain(scene){
 const N=246,pts=[],colors=[],uv=[],tri=[];
 const lo=new T.Color(0x817c79),hi=new T.Color(0xd0ad83),hot=new T.Color(0xb19376),tmp=new T.Color();
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
  const x=(i/N-.5)*SIZE,z=(j/N-.5)*SIZE,y=terrain(x,z);
  pts.push(x,y,z);uv.push(...sandUV(x,z));
  let u=.47+.14*Math.sin(x*.022+z*.033)+.13*Math.sin(x*.041-z*.026)+.12*Math.sin(z*.093+x*.052);
  const orient=(terrain(x+1.1,z+.8)-y)*.22;u=clamp(u+orient,0,1);
  tmp.copy(lo).lerp(hi,u).lerp(hot,.16*(.5+.5*Math.sin(x*.13+z*.078)));
  colors.push(tmp.r,tmp.g,tmp.b);
 }
 const holes=(i,j)=>Math.hypot(((i+.5)/N-.5)*SIZE-SHAFT.x,((j+.5)/N-.5)*SIZE-SHAFT.z)<4.35;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){if(holes(i,j))continue;const a=j*(N+1)+i,b=a+N+1;tri.push(a,b,a+1,b,b+1,a+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(tri);g.computeVertexNormals();
 const sandMat=mat(0xe7c7ae,.93,0,{map:sandTex,vertexColors:true,bumpMap:sandTex,bumpScale:.043});
 scene.add(new T.Mesh(g,sandMat));
 // A visual-only continuation behind the red boundary closes the gap to
 // the silhouette dunes. Reuse the sand material and match the last playable edge.
 const apron=new T.BufferGeometry(),ap=[],ac=[],au=[],ai=[];
 const tintAt=(x,z)=>{
  const y=terrain(x,z),u=clamp(.47+.14*Math.sin(x*.022+z*.033)+.13*Math.sin(x*.041-z*.026)+.12*Math.sin(z*.093+x*.052)+(terrain(x+1.1,z+.8)-y)*.22,0,1);
  return tmp.copy(lo).lerp(hi,u).lerp(hot,.16*(.5+.5*Math.sin(x*.13+z*.078)));
 };
 const edge=(side,t,r)=>side===0?[lerp(-r,r,t),-r]:side===1?[r,lerp(-r,r,t)]:side===2?[lerp(r,-r,t),r]:[-r,lerp(r,-r,t)];
 for(let side=0;side<4;side++){
  const start=ap.length/3;
  for(let i=0;i<=N;i++)for(let row=0;row<2;row++){
   const [x,z]=edge(side,i/N,row?362:250);
   const y=row?Math.min(terrain(x,z),7)-2:terrain(x,z)-.015;
   ap.push(x,y,z);au.push(...sandUV(x,z));const c=tintAt(x,z);ac.push(c.r,c.g,c.b);
   if(i<N&&row===0){const k=start+i*2;ai.push(k,k+2,k+1,k+2,k+3,k+1);}
  }
 }
 for(const [name,data,size] of [['position',ap,3],['uv',au,2],['color',ac,3]])apron.setAttribute(name,new T.Float32BufferAttribute(data,size));
 apron.setIndex(ai);apron.computeVertexNormals();
 const farSand=new T.Mesh(apron,sandMat);farSand.name='Les Sables muets · continuation des dunes hors limites';scene.add(farSand);
 const skirt=new T.BufferGeometry(),sp=[],sc=[],su=[],si=[];
 for(let j=0;j<=6;j++)for(let i=0;i<=64;i++){
  const a=i/64*TAU,r=lerp(2.61,6.12,j/6),x=SHAFT.x+Math.sin(a)*r,z=SHAFT.z+Math.cos(a)*r;
  sp.push(x,terrain(x,z)+.055+.065*(1-j/6),z);
  su.push(...sandUV(x,z));
  let u=.47+.14*Math.sin(x*.022+z*.033)+.13*Math.sin(x*.041-z*.026)+.12*Math.sin(z*.093+x*.052);
  u=clamp(u+(terrain(x+1.1,z+.8)-terrain(x,z))*.22,0,1);
  tmp.copy(lo).lerp(hi,u).lerp(hot,.16*(.5+.5*Math.sin(x*.13+z*.078)));
  sc.push(tmp.r,tmp.g,tmp.b);
  if(i<64&&j<6){const n=j*65+i;si.push(n,n+65,n+1,n+1,n+65,n+66);}
 }
 skirt.setAttribute('position',new T.Float32BufferAttribute(sp,3));skirt.setAttribute('uv',new T.Float32BufferAttribute(su,2));skirt.setAttribute('color',new T.Float32BufferAttribute(sc,3));skirt.setIndex(si);skirt.computeVertexNormals();
 const skirtMat=sandMat.clone();skirtMat.side=T.DoubleSide;scene.add(new T.Mesh(skirt,skirtMat));
 // Two distant low ridgelines sit beyond the playable square, not on top of it.
 for(let ring=0;ring<2;ring++){
  const a=[],indices=[],M=240;for(let i=0;i<=M;i++){const t=TAU*i/M,r=345+ring*117+12*Math.sin(t*7),h=10+ring*12+13*(.5+.5*Math.sin(t*9+.5*ring))**2+4*Math.sin(t*22);a.push(Math.cos(t)*r,h,Math.sin(t)*r,Math.cos(t)*r,-17,Math.sin(t)*r);if(i<M)indices.push(i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3);}
  const v=new T.BufferGeometry();v.setAttribute('position',new T.Float32BufferAttribute(a,3));v.setIndex(indices);v.computeVertexNormals();scene.add(new T.Mesh(v,mat(ring?0x464758:0x52434c,1,0,{side:T.DoubleSide})));
 }
 const rockwork=mountDesertRocks(T,scene,{material:granite,rnd,ground:meshHeight,shaft:SHAFT});
 return {triangles:tri.length/3,rocks:rockwork.rocks.length,rockwork};
}
function label(scene,lines,x,y,z,w,h,{rot=0,accent='#e5b480',on=false}={}){
 const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle='#18232b';ctx.fillRect(0,0,512,256);
 for(let i=0;i<1900;i++){ctx.fillStyle=i%2?'#ffffff0d':'#060a1040';ctx.fillRect(rnd()*512,rnd()*256,2+rnd()*16,.5+rnd()*2);}
 ctx.strokeStyle='#657680';ctx.lineWidth=7;ctx.strokeRect(8,8,496,240);ctx.fillStyle=accent;
 for(let i=0;i<lines.length;i++){ctx.font=(i?'600 27px':'800 52px')+' monospace';ctx.fillText(lines[i],34,89+i*56,450);}
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;
 const o=new T.Mesh(new T.PlaneGeometry(w,h),mat(0xffffff,.82,.04,{map:tx,side:T.DoubleSide,emissive:on?0x376b5a:0,emissiveMap:on?tx:null,emissiveIntensity:.3}));o.rotation.y=rot;o.position.set(x,y,z);scene.add(o);return o;
}
function ladder(group,x,y,z,drop,m=alloy){
 for(const d of [-.365,.365]){rod(group,m,[x+d,y+.84,z],[x+d,y-drop,z],.05);}
 for(let k=0;k<Math.floor(drop/.33);k++){const v=y-.27-k*.33;rod(group,k%7?m:oxid,[x-.35,v,z],[x+.35,v,z],.035);}
 for(let v=y-1;v>y-drop;v-=1.65)for(const d of [-.365,.365])rod(group,darkSteel,[x+d,v,z],[x+d,v,z-.22],.04);
}
function makeShaft(scene){
 const g=new T.Group();g.position.set(SHAFT.x,pitY,SHAFT.z);scene.add(g);
 const wall=new T.Mesh(new T.CylinderGeometry(2.69,2.52,14,24,1,true),mat(0x5f5e54,.89,.19,{map:steelTex,side:T.BackSide}));
 wall.position.y=-6.66;g.add(wall);
 for(let i=0;i<16;i++){
  const a=TAU*(i+.5)/16,r=3.21;
  const part=cube(g,i%4===0?oxid:concrete,Math.sin(a)*r,-.08+.05*Math.sin(i),Math.cos(a)*r,1.29,.43,1.23);part.rotation.y=a;
  if(i%2===0){const seam=new T.Mesh(cyl,alloy);seam.position.set(Math.sin(a)*3.05,.162,Math.cos(a)*3.05);seam.scale.set(.052,.031,.052);g.add(seam);}
 }
 const disk=new T.Mesh(new T.CircleGeometry(2.55,28),new T.MeshBasicMaterial({color:0x020304}));disk.rotation.x=-PI/2;disk.position.y=-13.6;g.add(disk);
 const ring=new T.Mesh(new T.TorusGeometry(2.70,.117,6,36),darkSteel);ring.rotation.x=PI/2;ring.position.y=.12;g.add(ring);
 for(let k=1;k<7;k++){const a=ring.clone();a.position.y=-k*1.92;g.add(a);}
 ladder(g,0,.26,-2.14,13.55);
 const post=cube(g,darkSteel,-2.88,.43,-1.95,.10,.95,.1);
 const plaque=label(g,['SECTEUR 0','ACCÈS TECHNIQUE'], -2.88,.66,-1.87,.96,.49);plaque.rotation.y=.26;
 // The hatch sits half buried, not suspended above the sand.
 const sl=cube(g,oxid,3.54,.12,-1.2,2.27,.20,1.4);sl.rotation.y=-.31;sl.rotation.z=-.20;
 return g;
}
const desert=new T.Scene();desert.fog=new T.FogExp2(0x6a6279,.00365);const skybox=sky(desert);
const sun=new T.DirectionalLight(0xcfddff,2.05);sun.position.copy(moonDir).multiplyScalar(180);desert.add(sun,new T.HemisphereLight(0x819be1,0x896447,.74));
const {rockwork,...surfaceStats}=makeTerrain(desert);const sandStats={...surfaceStats,rocksTriangles:rockwork.triangles,rockBatches:rockwork.batches,rockColliders:rockwork.colliders.length};const shaftMesh=makeShaft(desert);

function meshHeight(x,z){
 const n=246,unit=SIZE/n,u=clamp((x/SIZE+.5)*n,0,n-.001),v=clamp((z/SIZE+.5)*n,0,n-.001),i=Math.floor(u),j=Math.floor(v),dx=u-i,dz=v-j;
 const a=i*unit-SIZE*.5,b=j*unit-SIZE*.5;
 if(dx+dz<=1)return (1-dx-dz)*terrain(a,b)+dx*terrain(a+unit,b)+dz*terrain(a,b+unit);
 return (dx+dz-1)*terrain(a+unit,b+unit)+(1-dx)*terrain(a,b+unit)+(1-dz)*terrain(a+unit,b);
}
return {scene:desert,terrain,meshHeight,skybox,shaftMesh,sandStats,pitY,rocks:rockwork.rocks,solids:rockwork.colliders};
}
