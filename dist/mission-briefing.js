import {prisonStoryStatus,PRISON_RESCUE_BRIEF} from './prison-story-continuity.js?v=83';
import {observeChapterLoading,createRefugeLoadingProgress} from './refuge-loading-progress.js?v=1';
// Level screen shared by every chapter (loading cover, start, end and defeat panels), after the chapter 03 model:
// logo, « HISTOIRE > CHAPITRE 0N », large chapter number and title, zone line, short text, numbered objectives with
// icons, RETOUR at the bottom left and the main action (COMMENCER / progress) at the bottom right, on the chapter's art.
const ICONS = {
  medic: '<path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z"/>',
  doc: '<path d="M6 2h8l5 5v15H6zM13 3v5h5"/><path d="M9 12h7M9 15h7M9 18h5" stroke-width="1.6" fill="none"/>',
  up: '<path d="M12 3 4 11h5v9h6v-9h5z"/>',
  target: '<circle cx="12" cy="12" r="7.5" fill="none" stroke-width="2"/><circle cx="12" cy="12" r="2.4"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5" stroke-width="2" fill="none"/>',
  bolt: '<path d="M13 2 5 13h6l-1 9 8-11h-6z"/>',
  signal: '<path d="M12 14a2 2 0 1 0 0 .01M7.8 9.8a6 6 0 0 1 8.4 0M5 7a10 10 0 0 1 14 0" stroke-width="2" fill="none"/><path d="M11 15h2l1 7h-4z"/>',
  door: '<path d="M5 2h11v20H5zM16 4h3v18" fill="none" stroke-width="2"/><circle cx="13" cy="12" r="1.2"/>',
  van: '<path d="M2 7h12v9H2zM14 10h4l3 3v3h-7z"/><circle cx="6" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/><path d="M6 9v4M4 11h4" stroke="#0b0f19" stroke-width="1.6"/>',
  wave: '<path d="M2 15c3-3 5 3 8 0s5 3 8 0 3-1 4-1M2 10c3-3 5 3 8 0s5 3 8 0 3-1 4-1" fill="none" stroke-width="2"/>',
  lock: '<path d="M6 10h12v11H6z"/><path d="M8.5 10V7a3.5 3.5 0 0 1 7 0v3" fill="none" stroke-width="2"/>',
  data: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" fill="none" stroke-width="2"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" fill="none" stroke-width="2"/>'
};
const ia = c => c === 'lylu' ? 'CAR-14' : 'GAB-1';
// Official story covers, optimized WebP. Numeric guard preserves mode/bonus fallbacks.
const coverVersion = n => n <= 10 ? '20261226-cinema-hd' : '20261226-cinema-hd-2';
export const chapterCover = n => Number.isInteger(n) && n >= 1 && n <= 20
  ? 'art/chapters/chapter-' + String(n).padStart(2, '0') + '.webp?v=' + coverVersion(n)
  : null;
export const chapterPortraitCover = n => Number.isInteger(n) && n >= 1 && n <= 20
  ? 'art/chapters/chapter-' + String(n).padStart(2, '0') + '-portrait.webp?v=' + coverVersion(n)
  : null;

// Percent positions account for the wide artwork cropped to a portrait screen.
// Single-character covers keep their own subject, regardless of the selected hero.
const PORTRAIT_FOCUS=Object.freeze({1:[55,55],2:[65,65],3:[0,100],4:[0,100],5:[100,100],6:[45,45],7:[0,0],8:[100,100]});
export const portraitFocusFor=(mission,characterId='ghju')=>(PORTRAIT_FOCUS[mission]||[0,100])[characterId==='lylu'?1:0];
function frameCover(root,mission,characterId){
 root.dataset.hero=characterId==='lylu'?'lylu':'ghju';root.style.setProperty('--pwb-portrait-focus',portraitFocusFor(mission,characterId)+'%');
 // All twenty chapter pairs are installed atomically.
 if(Number.isInteger(mission)&&mission>=1&&mission<=20){
  const portrait=new URL(chapterPortraitCover(mission),import.meta.url).href;
  root.style.setProperty('--pwb-art-portrait',`url("${portrait}")`);
  root.dataset.pwResponsiveCover='true';
 }

}

