// Rendu aérien du menu Histoire (module navigateur chargé par tools/build-story-map-images.mjs).
// Sol peint en 2D (bitume, béton, terre, carrelage…), puis volumes réels du niveau rendus en 3D vue du dessus
// (éclairage solaire bas, ombres portées, toitures détaillées, façades à fenêtres) et composés par-dessus.
// La projection au sol est exactement celle de dist/story-map-model.js (`projector`) : les points du menu s'y posent.
import * as THREE from '/vendor/three.module.min.js';

const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const hash=(x,y,s)=>{let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177))|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;};
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 return lerp(lerp(hash(xi,yi,s),hash(xi+1,yi,s),u),lerp(hash(xi,yi+1,s),hash(xi+1,yi+1,s),u),v);}
const fbm=(x,y,s,o=4)=>{let a=.5,f=1,t=0,n=0;for(let i=0;i<o;i++){t+=a*vnoise(x*f,y*f,s+i*17);n+=a;a*=.5;f*=2;}return t/n;};
const rgb=h=>[(h>>16)&255,(h>>8)&255,h&255];
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];

// ───────── Thèmes (couleurs de sol, de toitures, lumière)
const THEMES={
 urban:{ground:[0x2b3138,0x3a3f45,0x4b4438],patch:.55,zone:{a:[0x59616b,.9],r:[0x6c7480,.9],f:[0x4c5662,.9],l:[0x77808c,.9]},line:'#e8c872',edge:'rgba(210,225,240,.28)',
  surf:{concrete:0xb9bec6,metal:0xa7b4c4,brick:0xb78a7a,rock:0x8d857a,glass:0x9fd8ec,wood:0xa58461,default:0xb4bcc8},tree:0x2f5a3b,
  sun:0xffd9a8,sunI:3.1,hemiSky:0x9db8e0,hemiGround:0x3a3f4e,hemiI:1.15,glow:'rgba(255,120,190,.5)',haze:'rgba(120,150,200,.10)',grade:'rgba(20,40,80,.10)',win:0xffd18a},
 forest:{ground:[0x20301f,0x2f4527,0x4a3d2a],patch:.5,zone:{a:[0x57654a,.55],r:[0x6b6a52,.7],f:[0x55503d,.8],l:[0x6b7a5a,.5]},line:'#d9c98a',edge:'rgba(190,230,170,.22)',
  surf:{concrete:0xa5aaa8,metal:0xa7b4c4,brick:0xa57a62,rock:0x8a8478,glass:0x9fd8ec,wood:0x9b7a52,default:0xaab0a8},tree:0x2f6b3a,
  sun:0xffe2b0,sunI:3.2,hemiSky:0xa8c8ee,hemiGround:0x2a3a28,hemiI:1.1,glow:'rgba(255,180,90,.5)',haze:'rgba(140,190,140,.10)',grade:'rgba(10,50,20,.10)',win:0xffd18a},
 garden:{ground:[0x2c4a2c,0x3f6a38,0x5a5a38],patch:.5,zone:{a:[0x6d8a64,.5],r:[0x8a9a8a,.65],f:[0x6f7f8a,.8],l:[0x8aa28a,.5]},line:'#f0e2a0',edge:'rgba(200,245,190,.25)',
  surf:{concrete:0xc8cdc9,metal:0xb0c0d0,brick:0xc09a86,rock:0x9a9488,glass:0xa8e0f0,wood:0xa88a5c,default:0xc0c8c4},tree:0x3a8048,
  sun:0xfff0c8,sunI:3.3,hemiSky:0xb4d4f4,hemiGround:0x34503a,hemiI:1.2,glow:'rgba(255,220,120,.5)',haze:'rgba(170,220,190,.10)',grade:'rgba(10,70,40,.08)',win:0xffe0a0},
 lab:{ground:[0x1d2030,0x272b40,0x2e2638],patch:.4,zone:{a:[0x424a66,.92],r:[0x525b7c,.92],f:[0x3a4262,.95],l:[0x5e6a8c,.9]},line:'#9fe4ff',edge:'rgba(150,230,255,.35)',
  surf:{concrete:0x8a90ac,metal:0x8290b0,brick:0x8a6a7e,rock:0x746c7c,glass:0x7cc8e8,wood:0x86694c,default:0x868eac},tree:0x2f5a5b,
  sun:0xf2dcc4,sunI:2.2,hemiSky:0x7c90d8,hemiGround:0x22243c,hemiI:.85,glow:'rgba(110,210,240,.30)',haze:'rgba(130,140,230,.12)',grade:'rgba(40,20,90,.12)',win:0x9fe4ff},
 under:{ground:[0x1c2026,0x272c33,0x2c2a26],patch:.5,zone:{a:[0x555c66,.95],r:[0x6a727e,.95],f:[0x4a525e,.95],l:[0x7a828e,.9]},line:'#e8c872',edge:'rgba(200,220,240,.25)',
  surf:{concrete:0xaeb4bc,metal:0xa0acba,brick:0xa98474,rock:0x827a70,glass:0x9fd8ec,wood:0x9a7a58,default:0xaab2bc},tree:0x2f5a3b,
  sun:0xffcf98,sunI:2.8,hemiSky:0x8aa4cc,hemiGround:0x2e323c,hemiI:1.15,glow:'rgba(255,150,90,.5)',haze:'rgba(110,130,170,.12)',grade:'rgba(20,30,60,.12)',win:0xffc27a}
};

