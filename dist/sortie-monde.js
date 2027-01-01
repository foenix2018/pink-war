import {sortieVisibilite} from './sortie-visibilite.mjs?v=1';
import {compressValleyMaps} from './vallee-astc.mjs?v=1';
// Sortie libre en véhicule depuis la zone B : le vrai hangar du refuge et la vallée dans une seule scène, dessinée par le moteur de la planque.
// Rien n'est rechargé : la vallée et les engins se préparent pendant que l'on marche dans le hangar, puis la boucle du refuge passe la main.
import {createM18Rendu} from './m18-rendu.js?v=montagne-2';
import {createLightBudget} from './light-budget.js';
import {libererGPU,mettreAuRepos} from './sortie-memoire.js?v=3';
import {readBlenderAsset} from './goeland.js?v=1';
import {chargerEntree} from './hangar-drive-world.js?v=vallee-astc-1-b03';
import {chargerMontagne} from './montagne-terrain.js?v=2';
import {creerDecorMontagne,matifier} from './montagne-decor.js?v=2';
import {rdPoint,RD_ORIGIN} from './aegis-rd-layout.js?v=rd7-b03';
import {creerPorte,creerTerrainSortie,limiterShaheen,dansHangar,rentreAuRefuge,gare,versHangar,versVallee,DECALAGE,PORTE,PLACE} from './sortie-terrain.js?v=hud-compact-1-pied-1-b03';
const SOLEIL=[-.43,.23,.88].map(v=>v/Math.hypot(.43,.23,.88));
const RELIEF=new URL('./assets/vallee/vallee-coeur.glb.gz?v=1',import.meta.url);
// Le code des engins et de la marche se télécharge pendant que le décor se charge.
const JEUX={t01:()=>import('./t01-essai-play.js?v=vallee-astc-1-b03'),shaheen:()=>import('./shaheen-essai-play.js?v=vallee-astc-1-cockpit-v4-b03-fix1'),pied:()=>import('./sortie-pied.js?v=2')};
const image=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));
/** Repère du refuge vers celui de la sortie : même hangar, posé derrière la porte creusée dans la falaise. */
export function repereRefuge(T){
 const local=new T.Matrix4().compose(new T.Vector3(RD_ORIGIN.x,RD_ORIGIN.y,RD_ORIGIN.z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),RD_ORIGIN.yaw),new T.Vector3(1,1,1)).invert();
 return new T.Matrix4().makeTranslation(DECALAGE.x,0,DECALAGE.z).multiply(local);
}
export const joueurVersSortie=(p,yaw,local)=>{const l=local(p.x,p.z);return {...versVallee(l),yaw:yaw-RD_ORIGIN.yaw};};
export const joueurVersRefuge=p=>{const l=versHangar(p);return {...rdPoint(l.x,l.z),yaw:p.yaw+RD_ORIGIN.yaw};};
/**
 * @param o renderer, canvas, profil, compact, mobile, params, environnement (reflets du refuge), intensite, rdArt, suivre(p,t), apresRetour(r)
 */
