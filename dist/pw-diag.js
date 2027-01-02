// Diagnostic à l'écran : en cas de panne d'affichage, l'appareil dit lui-même ce qui ne va pas.
// Script classique, chargé avant tout le reste par chaque page de jeu (tests/diagnostic-ecran.test.mjs). Rien n'est envoyé nulle part.
// Il s'ouvre seul si l'affichage est perdu ou reste noir ; sinon : trois doigts maintenus, Ctrl+Maj+D ou ?diag=1.
(()=>{'use strict';
 if(window.__pwDiag)return;
 const erreurs=[],journal=[],contextes=new WeakMap(),depart=performance.now();
 const depuis=()=>((performance.now()-depart)/1000).toFixed(1)+' s';
 const noter=(L,t,max)=>{if(L.length<max)L.push(depuis()+' · '+String(t).slice(0,240));};
 let ordreContexte=0,panneau=null,puce=null,ouvertSeul=false,quitte=false,phaseChargement='',details=null,lightReadback=false,skipReadback=false,recoveryStatus=null;
 const recovery=()=>{try{return recoveryStatus?.()||null;}catch{return null;}};

 // Les contextes sont détenus par leur toile, jamais par un tableau global qui garderait tous les anciens GPU en mémoire.
 // Le compteur de chaque contexte est indépendant : les miniatures et toiles d'essai ne sont pas le rendu joué.
 const obtenir=HTMLCanvasElement.prototype.getContext;
 HTMLCanvasElement.prototype.getContext=function(type,...reste){
  const gl=obtenir.call(this,type,...reste);
  if(!gl||!/^(webgl2?|webgpu)$/.test(type)||contextes.get(this)?.gl===gl)return gl;
  const c={canvas:this,gl,type,ordre:++ordreContexte,actes:0,dessins:0,mesure:null,echantillon:'pas encore lu',comptable:true};
  contextes.set(this,c);
  if(type==='webgpu')return gl;
  for(const nom of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','drawRangeElements','clear']){
   const f=gl[nom];if(!f)continue;const dessin=nom!=='clear';
   try{const suivi=function(...a){c.actes++;if(dessin)c.dessins++;return f.apply(this,a);};gl[nom]=suivi;if(gl[nom]!==suivi)c.comptable=false;}catch{c.comptable=false;}
  }
  // Seule la toile principale affichée doit signaler une perte. Pas de lecture synchrone d'un GPU déjà perdu.
  this.addEventListener('webglcontextlost',()=>{if(quitte||principale()!==c)return;noter(journal,'affichage perdu par l’appareil (contexte WebGL)',12);if(!recovery())setTimeout(()=>{if(!document.body?.dataset.pwOutcome)montrer('L’appareil a coupé l’affichage 3D (mémoire graphique le plus souvent).',true);},0);});
  this.addEventListener('webglcontextrestored',()=>{c.mesure=null;c.echantillon='pas encore lu';if(principale()===c)noter(journal,'affichage rendu par l’appareil',12);});
  return gl;
 };

 const benin=/ResizeObserver|^Script error|NotAllowedError|AbortError|play\(\)|pointer ?lock/i;
 function erreur(texte){if(benin.test(texte))return;noter(erreurs,texte,12);signaler();}
 addEventListener('error',e=>{
  if(e.target&&e.target!==window){noter(journal,'fichier non chargé : '+String(e.target.src||e.target.href||e.target.tagName).split('/').slice(-2).join('/'),12);return;}
  erreur((e.message||'erreur')+(e.filename?' ('+e.filename.split('/').pop()+':'+e.lineno+')':''));
 },true);
 addEventListener('unhandledrejection',e=>erreur('promesse refusée : '+(e.reason?.name?e.reason.name+' · ':'')+(e.reason?.message||e.reason)));
 const consoleErreur=console.error.bind(console);
 console.error=(...a)=>{noter(journal,'console : '+a.map(x=>x?.message||x).join(' '),12);consoleErreur(...a);
  if(a.some(x=>x instanceof Error))setTimeout(signaler,0);};

 // Un rechargement forcé par le système (mémoire) ne laisse aucune erreur : on garde une trace tant que la page est à l'écran.
 const CLE='pw-diag-vivant',page=location.pathname.split('/').pop()||'index.html';
 const lire=()=>{try{return JSON.parse(localStorage.getItem(CLE));}catch{return null;}};
 const vivant=v=>{try{if(v)localStorage.setItem(CLE,JSON.stringify({page,t:Date.now(),phase:phaseChargement}));else localStorage.removeItem(CLE);}catch{}};
 const avant=lire();
 if(avant&&!document.hidden&&Date.now()-avant.t<60000){noter(journal,'le lancement précédent ('+avant.page+') s’est arrêté brutalement'+(avant.phase?' · étape : '+avant.phase:''),12);setTimeout(signaler,0);}
 vivant(!document.hidden);
 addEventListener('pagehide',()=>{quitte=true;vivant(false);});addEventListener('pageshow',()=>{quitte=false;});
 document.addEventListener('visibilitychange',()=>vivant(!document.hidden));
 setInterval(()=>{if(!document.hidden&&!quitte)vivant(true);},15000);

 // Une WeakMap ne garde pas les toiles détachées en vie. Seules les toiles affichées sont candidates.
 const principale=()=>Array.from(document.querySelectorAll('canvas'),canvas=>contextes.get(canvas)).filter(c=>c&&c.canvas.clientWidth>=200&&c.canvas.clientHeight>=2).sort((a,b)=>b.canvas.clientWidth*b.canvas.clientHeight-a.canvas.clientWidth*a.canvas.clientHeight||b.ordre-a.ordre)[0];
 let noirs=0,bons=0,ordreMesure=0;
 function relever(fin,{pixels=true}={}){
  requestAnimationFrame(t0=>{const c=principale();if(!c||c.type==='webgpu'){fin(null);return;}
   if(ordreMesure!==c.ordre){ordreMesure=c.ordre;noirs=0;bons=0;}
   const before=recovery();if(before&&before.phase!=='running'){c.mesure=null;fin(null);return;}
   let a=c.actes,d=c.dessins,images=0,total=0,intervalles=0;
   // Quatre intervalles permettent aussi de mesurer un moteur qui dessine moins souvent que le rafraîchissement du navigateur.
   function mesurer(t1){
    const after=recovery();if(principale()!==c||c.gl.isContextLost()||after&&after.phase!=='running'){if(after)c.mesure=null;fin(null);return;}
    const rendu=c.actes!==a;if(rendu){images++;total+=c.dessins-d;}a=c.actes;d=c.dessins;
    if(++intervalles<4){requestAnimationFrame(mesurer);return;}
    // En créateur N09, mesurer les images réellement terminées par le moteur, jamais les seules RAF de l’écran.
    if(after||before)images=after&&before&&before.phase==='running'&&after.phase==='running'?Math.max(0,after.frames-before.frames):0;
    if(!images||!c.comptable){c.mesure=null;fin(null);return;}
    c.mesure={fps:Math.round(1000*images/Math.max(1,t1-t0)),parImage:Math.round(total/images)};
    if(skipReadback){c.echantillon='lecture des pixels désactivée (budget GPU)';fin(null);return;}
    if(!pixels||!rendu){fin(null);return;}
    const gl=c.gl,w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,px=new Uint8Array(4),vus=[];let noir=null;
    try{
     const lie=gl.getParameter(gl.FRAMEBUFFER_BINDING),lecture=gl.READ_FRAMEBUFFER_BINDING?gl.getParameter(gl.READ_FRAMEBUFFER_BINDING):null;
     try{gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      for(const y of [.3,.5,.7])for(const x of [.25,.5,.75]){gl.readPixels(Math.floor(w*x),Math.floor(h*y),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);vus.push([px[0],px[1],px[2]]);}
     }finally{if(!gl.isContextLost()){gl.bindFramebuffer(gl.FRAMEBUFFER,lie);if(lecture!==lie&&gl.READ_FRAMEBUFFER)gl.bindFramebuffer(gl.READ_FRAMEBUFFER,lecture);}}
     if(!gl.isContextLost()){
      const ecart=Math.max(...[0,1,2].map(k=>Math.max(...vus.map(v=>v[k]))-Math.min(...vus.map(v=>v[k])))),max=Math.max(...vus.flat());
      c.echantillon='couleur centrale '+vus[4].join(',')+', écart entre les neuf points '+ecart;
      noir=ecart<3&&max<80&&document.elementFromPoint(innerWidth/2,innerHeight/2)===c.canvas;
     }
    }catch{}
    fin(noir);
   }
   requestAnimationFrame(mesurer);
  });
 }
 function veiller(){
  setTimeout(()=>{
   if(document.hidden||quitte||document.body?.dataset.pwOutcome){veiller();return;}
   relever(noir=>{
    if(noir===true)noirs++;else if(noir===false){noirs=0;bons++;}
    if(noirs===3){const c=principale();noter(journal,'image uniformément noire : '+(c?.echantillon||'')+', '+(c?.mesure?.parImage??'non mesuré')+' dessins par image',12);montrer('Le jeu tourne mais l’image reste noire.');}
    veiller();
   },{pixels:!lightReadback||bons<5||principale()?.ordre!==ordreMesure});
  },skipReadback?12000:bons>4?20000:4000);
 }

 function rapport(){
  const c=principale(),L=[];
  L.push('PINK WARS · diagnostic','page : '+page+location.search,'depuis le lancement : '+depuis(),'appareil : '+navigator.userAgent,
   'écran : '+innerWidth+'×'+innerHeight+' · densité '+devicePixelRatio);
  if(!c)L.push('graphisme : aucune toile 3D à l’écran');
  else if(c.type==='webgpu')L.push('graphisme : WebGPU · toile '+c.canvas.width+'×'+c.canvas.height);
  else{
   const gl=c.gl,perdu=gl.isContextLost(),managed=recovery(),unmeasurable=!!managed&&(perdu||managed.phase!=='running'||!c.mesure);let puceGraphique='inconnue';
   if(!perdu){const e=gl.getExtension('WEBGL_debug_renderer_info');puceGraphique=gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER);}
   L.push('graphisme : '+c.type+' · '+puceGraphique,'toile : '+c.canvas.width+'×'+c.canvas.height+' · affichage perdu : '+(perdu?'OUI':'non'),
    'dessins par image : '+(unmeasurable?0:c.mesure?.parImage??'non mesuré')+' · images par seconde : '+(unmeasurable?'non mesurable':(c.mesure?.fps??'non mesuré')+(c.mesure?' (estimé)':'')+(perdu&&c.mesure?' (dernière mesure avant perte)':'')),'image : '+(unmeasurable?'aucune nouvelle image mesurée':c.echantillon));
   if(!perdu){L.push('texture maximale : '+gl.getParameter(gl.MAX_TEXTURE_SIZE)+' · ASTC : '+(gl.getSupportedExtensions()?.includes('WEBGL_compressed_texture_astc')?'oui':'non'));}
  }
  const chargement=document.getElementById('load-text')?.textContent;if(chargement)L.push('chargement : '+chargement);
  if(phaseChargement)L.push('étape du démarrage : '+phaseChargement);
  try{const x=details?.();if(Array.isArray(x))L.push(...x.filter(v=>typeof v==='string').slice(0,8).map(v=>v.slice(0,240)));}catch{}
  L.push('','ERREURS ('+erreurs.length+')',...erreurs,'','JOURNAL ('+journal.length+')',...journal);
  return L.join('\n');
 }

 const style='position:fixed;z-index:2147483647;font:600 12px/1.45 system-ui,sans-serif;color:#f4eef2;touch-action:manipulation;user-select:text;-webkit-user-select:text';
 const bouton=(texte,agir)=>{const b=document.createElement('button');b.type='button';b.textContent=texte;b.style.cssText='font:700 13px system-ui,sans-serif;color:#fff;background:#7d2b52;border:0;border-radius:10px;padding:11px 18px;touch-action:manipulation';
  // pointerup : les commandes tactiles du jeu peuvent avaler le clic.
  b.addEventListener('pointerup',e=>{e.preventDefault();e.stopPropagation();agir(b);});b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();agir(b);}});return b;};
 function fermer(){panneau?.remove();panneau=null;puce?.remove();puce=null;}
 function ouvrir(titre='Diagnostic'){
  if(!document.body){addEventListener('DOMContentLoaded',()=>ouvrir(titre),{once:true});return;}
  fermer();puce?.remove();
  panneau=document.createElement('div');panneau.id='pw-diag';panneau.setAttribute('role','dialog');panneau.setAttribute('aria-label','Diagnostic');
  panneau.style.cssText=style+';left:10px;right:10px;top:calc(env(safe-area-inset-top) + 10px);max-width:620px;margin:0 auto;padding:14px;border-radius:16px;background:rgba(20,12,22,.96);box-shadow:0 0 0 1px rgba(255,150,190,.5)';
  const h=document.createElement('b');h.textContent=titre;h.style.cssText='display:block;font-size:14px;margin-bottom:4px';
  const p=document.createElement('p');p.textContent='Fais une capture d’écran de ce cadre, ou copie le texte et colle-le dans la conversation.';p.style.cssText='margin:0 0 8px;opacity:.8';
  const texte=rapport(),pre=document.createElement('pre');pre.textContent=texte;pre.style.cssText='margin:0 0 10px;max-height:52vh;overflow:auto;white-space:pre-wrap;word-break:break-word;font:11px/1.4 ui-monospace,monospace';
  const actions=document.createElement('div');actions.style.cssText='display:flex;gap:10px';
  actions.append(bouton('Copier',b=>{navigator.clipboard?.writeText(texte).then(()=>{b.textContent='Copié';},()=>{b.textContent='Copie refusée : fais une capture';});}),bouton('Fermer',fermer));
  panneau.append(h,p,pre,actions);document.body.append(panneau);
 }
 // Ouverture automatique une seule fois : le joueur qui ferme le cadre n'est plus dérangé.
 function montrer(titre,direct=false){if(document.body?.dataset.pwOutcome||ouvertSeul)return;ouvertSeul=true;if(direct)ouvrir(titre);else relever(()=>ouvrir(titre));}
 function signaler(){
  if(document.body?.dataset.pwOutcome)return;
  if(puce||panneau||ouvertSeul)return;
  if(!document.body){addEventListener('DOMContentLoaded',signaler,{once:true});return;}
  puce=bouton('⚠ Diagnostic',()=>ouvrir());puce.style.cssText+=';'+style+';left:calc(env(safe-area-inset-left) + 8px);top:42%;background:rgba(90,24,52,.9);border-radius:12px;padding:8px 11px;font-size:12px';
  document.body.append(puce);setTimeout(()=>{puce?.remove();puce=null;},12000);
 }

 let trois=0;
 const lever=e=>{if(e.touches.length<3){clearTimeout(trois);trois=0;}};
 addEventListener('touchstart',e=>{if(e.touches.length>=3&&!trois)trois=setTimeout(()=>{trois=0;relever(()=>ouvrir());},800);},{passive:true,capture:true});
 addEventListener('touchend',lever,{passive:true,capture:true});addEventListener('touchcancel',lever,{passive:true,capture:true});
 addEventListener('keydown',e=>{if(e.ctrlKey&&e.shiftKey&&e.code==='KeyD'){e.preventDefault();relever(()=>ouvrir());}},true);
 if(new URLSearchParams(location.search).get('diag')==='1')setTimeout(()=>relever(()=>ouvrir()),6000);
 veiller();
 window.__pwDiag={ouvrir,fermer,rapport,metrics(provider,{noRepeatedReadback=false,noReadback=false,recoveryState=null}={}){details=typeof provider==='function'?provider:null;lightReadback=!!noRepeatedReadback;skipReadback=!!noReadback;recoveryStatus=typeof recoveryState==='function'?recoveryState:null;if(recoveryStatus){const c=principale();if(c)c.mesure=null;}},phase(step){phaseChargement=String(step).slice(0,100);if(!document.hidden&&!quitte)vivant(true);},etat:()=>{const c=principale();return {erreurs:[...erreurs],journal:[...journal],noirs,parImage:c?.mesure?.parImage??null,echantillon:c?.echantillon??'pas encore lu'};}};
})();

// Standalone gallery, AR and epilogue also get the same flat-screen navigation.
if(/(?:^|\/)(?:galerie|at-home|epilogue|prologue)\.html$/.test(location.pathname))import('./desktop-input.js').catch(e=>console.warn('Pink Wars / manette',e));
