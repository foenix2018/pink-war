// Montagne du refuge, 1 280 m sur 1 280 : relief à niveaux continus, forêt, rochers, sous-bois, lac, rivière, lieux, chaînes lointaines et ciel.
// Modèles, lumière et ombres viennent de Blender (tools/blender/montagne) ; ici, seul ce qui est près est dessiné en détail.
import {ShaderChunk} from './vendor/three.module.min.js';
import {bakedLights,compressee} from './m18-rendu.js?v=montagne-2';
import {chargerMontagne,reliefLointain,hasard,rayonTronc,ENTERRE,COEUR,X0,Z0,N,PAS} from './montagne-terrain.js?v=2';
const RACINE=new URL('./assets/montagne/',import.meta.url),SOLEIL=[-.42433,.23355,.86840];
const LUMIERES=bakedLights(ShaderChunk.lights_fragment_begin,{ambiance:false});
const souffler=()=>new Promise(r=>setTimeout(r,0));
/** Brume : la teinte du ciel à l'horizon, dans la direction du regard. */
const VOILE=`#ifndef BRUMEUX
#define BRUMEUX 1.0
#endif
uniform sampler2D uBrume;
vec4 pmVoile(vec4 c,vec3 m){vec3 d=m-cameraPosition;float l=length(d)*BRUMEUX;float f=1.0-exp(-pow(l/1900.0,1.22));
#ifdef LOINTAIN
f=max(f,smoothstep(2100.0,3050.0,max(abs(m.x),abs(m.z+80.0))));
#endif
return vec4(mix(c.rgb,texture2D(uBrume,vec2(atan(d.z,d.x)*.1591549+.5,.5)).rgb,f),c.a);}
`;
const FIN='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor=pmVoile(gl_FragColor,vM);\n';
const BRUIT='float pmTrame(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}\n';
const ECLAIRE=`const vec3 S=vec3(${SOLEIL.map(v=>v.toFixed(5)).join(',')}),CS=vec3(2.55,1.428,.969),CC=vec3(.344,.318,.482);
vec3 pmLumiere(vec3 n,float soleil,float ciel){return CS*soleil*max(dot(n,S),0.0)+CC*ciel*(.62+.38*n.y)+.02;}
`;
const HAUTEUR=`uniform highp sampler2D uHaut;
float pmH(vec2 p){vec2 q=clamp((p-vec2(${X0}.0,${Z0}.0))/${PAS}.0,vec2(0.0),vec2(${N-1}.0-.001));ivec2 i=ivec2(q);vec2 f=q-vec2(i);float a=texelFetch(uHaut,i,0).r,c=texelFetch(uHaut,i+ivec2(1,1),0).r;
if(f.x>=f.y){float b=texelFetch(uHaut,i+ivec2(1,0),0).r;return a+(b-a)*f.x+(c-b)*f.y;}float d=texelFetch(uHaut,i+ivec2(0,1),0).r;return a+(d-a)*f.y+(c-d)*f.x;}
`;
/**
 * @param o renderer, compact (téléphone et profils légers), rendu (createM18Rendu : formats de textures disponibles)
 */
