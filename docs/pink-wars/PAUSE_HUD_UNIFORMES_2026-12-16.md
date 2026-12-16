# Pause et HUD uniformisés — 16 décembre 2026

Demande : « uniformise le HUD et menu pause pour tous les niveaux. Les pauses doivent avoir que les boutons strictement nécessaires. Le sous-menu Gaby-Cara : uniquement le choix des armes et le nombre de NP cumulés. »

## Pause
| Où | Boutons |
|---|---|
| Arène, entraînement, laboratoire NOX (`index.html`) | Reprendre · Réglages · Passer en VR · Retour à l'accueil (+ « Effacer la mémoire de NOX » dans le laboratoire seulement) |
| Planque | Reprendre · Réglages · Retour à l'accueil |
| Niveaux 3 à 20, ligne 9 (`createPauseMenu`) | Reprendre · Réglages · VR · Retour à l'accueil |

Retirés de la pause : bascule FPS/3P (déjà dans Réglages), liens « Examiner LYLU & GHJU » et « Examiner les mains », « Ma tenue », « L'histoire & les secteurs », « Comment jouer ». La liste des commandes est passée **dans Réglages** (pas supprimée).

## Sous-menu GAB-1 / CAR-14
Panneau « ARMES » : ligne **NP cumulés** (solde de la réserve nano) + liste des armes. Onglets Tenue, Grenades, Atelier nano et Options retirés, ainsi que la liste de compétences. Mêmes données dans le panneau du poignet VR et dans le menu DOM du compagnon. Les boutons directs du HUD (charge, grenade, accroupi, course) et le bouclier (`projected-shield-controls`) sont inchangés.

## Limites
- Les pages `niveau1bis`, `niveau2`, `niveau2bis` gardent leur panneau propre (Reprendre, vue FPS/3P, accueil, réglages d'image intégrés) : non refondues.
- Le bouton « TENUE n » du HUD est masqué (il ouvrait l'onglet retiré) : la tenue n'a plus de page dans le HUD.
- Rendu logiciel, aucun iPhone / Dell / Quest / MacBook.

Tests : `453-pause-hud-minimal`.
