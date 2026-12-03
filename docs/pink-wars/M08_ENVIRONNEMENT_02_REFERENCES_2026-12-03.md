# M08 · Les ordres de JANUS · direction avant construction

1. **Quartier néofuturiste délabré.** [Dogtown, CD Projekt RED](https://www.cyberpunk.net/index.php/gb/en/phantom-liberty) : une ville abîmée dans la ville. Garder la silhouette HELIX et la tour JANUS, superposer les volumes du quartier de service et la ville haute sans reprendre d’images ni de marques tierces.
2. **Formes qui indiquent une fonction.** [Terminal TraPac, Port of Los Angeles](https://portoflosangeles.org/business/terminals/container/trapac) et [parcs ferroviaires du port](https://portoflosangeles.org/business/supply-chain/rail) : portiques parallèles pour le fret, ateliers bas avec sheds hauts, passerelles techniques. Prolonger la lecture du quai au-delà des limites de jeu ; garder les voies libres, les panneaux existants et les hauteurs.
3. **Matière et atmosphère.** [Poly Haven, Kloppenheim 07 Pure Sky](https://polyhaven.com/fr/a/kloppenheim_07_puresky) (Greg Zaal, retouche ciel Jarod Guest, [CC0](https://polyhaven.com/license)), base photo locale étalonnée pour une nuit humide ; [Corrugated Iron](https://polyhaven.com/a/corrugated_iron) CC0 déjà présent dans le jeu. Réemployer le métal déjà lié, les verrières et le béton sombre. Réserver la lumière vive aux repères du jeu.
4. **Construction.** Enveloppes hors du terrain, pans de façade et drains muraux sans modifier les volumes de collision. Lots de géométrie par matériau, ciel fixe et pas de lumière dynamique nouvelle.
5. **Contrôle.** Avant/après à position identique et vérification des deux rampes, commandes, supervision et ascenseur.

## Réalisation et vérification
- Panorama WebP local (~9 Ko), sans remplacement du ciel de secours en cas d’erreur de chargement ; pluie et phares existants conservés.
- 11 bâtiments de service à toits et faîtages, cinq portiques de manutention, 177 travées de parement, 72 luminaires à lentilles émissives sans lumière supplémentaire, huit caniveaux en affleurement. 2 530 éléments dans le profil bas, seulement cinq maillages supplémentaires dans les statistiques de l’art.
- 21 tests ciblés réussis. Parcours dans le navigateur en profil iPhone émulé : rotation tactile, saut sans tir, pause, deux rampes à 5 et 6 m, relance au point de reprise de la supervision, extraction par l’ascenseur. 11 paires de captures WebGL à positions identiques, et une vue du quai avec le moteur WebGPU logiciel.
- La validation sur appareil physique et l’autorisation de production restent distinctes.