/** Terre et roche mates : sans cela, le soleil rasant fait briller le sol d'origine de la vallée comme de l'eau. */
export function matifier(racine){racine.traverse(m=>{for(const x of [m.material].flat())if(x?.isMeshStandardMaterial&&!x.userData.mat){x.userData.mat=true;const avant=x.onBeforeCompile;x.onBeforeCompile=(s,r)=>{avant?.call(x,s,r);s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.2;material.specularF90*=.12;');};x.customProgramCacheKey=()=>'terre-mate-1';x.needsUpdate=true;}});return racine;}
export async function creerDecorMontagne(T,parent,{renderer,compact=false,rendu=null,ciel=true}={}){
 const M=await chargerMontagne(),D=M.T,groupe=new T.Group();groupe.name='Massif du refuge';
 const astc=!!rendu?.astc,loader=new T.TextureLoader(),bloc=(i,n)=>D.f4(i,n);
 const image=async(nom,{srgb=true,repete=false,mips=true}={})=>{const t=astc?await compressee(T,nom+'-m',RACINE):await loader.loadAsync(new URL(nom+'.webp?v=2',RACINE).href);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;if(repete)t.wrapS=t.wrapT=T.RepeatWrapping;if(!mips&&!astc){t.generateMipmaps=false;t.minFilter=T.LinearFilter;}t.anisotropy=compact?2:Math.min(8,renderer.capabilities?.getMaxAnisotropy?.()||1);return t;};
 let sol,poids,detail,rameau,lointain,herbes,voute,solLoin,poidsLoin;
 if(compact){sol=await image('sol');poids=await image('poids',{srgb:false});await souffler();detail=await image('detail',{srgb:false,repete:true});rameau=await image('rameau');await souffler();lointain=await image('lointain');herbes=await image('herbes');await souffler();voute=await image('ciel',{mips:false});await souffler();solLoin=await image('sol-loin');poidsLoin=await image('poids-loin',{srgb:false});}
 else [sol,poids,detail,rameau,lointain,herbes,voute,solLoin,poidsLoin]=await Promise.all([image('sol'),image('poids',{srgb:false}),image('detail',{srgb:false,repete:true}),image('rameau'),image('lointain'),image('herbes'),image('ciel',{mips:false}),image('sol-loin'),image('poids-loin',{srgb:false})]);
 voute.wrapS=T.RepeatWrapping;
 const enSRGB=v=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055,br=new Uint8Array(64*4);for(let i=0;i<64;i++){for(let k=0;k<3;k++)br[i*4+k]=Math.round(255*enSRGB(D.brume[i*3+k]));br[i*4+3]=255;}
 const brume=new T.DataTexture(br,64,1,T.RGBAFormat);brume.wrapS=T.RepeatWrapping;brume.magFilter=brume.minFilter=T.LinearFilter;brume.needsUpdate=true;
 const haut=new T.DataTexture(M.H,N,N,T.RedFormat,T.FloatType);haut.magFilter=haut.minFilter=T.NearestFilter;haut.needsUpdate=true;
 const R=compact?95:165,U={uSol:{value:sol},uPoids:{value:poids},uDetail:{value:detail},uBrume:{value:brume},uHaut:{value:haut},uCiel:{value:voute},uTemps:{value:0},uOmbre:{value:new T.Color(.4,.43,.5)},uR:{value:R},uK:{value:D.K},uOeil:{value:new T.Vector3()}};
 const prendre=(...n)=>Object.fromEntries(n.map(k=>[k,U[k]]));
 const nuance=(nom,{uniforms,vertexShader,fragmentShader,...reste})=>new T.ShaderMaterial({name:'Massif · '+nom,uniforms:{...prendre('uBrume'),...uniforms},vertexShader,fragmentShader,fog:false,...reste});
 const poser=(m,nom,ordre=0)=>{m.name=nom;m.renderOrder=ordre;m.raycast=()=>{};m.matrixAutoUpdate=false;Object.assign(m.userData,{noWorldShadow:true,noProjectileContact:true});groupe.add(m);return m;};
 // ---- relief : dalles de 128 m, cinq finesses, sommets fondus d'une finesse à l'autre selon leur distance
 const faireSol=(loin,x0,z0,taille,propres={})=>{const matSol=new T.MeshLambertMaterial({name:loin?'Massif · chaînes':'Massif · sol',fog:false});matSol.defines={...(compact?{LEGER:''}:{}),...(loin?{LOINTAIN:''}:{})};
 matSol.onBeforeCompile=s=>{
  Object.assign(s.uniforms,prendre('uSol','uPoids','uDetail','uBrume','uOmbre','uR','uK','uOeil'),propres);
  s.vertexShader='attribute vec2 aP;uniform float uR;uniform vec3 uOeil;varying vec3 vM,vNm;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;{float f=uR*exp2(aP.y);transformed.y=mix(position.y,aP.x,clamp((distance(position,uOeil)-f*.68)/(f*.3),0.0,1.0));}vM=transformed;vNm=normal;`);
  s.fragmentShader='uniform sampler2D uSol,uPoids,uDetail;uniform vec3 uOmbre;uniform float uK;varying vec3 vM,vNm;vec3 pmLit;\n'+VOILE+s.fragmentShader
   .replace('#include <map_fragment>',`{vec2 u=(vM.xz-vec2(${x0}.0,${z0}.0))/${taille}.0;u.y=1.0-u.y;pmLit=texture2D(uSol,u).rgb*uK;vec3 w=texture2D(uPoids,u).rgb;
vec3 b=pow(abs(normalize(vNm)),vec3(5.0));b/=b.x+b.y+b.z;
float l=distance(vM,cameraPosition),g=texture2D(uDetail,vM.xz*.41).r*.62+texture2D(uDetail,vM.zx*.083+.37).r*.38,q=texture2D(uDetail,vM.xz*.52+.2).b;
#ifdef LEGER
vec2 ax=b.y>.6?vM.xz:b.x>b.z?vM.zy:vM.xy;float r1=texture2D(uDetail,ax*.21).g,r2=texture2D(uDetail,ax*.047).g,r3=texture2D(uDetail,ax*.0123+.3).g,r4=texture2D(uDetail,ax.yx*.0041+.6).g;
#else
#define TRI(k,o) (texture2D(uDetail,vM.zy*(k)+o).g*b.x+texture2D(uDetail,vM.xz*(k)+o).g*b.y+texture2D(uDetail,vM.xy*(k)+o).g*b.z)
float r1=TRI(.21,0.0),r2=TRI(.047,.13),r3=TRI(.0123,.3),r4=(texture2D(uDetail,vM.yz*.0041+.6).g*b.x+texture2D(uDetail,vM.zx*.0041+.6).g*b.y+texture2D(uDetail,vM.yx*.0041+.6).g*b.z);
#endif
float ll=log2(max(l,1.0)),p1=1.0-smoothstep(3.6,5.6,ll),p2=smoothstep(3.2,5.0,ll)*(1.0-smoothstep(5.8,7.6,ll)),p3=smoothstep(5.2,7.0,ll)*(1.0-.55*smoothstep(8.6,10.4,ll)),p4=smoothstep(8.0,10.0,ll);   // à chaque distance son échelle : mélangées, les strates deviennent des fibres
float r=clamp(w.r+(r2-.5)*.5*step(.02,w.r)*step(w.r,.98),0.0,1.0),p=clamp(w.g+(q-.5)*.55*step(.02,w.g)*step(w.g,.98),0.0,1.0);
float e=mix((g-.5)*2.5,((r1-.5)*p1+(r2-.5)*(p2+.35*p1)+(r3-.5)*(p3+.3*p2)+(r4-.5)*(p4+.25*p3))*3.6,r);e=mix(e,(q-.5)*2.5,p);e*=1.0-.75*w.b;
pmLit*=exp2(e);pmLit*=mix(vec3(1.0),mix(vec3(1.10,.98,.80),vec3(.86,1.06,.98),g),(1.0-r)*(1.0-p)*(1.0-w.b)*.8);diffuseColor.rgb=clamp(pmLit*1.7,vec3(.02),vec3(.7));}`)
   .replace('#include <lights_fragment_begin>',LUMIERES).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectDiffuse=pmLit*mix(uOmbre,vec3(1.0),pwOmbre);')
   .replace('#include <fog_fragment>','gl_FragColor=pmVoile(gl_FragColor,vM);');
 };
 matSol.customProgramCacheKey=()=>'pw-massif-sol-2'+(loin?'-loin':'');return matSol;};
 const matSol=faireSol(false,X0,Z0,1280);
 const K=64,H=M.H,dalles=[],indices=[];
 const triangles=(pas,garde=null)=>{const L=[];for(let j=0;j<K;j+=pas)for(let i=0;i<K;i+=pas){if(garde&&!garde(i,j))continue;const a=j*(K+1)+i,b=a+pas,d=a+pas*(K+1),c=d+pas;L.push(a,c,b,a,d,c);}return new T.BufferAttribute(Uint16Array.from(L),1);};
 for(let l=0;l<6;l++)indices.push(triangles(1<<l));
 const niveauDe=(i,j)=>{let v=0;while(v<6&&!((i|j)>>v&1))v++;return v;};
 /** Découpe un relief en dalles de 64 cases. `creux` : rectangle dont le décor vient d'ailleurs ; `lisere` : cases gardées à l'intérieur, sous le bord voisin. */
 async function daller({H,n:N,pas:PAS,x0:X0,z0:Z0},mat,R,creux,lisere,nom){const G=N-1,C=creux,dedans=(x,z,m)=>x>C.x0+m&&x<C.x1-m&&z>C.z0+m&&z<C.z1-m;
  for(let dj=0;dj<G/K;dj++){for(let di=0;di<G/K;di++){
   const n=(K+1)*(K+1),p=new Float32Array(n*3),q=new Float32Array(n*2),nm=new Int8Array(n*4);let lo=1e9,hi=-1e9;const x0=X0+di*K*PAS,z0=Z0+dj*K*PAS,x1=x0+K*PAS,z1=z0+K*PAS,coeur=x0<C.x1&&x1>C.x0&&z0<C.z1&&z1>C.z0;
   for(let j=0;j<=K;j++)for(let i=0;i<=K;i++){
    const I=di*K+i,J=dj*K+j,k=J*N+I,o=j*(K+1)+i,h=H[k],v=niveauDe(I,J),s=1<<v,x=X0+I*PAS,z=Z0+J*PAS;p[o*3]=x;p[o*3+1]=h;p[o*3+2]=z;let b=h;
    const bord=x>=C.x0-.1&&x<=C.x1+.1&&z>=C.z0-.1&&z<=C.z1+.1;
    if(!bord&&v<5){const io=I>>v&1,jo=J>>v&1,a=I-(io?s:0),c=I+(io?s:0),d=J-(jo?s:0),e=J+(jo?s:0);if(a>=0&&d>=0&&c<N&&e<N)b=(H[d*N+a]+H[e*N+c])/2;}
    q[o*2]=b;q[o*2+1]=v;if(!dedans(x,z,lisere)){lo=Math.min(lo,h);hi=Math.max(hi,h);}
    const gx=(H[J*N+Math.min(G,I+1)]-H[J*N+Math.max(0,I-1)])/(2*PAS),gz=(H[Math.min(G,J+1)*N+I]-H[Math.max(0,J-1)*N+I])/(2*PAS),L=127/Math.hypot(gx,1,gz);nm[o*4]=-gx*L;nm[o*4+1]=L;nm[o*4+2]=-gz*L;
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('aP',new T.BufferAttribute(q,2));g.setAttribute('normal',new T.BufferAttribute(nm,4,true));
   const propre=coeur?[triangles(1,(i,j)=>!dedans(x0+(i+.5)*PAS,z0+(j+.5)*PAS,lisere))]:null;if(propre&&!propre[0].count){g.dispose();continue;}
   g.boundingBox=new T.Box3(new T.Vector3(x0,lo,z0),new T.Vector3(x1,hi,z1));g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere());
   g.setIndex((propre||indices)[0]);const m=poser(new T.Mesh(g,mat),nom);m.receiveShadow=true;dalles.push({g,m,propre,lod:0,R});
  }if(dj%3===2)await souffler();}
 }
 await daller({H,n:N,pas:PAS,x0:X0,z0:Z0},matSol,R,COEUR,0,'Massif · dalle');
 // chaînes de montagnes et plaine de Vesper, sur 6 400 m ; une rangée de cases passe sous le bord de la carte
 const loin=reliefLointain(D,compact),RL=compact?420:760;
 await daller(loin,faireSol(true,loin.x0,loin.z0,6400,{uSol:{value:solLoin},uPoids:{value:poidsLoin},uK:{value:loin.K},uR:{value:RL}}),RL,{x0:X0,x1:X0+1280,z0:Z0,z1:Z0+1280},loin.pas,'Massif · chaîne');
 function finesse(p){for(const d of dalles){if(d.propre)continue;const q=d.g.boundingBox.distanceToPoint(p),l=q<d.R?0:Math.min(5,1+Math.floor(Math.log2(q/d.R)));if(l!==d.lod){d.lod=l;d.g.setIndex(indices[l]);}}}
 // ---- modèles répétés : forêt, rochers, bois mort
 const geometrie=g=>{const b=new T.InstancedBufferGeometry();b.setAttribute('position',new T.BufferAttribute(bloc(g.p,g.nv*3),3));b.setAttribute('normal',new T.BufferAttribute(D.i1(g.n,g.nv*4),4,true));if(g.u!=null)b.setAttribute('uv',new T.BufferAttribute(bloc(g.u,g.nv*2),2));if(g.a!=null)b.setAttribute('aAO',new T.BufferAttribute(D.u1(g.a,g.nv),1,true));if(g.c!=null)b.setAttribute('aC',new T.BufferAttribute(D.u1(g.c,g.nv*4),4,true));b.setIndex(new T.BufferAttribute(g.nv<65536?D.u2(g.i,g.ni):D.u4(g.i,g.ni),1));return b;};
 function serie(g,mat,nom,max,parent=groupe){const a=new T.InstancedBufferAttribute(new Float32Array(max*4),4),b=new T.InstancedBufferAttribute(new Float32Array(max*4),4);a.setUsage(T.DynamicDrawUsage);b.setUsage(T.DynamicDrawUsage);g.setAttribute('iA',a);g.setAttribute('iB',b);g.instanceCount=0;const m=poser(new T.Mesh(g,mat),nom);m.frustumCulled=false;return {g,a,b,m,max,n:0};}
 const vider=L=>{for(const s of L)s.n=0;},ajouter=(s,x,y,z,h,r,so,ci,te)=>{if(s.n>=s.max)return;const k=s.n++*4;s.a.array[k]=x;s.a.array[k+1]=y;s.a.array[k+2]=z;s.a.array[k+3]=h;s.b.array[k]=r;s.b.array[k+1]=so;s.b.array[k+2]=ci;s.b.array[k+3]=te;},envoyer=L=>{for(const s of L){s.g.instanceCount=s.n;s.m.visible=s.n>0;if(!s.n)continue;for(const q of [s.a,s.b]){q.clearUpdateRanges();q.addUpdateRange(0,s.n*4);q.needsUpdate=true;}}};
 /** Rangement par cases de 32 m, déjà triées par l'outil Blender. */
 const cases=(xs,zs,n)=>{const d=new Uint32Array(1601);let c=0;for(let i=0;i<n;i++){const q=Math.floor((zs[i]-Z0)/32)*40+Math.floor((xs[i]-X0)/32);while(c<=q)d[c++]=i;}while(c<=1600)d[c++]=n;return d;};
 const autour=(d,p,r,f)=>{const i0=Math.max(0,Math.floor((p.x-r-X0)/32)),i1=Math.min(39,Math.floor((p.x+r-X0)/32)),j0=Math.max(0,Math.floor((p.z-r-Z0)/32)),j1=Math.min(39,Math.floor((p.z+r-Z0)/32));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const c=j*40+i;for(let k=d[c];k<d[c+1];k++)f(k);}};
 const PRES=compact?[11,42]:[27,92],BANDE=compact?[3,8]:[5,14];
 const POSE='attribute vec4 iA,iB;varying vec3 vM;varying vec3 vN;varying vec4 vL;mat2 pmT(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}\n';
 const matArbre=proche=>nuance(proche?'arbre proche':'arbre',{side:T.DoubleSide,uniforms:{uMap:{value:rameau},...prendre('uTemps'),uZ:{value:proche?new T.Vector4(-2,-1,PRES[0],PRES[0]+BANDE[0]):new T.Vector4(PRES[0],PRES[0]+BANDE[0],PRES[1],PRES[1]+BANDE[1])}},
  vertexShader:POSE+`attribute float aAO;uniform float uTemps;varying vec2 vU;varying float vD;void main(){vec3 p=position*iA.w;mat2 r=pmT(iB.x);p.xz=r*p.xz;vec3 n=normal;n.xz=r*n.xz;vec3 c=vec3(p.x,.28*iA.w*.3,p.z);vN=normalize(mix(n,normalize(c+vec3(0.0,.001,0.0)),uv.x<0.0?0.0:.6));
float s=position.y*position.y*iA.w*.0065;p.xz+=vec2(sin(uTemps*.9+iA.x*.31+position.y*2.0),cos(uTemps*.7+iA.z*.27))*s+(uv.x<0.0?0.0:.012)*vec2(sin(uTemps*2.3+p.x*3.0+p.y*2.0),cos(uTemps*2.0+p.z*3.0));
vM=p+iA.xyz;vU=uv;vL=vec4(iB.y,iB.z,aAO,iB.w);vD=distance(iA.xyz,cameraPosition);gl_Position=projectionMatrix*viewMatrix*vec4(vM,1.0);}`,
  fragmentShader:'uniform sampler2D uMap;uniform vec4 uZ;varying vec3 vM,vN;varying vec4 vL;varying vec2 vU;varying float vD;\n'+VOILE+BRUIT+ECLAIRE+`void main(){float t=pmTrame();if(t<smoothstep(uZ.z,uZ.w,vD)||t>=smoothstep(uZ.x,uZ.y,vD))discard;vec3 a;vec3 n=normalize(vN);float tr=0.0;
if(vU.x<0.0){float f=sin(vU.y*9.0+sin(vU.x*21.0)*2.0)*.5+.5;a=vec3(.105,.078,.060)*(.62+.6*f*fract(sin(floor(vU.x*26.0)*12.9)*437.5));}
else{if(t>=smoothstep(1.4,5.0,distance(vM,cameraPosition)))discard;vec4 c=texture2D(uMap,vU);if(c.a<.36)discard;a=c.rgb/${D.gainFeuille.toFixed(1)}*mix(vec3(1.18,1.0,.72),vec3(.80,.98,1.05),vL.w)*1.15;tr=.34;if(!gl_FrontFacing)a*=.86;}
float ao=vL.z,w=max(dot(n,S)*.72+.28,0.0),k=pow(max(dot(normalize(vM-cameraPosition),S),0.0),6.0)*tr*2.2;
vec3 l=CS*vL.x*(w+k)*ao*ao*.95+CC*vL.y*ao*(.92+.46*n.y);gl_FragColor=vec4(a*l,1.0);`+FIN+'}'});
 const mA=[matArbre(true),matArbre(false)],MAX=compact?[160,900]:[700,3200],arbres=D.modeles.map(g=>serie(geometrie(g),mA[g.niv],'Massif · arbre '+g.e+'/'+g.niv,g.e===3?300:MAX[g.niv]));
 const A=M.arbres,caseA=cases(A.x,A.z,A.nb),lA=D.u1(D.arbres.l,A.nb*2);
 // au loin : une image tournée vers l'œil et une cime vue de dessus
 {const n=8,q=[],P=[],UV=[],Q0=[];
  for(const [x,y,u,v,t]of [[-.2575,-.015,0,1/3,0],[.2575,-.015,1,1/3,0],[.2575,1.015,1,1,0],[-.2575,1.015,0,1,0],[-.32,.36,0,0,1],[.32,.36,1,0,1],[.32,.36,1,1/3,1],[-.32,.36,0,1/3,1]]){P.push(x,y,t?(v?-.32:.32):0);UV.push(u,v);Q0.push(t);}
  const mat=nuance('arbre au loin',{side:T.DoubleSide,uniforms:{uMap:{value:lointain},uZ:{value:new T.Vector2(PRES[1],PRES[1]+BANDE[1])}},
   vertexShader:POSE+`attribute vec2 uv2;attribute float aT;uniform vec2 uZ;varying vec2 vU;varying float vD,vT;void main(){vD=distance(iA.xyz,cameraPosition);if(vD<uZ.x){gl_Position=vec4(2.0,2.0,2.0,1.0);return;}
vec2 v=normalize(cameraPosition.xz-iA.xz);vec3 p=position*iA.w;float e=floor(iB.w);vec2 d=vec2(v.y,-v.x);if(aT<.5){p.xz=d*p.x;vN=vec3(v.x,0.0,v.y);}else{p.xz=pmT(iB.x)*p.xz;vN=vec3(0.0,1.0,0.0);}
vT=aT<.5?uv2.x*2.0-1.0:9.0;vM=p+iA.xyz;vU=vec2((e+uv2.x*.98+.01)*.25,uv2.y);vL=vec4(iB.y,iB.z,position.y,fract(iB.w));gl_Position=projectionMatrix*viewMatrix*vec4(vM,1.0);}`,
   fragmentShader:'uniform sampler2D uMap;uniform vec2 uZ;varying vec3 vM,vN;varying vec4 vL;varying vec2 vU;varying float vD,vT;\n'+VOILE+BRUIT+ECLAIRE+`void main(){if(pmTrame()>=smoothstep(uZ.x,uZ.y,vD))discard;vec4 c=texture2D(uMap,vU);vec3 e=normalize(cameraPosition-vM);if(vT>8.0){if(abs(e.y)<.22)discard;}
if(c.a<mix(.42,.24,smoothstep(120.0,500.0,vD)))discard;vec3 n=vT>8.0?vec3(0.0,1.0,0.0):normalize(vN+vec3(vN.z,0.0,-vN.x)*vT*1.1+vec3(0.0,.28,0.0));float ao=mix(.42,.95,smoothstep(0.0,.9,vL.z));
float w=max(dot(n,S)*.72+.28,0.0);vec3 a=c.rgb/${D.gainFeuille.toFixed(1)}*mix(vec3(1.18,1.0,.72),vec3(.80,.98,1.05),vL.w)*1.15;gl_FragColor=vec4(a*(CS*vL.x*w*ao*.86+CC*vL.y*ao*(.92+.46*n.y)),1.0);`+FIN+'}'});
  for(let k=0;k<n*n;k++)q.push([]);for(let i=0;i<A.nb;i++)q[Math.min(n-1,Math.floor((A.z[i]-Z0)/160))*n+Math.min(n-1,Math.floor((A.x[i]-X0)/160))].push(i);
  for(const L of q){if(!L.length)continue;const g=new T.InstancedBufferGeometry(),a=new Float32Array(L.length*4),b=new Float32Array(L.length*4),bb=new T.Box3();
   L.forEach((i,k)=>{a.set([A.x[i],A.y[i],A.z[i],A.h[i]],k*4);b.set([hasard(i,1)*6.283,lA[i*2]/255,lA[i*2+1]/255,A.e[i]+hasard(i,2)*.98],k*4);bb.expandByPoint(new T.Vector3(A.x[i]-5,A.y[i]-1,A.z[i]-5));bb.expandByPoint(new T.Vector3(A.x[i]+5,A.y[i]+A.h[i]+1,A.z[i]+5));});
   g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv2',new T.Float32BufferAttribute(UV,2));g.setAttribute('aT',new T.Float32BufferAttribute(Q0,1));g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);g.setAttribute('iA',new T.InstancedBufferAttribute(a,4));g.setAttribute('iB',new T.InstancedBufferAttribute(b,4));g.instanceCount=L.length;g.boundingBox=bb;g.boundingSphere=bb.getBoundingSphere(new T.Sphere());poser(new T.Mesh(g,mat),'Massif · forêt au loin');}
  // la forêt continue au-delà du bord
  {const Q=D.lisiere,nb=compact?2600:Q.nb,p=bloc(Q.p,Q.nb*4),l=D.u1(Q.l,Q.nb*3),g=new T.InstancedBufferGeometry(),a=p.slice(0,nb*4),b=new Float32Array(nb*4);for(let i=0;i<nb;i++)b.set([hasard(i,1)*6.283,l[i*3]/255,l[i*3+1]/255,l[i*3+2]+hasard(i,2)*.98],i*4);
   g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv2',new T.Float32BufferAttribute(UV,2));g.setAttribute('aT',new T.Float32BufferAttribute(Q0,1));g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);g.setAttribute('iA',new T.InstancedBufferAttribute(a,4));g.setAttribute('iB',new T.InstancedBufferAttribute(b,4));g.instanceCount=nb;const m2=mat.clone();Object.assign(m2.uniforms,{uBrume:U.uBrume,uMap:{value:lointain},uZ:{value:new T.Vector2(1,3)}});const m=poser(new T.Mesh(g,m2),'Massif · lisière');m.frustumCulled=false;}
 }
 const regard=new T.Vector3();
 /** Hors du cône de vue élargi, rien n'est envoyé. */
 const visible=(p,x,y,z,r)=>{const dx=x-p.x,dy=y-p.y,dz=z-p.z,d=Math.hypot(dx,dy,dz);return d<r+4||(dx*regard.x+dy*regard.y+dz*regard.z)/d>coneMin-r/d;};let coneMin=.2;
 function foret(p){vider(arbres);const r1=PRES[0]+BANDE[0],r2=PRES[1]+BANDE[1];autour(caseA,p,r2,i=>{const x=A.x[i],y=A.y[i],z=A.z[i],h=A.h[i],d=Math.hypot(x-p.x,y-p.y,z-p.z);if(d>r2+3||!visible(p,x,y+h/2,z,h*.6))return;const e=A.e[i],r=hasard(i,1)*6.283,s=lA[i*2]/255,c=lA[i*2+1]/255,t=hasard(i,2);if(d<r1+3)ajouter(arbres[e*2],x,y,z,h,r,s,c,t);if(d>PRES[0]-3)ajouter(arbres[e*2+1],x,y,z,h,r,s,c,t);});envoyer(arbres);}
 // rochers
 const matRoche=nuance('rocher',{uniforms:prendre('uDetail','uSol','uK'),
  vertexShader:POSE+`varying vec3 vP;void main(){mat2 r=pmT(iB.x);vec3 p=position*iA.w;p.xz=r*p.xz;vec3 n=normal;n.xz=r*n.xz;vN=n;vP=position;vL=vec4(iB.yz,iA.w,iB.w);vM=p+iA.xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vM,1.0);}`,
  fragmentShader:'uniform sampler2D uDetail,uSol;uniform float uK;varying vec3 vM,vN,vP;varying vec4 vL;\n'+VOILE+ECLAIRE+`void main(){vec3 n=normalize(vN),b=pow(abs(n),vec3(4.0));b/=b.x+b.y+b.z;float d=texture2D(uDetail,vM.zy*.34).g*b.x+texture2D(uDetail,vM.xz*.34).g*b.y+texture2D(uDetail,vM.xy*.34).g*b.z,f=texture2D(uDetail,vM.zy*.09).g*b.x+texture2D(uDetail,vM.xz*.09).g*b.y+texture2D(uDetail,vM.xy*.09).g*b.z;
vec3 a=mix(vec3(.165,.145,.130),vec3(.21,.185,.165),vL.w)*exp2((d-.5)*2.1+(f-.5)*1.5);a=mix(a,vec3(.055,.062,.026)*exp2((d-.5)*2.0),smoothstep(.55,.95,n.y+(f-.5)*.9)*smoothstep(.2,.7,1.0-vL.x*.5)*.75);
float bas=smoothstep(-.05,.45,vP.y);vec3 c=a*pmLumiere(n,vL.x,vL.y*mix(.45,1.0,bas));gl_FragColor=vec4(c,1.0);`+FIN+'}'});
 const Rk=M.rochers,caseR=cases(Rk.x,Rk.z,Rk.nb),lR=D.u1(D.rochers.l,Rk.nb*2),blocs=D.blocs.map(g=>serie(geometrie(g),matRoche,'Massif · rocher '+g.e+'/'+g.niv,g.niv?(compact?300:1200):(compact?60:220))),LR=compact?[16,70,260]:[42,170,620];
 function rochers(p){vider(blocs);autour(caseR,p,LR[2],i=>{const x=Rk.x[i],y=Rk.y[i],z=Rk.z[i],t=Rk.t[i],d=Math.hypot(x-p.x,y-p.y,z-p.z);if(d>LR[1]*Math.max(.35,t)&&(t<1.1||d>LR[2])||!visible(p,x,y,z,t*1.2))return;ajouter(blocs[(i%4)*2+(d<LR[0]*Math.max(.6,t)?0:1)],x,y,z,t,hasard(i,3)*6.283,lR[i*2]/255,lR[i*2+1]/255,hasard(i,4));});envoyer(blocs);}
 // ---- lieux : lumière cuite par sommet ; troncs et souches en série
 const matCuit=(serie_,KL,brumeux=1)=>nuance(serie_?'bois mort':'lieu',{defines:{BRUMEUX:brumeux.toFixed(2)},side:serie_?T.FrontSide:T.DoubleSide,uniforms:{...prendre('uDetail','uTemps'),uKL:{value:KL},uLueur:{value:0},uD:{value:1}},
  vertexShader:(serie_?POSE:'varying vec3 vM,vN;varying vec4 vL;\n')+`attribute vec4 aC;varying vec3 vC;vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}void main(){vC=lin(aC.rgb);${serie_?'mat2 r=pmT(iB.x);vec3 p=position*iA.w;p.xz=r*p.xz;vN=normal;vN.xz=r*vN.xz;vM=p+iA.xyz;vL=vec4(mix(iB.z*.42,1.0,iB.y));':'vN=normal;vM=(modelMatrix*vec4(position,1.0)).xyz;vL=vec4(1.0);'}gl_Position=projectionMatrix*viewMatrix*vec4(vM,1.0);}`,
  fragmentShader:'uniform sampler2D uDetail;uniform float uKL,uLueur,uTemps,uD;varying vec3 vM,vN,vC;varying vec4 vL;\n'+VOILE+`void main(){vec3 n=abs(normalize(vN));float d=n.y>.6?texture2D(uDetail,vM.xz*.7).g:texture2D(uDetail,vec2(vM.x+vM.z,vM.y)*vec2(.7,.5)).g;vec3 c=vC*uKL*vL.x*exp2((d-.5)*1.2*uD);if(uLueur>0.0)c*=uLueur;gl_FragColor=vec4(c,1.0);`+FIN+'}'});
 const cuit=matCuit(false,D.KL),lueur=matCuit(false,D.KL);lueur.uniforms.uLueur.value=1.6;lueur.uniforms.uD.value=0;
 for(const [nom,x,y,z,yaw]of D.lieux)for(const [role,g]of Object.entries(D.pieces[nom])){const b=geometrie(g),q=new T.BufferGeometry();for(const k of Object.keys(b.attributes))q.setAttribute(k,b.attributes[k]);q.setIndex(b.index);q.computeBoundingSphere();const m=poser(new T.Mesh(q,role==='lueur'?lueur:cuit),'Massif · '+nom+' · '+role);m.position.set(x,y,z);m.rotation.y=yaw;m.updateMatrix();m.updateMatrixWorld(true);m.userData.lieu=true;}
 const Bm=D.bois,bp=D.u2(Bm.p,Bm.nb*2),bl=D.u1(Bm.l,Bm.nb*2),matBois=matCuit(true,D.KL),bois=['tronc','souche'].map(k=>serie(geometrie(D.pieces[k].planche),matBois,'Massif · '+k,compact?40:160));
 const boisY=new Float32Array(Bm.nb);for(let i=0;i<Bm.nb;i++)boisY[i]=hauteurEn(bp[i*2]/50+X0,bp[i*2+1]/50+Z0)-.05;
 function hauteurEn(x,z){const u=(x-X0)/PAS,v=(z-Z0)/PAS,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*N+i;return a>=b?H[k]+(H[k+1]-H[k])*a+(H[k+N+1]-H[k+1])*b:H[k]+(H[k+N]-H[k])*b+(H[k+N+1]-H[k+N])*a;}
 function boisMort(p){vider(bois);const r=compact?55:130;for(let i=0;i<Bm.nb;i++){const x=bp[i*2]/50+X0,z=bp[i*2+1]/50+Z0,y=boisY[i];if(Math.hypot(x-p.x,y-p.y,z-p.z)<r&&visible(p,x,y,z,3))ajouter(bois[i%5<3?0:1],x,y,z,.8+hasard(i,5)*.5,hasard(i,6)*6.283,bl[i*2]/255,bl[i*2+1]/255,0);}envoyer(bois);}
 // ---- sous-bois : un tapis d'herbes qui suit l'œil, posé sur le relief par la carte graphique
 {const L=compact?34:58,nb=compact?1700:7600,g=new T.InstancedBufferGeometry(),P=[],UV=[],I=[];for(let k=0;k<3;k++){const a=k*Math.PI/3+.2,c=Math.cos(a)/2,s=Math.sin(a)/2,o=k*4;P.push(-c,0,-s,c,0,s,c,1,s,-c,1,-s);UV.push(0,0,1,0,1,1,0,1);I.push(o,o+1,o+2,o,o+2,o+3);}
  const a=new Float32Array(nb*4);for(let i=0;i<nb;i++)a.set([hasard(i,7)*L,hasard(i,8)*L,hasard(i,9),hasard(i,10)],i*4);
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setIndex(I);g.setAttribute('iA',new T.InstancedBufferAttribute(a,4));g.instanceCount=nb;
  const m=poser(new T.Mesh(g,nuance('sous-bois',{side:T.DoubleSide,uniforms:{uMap:{value:herbes},uL:{value:L},...prendre('uHaut','uSol','uPoids','uK','uTemps','uOeil')},
   vertexShader:'attribute vec4 iA;uniform sampler2D uSol,uPoids;uniform float uL,uK,uTemps;uniform vec3 uOeil;varying vec3 vM,vC;varying vec2 vU;\n'+HAUTEUR+`void main(){vec2 p=iA.xy+uL*floor((uOeil.xz-iA.xy)/uL+.5);float d=distance(p,uOeil.xz)/(uL*.5);gl_Position=vec4(2.0,2.0,2.0,1.0);if(d>1.0||p.x>${COEUR.x0}.0-.4&&p.x<${COEUR.x1}.0+.4&&p.y>${COEUR.z0}.0-.4&&p.y<${COEUR.z1}.0+.4||abs(p.x)>636.0)return;
vec2 u=(p-vec2(${X0}.0,${Z0}.0))/1280.0;u.y=1.0-u.y;vec3 w=textureLod(uPoids,u,0.0).rgb;float t=iA.z,q=fract(t*97.0),force=1.0-smoothstep(.12,.42,w.r)-smoothstep(.03,.22,w.g)*1.1-w.b*1.5;if(force<=iA.w*.85)return;
float h=pmH(p),e=q<.66?0.0:q<.80?1.0:q<.93?2.0:3.0,k=(e<.5?mix(.42,.92,t):e<1.5?mix(.5,.95,t):e<2.5?mix(.35,.6,t):mix(.45,.75,t))*(1.0-smoothstep(.72,1.0,d))*min(1.0,force*1.6);if(abs(h-uOeil.y)>uL*.9)return;k*=mix(smoothstep(.7,2.2,d*uL*.5),1.0,smoothstep(1.3,2.6,uOeil.y-h));   // rien devant l'œil quand il est au ras du sol

float c=cos(t*43.0),s=sin(t*43.0);vec3 v=position*k*vec3(1.25,1.0,1.25);v.xz=mat2(c,-s,s,c)*v.xz;float b=position.y*position.y*k;v.xz+=vec2(sin(uTemps*1.7+p.x*.6+p.y*.3),cos(uTemps*1.3+p.y*.5))*b*.07;vM=vec3(p.x,h-.03,p.y)+v;
vec3 sol=textureLod(uSol,u,0.0).rgb*uK;vC=sol/vec3(.083,.073,.037);vC=mix(vec3(dot(vC,vec3(.3,.55,.15))),vC,.7)*mix(.45,1.12,position.y);vU=vec2((e+uv.x*.98+.01)*.25,uv.y);gl_Position=projectionMatrix*viewMatrix*vec4(vM,1.0);}`,
   fragmentShader:'uniform sampler2D uMap;varying vec3 vM,vC;varying vec2 vU;\n'+VOILE+`void main(){vec4 c=texture2D(uMap,vU);if(c.a<.34)discard;gl_FragColor=vec4(c.rgb/${D.gainHerbe.toFixed(1)}*min(vC,vec3(3.2)),1.0);`+FIN+'}'})),'Massif · sous-bois');m.frustumCulled=false;
 }
 // ---- eau : lac de la combe et ruisseau
 const EAU=`uniform sampler2D uCiel,uDetail;uniform float uTemps;varying vec3 vM;
vec3 pmCiel(vec3 r){r.y=abs(r.y);r=normalize(r);vec3 c=texture2D(uCiel,vec2(atan(r.z,r.x)*.1591549+.5,asin(clamp(r.y,0.0,1.0))*.3183099+.5)).rgb;float sud=smoothstep(.55,.9,r.z);return mix(vec3(.030,.026,.030),c,max(smoothstep(.10,.34,r.y),sud*.8));}
vec3 pmOnde(vec2 p,float a){vec2 e=vec2(.35,0.0);float t=uTemps;
#define OO(q) (texture2D(uDetail,(q)*.031+vec2(t*.006,t*.004)).r+texture2D(uDetail,(q).yx*.052-vec2(t*.005,-t*.008)).r*.7)
float h=OO(p);return normalize(vec3((h-OO(p+e))*a,1.0,(h-OO(p+e.yx))*a));}
`;
 const MIROIR=`vec3 pmMiroir(vec3 o,vec3 r){r.y=max(r.y,.012);float t=2.0,av=0.0;for(int i=0;i<${compact?16:34};i++){vec3 q=o+r*t;if(abs(q.x)>638.0||q.z<-718.0||q.z>558.0||q.y>370.0)break;float h=pmH(q.xz)+4.0*smoothstep(6.0,30.0,t);if(q.y<h){float a=av,b=t;for(int k=0;k<4;k++){float m=(a+b)*.5;if(o.y+r.y*m<pmH(o.xz+r.xz*m)+4.0*smoothstep(6.0,30.0,m))b=m;else a=m;}q=o+r*b;vec2 u=(q.xz-vec2(${X0}.0,${Z0}.0))/1280.0;u.y=1.0-u.y;return texture2D(uSol,u,2.0).rgb*uK*.85;}av=t;t+=max(1.5,(q.y-h)*.55+t*.045);}return pmCiel(r);}
`;
 {const [lx,lz,ly]=D.lac,g=new T.PlaneGeometry(268,170);g.rotateX(-Math.PI/2);g.translate(lx,ly,lz);
  poser(new T.Mesh(g,nuance('lac',{transparent:true,depthWrite:false,uniforms:prendre('uSol','uK','uHaut','uCiel','uDetail','uTemps'),vertexShader:'varying vec3 vM;void main(){vM=position;gl_Position=projectionMatrix*viewMatrix*vec4(vM,1.0);}',
   fragmentShader:'uniform sampler2D uSol;uniform float uK;\n'+HAUTEUR+EAU+VOILE+MIROIR+`void main(){float p=vM.y-pmH(vM.xz);if(p<0.0)discard;vec3 v=normalize(vM-cameraPosition),n=pmOnde(vM.xz,.10/(1.0+distance(vM,cameraPosition)*.030));float f=.03+.97*pow(1.0-max(dot(-v,n),0.0),5.0);vec3 r=pmMiroir(vM,reflect(v,n));float s=pow(max(dot(reflect(v,n),vec3(${SOLEIL.join(',')})),0.0),260.0);
vec3 c=mix(vec3(.012,.022,.026),r,f)+vec3(2.6,1.3,.8)*s*.5;float rive=smoothstep(.28,.02,p)*(.5+.5*sin(p*42.0-uTemps*1.4));gl_FragColor=vec4(c+rive*.03,clamp(max(f,1.0-exp(-p*.95)),smoothstep(0.0,.10,p)*.35,.985)*smoothstep(0.0,.06,p));`+FIN+'}'})),'Massif · lac',2);
  const n=D.ruisseau.nb,b=bloc(D.ruisseau.p,n*5),P=[],UV=[],I=[];let l=0;for(let i=0;i<n;i++){const [x,z,y,nx,nz]=b.subarray(i*5,i*5+5);if(i)l+=Math.hypot(x-b[i*5-5],z-b[i*5-4]);P.push(x-nx,y,z-nz,x+nx,y,z+nz);UV.push(-1,l,1,l);if(i<n-1){const o=i*2;I.push(o,o+1,o+2,o+1,o+3,o+2);}}
  const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(P,3));e.setAttribute('uv',new T.Float32BufferAttribute(UV,2));e.setIndex(I);e.computeBoundingSphere();
  poser(new T.Mesh(e,nuance('ruisseau',{transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:prendre('uHaut','uCiel','uDetail','uTemps'),vertexShader:'varying vec3 vM;varying vec2 vU;void main(){vM=position;vU=uv;gl_Position=projectionMatrix*viewMatrix*vec4(vM,1.0);}',
   fragmentShader:HAUTEUR+EAU+VOILE+`varying vec2 vU;void main(){float p=vM.y-pmH(vM.xz);if(p<0.0)discard;vec2 q=vec2(vU.x*1.6,vU.y*.55-uTemps*.9);vec3 v=normalize(vM-cameraPosition),n=normalize(vec3((texture2D(uDetail,q*.11).r-.5)*.5,1.0,(texture2D(uDetail,q.yx*.09).r-.5)*.5));float f=.04+.9*pow(1.0-max(dot(-v,n),0.0),4.0),m=smoothstep(.60,.86,texture2D(uDetail,q*vec2(.21,.13)).g)*smoothstep(.55,.05,p);
gl_FragColor=vec4(mix(mix(vec3(.018,.026,.026),pmCiel(reflect(v,n)),f),vec3(.30,.27,.30),m*.7),clamp(.42+f+m,0.0,.92)*smoothstep(0.0,.10,p));`+FIN+'}'})),'Massif · ruisseau',2);
 }
 // ---- rivière de Vesper : un ruban sur toute la largeur du relief ; le lit réel découpe la rive
 {const V=M.riviere,n=V.nb,q=V.axe,P=[],UV=[],DE=[],I=[],C=[-1.22,-.8,-.4,0,.4,.8,1.22],c=C.length;let l=0;
  for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1),tx=(b-a)*V.pas,tz=q[b*2]-q[a*2],L=Math.hypot(tx,tz),x=V.x0+i*V.pas,z=q[i*2],w=q[i*2+1];if(i)l+=Math.hypot(V.pas,z-q[i*2-2]);
   C.forEach((e,k)=>{P.push(x-tz/L*e*w,V.y0+V.pente*x,z+tx/L*e*w);UV.push(e*w,l);DE.push(w);if(i<n-1&&k<c-1){const o=i*c+k;I.push(o,o+1,o+c,o+1,o+c+1,o+c);}});}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setAttribute('aD',new T.Float32BufferAttribute(DE,1));g.setIndex(I);g.computeBoundingSphere();
  const p=D.pont,piles=[-1,1].map(d=>((p[1]+p[2])/2+d*(p[2]-p[1])/6).toFixed(2));
  poser(new T.Mesh(g,nuance('rivière',{transparent:true,depthWrite:false,side:T.DoubleSide,defines:{LOINTAIN:''},uniforms:prendre('uSol','uK','uHaut','uCiel','uDetail','uTemps'),
   vertexShader:'attribute float aD;varying vec3 vM;varying vec3 vR;void main(){vM=position;vR=vec3(uv,aD);gl_Position=projectionMatrix*viewMatrix*vec4(vM,1.0);}',
   fragmentShader:'uniform sampler2D uSol;uniform float uK;varying vec3 vR;\n'+HAUTEUR+EAU+VOILE+MIROIR+`
const vec3 S0=vec3(${SOLEIL.map(v=>v.toFixed(5)).join(',')});
float ond(vec2 q){float t=uTemps;return texture2D(uDetail,q*vec2(.045,.020)+vec2(0.0,-t*.020)).r+.8*texture2D(uDetail,q.yx*vec2(.031,.067)+vec2(-t*.034,.007*t)).r+.5*texture2D(uDetail,q*vec2(.17,.11)+vec2(t*.012,-t*.075)).r;}
void main(){bool carte=abs(vM.x)<639.0&&vM.z<559.0;float e=abs(vR.x),p=carte?vM.y-pmH(vM.xz):5.2*(1.0-pow(min(e,vR.z)/vR.z,2.6));if(p<=0.0)discard;
float l=distance(vM,cameraPosition),a=.42/(1.0+l*.010),h=ond(vR.xy),k=.45+l*.004;vec3 v=(vM-cameraPosition)/l,n=normalize(vec3((h-ond(vR.xy+vec2(0.0,k)))*a,1.0,(h-ond(vR.xy+vec2(k,0.0)))*a));
float f=.03+.97*pow(1.0-max(dot(-v,n),0.0),5.0);f=min(1.0,f*mix(1.0,1.45,smoothstep(80.0,500.0,l)));vec3 rr=reflect(v,n),r=carte&&l<700.0?pmMiroir(vM,rr):pmCiel(rr);float s=pow(max(dot(rr,vec3(${SOLEIL.join(',')})),0.0),180.0);
vec3 c=mix(vec3(.013,.026,.028)+vec3(.030,.026,.014)*exp(-p*.6),r,f)+vec3(2.6,1.3,.8)*s*.6;
// traînée du couchant : la houle l'étire vers l'œil
{vec2 a1=normalize(v.xz),a2=normalize(S0.xz);float z=max(dot(a1,a2),0.0),y=-v.y;c+=vec3(1.25,.50,.34)*pow(z,46.0)*smoothstep(.02,.16,y)*(1.0-smoothstep(.34,.70,y))*smoothstep(.95,1.45,h)*.85;}
// écume : rives, remous derrière les piles, veines du courant
float m=texture2D(uDetail,vR.xy*vec2(.16,.05)+vec2(0.0,-uTemps*.05)).g,b=texture2D(uDetail,vR.xy*vec2(.05,.012)+vec2(0.0,-uTemps*.014)).g,ec=smoothstep(.75,.05,p)*smoothstep(.42,.72,m)*.75+smoothstep(.70,.90,b)*smoothstep(.5,.8,m)*.22;
float dx=${p[0].toFixed(2)}+5.0-vM.x;if(dx>-1.5&&dx<46.0){float q=min(abs(vM.z-${piles[0]}),abs(vM.z-${piles[1]})),w=1.8+max(dx,0.0)*.11;ec+=smoothstep(w,w*.35,q)*smoothstep(46.0,4.0,dx)*smoothstep(.36,.66,m)*.9;}
ec*=1.0-smoothstep(250.0,900.0,l);c=mix(c,vec3(.36,.30,.33),clamp(ec,0.0,.85));gl_FragColor=vec4(c,clamp(max(max(f,ec),1.0-exp(-p*1.15)),0.0,.99)*smoothstep(0.0,.14,p));`+FIN+'}'})),'Massif · rivière',2);
 }
 // ---- ciel
 if(ciel){const dome=new T.Mesh(new T.BoxGeometry(1,1,1),new T.ShaderMaterial({name:'Ciel du massif',uniforms:prendre('uCiel'),side:T.BackSide,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec3 vDir;void main(){vDir=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.0)).xyww;}',
   fragmentShader:'uniform sampler2D uCiel;varying vec3 vDir;void main(){vec3 d=normalize(vDir);gl_FragColor=vec4(texture2D(uCiel,vec2(atan(d.z,d.x)*.15915494309189535+.5,asin(clamp(d.y,-1.0,1.0))*.3183098861837907+.5)).rgb,1.0);\n#include <colorspace_fragment>\n}'}));poser(dome,'Ciel / sky',-1000);dome.frustumCulled=false;}
 parent.add(groupe);groupe.updateMatrixWorld(true);
 // ---- à chaque image : ne refait les listes que si l'œil a bougé ou tourné
 const clarte=D.u1(D.clarte,321*321),dernier={x:1e9,y:0,z:0},dRoc={x:1e9,y:0,z:0},dir=new T.Vector3(),dirF=new T.Vector3(),lieux=groupe.children.filter(m=>m.userData.lieu),oeil=U.uOeil.value;let coneF=9;
 function suivre(camera,dt=0,forcer=false){
  U.uTemps.value+=dt;camera.getWorldPosition(oeil);camera.getWorldDirection(regard);const loin=(d,l)=>Math.hypot(oeil.x-d.x,oeil.y-d.y,oeil.z-d.z)>l,cone=Math.cos(Math.min(1.5,Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.max(1,camera.aspect)*1.18)+.30));
  if(forcer||loin(dernier,compact?2:2.6)||dirF.dot(regard)<.976||Math.abs(cone-coneF)>.06){coneMin=coneF=cone;Object.assign(dernier,{x:oeil.x,y:oeil.y,z:oeil.z});dirF.copy(regard);finesse(oeil);foret(oeil);boisMort(oeil);if(forcer||loin(dRoc,6)||dir.dot(regard)<.976){Object.assign(dRoc,{x:oeil.x,y:oeil.y,z:oeil.z});dir.copy(regard);rochers(oeil);}for(const m of lieux)m.visible=m.position.distanceTo(oeil)<(compact?420:1100);}
 }
 /** Part de soleil au sol, 0 à 1 : l'engin s'assombrit sous les arbres et à l'ombre des crêtes. */
 function soleilEn(x,z){const u=Math.max(0,Math.min(319.99,(x-X0)/4)),v=Math.max(0,Math.min(319.99,(z-Z0)/4)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*321+i,c=clarte;return ((c[k]*(1-a)+c[k+1]*a)*(1-b)+(c[k+321]*(1-a)+c[k+322]*a)*b)/255;}
 return {groupe,suivre,soleilEn,ombre:U.uOmbre.value,brume,compte:()=>({arbres:arbres.map(s=>s.n),rochers:blocs.map(s=>s.n),bois:bois.map(s=>s.n),dalles:dalles.reduce((a,d)=>(a[d.lod]=(a[d.lod]||0)+1,a),{})})};
}
export {rayonTronc,ENTERRE};
