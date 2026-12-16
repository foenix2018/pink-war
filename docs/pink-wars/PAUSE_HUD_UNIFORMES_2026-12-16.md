# Pause et HUD uniformisés — 16 décembre 2026

Demande : « uniformise le HUD et menu pause pour tous les niveaux. Les pauses doivent avoir que les boutons strictement nécessaires. Le sous-menu Gaby-Cara : uniquement le choix des armes et le nombre de NP cumulés. »

## Pause
| Où | Boutons |
|---|---|
| Arène, entraînement, laboratoire NOX (`index.html`) | Reprendre · Réglages · Passer en VR · Retour à l'accueil (+ « Effacer la mémoire de NOX » dans le laboratoire seulement) |
| Planque | Reprendre · Réglages · Retour à l'accueil |
| Niveaux 3 à 20, ligne 9, forêt (`createPauseMenu`) | Reprendre · Réglages · VR · Retour à l'accueil |
| Niveaux 1 et 2 (`mission-pause.js`) | Reprendre · Réglages · VR · Retour à l'accueil ; la vue FPS/3P, les graphismes, les ombres et la tenue (niveau 1) sont dans Réglages |

Retirés de la pause : bascule FPS/3P (déjà dans Réglages), liens « Examiner LYLU & GHJU » et « Examiner les mains », « Ma tenue », « L'histoire & les secteurs », « Comment jouer ». La liste des commandes est passée **dans Réglages** (pas supprimée).

## Sous-menu GAB-1 / CAR-14
Panneau « ARMES » : ligne **NP cumulés** (solde de la réserve nano) + liste des armes. Onglets Tenue, Grenades, Atelier nano et Options retirés, ainsi que la liste de compétences. Mêmes données dans le panneau du poignet VR et dans le menu DOM du compagnon. Les boutons directs du HUD (charge, grenade, accroupi, course) et le bouclier (`projected-shield-controls`) sont inchangés.

## Limites
- Correctif de la pause partagée : dans Réglages, la liste principale restait affichée quand le HUD de combat n'était pas chargé (forêt) ; règle déplacée dans `fracture.css`.
- `niveau1bis`, `niveau2`, `niveau2bis` : même structure, mais module propre (`mission-pause.js`) car leur boucle de pause n'est pas celle de `createPauseMenu`.
- Le bouton « TENUE n » du HUD est masqué (il ouvrait l'onglet retiré) : la tenue n'a plus de page dans le HUD.
- Rendu logiciel, aucun iPhone / Dell / Quest / MacBook.

Tests : `453-pause-hud-minimal` (5).

## HUD des niveaux 1 et 2 (vérification)
Les niveaux 1 et 2 montaient déjà le HUD unifié (`mountCombatHud`) : le portrait du compagnon et son panneau « ARMES · NP cumulés » y sont donc les mêmes que dans les autres niveaux (relevé dans un navigateur : 0 onglet, ligne NP, liste des armes). Pas de bouton de compagnon DOM en plus. Non fait : le panneau de poignet VR du compagnon (`createCompanionMenu`) n'est pas branché aux niveaux 1 et 2, faute de pouvoir le tester sans casque ; `niveau2bis` (aperçu non officiel) n'a pas de HUD de combat.