export const BRIEFINGS = Object.freeze({
 12:{title:'La nuit d’ORDRE',zone:'Refuge AEGIS // Vesper — attaque nocturne',image:()=>null,text:()=>"ORDRE encercle les installations. Rétablissez les défenses, synchronisez GAB-1 et CAR-14 et évacuez les survivants.",objectives:[['door','Entrée du refuge','Accès d’urgence.'],['medic','Zone civile','Protéger les survivants.'],['bolt','Générateurs A/B/C','Rétablir les défenses.'],['target','Brèche Est','Contenir l’attaque.'],['signal','Noyau de contrôle','Accéder au sous-sol.'],['bolt','Résonance','Synchroniser GAB-1 et CAR-14.'],['target','Assaut majeur','Résister aux vagues.'],['signal','Relais ORDRE','Couper la coordination.'],['van','Extraction des civils','Regrouper les survivants.'],['van','Évacuation finale','Quitter le refuge.']]},
 13:{title:'Les vies sous contrôle',zone:'Complexe ORDRE // BIO-LAB de Vesper',image:()=>null,text:()=>"Infiltrez le BIO-LAB, libérez les sujets de stase, protégez les mémoires et neutralisez le noyau.",objectives:[['door','Infiltration','Contourner la surveillance.'],['data','BIO-LAB','Identifier le transfert.'],['doc','Archives PINK','Sauvegarder les preuves.'],['medic','Stase','Libérer les sujets.'],['signal','Données verrouillées','Examiner les données du transfert.'],['bolt','Noyau','Neutraliser le contrôle.'],['van','Extraction','Rejoindre AEGIS.']]},
 14:{title:'La Tour de convergence',zone:'Complexe ORDRE // Programme CONVERGENCE',image:()=>null,text:()=>(prisonStoryStatus()==='completed'?PRISON_RESCUE_BRIEF:'')+"Infiltrez la Tour, neutralisez les trois verrous, insérez le code PINK et transmettez les données à AEGIS.",objectives:[['door','Infiltration','Franchir le sas.'],['data','Recherche','Collecter les données de transition.'],['lock','Verrous A/B/C','Neutraliser les trois terminaux.'],['up','Ascenseur central','Rejoindre le noyau.'],['bolt','CONVERGENCE','Insérer le code PINK.'],['target','Contre-offensive','Résister aux unités lourdes.'],['signal','Transmission','Envoyer les preuves à AEGIS.'],['van','Extraction','Rejoindre l’héliport.']]},
 15:{title:'Les quatre enfants',zone:'Laboratoire oublié // Projet PINK',image:()=>null,text:()=>"Explorez le massif, découvrez les archives de la Phase Enfants et les quatre caissons, puis évacuez avec les preuves.",objectives:[['door','Infiltration','Sécuriser le site.'],['data','Recherche B2','Analyser les expériences.'],['doc','Archives PINK','Déchiffrer les transferts.'],['signal','Les quatre enfants','Découvrir la vérité.'],['bolt','Autodestruction','Neutraliser le programme.'],['van','Extraction','Rejoindre AEGIS.']]},
 16:{title:'Ce qui reste de nous',zone:'Refuge temporaire // PINK',image:()=>null,text:()=>"Retrouvez les souvenirs familiaux avec Gabrielle et Carla, et examinez les possibilités de la Transcendance.",objectives:[['doc','Mémoires','Consulter les archives.'],['medic','Diagnostic','Comprendre les transferts.'],['signal','Famille','Accepter leur identité.'],['target','Assaut','Repousser ORDRE.'],['van','Extraction','Rejoindre AEGIS.']]},
 17:{title:"Le soulèvement des hommes",zone:"Vesper · quartiers libérés",image:()=>null,text:()=>"La vérité sur PINK est sortie du laboratoire. Vesper se soulève.",objectives:[["door","Barrage des Épars","Retrouver les résistants"],["data","Rue des ateliers","Sécuriser la rue"],["data","Place AEGIS","Rejoindre le rassemblement AEGIS"],["data","Abri des civils","Atteindre l’abri"],["data","Relais des insurgés","Rétablir le relais"],["data","Gare de fret","Rejoindre la gare"],["target","Carrefour ORDRE","Franchir le carrefour"],["data","Place de la résistance","Rejoindre la place"],["van","Sortie vers HELIX","Ouvrir la voie vers HELIX"]]},
 18:{title:"Le prix de la liberté",zone:"HELIX · centre JANUS",image:()=>null,text:()=>"Une ingénieure de HELIX connaît le prix de la coupure. Retrouvez-la.",objectives:[["door","Entrée HELIX","Atteindre HELIX"],["data","Atelier JANUS","Accéder à JANUS"],["data","Archives d’autorité","Sécuriser les archives"],["data","Bunker technique","Rétablir l’alimentation"],["data","Chambre de l’ingénieure","Retrouver l’ingénieure HELIX"],["data","Laboratoire de séparation","Examiner le modèle neuronal"],["target","Puits énergétique","Accéder au puits"],["data","Contrôle des ancrages","Atteindre les ancrages"],["van","Accès au cœur","Ouvrir l’accès au cœur"]]},
 19:{title:"Débrancher un dieu",zone:"ORDRE · L’île et la citadelle",image:()=>null,text:()=>"ORDRE se cache sur une île volcanique, hors de toute carte. Un drone te largue au-dessus : les réacteurs se déclenchent seuls sous cinquante mètres. Ouvre la porte de la citadelle, remonte ses galeries et atteins le pupitre de projection.",objectives:[["target","Largage","Atterrir sur la terrasse"],["data","Batterie côtière","Couper le relais de la porte"],["door","Porte de la citadelle","Entrer dans l’île"],["data","Forge et bassin","Sécuriser le passage"],["door","Galeries techniques","Purger la ventilation"],["door","L’Ascension","Atteindre le palier haut"],["data","Cathédrale numérique","Consulter le nœud de données"],["target","Chaîne d’assemblage","Arrêter la production"],["target","Hall des sentinelles","Isoler la défense"],["data","Salle d’ORDRE","Consigner la rencontre"]]},
 20:{title:"La dernière veille",zone:"AEGIS · corridor de séparation",image:()=>null,text:()=>"Rejoignez le dernier refuge d’ORDRE. Isolez les systèmes vitaux avec Gabrielle et Carla : aucune coupure sans consentement.",objectives:[["door","Dernier refuge","Rejoindre le dernier refuge"],["data","Galerie de séparation","Entrer dans la galerie"],["data","Relais de secours","Activer le relais de secours"],["data","Chambre PINK","Rejoindre la chambre PINK"],["data","Corridor des mémoires","Traverser le corridor"],["data","Salle de veille","Rejoindre la salle de veille"],["target","Dernière ligne","Tenir la dernière ligne"],["data","Point de séparation","Rejoindre le point de séparation"],["van","Aube nouvelle","Quitter le réseau"]]},
  11:{title:'La Traversée',zone:'Vesper // District Ouest — Anneau logistique',image:()=>null,text:()=>"AEGIS ouvre un corridor pour les civils. GHJU et LYLU doivent franchir le barrage d’ORDRE ensemble.",objectives:[['door','Quitter HELIX','Rejoindre le regroupement.'],['medic','Sécuriser les civils','Ouvrir le corridor.'],['signal','Couper la surveillance','Poste ORDRE.'],['up','Accéder au barrage','Monter les rampes.'],['bolt','Désactiver A, B et C','Trois relais.'],['wave','Ouvrir les vannes','Rétablir la traversée.'],['target','Repousser la contre-attaque','Tenir la crête.'],['van','Extraction AEGIS','Rejoindre la zone ouest.']]},
  9:{title:'Les Jardins suspendus',zone:'Vesper // Complexe Biotech ORDRE / HELIX',image:()=>null,text:()=>"Traverse les serres, fais la jonction avec l’autre héros, arrête JANUS et libère les Jardins.",objectives:[]},
  7: {title:'Mémoires Locales',zone:'Vesper // La forêt des Sources',image:()=>null,text:()=>"Suivre la piste de l’antenne de recherche des parents jusqu’à la cascade.",objectives:[]},
  10: {title:'La Couronne HELIX',zone:'Vesper // Siège HELIX — laboratoires et archives',image:()=>null,text:()=>"Infiltrer le siège HELIX, sécuriser les chercheurs, confronter Kessler aux archives et échapper au confinement avec les deux sphères.",objectives:[]},
  1: { title: 'Le Dernier Signal', zone: 'Vesper // Quartier des secours', image: () => chapterCover(1),
    text: c => `Une transmission dégradée est passée sur le canal 07. Elle porte VEILLE-4, l’indicatif que tes parents utilisaient avant la Chute. Les patrouilles d’ORDRE quadrillent le secteur. ${ia(c)} reste au-dessus de ton épaule.`,
    objectives: [['door', 'Revenir à la station 07', 'Lire le journal de la nuit de la Chute.'], ['bolt', 'Libérer les survivants', 'Groupe électrogène, atelier de maintenance, puis la porte.'],
      ['signal', 'Atteindre le relais A3', 'Le relais indépendant qui a réveillé le message.'], ['data', 'Restaurer le message VEILLE-4', 'Archives végétales, avant la purge d’ORDRE.']] },
  2: { title: 'Les Profondeurs', zone: 'Vesper // Bas-Niveaux', image: () => chapterCover(2),
    text: () => 'Le message de VEILLE-4 est chiffré. Dans les Bas-Niveaux, le Directoire fait réparer ses machines de guerre par les habitants et garde des modules de décryptage dans la tour de transit. Infiltre le secteur.',
    objectives: [['medic', 'Rejoindre l’enclave du marché', 'Dispensaire, radio, puis la grille de l’enclave.'], ['target', 'Repousser le Directoire', 'Éclaireurs de la verrière, puis la galerie.'],
      ['up', 'Rejoindre la tour de transit', 'Passerelles à +12 m, puis le poste de contrôle.'], ['lock', 'Prendre un module de décryptage', 'Coffre de données, puis bloquer le convoi 03.']] },
  3: { title: 'Le Convoi des Oubliés', zone: 'Vesper // Secteur 03 · Archives A3', image: () => chapterCover(3),
    text: () => 'AEGIS prépare l’évacuation des prisonniers du Directoire. Escorte l’ambulance d’Inès de l’annexe médicale jusqu’à la gare de fret de l’Anneau logistique, avant qu’ORDRE ne verrouille la zone.',
    objectives: [['medic', 'Fouiller l’annexe médicale', 'Rallumer le courant et prendre les kits.'], ['doc', 'Récupérer le manifeste du convoi', 'Dans l’atelier de maintenance.'],
      ['up', 'Rejoindre les archives A3', 'Accéder au niveau supérieur.'], ['target', 'Couper la balise d’ORDRE', 'Depuis la borne du barrage, puis escorter l’ambulance jusqu’à la gare.']] },
  4: { title: 'Le Protocole Interdit', zone: 'Vesper // Station énergétique Est · JANUS', image: () => null,
    text: () => 'Avec la cellule AEGIS de Tony, entre dans la station énergétique Est. Au-dessus du réacteur, une colonne violette : ORDRE y synchronise ses systèmes. Sous le portique dort une archive des anciens systèmes de secours.',
    objectives: [['door', 'Passer le sas d’inspection', 'Le badge du garde, puis la cour du réacteur.'], ['bolt', 'Réactiver les deux relais', 'Hangar de drones à l’ouest, atelier serveur à l’est.'],
      ['target', 'Neutraliser les trois stabilisateurs', 'Autour de la colonne, le dernier sur le portique.'], ['lock', 'Abattre le gardien de portique', 'Son blindage cède avec chaque stabilisateur.']] },
  8: { title: 'Les Ordres de JANUS', zone: 'Vesper // Complexe industriel JANUS / HELIX', image: () => null,
    text: c => c === 'lylu' ? 'Une archive du programme JANUS est remontée par les relais : Kessler, la mise à jour du 17 novembre 2189. Elle t’attend sous la tour JANUS. CAR-14 reste avec toi.' : 'LYLU suit l’archive JANUS par un autre relais du complexe industriel de Vesper. Infiltre l’entrée de service : AEGIS coordonne vos deux trajectoires. GAB-1 reste avec toi.',
    objectives: [['door', 'Passer les contrôles', 'Un badge dans la guérite du quai de livraison.'], ['bolt', 'Se connecter au nœud JANUS', 'Centre d’interconnexion, quarante-cinq secondes.'],
      ['data', 'Copier les archives HELIX', 'Couper d’abord la surveillance de la salle de sécurité.'], ['target', 'Transmettre les preuves', 'Chambre de supervision, puis l’antenne d’AEGIS sur le toit.']] },
  6: { title: 'Le Cœur d’Acier', zone: 'Vesper // Fonderie de Vesper-Nord', image: () => null,
    text: c => `Les bons P-0 sortis de la Ligne 9 mènent à la fonderie de Vesper-Nord. Varenne et Kim y sont entrés avec deux techniciens d’AEGIS, puis plus rien. Au centre, N-08, unité expérimentale de type SY-05, coordonne les machines et apprend. ${c === 'lylu' ? 'CAR-14' : 'GAB-1'} reste avec toi.`,
    objectives: [['door', 'Forcer la grille', 'Une clé de chantier dans le parc à ferraille, puis la commande de la grille.'], ['medic', 'Libérer Varenne', 'Halle de coulée, cabine de contrôle.'],
      ['bolt', 'Arrêter la chaîne lourde', 'Trois disjoncteurs ; libérer Kim sur le pont roulant.'], ['target', 'Neutraliser N-08', 'Elle apprend : change de position quand elle s’adapte.']] },
  5: { title: 'La Ligne Noyée', zone: 'Vesper // Ligne 9 · Halles-Basses', image: () => null,
    text: () => 'Traqués par ORDRE, les héros se replient chez les Épars. L’eau a pris la Ligne 9 sous les Halles-Basses : relance à la main les vieilles pompes P9 et découvre ce qu’ORDRE cache sous les secteurs évacués.',
    objectives: [['bolt', 'Rétablir le courant de secours', 'Local technique de la station.'], ['wave', 'Relancer les pompes P9', 'Trois vannes, puis le pupitre central.'],
      ['door', 'Ouvrir l’écluse', 'Tenir pendant l’ouverture.'], ['data', 'Transmettre les archives', 'Par l’ancien relais du poste Orme.']] }
});
// Canonical operations between numbered missions. The cycle keeps the
// preceding chapter number as its equipment key, not as the briefing title.
const REFUGE_BEAT_BRIEFINGS=Object.freeze({
 creuset:{title:'Le Creuset des Cendres',text:'Descends par le creuset souterrain. Suis les installations jusqu’à la sortie, avec les preuves de VEILLE-4.'},
 'sables-muets':{title:'Les Sables muets',text:'Localise le Secteur Zéro sous le désert. Neutralise le relais et récupère les schémas, notamment ceux nécessaires à NOX-1.'},
 signature:{title:'La Signature',text:'Infiltre le centre de tri. Retrouve Mara Voss : elle a signé des transferts pendant la Chute. Récupère les registres et rejoins le point de sortie.'},
 'prix-du-choix':{title:'Le Prix du choix',text:'GHJU est détenue au BIO-LAB. LYLU aborde la falaise maritime de Vesper avec Cara et Gaby. Grimpe par les prises, franchis les terrasses au jetpack et au grappin, puis escalade la façade, entre par le toit et contourne la surveillance, traverse les égouts et rejoint le quartier d’isolement. Récupère GHJU, évacue les détenus accessibles et ferme le hall avant l’extraction.'},
 'ordre-contre-attaque':{title:'ORDRE contre-attaque',text:'Le refuge est menacé. Rejoins le poste de défense au sommet et participe à la protection des habitants.'},
});
export function refugeBriefingFor(target,characterId='ghju'){
 if(!target||!Number.isInteger(target.level))return null;
 const beat=target.beat||'chapter';
 if(beat!=='chapter'){const b=REFUGE_BEAT_BRIEFINGS[beat];return b?{level:target.level,beat,...b}:null;}
 const b=BRIEFINGS[target.level];
 return b?{level:target.level,beat,title:b.title,text:b.text(characterId)}:null;
}
export function briefingFor(mission = 1, characterId = 'ghju') {
  const b = BRIEFINGS[mission] || BRIEFINGS[1], c = characterId === 'lylu' ? 'lylu' : 'ghju';
  return { mission, number: String(mission).padStart(2, '0'), title: b.title, zone: b.zone, text: b.text(c), image: chapterCover(mission) || b.image(c),
    objectives: b.objectives.map(([icon, title, detail], i) => ({ icon, title, detail, n: String(i + 1).padStart(2, '0') })) };
}

