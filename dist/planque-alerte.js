// Alerte rouge du refuge (Interlude III) : la lumière bascule, les gyrophares tournent, la sirène sonne,
// et un repère mène à l'échelle du poste de défense, au bout ouest de la rue des Passerelles.
export const ECHELLE=Object.freeze({x:-26.36,z:16.08,y:0,station:Object.freeze({id:'poste-defense',name:'Échelle du sommet',action:'Monter au poste de défense',x:-25.35,z:16.05,y:0,elevation:0,room:'district-street',radius:1.45})});
/** Volume de l'échelle et de sa crinoline : on tourne autour, on ne la traverse pas. */
export const ECHELLE_SOLIDE=Object.freeze({kind:'planque-objet',piece:'rue',x:-26.34,z:16.08,hx:.34,hz:.40,y:0,height:3.6,mantle:false});
/** Hors alerte, l'accès au toit est condamné : grille boulonnée au pied de la cage, chaîne, cadenas et plaque. */
export function condamnerEchelle(T,scene,{document:doc=globalThis.document}={}){
 const g=new T.Group();g.name='AEGIS / accès au toit condamné';g.userData.toujoursVu=true;g.position.set(ECHELLE.x+.46,ECHELLE.y,ECHELLE.z);scene.add(g);
 const acier=new T.MeshStandardMaterial({color:0x565d63,roughness:.5,metalness:.75}),sombre=new T.MeshStandardMaterial({color:0x22252a,roughness:.6,metalness:.6}),laiton=new T.MeshStandardMaterial({color:0x9a7a3a,roughness:.42,metalness:.8});
 const piece=(geo,mat,x,y,z,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=m.receiveShadow=true;g.add(m);return m;};
 const tube=(r,l)=>new T.CylinderGeometry(r,r,l,12);
 // Cadre et barreaux, fixés au mur par quatre pattes boulonnées.
 for(const z of [-.47,.47])piece(tube(.028,2.30),acier,0,1.15,z);
 for(const y of [.08,1.02,1.78,2.30])piece(tube(.022,.94),acier,0,y,0,Math.PI/2);
 for(let i=1;i<7;i++)piece(tube(.012,2.22),acier,-.012,1.19,-.47+i*.94/7);
 for(const y of [.30,2.12])for(const z of [-.47,.47]){piece(new T.BoxGeometry(.16,.07,.05),sombre,-.07,y,z);piece(tube(.016,.075),laiton,.0,y,z,0,0,Math.PI/2);}
 // Chaîne en travers et cadenas.
 const maillon=new T.TorusGeometry(.030,.0075,8,16);
 for(let i=0;i<=22;i++){const u=i/22,z=-.46+u*.92,y=1.14-.16*Math.sin(u*Math.PI);piece(maillon,sombre,.045,y,z,i%2?0:Math.PI/2,Math.PI/2,0);}
 piece(new T.BoxGeometry(.045,.085,.095),laiton,.052,.915,0);piece(new T.TorusGeometry(.030,.009,8,18,Math.PI),acier,.052,.958,0,0,Math.PI/2,0);
 const c=doc.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');
 x.fillStyle='#c9a43a';x.fillRect(0,0,512,256);x.fillStyle='#17181a';for(let i=-256;i<512;i+=72){x.beginPath();x.moveTo(i,0);x.lineTo(i+36,0);x.lineTo(i+292,256);x.lineTo(i+256,256);x.fill();}
 x.fillStyle='#e9e2cf';x.fillRect(26,42,460,172);x.fillStyle='#8c1d14';x.textAlign='center';x.font='800 62px system-ui,sans-serif';x.fillText('ACCÈS',256,113);x.fillText('CONDAMNÉ',256,181);
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 piece(new T.BoxGeometry(.012,.32,.64),sombre,.030,1.50,0);piece(new T.PlaneGeometry(.62,.30),new T.MeshStandardMaterial({map:texture,roughness:.7,metalness:.1}),.0375,1.50,0,0,Math.PI/2,0);
 for(const z of [-.30,.30])piece(tube(.011,.012),acier,.040,1.50,z,0,0,Math.PI/2);
 return g;
}
const HAUT=-.9,BAS=-6.9;
/** Prochain point à rejoindre depuis un endroit du refuge : on suit les vrais escaliers, jamais la ligne droite à travers les étages. */
export function etapeAlerte(p){
 const y=p.elevation||0,{x,z}=p;
 if(y<BAS){if(z<32.9)return x>20?{x:23.55,z:33.7,y:-9.2,nom:'COULOIR'}:{x:x<-13?-19.8:x<-1?-7.45:x<9.7?4.15:14.85,z:33.7,y:-9.2,nom:'COULOIR'};if(z<40.6)return {x:25.2,z:41.4,y:-9.2,nom:'ESCALIER'};return z<49&&Math.abs(x-21.7)>1.8?{x:25.2,z:49.9,y:-9.2,nom:'ESCALIER'}:{x:21.7,z:z>48.6?48:36.2,y:-4.6,nom:'ESCALIER'};}
 if(y<HAUT-1.2||y<-.25&&Math.abs(x-6.5)>1.95){if(Math.abs(x-21.7)<2&&z>36.6)return {x:21.7,z:36.2,y:-4.6,nom:'COUR'};return Math.abs(x-6.5)<1.9&&z<30.4&&z>16.8?{x:6.5,z:16.2,y:0,nom:'RUE'}:{x:6.5,z:29.9,y:-4.6,nom:'ESCALIER'};}
 if(y<-.25)return {x:6.5,z:16.2,y:0,nom:'RUE'};
 if(y>2.2)return x>14.5?{x:18.2,z:16.06,y:.4,nom:'ESCALIER'}:{x:8.2,z:15.77,y:.3,nom:'ESCALIER'};
 if(z<11.8)return {x:Math.abs(x)<=11.1?0:Math.sign(x)*18.5,z:12.8,y:0,nom:'RUE'};
 if(z>17.1&&x>10.5)return {x:18.5,z:16.2,y:0,nom:'RUE'};
 if(z>17.1&&x<-8.9)return {x:Math.min(-10,Math.max(-24,x)),z:16.2,y:0,nom:'RUE'};
 return {x:ECHELLE.x+.5,z:ECHELLE.z,y:0,nom:'POSTE DE DÉFENSE',but:true};
}
const POSTES=[[-25.2,3.42,11.98,0],[-11.9,3.0,12.05,0],[3.0,3.30,12.28,0],[16.3,3.42,11.98,0],[-3.4,-1.5,42.7,Math.PI],[12.,-1.5,42.7,Math.PI],[-5.6,-5.9,41.2,Math.PI],[23.5,-6.0,33.2,0]];
export function creerAlerte(T,{scene,ambiance,compact=false,contexte=()=>null,document:doc=globalThis.document}={}){
 const groupe=new T.Group();groupe.name='AEGIS / alerte rouge';groupe.userData.toujoursVu=true;scene.add(groupe);
 // Gyrophare : embase, joint, verrine moulée à côtes, réflecteur parabolique qui tourne.
 const profil=[[.001,.105],[.045,.103],[.070,.090],[.082,.066],[.086,.03],[.088,0]].map(p=>new T.Vector2(...p));
 const geo={base:new T.CylinderGeometry(.105,.115,.05,28),joint:new T.TorusGeometry(.093,.009,8,28).rotateX(Math.PI/2),verre:new T.LatheGeometry(profil,28),coupe:new T.SphereGeometry(.055,18,10,0,Math.PI,0,Math.PI),nappe:new T.PlaneGeometry(3.6,.95).translate(1.86,0,0)};
 const c=doc.createElement('canvas');c.width=128;c.height=32;const g=c.getContext('2d'),im=g.createImageData(128,32);
 for(let j=0;j<32;j++)for(let i=0;i<128;i++){const u=i/127,v=Math.abs(j-15.5)/15.5,l=.10+.9*u,a=Math.max(0,1-v/l)**1.6*(1-u)**1.7*Math.min(1,u*9),k=(j*128+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=255*a;im.data[k+3]=255;}
 g.putImageData(im,0,0);const faisceau=new T.CanvasTexture(c);
 const mat={base:new T.MeshStandardMaterial({color:0x2a2d31,roughness:.55,metalness:.7}),verre:new T.MeshStandardMaterial({color:0x8a0d0a,emissive:0xff1a0c,emissiveIntensity:1.4,roughness:.18,transparent:true,opacity:.82}),coupe:new T.MeshBasicMaterial({color:0xffb49a,side:T.DoubleSide}),
  nappe:new T.MeshBasicMaterial({color:0xff2412,map:faisceau,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,opacity:.34,fog:false})};
 const tetes=[];
 for(const [x,y,z,ry] of POSTES){
  const q=new T.Group();q.position.set(x,y,z+(ry?-.13:.13));q.rotation.y=ry;
  const platine=new T.Mesh(geo.base,mat.base);platine.position.y=-.02;const bras=new T.Mesh(new T.BoxGeometry(.07,.04,.20),mat.base);bras.position.set(0,-.055,-.07);const joint=new T.Mesh(geo.joint,mat.base);joint.position.y=.008;
  const verre=new T.Mesh(geo.verre,mat.verre);verre.position.y=.006;const tete=new T.Group();tete.position.y=.055;tete.add(new T.Mesh(geo.coupe,mat.coupe));
  for(const s of [0,Math.PI/2]){const n=new T.Mesh(geo.nappe,mat.nappe);n.rotation.x=s;tete.add(n);}
  q.add(platine,bras,joint,verre,tete);groupe.add(q);tetes.push([q,tete]);
 }
 for(const o of groupe.children)o.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=false;}});
 // Une seule lampe réelle, posée près du héros : les murs suivent la teinte du décor cuit, les personnages suivent celle-ci.
 const lampe=new T.PointLight(0xff2a16,0,16,1.6);groupe.add(lampe);
 const repere=doc.createElement('div');repere.id='alerte-repere';repere.hidden=true;repere.innerHTML='<i></i><b></b><span></span>';
 const bandeau=doc.createElement('p');bandeau.id='alerte-bandeau';bandeau.setAttribute('role','status');bandeau.hidden=true;bandeau.innerHTML='<b>ALERTE</b><span>Monte au poste de défense</span>';
 const style=doc.createElement('style');style.textContent=`
#alerte-bandeau{position:fixed;z-index:24;left:50%;top:calc(env(safe-area-inset-top) + 12px);translate:-50% 0;margin:0;display:flex;gap:9px;align-items:baseline;padding:8px 14px;border-radius:14px;background:rgba(38,6,8,.72);box-shadow:inset 0 0 0 1px rgba(255,120,104,.55);color:#ffe9e5;font:600 13px system-ui,sans-serif;white-space:nowrap;pointer-events:none}
#alerte-bandeau b{color:#ff8d7d;font-weight:800;letter-spacing:.09em}
#alerte-bandeau[hidden],#alerte-repere[hidden]{display:none}
#alerte-repere{position:fixed;z-index:23;left:0;top:0;pointer-events:none;color:#ffe9e5;font:700 12px system-ui,sans-serif;text-align:center;text-shadow:0 1px 3px #000;will-change:transform}
#alerte-repere i{display:block;width:15px;height:15px;margin:0 auto 5px;rotate:45deg;border:2px solid #ff7a68;background:rgba(255,60,40,.35)}
#alerte-repere.bord i{border-width:3px 3px 0 0;background:none;rotate:var(--cap,45deg)}
#alerte-repere b,#alerte-repere span{display:block}#alerte-repere span{font-weight:600;opacity:.85}
@media(max-width:560px){#alerte-bandeau{top:calc(env(safe-area-inset-top) + 78px);font-size:12px}}`;
 doc.head.append(style);doc.body.append(bandeau,repere);
 const [,nom,dist]=repere.children,v=new T.Vector3();let texte='',cap='',gain=null,source=null,demande=false,t=0,actif=true;
 async function sirene(){
  const ctx=contexte();if(!ctx||demande)return;demande=true;
  try{const r=await fetch(new URL('./assets/sfx/siren-distant.mp3',import.meta.url));if(!r.ok)throw Error(String(r.status));const son=await ctx.decodeAudioData(await r.arrayBuffer());if(!actif)return;
   gain=ctx.createGain();gain.gain.value=0;source=ctx.createBufferSource();source.buffer=son;source.loop=true;source.connect(gain).connect(ctx.destination);source.start();}
  catch(e){console.warn('Planque / sirène',e);}
 }
 /** `libre` : le joueur a la main ; `camera` : la vue en cours. */
 function update(dt,{player,camera,largeur=innerWidth,hauteur=innerHeight,libre=true,muet=false}={}){
  t+=dt;const phase=(t*.82)%1,battement=Math.max(0,Math.sin(phase*Math.PI*2))**2;
  // Jamais noir, jamais de flash : la lumière respire lentement entre deux rouges (moins d'un battement par seconde).
  ambiance?.setRGB(.74+.62*battement,.27+.10*battement,.23+.08*battement);
  for(const [q,tete] of tetes){tete.rotation.y=t*5.15+q.position.x;q.visible=!player||Math.abs(q.position.y-(player.elevation||0)-2)<5;}
  mat.verre.emissiveIntensity=.9+1.3*battement;
  if(player){lampe.position.set(player.x+1.6,(player.elevation||0)+2.6,player.z+1.2);lampe.intensity=5+15*battement;}
  void sirene();if(gain){const ctx=contexte();gain.gain.setTargetAtTime(libre&&!muet?.16:.05,ctx.currentTime,.25);}
  bandeau.hidden=!libre;
  if(!libre||!camera||!player){repere.hidden=true;return;}
  const e=etapeAlerte(player),d=Math.hypot(e.x-player.x,e.z-player.z);
  v.set(e.x,e.y+1.75,e.z).project(camera);const derriere=v.z>1;let x=derriere?-v.x:v.x,y=derriere?-Math.abs(v.y)-.4:v.y;const mx=1-150/largeur,my=1-220/hauteur,hors=derriere||Math.abs(x)>mx||Math.abs(y)>my;
  if(hors){const k=Math.min(mx/Math.max(1e-3,Math.abs(x)),my/Math.max(1e-3,Math.abs(y)));x*=k;y*=k;}
  repere.hidden=false;repere.classList.toggle('bord',hors);const deg=hors?Math.round(Math.atan2(x*largeur,y*hauteur)*180/Math.PI-45)+'deg':'';if(deg!==cap){cap=deg;repere.style.setProperty('--cap',deg||'45deg');}
  repere.style.transform=`translate(${Math.round((x*.5+.5)*largeur)}px,${Math.round((.5-y*.5)*hauteur)}px) translate(-50%,-50%)`;
  const s=e.nom+'|'+Math.max(1,Math.round(d))+' m';if(s!==texte){texte=s;[nom.textContent,dist.textContent]=s.split('|');}
 }
 function dispose(){actif=false;try{source?.stop();}catch{}ambiance?.setRGB(1,1,1);groupe.removeFromParent();bandeau.remove();repere.remove();style.remove();}
 return {update,dispose,groupe,get temps(){return t;}};
}
