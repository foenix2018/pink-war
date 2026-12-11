# Chapitre 13 · secteur Vérité

Le poste de consultation et son transformateur remplacent seulement les deux équipements
visuels du secteur. Les emprises, points de progression et collisions du chapitre restent
identiques. Le poste a un écran monté sur pied, un clavier, un module sous le plateau et
des câbles terminés dans une goulotte. Le transformateur a des portes ventilées, des
protections isolantes, des ailettes et trois boucles soutenues par un rail de service.

L'écran de consultation est informatif : il suit `verite` et `truth-data`. Il ne montre ni
les noms ni les identités des consciences. La station de sauvegarde originale reste le seul
point d'interaction de son objectif ; aucune commande fictive supplémentaire.

Lancer `blender -b -P tools/blender/m13_truth_equipment.py` pour reconstruire l'export.
Deux équipements, 3 794 triangles affichés, 41 196 octets compressés et une texture écran
mise à jour seulement aux changements d'état. Aucune lumière temps réel ajoutée ;
ombres de contact liées au réglage existant des ombres.

## Chambre de transfert

Les anciens mannequins et la double hélice sont remplacés par deux canaux
d'enregistrement anonymes, rose et bleu. Les lignes conductrices aboutissent à
des socles, des cosses et des supports. Une trappe de maintenance condamnée
correspond à l'enceinte scellée : aucune nouvelle entrée jouable ni interaction.
Les données sont présentées comme des traces, pas comme des révélations
sur les personnes. Le panneau présent, les objectifs, la zone de collision
et la verrière existante sont conservés.

Le modèle est généré par `blender -b -P tools/blender/m13_truth_chamber.py`.
L'intérieur et la trappe partagent cinq matériaux ; les trois états de lecture
réutilisent les jalons existants sans lumière temps réel ni texture additionnelle.

## Poste extérieur couvert

Un auvent métallique protège le poste des intempéries sans l'enfermer. Le toit
est incliné vers la gouttière à l'arrière, la descente suit un montant, le tube
d'éclairage est encastré et les deux pieds reposent sur des platines. Le luminaire
n'ajoute pas de lumière dynamique. Le passage devant le bureau reste libre ; les
collisions du toit sont en hauteur et suivent la pente par sections courtes.
L'emplacement du poste, les objectifs et la grille de navigation sont conservés.

Le modèle est généré par `blender -b -P tools/blender/m13_truth_shelter.py`.

## Plateau Noyau : réacteur de contrôle

Le noyau est reconstruit dans son volume d'origine avec socle ancré, plaques
d'inspection ventilées, conduites fixées, couronne de service et anneaux sur
quatre niveaux. La neutralisation coupe l'émission rose et fait passer
les petits témoins en veille, sans faire disparaître les pièces mécaniques.
Aucune interaction, lumière dynamique ou collision supplémentaire. La console
de l'objectif et le panneau existants restent en place.

Le modèle est généré par `blender -b -P tools/blender/m13_control_core.py`.