const STYLE_URL = new URL('./mission-briefing.css?v=plein-ecran-1', import.meta.url).href;
const LOGO_URL = new URL('./art/pink-wars-wordmark.svg?v=2', import.meta.url).href;
export function ensureBriefingStyle(doc = document) {
  if (doc.querySelector('[data-pw-briefing-style]')) return;
  const link = doc.createElement('link'); link.rel = 'stylesheet'; link.href = STYLE_URL; link.dataset.pwBriefingStyle = ''; doc.head.append(link);
}
const el = (doc, tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function icon(doc, name) { const s = doc.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = ICONS[name] || ICONS.target; return s; }

// Builds the shared parts (logo, breadcrumb, number and title, zone, text, objectives) into `host`.
export function buildBriefing(host, info, { doc = document, titleNode = null, textNode = null } = {}) {
  const logo = el(doc, 'img', 'pwb-logo'); logo.src = LOGO_URL; logo.alt = 'PINK WARS';
  const crumb = el(doc, 'p', 'pwb-crumb'); crumb.append(el(doc, 'span', '', 'Histoire'), el(doc, 'b', '', '›'), el(doc, 'span', '', 'Chapitre ' + info.number));
  const head = el(doc, 'div', 'pwb-head'), number = el(doc, 'span', 'pwb-number', info.number);
  const title = titleNode || el(doc, 'h1'); if (!titleNode) title.textContent = info.title; title.classList.add('pwb-title');
  head.append(number, title);
  const zone = el(doc, 'p', 'pwb-zone', 'Zone : ' + info.zone);
  const text = textNode || el(doc, 'p', '', info.text); text.classList.add('pwb-text');
  const objectives = el(doc, 'section', 'pwb-objectives'); objectives.append(el(doc, 'h2', '', 'Objectifs'));
  const list = el(doc, 'ol'); objectives.append(list);
  for (const o of info.objectives) {
    const li = el(doc, 'li'), ico = el(doc, 'span', 'pwb-icon'); ico.append(icon(doc, o.icon));
    const body = el(doc, 'span', 'pwb-obj'); const line = el(doc, 'span', 'pwb-obj-line'); line.append(el(doc, 'b', '', o.n), el(doc, 'strong', '', o.title));
    body.append(line, el(doc, 'small', '', o.detail)); li.append(ico, body); list.append(li);
  }
  host.prepend(logo, crumb, head, zone);
  if (!textNode) host.append(text); else head.after(zone);
  host.append(objectives);
  return { logo, crumb, head, number, title, zone, text, objectives };
}

// Restyles a level page's start/end panel (#shade with .panel, ids kept for the page's own code) as the level screen.
export function decorateShade(shade, { mission, characterId = 'ghju', backHref = './index.html', doc = document } = {}) {
  if (!shade || shade.classList.contains('pw-briefing')) return null;
  ensureBriefingStyle(doc);
  const info = briefingFor(mission, characterId), panel = shade.querySelector('.panel') || shade;
  shade.classList.add('pw-briefing'); if (info.image) shade.style.setProperty('--pwb-art', `url("${new URL(info.image, import.meta.url).href}")`); shade.dataset.mission = String(mission);
  frameCover(shade,mission,characterId);
  if(new URLSearchParams(globalThis.location?.search||'').get('manual')!=='1')shade.classList.add('pwb-wallpaper');
  shade.setAttribute('role','status');
  panel.classList.add('pwb-content');
  panel.querySelector('.kicker')?.classList.add('pwb-hidden');
  const h1 = panel.querySelector('h1'), text = panel.querySelector('#panel-text') || panel.querySelector('p');
  const parts = buildBriefing(panel, info, { doc, titleNode: h1, textNode: text });
  // The chapter cover already shows the PINK WARS logo: no second logo over it.
  if (chapterCover(mission)) { parts.logo?.classList.add('pwb-hidden'); shade.classList.add('pwb-has-cover'); }
  // The title keeps its markup (the pages rewrite it for the end and defeat panels); the zone follows the title.
  parts.head.after(parts.zone); parts.zone.after(text); text.after(parts.objectives);
  const start = panel.querySelector('#start');
  if (start) {
    // The model's main action reads COMMENCER; the chevron is drawn by the style, so text arrows are dropped.
    start.classList.add('pwb-start'); start.textContent = 'Commencer';
    const strip = () => { const t = start.textContent, clean = t.replace(/\s*[→›>]+\s*$/, ''); if (clean !== t) start.textContent = clean; };
    new MutationObserver(strip).observe(start, { childList: true, characterData: true, subtree: true });
  }
  const back = el(doc, 'a', 'pwb-back', 'Retour'); back.href = backHref; panel.append(back);
  const small = panel.querySelector('.small:not(#status)'); small?.classList.add('pwb-small');
  const status=panel.querySelector('#status');
  const sync=()=>{
    const failed=!start?.disabled&&/erreur|impossible|échec|failed|interrompu/i.test(status?.textContent||'');
    shade.classList.toggle('pwb-error',failed);
    shade.setAttribute('aria-busy',String(!!start?.disabled));
    if(!shade.classList.contains('ended')&&!shade.classList.contains('lost'))shade.setAttribute('aria-label',status?.textContent||'Chargement du chapitre '+info.number);
  };
  new MutationObserver(sync).observe(panel,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['disabled']});sync();
  observeChapterLoading(shade,status,start,{doc,manual:new URLSearchParams(globalThis.location?.search||'').get('manual')==='1'});
  return parts;
}

// Loading cover keeps the approved illustration and actual progress controls.
export function buildLoadingCover(root, mission, characterId, { doc = document, backHref = './index.html' } = {}) {
  ensureBriefingStyle(doc);
  const info = briefingFor(mission, characterId);
  root.classList.add('pw-briefing', 'pwb-loading'); if (info.image) root.style.setProperty('--pwb-art', `url("${new URL(info.image, import.meta.url).href}")`); root.dataset.mission = String(mission);
  frameCover(root,mission,characterId);
  // The official chapter covers already carry the PINK WARS logo and the chapter title: the loading screen shows
  // that art alone (no second logo, title or objectives over it). Chapters
  // without a cover keep the composed screen.
  const coverOnly = !!chapterCover(mission);
  if (coverOnly) { root.classList.add('pwb-cover-only'); root.setAttribute('aria-label', `Chapitre ${info.number} · ${info.title} — chargement`); }
  else { const content = el(doc, 'div', 'pwb-content'); root.append(content); buildBriefing(content, info, { doc }); }
  root.pwLoadingProgress=createRefugeLoadingProgress(root,{doc,home:backHref});
  return info;
}