// ───────── Textures de matériaux (tuiles de 24 m, 1024²)
function canvasTex(draw,size=1024,repeat=true){
 const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');draw(g,size);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t;
}
function noiseFill(g,size,seed,base,amp,scale){
 const im=g.getImageData(0,0,size,size),d=im.data;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  // bruit périodique (wrap) : on mélange quatre échantillons décalés pour raccorder la tuile.
  const u=x/size,v=y/size,n=(a,b,s)=>fbm(a*scale,b*scale,s,4);
  const w=(a,b,s)=>{const p=n(a,b,s),q=n(a-1,b,s),r=n(a,b-1,s),t=n(a-1,b-1,s);return lerp(lerp(p,q,a),lerp(r,t,a),b);};
  const val=w(u,v,seed),fine=hash(x,y,seed)*.5+.5;
  const k=(base+(val-.5)*amp)*(.9+.1*fine);
  const o=(y*size+x)*4;d[o]=d[o+1]=d[o+2]=clamp(k*255,0,255);d[o+3]=255;
 }
 g.putImageData(im,0,0);
}
const seamLines=(g,size,step,alpha,w=2)=>{g.strokeStyle=`rgba(10,14,22,${alpha})`;g.lineWidth=w;g.beginPath();for(let p=0;p<=size;p+=step){g.moveTo(p,0);g.lineTo(p,size);g.moveTo(0,p);g.lineTo(size,p);}g.stroke();};
let TEX=null;
function makeTextures(){
 if(TEX)return TEX;
 const T={};TEX=T;
 const base=(seed,b,amp,scale,seam,seamA,extra)=>canvasTex((g,s)=>{noiseFill(g,s,seed,b,amp,scale);if(seam)seamLines(g,s,s/seam,seamA);if(extra)extra(g,s);});
 const rnd=(()=>{let r=7;return()=>{r=(r*1664525+1013904223)>>>0;return r/4294967296;};})();
 T.concrete=base(11,.82,.3,5,6,.2,(g,s)=>{for(let i=0;i<40;i++){g.fillStyle=`rgba(20,24,30,${.04+rnd()*.06})`;g.beginPath();g.arc(rnd()*s,rnd()*s,s*(.01+rnd()*.03),0,7);g.fill();}});
 T.metal=base(23,.85,.18,7,12,.28,(g,s)=>{g.fillStyle='rgba(255,255,255,.16)';for(let i=0;i<12;i++)for(let j=0;j<12;j++){g.fillRect(i*s/12+6,j*s/12+6,3,3);}});
 T.brick=base(37,.8,.25,9,24,.18);
 T.rock=base(41,.78,.5,6,0,0);
 T.glass=canvasTex((g,s)=>{const gr=g.createLinearGradient(0,0,s,s);gr.addColorStop(0,'#cfeaf6');gr.addColorStop(.5,'#8fbfd6');gr.addColorStop(1,'#cfeaf6');g.fillStyle=gr;g.fillRect(0,0,s,s);seamLines(g,s,s/12,.28,3);});
 T.wood=base(53,.8,.3,12,8,.15);
 T.default=T.concrete;
 // Façade : étages de 3,6 m, travées de 4 m (tuile 16 × 14,4 m).
 const facade=(emissive)=>canvasTex((g,s)=>{
  const cols=4,rows=4;g.fillStyle=emissive?'#000':'#9aa1ad';g.fillRect(0,0,s,s);
  if(!emissive){noiseFill(g,s,61,.7,.25,5);}
  const cw=s/cols,rh=s/rows;let r=99;const rn=()=>{r=(r*1664525+1013904223)>>>0;return r/4294967296;};
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const x=i*cw+cw*.18,y=j*rh+rh*.22,w=cw*.64,h=rh*.52,lit=rn()>.6;
   if(emissive){if(lit){g.fillStyle=rn()>.2?'#ffc878':'#8fe0ff';g.fillRect(x,y,w,h);}}
   else{g.fillStyle=lit?'#d8d0b0':'#1a222c';g.fillRect(x,y,w,h);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x,y,w,h*.12);g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=3;g.strokeRect(x,y,w,h);}
  }
  if(!emissive){g.fillStyle='rgba(0,0,0,.28)';for(let j=0;j<rows;j++)g.fillRect(0,j*rh,s,4);}
 },512);
 T.facade=facade(false);T.facadeEm=facade(true);
 return T;
}

