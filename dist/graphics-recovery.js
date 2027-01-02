// Reprise après une perte d'affichage. À court de mémoire, un téléphone ferme la page ou retire l'affichage à WebGL sans prévenir.
// Ce module le reconnaît au lancement suivant, demande des textures plus légères et relance la mission à son dernier point de sauvegarde.
const CLE='pink-wars-affichage',RELANCES='pink-wars-relances',JOUR=864e5,RECENT=30*6e4;
const lire=(store,cle)=>{try{return JSON.parse(store?.getItem(cle)||'null');}catch{return null;}};
const noter=(store,cle,v)=>{try{store?.setItem(cle,JSON.stringify(v));}catch{}};
const sur=f=>{try{return f();}catch{return null;}};
// `actif` reste vrai seulement si la page s'est arrêtée sans passer par la sortie normale (menu, onglet caché, page suivante).
export const arretBrutal=(avant,page,t)=>!!avant?.actif&&avant.page===page&&t-avant.vu<RECENT;
export function createGraphicsRecovery({page,store=sur(()=>localStorage),session=sur(()=>sessionStorage),fenetre=globalThis,maintenant=Date.now}={}){
 const avant=lire(store,CLE),chute=arretBrutal(avant,page,maintenant());
 // Le mode allégé reste trois jours sur la page qui en a eu besoin, puis la qualité normale est essayée à nouveau.
 const etat={page,actif:false,vu:maintenant(),zone:null,chutes:(avant?.page===page?avant.chutes||0:0)+Number(chute),leger:{...avant?.leger}};
 if(chute)etat.leger[page]=maintenant();
 const economie=maintenant()-(etat.leger[page]||0)<3*JOUR;
 let ouvert=false,battement=0;
 const ecrire=actif=>{etat.actif=actif;etat.vu=maintenant();noter(store,CLE,etat);};
 const doc=fenetre.document,visible=()=>!doc?.hidden;
 const suivre=()=>{if(ouvert)ecrire(visible());};
 function relancer(sauver,echec,manual=false){
  sur(sauver);etat.leger[page]=maintenant();ecrire(false);
  if(manual)return echec?.(Error('L’affichage a été interrompu par l’appareil.'));
  // Deux relances en cinq minutes au plus : ensuite le joueur décide.
  const faites=(lire(session,RELANCES)||[]).filter(t=>maintenant()-t<3e5);
  if(faites.length>=2)return echec?.(Error('L’affichage a été interrompu par l’appareil.'));
  noter(session,RELANCES,[...faites,maintenant()]);
  // Jamais depuis le début : la reprise se fait au dernier point de sauvegarde.
  const url=new URL(fenetre.location.href);url.searchParams.delete('resume');url.searchParams.delete('restart');
  const partir=()=>url.href===fenetre.location.href?fenetre.location.reload():fenetre.location.replace(url.href);
  if(visible())partir();else doc.addEventListener('visibilitychange',partir,{once:true});
 }
 return {economie,chute,chutes:etat.chutes,avant,
  // À appeler quand le joueur entre dans la mission : tout arrêt avant `fermer` compte comme un arrêt brutal.
  ouvrir(zone=null){if(ouvert)return;ouvert=true;etat.zone=zone;ecrire(visible());doc?.addEventListener('visibilitychange',suivre);fenetre.addEventListener?.('pagehide',()=>{if(ouvert)ecrire(false);});},
  battre(zone,t=maintenant()){if(!ouvert||t-battement<4000)return;battement=t;etat.zone=zone;ecrire(visible());},
  fermer(){if(ouvert)ecrire(false);ouvert=false;doc?.removeEventListener('visibilitychange',suivre);},
  surveiller(canvas,{sauver,echec,manual=false}={}){canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();relancer(sauver,echec,manual);});}};
}
