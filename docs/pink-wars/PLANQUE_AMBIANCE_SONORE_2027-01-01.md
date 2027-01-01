# Planque : ambiance sonore

Demande : du bruit et de la vie dans la planque, sans surcharger le téléphone. Module `dist/planque-ambiance.js`, sons `dist/audio/cc0-refuge/`.

## Trois couches
1. **Le lieu.** Un souffle grave de montagne dans les salles (plus fort dans la grotte et le hangar, nul dans la rue qui a déjà son vent). Un murmure là où au moins deux habitants éveillés sont réunis ; son niveau suit leur nombre.
2. **La vie.** Un seul petit bruit à la fois, toutes les 4 à 11 secondes environ, placé dans l'espace. Un bruit humain vient toujours d'un habitant ou d'un poste réellement présent : même plan horaire que les personnages affichés (`planRefugeResidents`). Couverts aux repas, ronflements la nuit, soudure au labo d'armure, liaison au bureau radio, gouttes, pas sur la coursive du dessus, grondement lointain dans la rue.
3. **Le moment.** Selon l'histoire : des enfants à l'école après l'accueil des familles, plus d'atelier pendant les réparations. Chapitre 18 terminé et 19 à faire : on pose les outils, il reste les voix et une guitare. Une voix ou une scène passe devant (30 %, aucun nouveau bruit) ; pendant l'alerte rouge, plus rien.

## Budget téléphone
Le son n'utilise pas la puce graphique. Mono 24 kHz décodé directement à cette cadence, 3 voix au plus, 3,5 Mo au plus (les plus anciens sont oubliés), chargement à l'approche.
Le vent du refuge (36 s stéréo, 12 à 14 Mo décodés) est remplacé, ici seulement, par une boucle mono de 13 s (`allegerVent`).
Mesuré, iPhone émulé, même trajet : 17,7 Mo de sons décodés avant, 9,7 Mo après. Calcul : 1 à 2 microsecondes par image sur la machine d'essai.

Corrigé au passage : en sortant dans la vallée, la ventilation du refuge restait allumée ; tout se coupe et la mémoire des sons est rendue.

## Sources
Toutes CC0, vérifiées page par page : `dist/audio/cc0-refuge/manifest.json` (Joseph Sardin / BigSoundBank pour l'essentiel).

## Limites
Niveaux mesurés, sons non écoutés ; aucun essai sur iPhone réel. Le choix et le dosage des sons restent à valider à l'oreille. Réglages : `GESTES` (force, portée), `SOUFFLE`, et `attente` pour le rythme.