function patchMaterial(mat,T,win,tile=24){
 mat.onBeforeCompile=sh=>{
  sh.uniforms.uTile={value:1/tile};sh.uniforms.uWin={value:win};sh.uniforms.uFac={value:T.facade};sh.uniforms.uFacEm={value:T.facadeEm};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec3 vWN;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\n vec4 wp0=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\n wp0=instanceMatrix*wp0;\n#endif\n vWP=(modelMatrix*wp0).xyz; vWN=normal;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec3 vWN;uniform float uTile;uniform float uWin;uniform sampler2D uFac;uniform sampler2D uFacEm;')
   .replace('#include <map_fragment>',`
    vec3 an=abs(vWN); bool sideF=an.y<0.5;
    float hh=an.x>an.z?vWP.z:vWP.x;
    vec2 uvF=vec2(hh/16.0,vWP.y/14.4);
    vec4 sampledDiffuseColor = !sideF ? texture2D(map,vWP.xz*uTile) : (uWin>0.5 ? texture2D(uFac,uvF) : texture2D(map,vec2(hh,vWP.y)*uTile));
    diffuseColor *= sampledDiffuseColor;`)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n if(sideF) totalEmissiveRadiance += texture2D(uFacEm,uvF).rgb*uWin*1.6;');
 };
 mat.customProgramCacheKey=()=>'story-'+win+'-'+tile;
}

