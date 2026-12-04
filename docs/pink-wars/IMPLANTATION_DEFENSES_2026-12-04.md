# Implantation sélective des défenses

## En jeu
- **N11 · Poste de surveillance ORDRE.** Les deux Vigie et Bastion sont sur les côtés du chemin existant et protègent le terminal pendant son objectif. Les projectiles les touchent réellement, mais les murs et les cibles au premier plan interceptent les impacts. Désactiver les deux caméras coupe l'alerte ; achever le terminal coupe le réseau même si les appareils sont intacts. Le contrôle réapparaît désactivé si l'on reprend au checkpoint suivant. Bastion télégraphie l'impulsion, aucune nouvelle étape obligatoire. Les petits éléments identiques sont instanciés par groupe sans modifier la silhouette, et le secteur s'équipe à l'approche du joueur.
- **N12 · Brèche du refuge AEGIS.** La REC‑02 reprend les positions et la configuration AEGIS / Double de l'actif approuvé par Antony, source `assets/rec02-turret` au commit `4a87d61d97f4bf42e134300c5cd514cfb8c82f96`. Le modèle original est conservé dans `prototypes/rec02/`. Les éléments du studio n'ont pas été importés dans le niveau. La REC‑02 fournit un appui lors de la brèche après remise en route du générateur C, contre les machines de cette phase seulement. Les tirs hostiles peuvent la mettre hors service ; elle n'est jamais un objectif obligatoire. Les tirs du joueur ne la détruisent pas.

- **N13 · Poste de surveillance BIO-LAB.** La REC‑03 est montée sur la face du coffre technique existant, sans ajouter un obstacle dans l'allée. C'est l'optique de détection ORDRE approuvée dans `assets/rec03-sentinel`, commit `f970fabea01a6fc5e2bf818168ef3263e2be2910`. La caméra balaye, signale la présence, peut être neutralisée par deux impacts ou mise hors réseau au pupitre. Elle ne tire pas. Actif d'origine conservé dans `prototypes/rec03/`.

## Tour de campagne
- **N08 · Salle de sécurité JANUS** : indice de surveillance cohérent, commencer par une caméra liée au pupitre, sans arme supplémentaire.
- **N10 · Surveillance extérieure HELIX** : vérifier les accès avant toute caméra, ne pas ajouter de défense qui détourne la confrontation avec Kessler.
- **N13 · Zones civiles hors du poste** : pas de Bastion ; ne pas multiplier les caméras à proximité de la REC‑03.
- **N19 · Sas et salle des sentinelles** : candidat à un Bastion sur réseau local, sans réutiliser cette pression dans la chambre narrative du noyau.
- **AEGIS hors mission, relais déjà denses, derniers instants de N20** : garder les zones sûres et le silence, pas d'ajout automatique. Le stand garde son déroulé.

## REC‑04 · N03, pylône du convoi

La REC‑04 est le **drone de reconnaissance non armé** du prototype original `Pink_Wars_REC04_WebGPU.html`. Le fichier initial est archivé dans `prototypes/rec04/` ; le jeu réemploie le maillage exact **ORDRE / Panoramique**, en six lots (châssis, anneau et tête optique séparés). La patrouille reste en survol d'une zone vide près du pylône, à droite de l'avenue. Elle est active pendant « Couper le suivi d’ORDRE ». Trois impacts ou le brouillage de la balise coupent ses feux et la font descendre jusqu'au vrai sol. Les nanites du drone détruit retombent aussi au sol. Le drone ne tire pas, n'ajoute pas d'ennemi obligatoire, ne change pas le trajet de l'ambulance et ne se charge pas ailleurs sur la carte.

## N08 — Une Vigie au pupitre JANUS

La Vigie-12 est fixée sur le plan de travail métallique existant, sur l'extrémité est du poste de surveillance. Elle est intégrée à la salle de sécurité, pas au couloir ni aux archives. Pas de nouvelle tourelle, vague ou condition de victoire.

La Vigie prévient si elle voit le joueur pendant la phase Sécurité. Aucun tir, renfort ou dégât supplémentaire. Deux impacts sur le bloc optique la mettent hors service. Le pupitre coupe le réseau et ouvre les archives selon les règles existantes, même si la Vigie est intacte ou déjà cassée. À la reprise au point de contrôle, le réseau suit l'état de la mission. Le modèle est créé à l'approche du secteur, sans instancier les autres défenses, et les pièces opaques identiques sont regroupées.
