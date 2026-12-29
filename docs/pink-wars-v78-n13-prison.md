# Pink Wars V78 — N13 et interlude de la prison

Lot cumulatif basé sur V77. Le HEAD publié a été revérifié : 5bf4bd708ca0b2b6592fc6e62ccd3de37b4a4c5b. Aucun versement. Les actifs Blender V73 (falaise, mer, prison), collisions JSON, portes, échelles et accroches restent byte-à-byte identiques ; seules les entrées JS et le calcul de navigation sont concernés.

- N13 : utilisation dans l'entrée officielle du raster exact déjà testé sur les autres niveaux. Les 30 625 cellules et 671 obstacles gardent leur résultat binaire, portes fermées comme ouvertes. Les vantaux animés restent dans le moteur, même position et collision. Calcul de navigation : 978,2 → 20,5 ms à froid ; portes ouvertes 764,5 → 5,3 ms (Node).
- Prison : même technique à partir de la V73 finale, sans modifier la hauteur de navigation utilisée jusqu'ici. Les 14 641 cellules sont identiques, porte de gaine fermée, libération, isolement, sortie. Calcul de 56–83 ms → 0,9–13,9 ms selon l'état, Node.
- 39 tests combinés réussis : déplacement et reprise N13, cut N13/capture et retour au héros choisi, prison, mer, caméra, grappin, échelles, escaliers, ouverture/fermeture de cellules, parcours continu du bord de mer jusqu'au toit. Puis 2 tests de campagne N13 (GHJU et LYLU, 22 objectifs, stase/quarantaine/checkpoint/fin) réexécutés avec le raster branché comme dans l'entrée officielle : réussis.
- Pas de réduction de géométrie ni de graphisme. Test moteur uniquement, pas de test sur iPhone physique ou de mesure de FPS sur le niveau entier.