// ───────── Sol 2D
function paintGround(spec,th){
 const {W,H,S,X,Y,rects,paths,dots,obs,rnd,theme}=spec;
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 const [c1,c2,c3]=th.ground.map(rgb);const seed=spec.seed;
 const im=g.createImageData(W,H),d=im.data;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const mx=x/S,my=y/S,low=fbm(mx/22,my/22,seed,4),mid=fbm(mx/4.5,my/4.5,seed+9,3),pa=fbm(mx/34,my/34,seed+31,3);
  let col=mix(c1,c2,low);col=mix(col,c3,clamp((pa-th.patch)*4,0,1)*.7);
  const k=(.82+.36*mid)*(.93+.14*hash(x,y,seed));
  const o=(y*W+x)*4;d[o]=clamp(col[0]*k,0,255);d[o+1]=clamp(col[1]*k,0,255);d[o+2]=clamp(col[2]*k,0,255);d[o+3]=255;
 }
 g.putImageData(im,0,0);
 // Débris, herbes, flaques.
 const spots=Math.round(W*H/S/S/18);
 for(let i=0;i<spots;i++){
  const x=rnd()*W,y=rnd()*H,r=S*(.15+rnd()*.5);
  if(theme==='forest'||theme==='garden'){g.fillStyle=`rgba(${rnd()>.5?'60,95,45':'90,70,40'},${.25+rnd()*.3})`;}
  else g.fillStyle=`rgba(${rnd()>.5?'30,34,40':'110,110,104'},${.15+rnd()*.25})`;
  g.fillRect(x,y,r*(1+rnd()),r*(.6+rnd()));
 }
 // Zones : sols des aires, salles, plateformes et liaisons.
 const pat=(()=>{const p=document.createElement('canvas');p.width=p.height=256;const q=p.getContext('2d');
  const im2=q.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const n=fbm(x/32,y/32,3,3),o=(y*256+x)*4,k=170+(n-.5)*70+hash(x,y,3)*14;im2.data[o]=im2.data[o+1]=im2.data[o+2]=k;im2.data[o+3]=255;}q.putImageData(im2,0,0);return g.createPattern(p,'repeat');})();
 for(const q of rects){
  const [bc,ba]=th.zone[q[4]==='b'?'r':q[4]]||th.zone.a,col=rgb(bc),x=X(q[0]),y=Y(q[3]),w=(q[2]-q[0])*S,h=(q[3]-q[1])*S;
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  g.fillStyle=`rgb(${col})`;g.fillRect(x,y,w,h);
  g.globalCompositeOperation='multiply';g.globalAlpha=.55;g.fillStyle=pat;g.fillRect(x,y,w,h);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  // Joints de dalles (3 m) ou caillebotis (plateformes).
  g.strokeStyle='rgba(8,12,20,.30)';g.lineWidth=Math.max(1,S*.08);g.beginPath();
  if(q[4]==='f'){for(let u=-h;u<w;u+=S*.9){g.moveTo(x+u,y);g.lineTo(x+u+h,y+h);}}
  else{const st=S*(q[4]==='r'?2.5:4);for(let u=st;u<w;u+=st){g.moveTo(x+u,y);g.lineTo(x+u,y+h);}for(let v=st;v<h;v+=st){g.moveTo(x,y+v);g.lineTo(x+w,y+v);}}
  g.stroke();
  // Léger dégradé d'ombre intérieur (bords plus sombres).
  const ig=g.createLinearGradient(x,y,x,y+h);ig.addColorStop(0,'rgba(0,0,0,.14)');ig.addColorStop(.5,'rgba(0,0,0,0)');ig.addColorStop(1,'rgba(0,0,0,.18)');g.fillStyle=ig;g.fillRect(x,y,w,h);
  g.restore();
  g.strokeStyle=th.edge;g.lineWidth=Math.max(1.5,S*.18);g.strokeRect(x+.5,y+.5,w,h);
 }
 // Routes, sentiers : bitume avec bords et axe pointillé.
 g.lineCap='round';g.lineJoin='round';
 for(const p of paths){
  const trace=()=>{g.beginPath();for(let i=0;i<p.length;i+=2)g[i?'lineTo':'moveTo'](X(p[i]),Y(p[i+1]));};
  trace();g.strokeStyle=theme==='forest'||theme==='garden'?'rgba(86,72,50,.95)':'rgba(30,34,40,.96)';g.lineWidth=Math.max(6,S*7);g.stroke();
  trace();g.strokeStyle='rgba(255,255,255,.07)';g.lineWidth=Math.max(5,S*6.2);g.stroke();
  trace();g.setLineDash([S*2.2,S*2.6]);g.strokeStyle=th.line;g.globalAlpha=.7;g.lineWidth=Math.max(1.2,S*.18);g.stroke();g.setLineDash([]);g.globalAlpha=1;
 }
 // Fissures, taches d'huile et flaques.
 g.lineWidth=Math.max(1,S*.06);
 for(let i=0;i<spots/6;i++){let x=rnd()*W,y=rnd()*H;g.strokeStyle=`rgba(6,8,12,${.25+rnd()*.25})`;g.beginPath();g.moveTo(x,y);for(let s=0;s<6;s++){x+=(rnd()-.4)*S*4;y+=(rnd()-.5)*S*4;g.lineTo(x,y);}g.stroke();}
 for(let i=0;i<(theme==='forest'||theme==='garden'?0:spots/40);i++){const x=rnd()*W,y=rnd()*H,r=S*(.8+rnd()*2.2),gr=g.createRadialGradient(x,y,0,x,y,r);
  gr.addColorStop(0,'rgba(120,160,200,.16)');gr.addColorStop(.8,'rgba(70,100,140,.08)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.ellipse(x,y,r,r*.6,rnd()*3,0,7);g.fill();}
 // Ombres de contact sous les volumes (pied des murs plus sombre).
 g.save();g.filter=`blur(${Math.max(2,S*.9)}px)`;g.fillStyle='rgba(0,2,8,.55)';
 for(const o of obs){if(o.h<.9||!(o.hx>0)||o.w)continue;const k=/^(trunk|tree|arbre)/i.test(o.k);
  if(k){g.beginPath();g.arc(X(o.x),Y(o.z),S*1.8,0,7);g.fill();continue;}
  g.fillRect(X(o.x-o.hx)-S*.35,Y(o.z+o.hz)-S*.35,(o.hx*2)*S+S*.7,(o.hz*2)*S+S*.7);}
 g.restore();
 return c;
}

// ───────── Rendu 3D des volumes
function render3D(spec,th,T){
 const {W,H,k,pad,b,obs,rnd}=spec;
 const Wm=W/spec.S,Hm=H/spec.S;
 const L=b[0]-pad/k,ztop=b[3]+pad/k,zlow=ztop-Hm,cx=L+Wm/2,czw=(ztop+zlow)/2;
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const gl=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 gl.setPixelRatio(1);gl.setSize(W,H,false);gl.setClearColor(0x000000,0);
 gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;
 gl.outputColorSpace=THREE.SRGBColorSpace;gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=spec.exposure||1.18;
 const scene=new THREE.Scene();
 // Repère : z' = −z ; la caméra regarde vers le bas, légèrement inclinée depuis le sud (écran haut = +z du monde).
 const th0=THREE.MathUtils.degToRad(spec.tilt),cz=-czw;
 const cam=new THREE.OrthographicCamera(-Wm/2,Wm/2,Hm*Math.cos(th0)/2,-Hm*Math.cos(th0)/2,1,6000);
 const D=2500;cam.position.set(cx,D*Math.cos(th0),cz+D*Math.sin(th0));cam.up.set(0,Math.sin(th0),-Math.cos(th0));cam.lookAt(cx,0,cz);
 // Lumières : soleil bas (ombres longues vers l'est et le sud), ciel froid.
 scene.add(new THREE.HemisphereLight(th.hemiSky,th.hemiGround,th.hemiI));
 const sun=new THREE.DirectionalLight(th.sun,th.sunI);const dir=new THREE.Vector3(.72,-1,-.16).normalize();
 sun.position.set(cx,0,cz).addScaledVector(dir,-900);sun.target.position.set(cx,0,cz);scene.add(sun,sun.target);
 const R=Math.max(Wm,Hm)*.78+80;Object.assign(sun.shadow.camera,{left:-R,right:R,top:R,bottom:-R,near:10,far:2400});sun.shadow.camera.updateProjectionMatrix();
 sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.0004;sun.shadow.normalBias=.25;
 const fill=new THREE.DirectionalLight(th.hemiSky,.7);fill.position.set(cx-120,420,cz+520);fill.target.position.set(cx,0,cz);scene.add(fill,fill.target);
 // Sol récepteur d'ombres.
 const gp=new THREE.Mesh(new THREE.PlaneGeometry(Wm*3,Hm*3),new THREE.ShadowMaterial({opacity:.5,color:0x02060e}));gp.rotation.x=-Math.PI/2;gp.position.set(cx,.02,cz);gp.receiveShadow=true;scene.add(gp);

 // Matériaux par surface.
 const mats={};const maxAniso=gl.capabilities.getMaxAnisotropy();for(const t of Object.values(T))t.anisotropy=Math.min(8,maxAniso);
 const matFor=(key,tex,rough,metal,win,emis)=>{const m=new THREE.MeshStandardMaterial({map:tex,roughness:rough,metalness:metal,emissive:emis||0x000000});patchMaterial(m,T,win);return mats[key]=m;};
 matFor('concrete',T.concrete,.92,.05,1);matFor('metal',T.metal,.5,.55,0);matFor('brick',T.brick,.9,.02,1);matFor('rock',T.rock,.98,0,0);
 matFor('glass',T.glass,.18,.35,0,0x0b2a3a);matFor('wood',T.wood,.85,0,0);matFor('default',T.concrete,.9,.05,1);matFor('roofunit',T.metal,.55,.5,0);
 matFor('slab',T.concrete,.88,.05,0);
 const rail=new THREE.MeshStandardMaterial({color:0xd8e4f2,roughness:.4,metalness:.6});
 const leaf=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95,metalness:0,flatShading:false});

 const boxes={};const add=(key,x,y,z,sx,sy,sz,col)=>{(boxes[key]||(boxes[key]=[])).push([x,y,z,sx,sy,sz,col]);};
 const trees=[];const tint=(hex,m)=>{const c=new THREE.Color(hex);c.multiplyScalar(m);return c;};
 const kindOf=o=>/^(trunk|tree|arbre)/i.test(o.k)?'tree':/cliff|falaise|rock|cave-wall/i.test(o.k)||o.s==='rock'?'rock':/garde-corps|^post$|fence|barri/i.test(o.k)?'rail':null;
 const solid=obs.filter(o=>o.hx>0&&o.hz>0&&Number.isFinite(o.x)&&Number.isFinite(o.z)&&!/ceiling|plafond|^light|lamp/i.test(o.k));
 const cnt={tree:0,body:0};
 for(const o of solid){
  let y0=o.y,h=o.h;if(y0<0){h=y0+h;y0=0;if(h<.25)continue;}
  const kind=kindOf(o),sx=o.hx*2,sz=o.hz*2,flat=o.w||(h<.9&&y0>.5);
  if(kind==='tree'){if(h>=.8){trees.push([o.x,y0+Math.max(h*.62,2.2),-o.z,(h>5?2.6:2.1)*(.85+rnd()*.35)]);cnt.tree++;}continue;}
  if(kind==='rail'){if(h>=.25)add('rail',o.x,y0+h/2,-o.z,Math.max(.25,sx),h,Math.max(.25,sz),new THREE.Color(0xffffff));continue;}
  if(h<.25)continue;
  const surf=th.surf[o.s]?o.s:'default',tcol=new THREE.Color(th.surf[surf]);
  if(flat){const th2=Math.max(h,.35);add('slab',o.x,y0+th2/2,-o.z,sx,th2,sz,tint(th.surf[surf],.8+rnd()*.2));continue;}
  const key=kind==='rock'?'rock':surf;cnt.body++;
  add(key,o.x,y0+h/2,-o.z,sx,h,sz,tcol.multiplyScalar(.82+rnd()*.26));
  // Détails de toiture : acrotère, groupes techniques, lanterneaux.
  if(!kind&&sx*sz>=110&&h>=3){
   const top=y0+h,pw=.45;
   add('roofunit',o.x,top+.35,-o.z-o.hz+pw/2,sx,.7,pw,tint(0x8a96a6,1));add('roofunit',o.x,top+.35,-o.z+o.hz-pw/2,sx,.7,pw,tint(0x8a96a6,1));
   add('roofunit',o.x-o.hx+pw/2,top+.35,-o.z,pw,.7,sz,tint(0x8a96a6,1));add('roofunit',o.x+o.hx-pw/2,top+.35,-o.z,pw,.7,sz,tint(0x8a96a6,1));
   const n=Math.min(9,2+Math.floor(sx*sz/220));
   for(let i=0;i<n;i++){const w=1.2+rnd()*2.6,d=1.2+rnd()*2.4,uh=.6+rnd()*1.5,px=o.x+(rnd()*2-1)*(o.hx-w/2-1),pz=o.z+(rnd()*2-1)*(o.hz-d/2-1);
    add(rnd()>.78?'glass':'roofunit',px,top+uh/2,-pz,w,uh,d,tint(0xc8d0da,.75+rnd()*.4));}
  }
 }
 const unit=new THREE.BoxGeometry(1,1,1);
 for(const [key,list] of Object.entries(boxes)){
  const m=key==='rail'?rail:mats[key];const im=new THREE.InstancedMesh(unit,m,list.length);im.castShadow=true;im.receiveShadow=true;
  const mtx=new THREE.Matrix4();list.forEach((v,i)=>{mtx.compose(new THREE.Vector3(v[0],v[1],v[2]),new THREE.Quaternion(),new THREE.Vector3(v[3],v[4],v[5]));im.setMatrixAt(i,mtx);im.setColorAt(i,v[6]);});
  im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;scene.add(im);
 }
 if(trees.length){
  const sphere=new THREE.IcosahedronGeometry(1,2);const im=new THREE.InstancedMesh(sphere,leaf,trees.length);im.castShadow=true;im.receiveShadow=true;
  const mtx=new THREE.Matrix4();trees.forEach((t,i)=>{mtx.compose(new THREE.Vector3(t[0],t[1],t[2]),new THREE.Quaternion(),new THREE.Vector3(t[3],t[3]*(.8+rnd()*.25),t[3]));im.setMatrixAt(i,mtx);
   im.setColorAt(i,tint(th.tree,.42+rnd()*.6));});
  scene.add(im);
 }
 gl.render(scene,cam);
 const flat=document.createElement('canvas');flat.width=W;flat.height=H;flat.getContext('2d').drawImage(canvas,0,0);
 gl.dispose();gl.forceContextLoss();
 return {canvas:flat,cnt};
}

