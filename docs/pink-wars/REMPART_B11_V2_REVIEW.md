# R-11 / Rempart B-11 — revue V3

Avant 35f01aef378a87023e7094e3fb788b89ef3fec3c (V2). Après, branche de prévisualisation de la PR 85. La nouvelle coque B-11 conserve l'identifiant historique bulwark et les paramètres de combat du R-11. La Brute BR-11 et les niveaux restent inchangés. Le modèle M12 conserve sa géométrie dédiée.

La planche fournie par Antony guide les volumes et les proportions de la nouvelle coque. La visière est intégrée à la cuirasse, les deux blocs de refroidissement montent au-dessus du casque. Le bouclier incliné à quatre panneaux et le canon rotatif à huit tubes sont fixés sur les avant-bras. La garde déplace progressivement le bouclier, sans ajouter de blocage des dégâts. Les 41 os natifs sont complétés par l'axe du canon. Le modèle mesure environ 2,12 m, avec un écartement de 96 cm entre les centres des pieds au repos.

Le niveau de détail haut comporte 83 064 triangles et le niveau mobile 16 582. Sept groupes de matériaux. Surfaces générées dans le moteur. La vue de contrôle rempart.html propose la rotation, le zoom et les animations. Les visuels du comparatif sont rendus sous Blender avec la géométrie réelle du moteur, cadrage et éclairage identiques.

Quatre tests passent dans tests/rempart-v2.test.mjs. Contrôle de pose à 30, 60 et 120 mises à jour par seconde. Sur les échantillons, enfoncement des semelles inférieur à 1 mm, écart canon/projectile inférieur à 0,6 mm. Vérification du rendu logiciel Canvas en 390 × 844 sous Node. Ces vérifications ne mesurent ni les performances du jeu, ni le glissement horizontal des appuis. Rendu WebGPU et WebGL sur appareils physiques à contrôler.

Statut de la proposition en attente de validation avant fusion.

## Synchronisation du canon
Le moteur de jeu a désormais son propre état de rotation. Il accélère avant le premier tir, sélectionne un des huit tubes physiques à chaque projectile et conserve une rotation continue pendant les rafales, puis ralentit. La géométrie, le visuel du canon et le point de départ des événements `enemy-shot` partagent les mêmes paramètres. Le canon s'oriente vers la cible; dégâts, cadence et portée sont conservés. Une simulation réelle de la vague 11 donne six tirs issus de six tubes distincts, avec des dégâts subis par le joueur. Le test de pose et de rotation mesure moins de 0,6 mm d'écart entre le tube représenté et son point de départ calculé. Cinq tests passent. L'onglet Tir de l'aperçu reproduit une séquence de rafale à trois projectiles visibles avec le même calcul de rotation.

## Galerie et livraison
À la demande d’Antony, la fiche porte désormais le code visuel **B-11 / REMPART** ; les anciens liens `?model=R-11` restent valables et `bulwark` reste l’identifiant du moteur. La galerie montre le véritable modèle V3, y compris le Gardien de portique BS01 en version d’élite. Les miniatures cadrent le châssis entier (bouclier et canon). Le bouton « Tester le canon » rejoue la rotation et les éclats de départ sur le maillage réel en mode démonstration isolée ; il utilise le même calcul de phase rotative, sans créer de dégâts ni de projectile en galerie. Les deux tests de galerie et les cinq tests du moteur passent. Les tests de galerie contrôlent les deux gabarits, le départ de l’éclat au tube, la décélération, et la compatibilité des anciens liens. La fluidité et le rendu sur appareils physiques restent à contrôler.
