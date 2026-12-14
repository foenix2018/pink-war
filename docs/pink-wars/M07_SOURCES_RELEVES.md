# Niveau 7 · Relief, roche et eau des Sources

La maçonnerie des aqueducs, les 1 300 arbres du terrain et les clairières validées sont conservés. Le maillage de la rivière porte une profondeur issue du lit déjà construit, échantillonnée en travers à chaque section. Près des berges, le substrat se voit sous la surface ; dans le chenal, l'eau est plus sombre. Nouveau profil Neritic « woodland », uniquement au niveau 7, sans capture de l'écran : petites ondulations, lumière accordée au soleil et mousse centrée au point de chute. Surface et collisions de traversée gardent leur altitude d'origine. Le voile de brume blanche de la cascade a été remplacé par une projection plus basse. Le ruissellement du relais conserve une eau distincte et calme.

Les assises irrégulières et les volumes des rochers ne sont plus un même renflement partout. Le relief de la falaise est modulé uniquement hors sentier, lit, zone construite et entrée de grotte. Les volumes walkables issus de `terrainHeight` et les bornes de collision sont inchangés. Les blocs de pied de chute sont posés contre les bords, loin de l'axe du passage et de l'ouverture.

| Secteur sondé | Contrôle |
|---|---|
| Lisière | Accès le long de la piste ; aucun bloc ajouté dans l'entrée. |
| Sous-bois | Pierres moins rondes, sous-bois et clairières conservés. |
| Gué | Lit visible par faible profondeur, niveaux d'eau et traversée inchangés. |
| Moulin et aqueduc | Raccord continu au chenal ; maçonnerie de la passe précédente conservée. |
| Cascade | Nappe continue, écume localisée, rochers de pied dégagés du sentier. |
| Grotte | Ouverture et galerie inchangées ; rides fines dans la cuvette du relais. |
| Centre | Le relief n'empiète pas sur les plateformes ni sur les seuils. |
| Cour d'extraction | Sol plat et dégagements conservés ; herbe retirée des dalles (la bordure reste végétalisée). |
| Aqueduc de sortie | Continuité du chenal jusqu'à l'exfiltration ; aucune obstruction nouvelle. |

Les neuf secteurs sont contrôlés par rendu WebGL à positions fixes avec la géométrie du niveau. Ce contrôle ne remplace ni une partie complète ni la validation physique iPhone. Les profils WebGL et WebGPU de l'eau sont vérifiés par tests; les images proviennent du rendu WebGL. Base de livraison : production `dbfe244198cd43d20ae748b66b75d5195adcd77e` ; lot intégral englobant les clairières et les deux aqueducs.
