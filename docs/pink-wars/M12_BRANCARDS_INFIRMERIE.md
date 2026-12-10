# La nuit d’ORDRE — brancards de l’infirmerie

Les deux brancards de triage sont reconstruits dans Blender depuis
leurs implantations existantes : cadres assemblés, croisillons, pieds
antidérapants, garde latérale tubulaire, matelas et oreillers arrondis.
Le métal utilise la même finition que le mobilier du refuge. Les
textiles ont des bords et des coutures distincts, sans texture additionnelle.

Les placements, le passage, les collisions et les animations des
civils sont conservés. Le modèle de secours natif est utilisé si l’export
ne se charge pas. Budget : 21 156 octets compressés, 1 728 triangles,
cinq matériaux, aucune lumière supplémentaire.

29 tests ciblés réussis. L’avant/après est capturé à deux angles dans
le moteur WebGL, hors HUD, à qualité identique. Ce n’est ni une mesure
de FPS ni un test sur téléphone. Pas de déploiement.

### Poste de soins et éclairage

La passe Blender ajoute un meuble de soins sous la baie, avec tiroirs, mallette, écran sur support, bouteille d’oxygène sanglée, deux luminaires et leurs conduits. 2 906 triangles, quatre lots, 40 877 octets compressés ; aucun nouveau point lumineux simultané grâce au pool existant. Les deux brancards et le passage principal sont conservés. Une collision réelle suit le meuble, et le test de déplacement vérifie l'entrée et l'accès aux deux couchages.
