// Réacteurs du largage : flammes, lumière, poussière au sol, et le bruit (enregistrements réels, audio/cc0-reacteur).
const lisse=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
export function creerReacteurs(T,scene,{teinte=0x8fc8ff,compact=false}={}){
 const groupe=new T.Group();groupe.name='Île / réacteurs';groupe.visible=false;scene.add(groupe);
 const u={uT:{value:0},uF:{value:0},uC:{value:new T.Color(teinte)}};
 // Flamme : cylindre évasé, cœur blanc, disques de choc, bords déchirés ; additive, aucune texture.
 const mat=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false,
  vertexShader:'varying vec2 vU;varying float vN;void main(){vU=uv;vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vN=abs(dot(n,normalize(p.xyz)));gl_Position=projectionMatrix*p;}',
  fragmentShader:`uniform float uT,uF;uniform vec3 uC;varying vec2 vU;varying float vN;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float l=1.-vU.y;float b=n(vec2(vU.x*9.,l*5.-uT*13.))*.6+n(vec2(vU.x*21.,l*12.-uT*27.))*.4;
float a=smoothstep(0.,.07,l)*pow(max(0.,1.-l),1.35)*smoothstep(.02,.75,vN)*(.55+.9*b)*step(l*.72,b+.42*(1.-l)+.2);float d=.5+.5*cos(l*46.-uT*3.);
vec3 c=mix(vec3(1.,.96,.9),uC,smoothstep(.0,.42,l));c=mix(c,vec3(1.,.42,.12),smoothstep(.45,1.,l));c+=vec3(1.,.9,.8)*pow(d,6.)*(1.-smoothstep(.0,.5,l))*.7;gl_FragColor=vec4(c*a*uF*2.1,1.);}`});
 const geo=new T.CylinderGeometry(.085,.34,1,18,10,true);geo.translate(0,-.5,0);const coeur=new T.CylinderGeometry(.05,.11,1,12,6,true);coeur.translate(0,-.5,0);
 const jets=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.27,1.12,.30);g.rotation.z=s*.10;const f=new T.Mesh(geo,mat),k=new T.Mesh(coeur,mat);f.renderOrder=k.renderOrder=8;g.add(f,k);groupe.add(g);return {g,f,k};});
 const lampe=new T.PointLight(0xffb27a,0,46,1.6);lampe.position.set(0,.4,.35);groupe.add(lampe);
 // Poussière soulevée par le souffle : anneau de volutes, seulement quand le sol est proche.
 const N=compact?26:54,pg=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);pg.index=q.index;pg.setAttribute('position',q.attributes.position);pg.setAttribute('uv',q.attributes.uv);
 const g0=new Float32Array(N*4);for(let i=0;i<N;i++){const r=i*.618034%1;g0.set([i/N*Math.PI*2+r,r,(i*.754877)%1,(i*.569840)%1],i*4);}pg.setAttribute('graine',new T.InstancedBufferAttribute(g0,4));pg.instanceCount=N;
 const up={uT:u.uT,uP:{value:0},uL:{value:0}},pm=new T.ShaderMaterial({uniforms:up,transparent:true,depthWrite:false,
  vertexShader:`attribute vec4 graine;uniform float uT,uP;varying vec2 vU;varying float vA;void main(){vU=uv*2.-1.;float t=fract(uT*(.55+.5*graine.y)+graine.z);float r=1.2+t*(7.+5.*graine.w);
vec3 c=vec3(cos(graine.x)*r,.25+t*(1.1+1.5*graine.y),sin(graine.x)*r);vec4 p=modelViewMatrix*vec4(c,1.);p.xy+=position.xy*(1.1+t*4.2);vA=(1.-t)*smoothstep(0.,.12,t)*uP*smoothstep(1.2,4.,-p.z);gl_Position=projectionMatrix*p;}`,
  fragmentShader:'uniform float uL;varying vec2 vU;varying float vA;void main(){float d=max(0.,1.-dot(vU,vU));gl_FragColor=vec4(mix(vec3(.17,.14,.15),vec3(.72,.46,.34),uL*.6),d*d*vA*.5);}'});
 const poussiere=new T.Mesh(pg,pm);poussiere.frustumCulled=false;poussiere.visible=false;poussiere.renderOrder=7;poussiere.name='Île / poussière';scene.add(poussiere);
 let force=0,residu=0;const inverse=new T.Quaternion();
 return {groupe,poussiere,get force(){return force;},
  /** `casque` : vue à la première personne, les flammes passent devant les pieds pour être vues. poussee 0..1 ; hauteur au-dessus du sol ; corps {x,y,z,cap}. */
  suivre(dt,{poussee=0,hauteur=99,corps,sol=0,casque=false,tuyeres=null}){
   force+=(poussee-force)*Math.min(1,dt*(poussee>force?26:hauteur>.05?7:20));if(poussee===0&&force<.01)force=0;
   residu=Math.max(residu-dt*.5,force*lisse(16,3,hauteur));
   groupe.visible=force>0;poussiere.visible=residu>.01;u.uT.value+=dt;
   if(force>0){groupe.position.set(corps.x,corps.y,corps.z);groupe.rotation.y=corps.cap;const reel=!casque&&tuyeres?.length>=2;
    // Vue extérieure : chaque flamme sort de sa vraie tuyère, dans son axe, quelle que soit l'attitude du corps.
    if(reel){groupe.updateMatrixWorld(true);groupe.getWorldQuaternion(inverse).invert();jets.forEach((j,n)=>{const s=tuyeres[n];groupe.worldToLocal(j.g.position.copy(s.position));j.g.quaternion.copy(inverse).multiply(s.quaternion);j.g.scale.setScalar(1);});}
    else jets.forEach((j,i)=>{const c=i?1:-1;j.g.position.set(c*(casque?.64:.27),casque?.62:1.12,casque?-.42:.30);j.g.rotation.set(0,0,0);j.g.rotation.z=c*(casque?.04:.10);j.g.scale.set(casque?.6:1,1,casque?.6:1);});u.uF.value=.35+force*.9;
    const large=reel?.50+force*.22:.75+force*.55,v=.94+.12*Math.sin(u.uT.value*71)+.06*Math.sin(u.uT.value*37);for(const j of jets){j.f.scale.set(large,(1.1+force*3.4)*v,large);j.k.scale.set(reel?.72:1,(.7+force*1.9)*v,reel?.72:1);}}
   lampe.intensity=force*230*(.9+.1*Math.sin(u.uT.value*53));
   if(poussiere.visible){poussiere.position.set(corps.x,sol,corps.z);up.uP.value=Math.min(1,residu*1.25);up.uL.value=force;}
  },
  liberer(){groupe.removeFromParent();poussiere.removeFromParent();for(const x of [geo,coeur,mat,pg,pm])x.dispose();}};
}
const SONS={allumage:'audio/cc0-reacteur/allumage.mp3',poussee:'audio/cc0-reacteur/poussee.wav',vent:'assets/sfx/wind-loop.mp3',rotors:'audio/cc0-machinery/loop-rotor.ogg'};
/** Vent de la chute, rotors du drone, alerte de sol, allumage et poussée. Sans son disponible, le jeu continue. */
export function creerSonsChute(contexte,charger=globalThis.fetch){
 const tampons={},pistes={};let sortie=null;
 const pret=ctx=>{if(sortie?.context===ctx)return sortie;const c=ctx.createDynamicsCompressor();c.threshold.value=-9;c.ratio.value=8;c.attack.value=.002;c.release.value=.16;c.connect(ctx.destination);return sortie=c;};
 async function preparer(){
  const ctx=contexte();if(!ctx||preparer.fait)return;preparer.fait=true;
  await Promise.all(Object.entries(SONS).map(async([k,f])=>{try{const r=await charger(new URL(f,import.meta.url));if(r.ok)tampons[k]=await ctx.decodeAudioData(await r.arrayBuffer());}catch{}}));
 }
 function boucle(k,volume,ton=1,fondu=.12){
  const ctx=contexte();if(!ctx||ctx.state!=='running')return;let p=pistes[k];
  if(!p){if(volume<=.001||!tampons[k])return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=tampons[k];s.loop=true;g.gain.value=0;s.connect(g).connect(pret(ctx));s.start();p=pistes[k]={s,g};}
  p.g.gain.setTargetAtTime(volume,ctx.currentTime,fondu);p.s.playbackRate.setTargetAtTime(ton,ctx.currentTime,.1);
  if(volume<=.001){const v=p;delete pistes[k];try{v.s.stop(ctx.currentTime+1);}catch{}}
 }
 function coup(k,volume=1,ton=1){const ctx=contexte();if(!ctx||ctx.state!=='running'||!tampons[k])return false;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=tampons[k];s.playbackRate.value=ton;g.gain.value=volume;s.connect(g).connect(pret(ctx));s.start();return true;}
 /** Télémètre : deux notes brèves, montantes. */
 function bip(n=1,f=1180){const ctx=contexte();if(!ctx||ctx.state!=='running')return;for(let i=0;i<n;i++){const t=ctx.currentTime+i*.075,o=ctx.createOscillator(),g=ctx.createGain();o.type='square';o.frequency.value=f*(1+i*.18);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+.004);g.gain.setTargetAtTime(0,t+.045,.012);o.connect(g).connect(pret(ctx));o.start(t);o.stop(t+.12);}}
 return {preparer,coup,bip,
  suivre({vitesse=0,poussee=0,drone=0}){boucle('vent',Math.min(1,(vitesse/55)**2)*.95,.8+vitesse/80);boucle('poussee',poussee*.85,.88+poussee*.2,.05);boucle('rotors',drone,1.05);},
  arreter(){for(const k of Object.keys(pistes))boucle(k,0);},charges:()=>Object.keys(tampons)};
}
