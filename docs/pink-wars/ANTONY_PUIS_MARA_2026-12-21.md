# Antony puis Mara Voss — qui parle au joueur (21 décembre 2026)

Demande : « les briefings à la planque, c'est Antony qui les fait avant l'arrivée de Mara (découverte à l'interlude II) ; adapte cette histoire. »

## Règle (module pur `dist/story-contacts.js`)

| Chapitres | Interlocuteur | Où |
| --- | --- | --- |
| 1 à 15 | **Antony**, chef du commandement AEGIS | messages de fin de mission, radio de mission, briefing à la planque |
| Interlude II (entre 15 et 16) | **Mara Voss** découverte (ancienne d'ORDRE) | `signature.js` |
| 16 à 20 | **Mara Voss**, passée à AEGIS | messages de fin de mission, radio de mission, officier du forum |

`maraArrived(héros, lecture)` : vrai quand l'interlude II a une issue enregistrée pour ce héros (`pw-signature-1-<héros>`, champ `outcome`) ou quand un chapitre 16+ est terminé dans la sauvegarde de la planque. Jamais d'exception ; chaque héros a sa propre arrivée.

## Ce qui a changé

- **Messagerie de fin de mission** (`mission-sms-script.js`, `mission-sms.js`, `hideout-links.js`) : l'interlocuteur du chapitre (`from: 'antony' | 'mara' | 'player'`) ; titre, icône et couleur de bulle suivent. Icône d'Antony `art/sms/antony.webp` : **écusson AEGIS à la lettre A, dessiné par code**. Le modèle 3D d'Antony n'a pas de portrait exploitable (le visage de son modèle présente des bandes de texture) et le compte Higgsfield gratuit n'a plus de crédits : **à remplacer par un vrai portrait si tu en as un**. Message 1 : Antony se présente. Message 15 : il annonce la signature « M. Voss, transferts civils » et envoie vers le centre de tri. Message 16 : Mara se présente (« Antony m'a donné ce canal »), connaît les adresses ; 17 : « J'ai servi, moi aussi » ; 20 : « celui-ci portera les bons noms ».
- **Radio en mission** : la clé de locuteur `voss` reste (une centaine de répliques) mais s'affiche « AEGIS · ANTONY » jusqu'au chapitre 15 (m03 à m15, `story-depth.js`, `nox-radio.js` : NOX parle d'Antony, au masculin) et « AEGIS · VOSS » aux chapitres 16 à 20 (m16 à m20). Textes « Ici Mara Voss » / « Ici Voss » des chapitres 3, 4, 6, 7, pages `niveau3.html` / `niveau4.html`, `mission-briefing.js`, `entry.js`, `nox-story.js`, `ligne9-story.js` : Antony.
- **Planque** : l'officier du forum (`briefing-officer`, modèle de Mara) n'est **plus créé avant l'arrivée de Mara** (`maraHere`, `hideout-art.js` → `aegis-refuge-art.js` → `aegis-refuge-life.js` ; aucun figurant de remplacement, le poste reste libre). Antony donne le briefing à son poste de commandement (« Parler à Antony » : prochaine opération + texte du briefing, `commandPlaceModel` dans `planque.js`) ; la table du forum indique qui a préparé le plan. Après l'arrivée de Mara, elle reprend le forum et Antony garde le commandement.
- **Interlude II** : les trois issues nomment Antony (témoin, protection des sources) ; l'écran de fin dit que Mara quitte son poste à la relève, rejoint AEGIS, et tient les échanges à partir du chapitre 16 ; dialogue final : « j'arrive au refuge ensuite, avec mon registre ».
- **Galerie** : fiche de Mara réécrite (ancienne responsable des transferts d'ORDRE, passée à AEGIS ; la « séparation de GHJU et LYLU » du préquel est retirée) ; fiche d'Antony ajoutée (illustration de contexte, pas de portrait).
- **Bible V2** : encart « Antony puis Mara Voss ».

## Non traité / à confirmer

- Le **préquel** (`prequel-story.js`) est signé « Mara Voss · … » et écrit à la première personne comme un dossier qu'elle rassemble : lu comme **écrit après la campagne**, il reste tel quel. À dire si tu veux le réattribuer.
- L'archive `n19-proces-verbal` (chapitre 19) est signée « M. Voss » : cohérent (Mara est alors à AEGIS).
- L'ancien **modèle 3D de Mara** sert encore d'officier du forum après son arrivée ; **Antony n'est pas modélisé debout** au forum (le seul modèle d'Antony est assis à son bureau, 3,3 Mo : un second exemplaire au forum aurait doublé la charge).
- Les sauvegardes déjà au-delà du chapitre 15 sans issue d'interlude enregistrée voient Mara dès qu'un chapitre 16+ est terminé.

## Vérifications

`tests/496-antony-puis-mara.test.mjs` (10 essais) ; `491`, `374`, `448` adaptés. Échecs déjà présents avant ce lot, vérifiés sur la base : `374` n° 5, `448` n° 11, `campaign-mission-debrief` n° 3. Messagerie rendue dans Chromium (iPhone émulé, chapitres 3, 15 et 16 : titre, icône, côté des bulles) ; planque chargée sans erreur de module. Aucun iPhone, Dell, Quest ni vraie manette.