// ───────── Composition finale
export function renderChapter(spec){
 const th=THEMES[spec.theme]||THEMES.urban;
 let r=spec.seed;spec.rnd=()=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return r/4294967296;};
 spec.S=spec.k*spec.f;spec.X=x=>(x-spec.b[0])*spec.S+spec.pad*spec.f;spec.Y=z=>(spec.b[3]-z)*spec.S+spec.pad*spec.f;
 // L'emprise au sol en pixels : pad en unités du plan × f ; la caméra est calée sur le même cadre (voir render3D).
 spec.pad=spec.pad;spec.W=spec.W;spec.H=spec.H;
 const ground=paintGround(spec,th);
 const T=makeTextures();
 const {canvas:l3,cnt}=render3D(spec,th,T);
 const out=document.createElement('canvas');out.width=spec.W;out.height=spec.H;const g=out.getContext('2d');
 g.drawImage(ground,0,0);g.drawImage(l3,0,0);
 // Brume légère, étalonnage, éclat des zones.
 const hz=g.createLinearGradient(0,0,0,spec.H);hz.addColorStop(0,th.haze);hz.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=hz;g.fillRect(0,0,spec.W,spec.H);
 g.fillStyle=th.grade;g.fillRect(0,0,spec.W,spec.H);
 g.globalCompositeOperation='lighter';
 for(const d of spec.dots){const gx=spec.X(d.x),gy=spec.Y(d.z),rr=spec.S*14,rg=g.createRadialGradient(gx,gy,0,gx,gy,rr);rg.addColorStop(0,th.glow);rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(gx-rr,gy-rr,rr*2,rr*2);}
 g.globalCompositeOperation='source-over';
 const vg=g.createRadialGradient(spec.W/2,spec.H/2,Math.min(spec.W,spec.H)*.38,spec.W/2,spec.H/2,Math.max(spec.W,spec.H)*.78);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(2,6,14,.45)');g.fillStyle=vg;g.fillRect(0,0,spec.W,spec.H);
 // Grain de pellicule.
 const gr=g.getImageData(0,0,spec.W,spec.H),px=gr.data;for(let i=0;i<px.length;i+=4){const n=(hash(i,3,9)-.5)*8;px[i]+=n;px[i+1]+=n;px[i+2]+=n;}g.putImageData(gr,0,0);
 return {url:out.toDataURL('image/webp',.8),cnt};
}
