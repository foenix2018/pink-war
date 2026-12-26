import {SCENARIO_LOADING_ART,syncLoadingPortrait} from './scenario-loading.js?v=20261226-cinema-hd-2';
import {portraitFocusFor} from './mission-briefing.js?v=20261226-cinema-hd-2';
// Menu illustration selected by mission and existing playable character.
// The original level-1 GHJU / LYLU art is never overwritten.
const coverFor = n => 'art/chapters/chapter-' + String(n).padStart(2,'0') + '.webp?v=' + (n<=10?'20261226-cinema-hd':'20261226-cinema-hd-2');
const MODE_CHAPTER = { campaign:1, campaign2:2, campaign3:3, campaign4:4, ligne9:5, campaign6:6, foret:7,campaign8:8,campaign9:9,campaign10:10,campaign11:11,campaign12:12,campaign13:13,campaign14:14,campaign15:15,campaign16:16,campaign17:17,campaign18:18,campaign19:19,campaign20:20 };
export function syncMenuArtwork(characterId,mode='campaign',root=document){
  const hero=characterId==='lylu'||characterId==='nox'?'lylu':'ghju';
  const level2=mode==='campaign2',level3=mode==='campaign3';
  const mission=MODE_CHAPTER[mode]||null;
  for(const image of root.querySelectorAll('img[data-character-art]')){
    // Preserve the main Liquid Glass welcome illustration and character selection.
    // Only replace the chapter-specific loading artwork.
    const isWelcome=Boolean(image.closest('#welcome-art'));
    const scenario=SCENARIO_LOADING_ART[mode];
    if(!isWelcome)syncLoadingPortrait(image,mode);
    const source=isWelcome?image.dataset[hero+'Src']:scenario?scenario.src:mission?coverFor(mission):image.dataset[hero+'Src'];
    if(source&&image.getAttribute('src')!==source)image.setAttribute('src',source);
    image.dataset.hero=hero;
    image.dataset.mission=mission?'m'+String(mission).padStart(2,'0'):'m01';
    if(!isWelcome&&mission)image.style.setProperty('--pwb-portrait-focus',portraitFocusFor(mission,hero)+'%');
  }
  const description=root.getElementById('loading-description');
  if(description)description.textContent=level3?'Le convoi des oubliés : annexe médicale, atelier, relais A3, pylône de surveillance.':level2
    ?'Les Bas-Niveaux de Vesper, tenus par le Directoire : l’enclave, la galerie marchande, puis la tour de transit.'
    :mode==='noxlab'?SCENARIO_LOADING_ART.noxlab.description
    :mode==='arena'
      ?'Les machines d’ORDRE traversent les portes de transfert. Tenez la position.'
      :mode==='training'
        ?'Vérifiez vos armes avant de retourner dans les rues de Vesper.'
        :'Une transmission porte VEILLE-4, l’indicatif de vos parents avant la Chute.';
  const title=root.getElementById('loading-title');
  if(title)title.textContent=mode==='noxlab'?SCENARIO_LOADING_ART.noxlab.title:mission===17?"17 — Le soulèvement des hommes":mission===18?"18 — Le prix de la liberté":mission===19?"19 — Débrancher un dieu":mission===20?"20 — La dernière veille":mission===16?'16 — Ce qui reste de nous':mission===15?'15 — Les quatre enfants':mission===14?'14 — La Tour de convergence':mission===13?'13 — Les vies sous contrôle':mission===12?'12 — La nuit d’ORDRE':mission===11?'11 — La Traversée':mission===5?'05 — La Ligne Noyée':mission===4?'04 — Le Protocole Interdit':level3?'03 — Le Convoi des Oubliés':level2?'02 — Les Profondeurs':'01 — Le Dernier Signal';
  const credit=root.querySelector('.lobby-art-credit');
  if(credit)credit.textContent=level3?'VESPER · LES ANCIENNES ARCHIVES · MISSION 03':level2?'VESPER · LES BAS-NIVEAUX · NIVEAU 02':'VESPER · ILLUSTRATION D’AMBIANCE · V.3.47';
}
