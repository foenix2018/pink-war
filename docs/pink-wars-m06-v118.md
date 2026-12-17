# V118 · porte du cœur N-08
Passe graphique sur le seuil de la salle de coordination. Les dimensions
de collision, le verrou depuis le pont de Kim, l’animation des deux vantaux
et le combat N-08 sont inchangés.

- Jambages acier et sabots ancrés, contreplaques et attaches.
- Linteau habillé avec capot de visite, raidisseurs et tubes protégés.
- Gaines verticales bridées et boîtiers terminés.
- Dalles grises en joints décalés, raccords affleurants, cassettes et deux
  petits caniveaux. Signal physique hors de l’ouverture.
- Panneaux ouvrants métalliques ; les témoins existants restent visibles
  devant le nouveau linteau, et les inscriptions existantes sont conservées.
- Les deux luminaires reçoivent chacun une source relocalisée, sans augmenter
  le nombre de sources du niveau.

Le statut lumineux ne réécrit plus sa couleur à chaque pas de l’animation.
Le modèle s’exporte via `tools/blender/m06_heart_entry.py` en deux profils.
En cas d’indisponibilité du GLB, le décor précédent reste fonctionnel.

Vérifications : `node --test tests/{m06-heart-entry,376-m06-coeur-acier,industrial-hardware,m06-kim-cab}.test.mjs`.
Les captures sont extraites du jeu en WebGL, pas d’une mise en ligne.