export function creerSortie(T,o){
 const {renderer,rdArt}=o,scene=new T.Scene();scene.name='Sortie · hangar B et vallée';scene.background=new T.Color(0x2b2438);scene.fog=new T.FogExp2(0x57455f,.0009);
 const vallee=new T.Group(),refuge=new T.Group();vallee.name='Vallée AEGIS';refuge.name='Hangar B du refuge';refuge.matrixAutoUpdate=false;refuge.matrix.copy(repereRefuge(T));scene.add(vallee,refuge);
 const soleil=new T.DirectionalLight(0xffa884,2.1),voute=new T.HemisphereLight(0xa890c8,0x40303a,.8);scene.add(soleil,soleil.target,voute);
 soleil.castShadow=true;soleil.shadow.mapSize.setScalar(o.compact?1024:2048);Object.assign(soleil.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:96});soleil.shadow.bias=-.0004;soleil.shadow.normalBias=.03;
 for(const [x,z,y,force,r,c]of [[-21.4,65,5.25,225,15,0xffeee0],[-26.7,69,5.25,178,15,0xaccaff],[-7,41,4.7,108,14,0xffeccf],[8,46,4.7,90,13,0xe7f4ff],...(o.compact?[[-3,66.6,5.5,310,23,0xffecd2],[13,66.6,5.5,310,23,0xffecd2]]:[[-6,66.6,5.5,230,18,0xffecd2],[6.5,66.6,5.5,230,18,0xffecd2],[18.5,66.6,5.5,210,18,0xffecd2]])]){const l=new T.PointLight(c,force,r,2),p=versVallee({x,z});l.position.set(p.x,y,p.z);scene.add(l);}
 // Le massif arrête le soleil : volumes invisibles, dessinés seulement dans la carte d'ombre.
 {const m=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide}),g=PORTE.x-PORTE.largeur/2,d=PORTE.x+PORTE.largeur/2;
  for(const [x0,x1,y0,y1,z0,z1]of [[-4,g,-1,12,-1.5,-1.2],[d,49,-1,12,-1.5,-1.2],[g,d,PORTE.hauteur,12,-1.5,-1.2],[-12,49,7.6,8.4,-48,-1.4],[g-.8,g-.3,-1,8,-20,-1.4]]){const b=new T.Mesh(new T.BoxGeometry(x1-x0,y1-y0,z1-z0),m);b.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);b.name='Ombre du massif';b.castShadow=true;b.renderOrder=-900;scene.add(b);}}
 const interface_=document.createElement('div');interface_.className='sortie-ui';interface_.id='sortie-ui';interface_.innerHTML='<div id="t01-dit" class="t01-verre" role="status" hidden></div><div id="shaheen-dit" class="t01-verre" role="status" hidden></div>';
 const voile=document.createElement('div');voile.className='sortie-voile';voile.setAttribute('aria-hidden','true');
 const neant=document.createElement('div'),element=id=>id==='t01-dit'||id==='shaheen-dit'?interface_.querySelector('#'+id):neant;
 for(const f of ['t01-essai.css?v=6-hud-compact-pied-1','shaheen-essai.css?v=6-moteurs-icones-1-b03'])if(!document.querySelector('link[href*="'+f.split('?')[0]+'"]')){const l=document.createElement('link');l.rel='stylesheet';l.href=new URL('./'+f,import.meta.url).href;document.head.append(l);}
 // Nombre de lampes constant : une lampe qui apparaît (arme, soute, éclair) ferait recompiler toutes les matières.
 const lampes=createLightBudget(T,scene,{point:o.compact?8:10,spot:1,ignorer:[vallee]});let pied=null;
 const jeux={},attentes={};let rendu=null,decor=null,montagne=null,relief=null,entree=null,prepare=null,actif=null,adopte=null,ombres=null,t=0,echec=null;
 // ---- décor
 async function charger(){
  rendu=createM18Rendu(T,vallee,{compact:o.compact,dossier:'vallee',renderer,niveaux:true,geometryFiles:{vallee:'vallee-coeur.bin.gz?v=1'}});rendu.reste.setRGB(.44,.40,.50);
  const etapes=[()=>rendu.zone('vallee'),()=>rendu.zone('antre'),async()=>{await chargerMontagne();montagne=await creerDecorMontagne(T,vallee,{renderer,compact:o.compact,rendu});},async()=>{relief=matifier(await compressValleyMaps(T,(await readBlenderAsset(RELIEF)).root,renderer,'relief'));relief.traverse(m=>{if(m.isMesh){m.castShadow=!/Sol naturel/i.test(m.name);m.receiveShadow=true;}});vallee.add(relief);},async()=>{entree=await chargerEntree({T,renderer});vallee.add(entree);}];
  if(o.compact)for(const f of etapes){await f();await image();}else await Promise.all(etapes.map(f=>f()));
  const z=rendu.zones.get('vallee');scene.environment=z.env;scene.environmentIntensity=z.KE;decor=true;
 }
 function decorPret(){return prepare??=charger().catch(e=>{echec=e;prepare=null;throw e;});}
 // ---- le hangar du refuge change de scène le temps de la sortie
 function adopter(genre){
  if(adopte)return;const racines=[rdArt.root,rdArt.research?.root].filter(Boolean),parents=racines.map(r=>[r,r.parent]),mats=new Map(),mailles=[];
  for(const r of racines)refuge.add(r);
  refuge.traverse(m=>{if(!m.isMesh)return;mailles.push([m,m.castShadow,m.receiveShadow]);m.receiveShadow=true;if(/RD_Hangar_Outer/.test(m.name)||/RD_Hangar_Outer/.test(m.parent?.name||''))m.castShadow=true;
   for(const x of [m.material].flat())if(x.isMeshStandardMaterial&&!x.envMap&&!mats.has(x)){mats.set(x,x.envMapIntensity);x.envMap=o.environnement();x.envMapIntensity*=o.intensite();}});
  const range=genre==='t01'?rdArt.t01?.truck:genre==='chasse'?rdArt.chasse?.root:rdArt.goeland?.root,vu=range?.visible;if(rdArt.goeland)rdArt.goeland.sorti=genre==='shaheen';if(rdArt.chasse)rdArt.chasse.sorti=genre==='chasse';if(range)range.visible=false;
  refuge.updateMatrixWorld(true);adopte={parents,mats,mailles,range,vu};
 }
 function rendre(){
  if(!adopte)return;const {parents,mats,mailles,range,vu}=adopte;adopte=null;
  for(const [r,p]of parents)p.add(r);for(const [m,c,r]of mailles){m.castShadow=c;m.receiveShadow=r;}for(const [x,k]of mats){x.envMap=null;x.envMapIntensity=k;}
  if(rdArt.goeland)rdArt.goeland.sorti=false;if(rdArt.chasse)rdArt.chasse.sorti=false;if(range)range.visible=vu;for(const [r]of parents)r.updateMatrixWorld(true);
 }
 function ombrer(oui){const s=renderer.shadowMap;if(!s)return;if(oui){if(ombres)return;ombres={enabled:s.enabled,autoUpdate:s.autoUpdate,type:s.type};s.enabled=true;s.autoUpdate=true;}else if(ombres){Object.assign(s,ombres);s.needsUpdate=true;ombres=null;}}
 // ---- véhicules
 async function monter(genre){
  await chargerMontagne();
  const groupe=new T.Group();groupe.name='Sortie · '+genre;let altitude=()=>0;const porte=creerPorte(genre),terrain=creerTerrainSortie(genre,porte,()=>altitude());let ui=[];
  const hote={genre,chasseur:rdArt.chasse?.root,params:new URLSearchParams(o.params()),renderer,canvas:o.canvas,profile:o.profil(),compact:o.compact,mobile:o.mobile,groupe,terrain,porte,element,souffle:image,
   abrite:q=>dansHangar(q.x,q.z,q.elevation??q.y??0),rentrer:(p,e)=>rentreAuRefuge(genre,p,e,porte),sortir:()=>sortir(),altitude:f=>{altitude=f;},limiter:limiterShaheen,
   adopterInterface(racine,pause,...autres){ui=[racine,pause.actions,pause.dialog,...autres].filter(Boolean);for(const n of ui){n.classList.add('sortie-ui');n.remove();}}};
  const corps=document.body,avant=corps.className,hero=corps.dataset.pwHero,depart=actif;
  // À pied, le jeu habituel : un seul moteur et un seul HUD pour les deux engins.
  if(!pied){const {creerPiedSortie}=await JEUX.pied();let reglages={};try{reglages=JSON.parse(localStorage.getItem('rosee-settings')||'{}')||{};}catch{}
   pied=creerPiedSortie(T,{hero:hote.params.get('character')==='lylu'?'lylu':'ghju',renderer,canvas:o.canvas,scene,compact:o.compact,reglages,audio:()=>o.audio?.()});}
  hote.pied=pied;const suit=hote.params.get('suit');await pied.preparer(/^[1-7]$/.test(suit||'')?Number(suit):'civil').catch(e=>console.warn('Sortie / armes',e));
  const jeu=genre==='t01'?await (await JEUX.t01()).monterJeuT01(hote):await (await JEUX.shaheen()).monterJeuShaheen(hote);
  // Le montage habille la page pour son propre écran. On rend ce qui était là, ou l'habillage de l'engin parti entre-temps.
  if(actif)habillerPage(actif);else if(!depart){corps.className=avant;if(hero===undefined)delete corps.dataset.pwHero;else corps.dataset.pwHero=hero;}
  return {genre,jeu,groupe,porte,hote,ui:()=>ui,chaud:false,reflets:jeu.materiaux().map(m=>[m,m.envMapIntensity])};
 }
 const envoyes=new WeakSet();let presse=false;const mesures={};
 function poidsEnvoi(m){
  let n=0;const g=m.geometry;if(g&&!envoyes.has(g)){envoyes.add(g);for(const a of [...Object.values(g.attributes),g.index])n+=a?.array?.byteLength||a?.data?.array?.byteLength||0;}
  for(const x of [m.material].flat())if(x&&!envoyes.has(x)){envoyes.add(x);for(const t of Object.values(x))if(t?.isTexture&&!envoyes.has(t)){envoyes.add(t);const im=t.image||{};n+=t.isCompressedTexture?(t.mipmaps||[]).reduce((s,q)=>s+(q.data?.byteLength||0),0):(im.width||0)*(im.height||0)*5.3;}}
  return n;
 }
 const tiedes={};
 /** Compile et envoie à la carte graphique par petits lots, entre deux images du refuge. */
 async function chauffer(j){
  if(!renderer.isWebGLRenderer||o.sansChauffe)return;const cam=j.jeu.camera(),coin=new T.Vector4(),vue=new T.Vector4();
  const cadre=f=>{const coupe=renderer.getScissorTest();renderer.getViewport(vue);renderer.getScissor(coin);renderer.setScissorTest(true);renderer.setScissor(0,0,2,2);renderer.setViewport(0,0,2,2);scene.add(j.groupe);adopter(j.genre);ombrer(true);j.jeu.montrerTout(true);pied.montrerTout(true);lampes.tenir();try{f();}finally{j.jeu.montrerTout(false);pied.montrerTout(false);ombrer(false);rendre();j.groupe.removeFromParent();renderer.setViewport(vue);renderer.setScissor(coin);renderer.setScissorTest(coupe);}};
  suivreSoleil(PLACE[j.genre]);{const v=cam.clone();v.position.set(0,6,70);v.lookAt(0,8,-20);v.updateMatrixWorld(true);montagne.suivre(v,0,true);}let fini=null;
  cadre(()=>{scene.updateMatrixWorld(true);if(renderer.compileAsync)fini=Promise.race([renderer.compileAsync(scene,cam).catch(()=>{}),new Promise(r=>setTimeout(r,9000))]);});const debut=performance.now();await fini;await image();chauffer.compile=Math.round(performance.now()-debut);chauffer.lots=0;
  const mailles=[];for(const g of decor&&!chauffer.decor?[vallee,j.groupe]:[j.groupe])g.traverse(m=>{if(m.isMesh)mailles.push(m);});
  // Un lot = un poids d'envoi à la carte graphique : ce qui partage une matière ou une forme déjà envoyée ne coûte plus rien.
  for(let i=0;i<mailles.length;){if(actif)return;chauffer.lots++;const lot=new Set(),plein=(o.compact?9e6:26e6)*(presse?5:1),tas=o.compact?90:160;let poids=0;
   while(i<mailles.length&&lot.size<tas&&(!lot.size||poids<plein)){poids+=poidsEnvoi(mailles[i]);lot.add(mailles[i++]);}
   const etat=mailles.map(m=>[m,m.layers.mask,m.frustumCulled]);
   cadre(()=>{for(const m of mailles){if(lot.has(m))m.frustumCulled=false;else m.layers.mask=0;}refuge.visible=false;lampes.tenir();const ombre=renderer.shadowMap,auto=ombre?.autoUpdate;if(ombre){ombre.autoUpdate=false;ombre.needsUpdate=false;}try{renderer.render(scene,cam);}finally{refuge.visible=true;if(ombre)ombre.autoUpdate=auto;for(const [m,l,f]of etat){m.layers.mask=l;m.frustumCulled=f;}}});await image();}
  chauffer.decor=true;j.chaud=true;
 }
 /** L'engin que l'on n'utilise plus rend sa mémoire graphique ; il est renvoyé, sans téléchargement, si l'on revient vers lui. */
 function refroidir(genre){const j=jeux[genre];if(!j||actif===j)return false;delete jeux[genre];delete attentes[genre];tiedes[genre]=j;j.chaud=false;j.jeu.libererCockpit?.();libererGPU(j.groupe);return true;}
 async function rechauffer(genre){const j=tiedes[genre];try{await decorPret();await chauffer(j);delete tiedes[genre];return jeux[genre]=j;}catch(e){echec=e;delete attentes[genre];console.warn('Sortie du hangar / remise en route '+genre,e);return null;}}
 function preparer(genre){if(o.mobile)for(const g of Object.keys(jeux))if(g!==genre)refroidir(g);return attentes[genre]??=tiedes[genre]?rechauffer(genre):(async()=>{const d=[performance.now()],top=()=>d.push(performance.now());const avance=o.compact?null:monter(genre);avance?.catch(()=>{});await decorPret();top();const j=await(avance||monter(genre));top();await chauffer(j);top();mesures[genre]=[...d.slice(1).map((v,i)=>Math.round(v-d[i])),chauffer.compile,chauffer.lots];jeux[genre]=j;return j;})().catch(e=>{echec=e;delete attentes[genre];console.warn('Sortie du hangar / préparation '+genre,e);return null;});}
 function suivreSoleil(p){soleil.target.position.set(Math.round(p.x*2)/2,p.y||0,Math.round(p.z*2)/2);soleil.position.set(...SOLEIL).multiplyScalar(46).add(soleil.target.position);soleil.target.updateMatrixWorld();}
 // ---- entrée, image, retour
 function habillerPage(j){document.body.classList.add('sortie','pw-immersion-hud','t01');document.body.classList.toggle('shaheen',j.genre!=='t01');document.body.dataset.pwHero=j.hote.params.get('character');}
 /** Prend la main tout de suite si l'engin est prêt. `joueur` est dans le repère de la sortie. */
 function entrer(genre,{joueur,spheres,tenue,poste='pilote',equipement={}}){
  const j=jeux[genre];if(!j||actif)return false;
  const vantail=rdArt.root.getObjectByName('RD_Hangar_Outer');if(!vantail)return false;if(!j.attache){j.attache=true;j.porte.attacher(vantail);}
  actif=j;adopter(genre);ombrer(true);scene.add(j.groupe);j.porte.remettre();document.body.append(interface_,...j.ui());habillerPage(j);
  void j.jeu.habiller(tenue);void pied.preparer(tenue).catch(e=>console.warn('Sortie / armes',e));j.jeu.entrer({joueur,spheres,poste,equipement:{...equipement,tenue}});return true;
 }
 function sortir(){
  if(!actif)return;const j=actif,p=j.jeu.sujet(),e=j.jeu.etat(),fondu=!dansHangar(p.x,p.z,p.y)||dansHangar(e.x,e.z,e.y||0)&&!gare(j.genre,{...e,phase:e.phase||'sol'});
  const fin=()=>{const r=j.jeu.sortir();actif=null;repos=null;cache=0;o.reposer?.(false);j.porte.remettre();j.groupe.removeFromParent();rendre();ombrer(false);for(const n of [interface_,...j.ui()])n.remove();document.body.classList.remove('sortie','pw-immersion-hud','pw-unified-hud','a-pied','t01','shaheen');
   o.apresRetour({genre:j.genre,spheres:r.spheres,joueur:r.aPied&&dansHangar(r.joueur.x,r.joueur.z)?joueurVersRefuge(r.joueur):null,range:!gare(j.genre,{...j.jeu.etat(),phase:j.jeu.etat().phase||'sol'})});};
  if(!fondu||sortir.voile)return fin();
  sortir.voile=true;document.body.append(voile);voile.offsetWidth;voile.classList.add('noir');setTimeout(()=>{fin();requestAnimationFrame(()=>requestAnimationFrame(()=>voile.classList.remove('noir')));setTimeout(()=>{voile.remove();sortir.voile=false;},420);},260);
 }
 const cam=new T.Vector3();let volet=null,repos=null,cache=0;
 /** Téléphone : dehors, porte close, le hangar et le refuge rendent leur mémoire ; elle revient texture par texture à l'approche de la porte. */
 function reposer(p,dt){
  if(!o.mobile)return;const l=Math.hypot(p.x-PORTE.x,p.z-PORTE.z);cache=refuge.visible||l<60?0:cache+dt;
  if(!repos&&cache>2.5){repos=mettreAuRepos(refuge,renderer);o.reposer?.(true);}
  else if(repos&&(refuge.visible||l<120)&&!repos.reprendre(renderer,refuge.visible?4:1)&&refuge.visible)repos=null;
 }
 function dessiner(j,dt){
  const p=j.jeu.sujet(),c=j.jeu.camera(),dedans=dansHangar(p.x,p.z,p.y),ouvert=j.porte.etat.open;c.getWorldPosition(cam);const oeilDedans=dansHangar(cam.x,cam.z,cam.y);
  suivreSoleil(p);const clair=dedans?1:montagne.soleilEn(p.x,p.z);dessiner.clair=(dessiner.clair??clair)+(clair-(dessiner.clair??clair))*(1-Math.exp(-dt*3));soleil.intensity=dedans&&ouvert<=.001?0:2.1*dessiner.clair;
  montagne.ombre.setRGB(.4+.45*(1-dessiner.clair),.43+.42*(1-dessiner.clair),.5+.37*(1-dessiner.clair));
  // Le décor de la vallée comprend l'ancien antre et le raccord extérieur de la
  // façade. Ils occupent en partie le nouveau B03. Un recentrage de caméra
  // ne doit pas les redessiner devant la cellule ni à l'intérieur du hangar.
  const vis=sortieVisibilite({genre:j.genre,dedans,oeilDedans,ouvert,p});
  vallee.visible=vis.vallee;refuge.visible=vis.refuge;
  const antre=rendu.zones.get('antre').group;antre.visible=vis.antre;
  if(entree)entree.visible=vis.entree;
  if(vallee.visible){montagne.suivre(c,dt);rendu.eloigner(c.position,o.compact?{pres:16,loin:52}:{pres:55,loin:150});}
  // Sous la falaise, l'engin et la personne ne reçoivent plus le reflet du ciel.
  const k=dedans?Math.max(.10,.10+.55*ouvert*Math.max(0,1-Math.abs(p.z-PORTE.z)/9)):1;dessiner.k=(dessiner.k??k)+(k-(dessiner.k??k))*(1-Math.exp(-dt*4));for(const [m,i]of j.reflets)m.envMapIntensity=i*dessiner.k;
  if(refuge.visible){const h=versHangar({x:Math.min(p.x,PORTE.x+27),z:Math.min(p.z,PORTE.z+4)});o.suivre({...rdPoint(h.x,h.z)},t);rdArt.root.visible=true;if(adopte?.range)adopte.range.visible=false;}
  // Vue de la vallée, porte close : le refuge est masqué, mais son vantail reste dans la baie.
  if(!refuge.visible&&!volet){const v=rdArt.root.getObjectByName('RD_Hangar_Outer');v.updateWorldMatrix(true,true);volet=v.clone(true);volet.matrixAutoUpdate=false;volet.matrix.copy(v.matrixWorld);volet.visible=true;scene.add(volet);}
  if(volet)volet.visible=!refuge.visible;reposer(p,dt);
  lampes.tenir();renderer.render(scene,c);if(j.genre==='shaheen')j.jeu.apresRendu?.(dt);
 }
 return {
  preparer,entrer,sortir,scene,PLACE,
  /** Le décor seul, dès l'entrée dans la zone B. */
  approcher:()=>{for(const f of Object.values(JEUX))void f().catch(()=>{});return decorPret().catch(()=>null);},
 /** Loin de la zone B, sur téléphone : les engins et le relief rendent leur mémoire graphique. */
  liberer(){
   if(actif)return 0;let n=0;for(const g of Object.keys(jeux))if(refroidir(g))n++;if(!n)return 0;
   libererGPU(scene);chauffer.decor=false;if(soleil.shadow.map){soleil.shadow.map.dispose();soleil.shadow.map=null;}renderer.renderLists?.dispose?.();return n;
  },
  /** On attend devant l'engin : la préparation passe avant la fluidité du refuge. */
  presser(oui){presse=!!oui;},
  pret:genre=>!!jeux[genre],erreur:()=>echec,get actif(){return actif?.genre||null;},
  image(dt){if(!actif)return;t+=dt;const j=actif;if(j.jeu.image(dt)&&actif===j)dessiner(j,dt);},
  etat:()=>({actif:actif?.genre||null,prets:Object.keys(jeux),decor:!!decor,mesures,...(actif?{jeu:actif.jeu.etat(),porte:actif.porte.snapshot()}:{})}),jeu:()=>actif?.jeu,pied:()=>pied,
 };
}
