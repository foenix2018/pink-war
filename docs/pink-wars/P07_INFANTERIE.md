# P-07 · Poursuivant

Le châssis remplace le PO-07 dans la fabrique commune. La clé de mission `stalker` reste inchangée. La galerie accepte également l’ancien nom. Les rencontres écrites à la main conservent leurs positions, leurs effectifs et leurs objectifs. Les vagues libres et celles de la forteresse font plus souvent appel à cette infanterie.

Le soldat ordinaire a 60 PV et ne gagne pas de vie au fil des vagues. À vue, il prend le flanc et tire deux projectiles de 3 dégâts, espacés de 140 ms. Le délai de reprise est de 1,15 s avant la prochaine acquisition. La tête reste vulnérable aux tirs précis (×2,5). Le canon et les deux poignées utilisent le même repère que les projectiles. Le P-07 ne déclenche pas la frappe de mêlée commune.

## Revue du modèle

La référence est la planche Poursuivant P-07 fournie par le créateur. Les plaques arrière et le cheminement des durites sont interprétés. Les pièces utilisent les matériaux d’usure et les animations natives de Pink Wars. Le modèle en veille mesure environ 2,05 m avec son antenne. La fabrique regroupe 20 926 triangles en qualité haute et 13 246 en qualité basse dans six lots par acteur. Ces chiffres ne mesurent pas la cadence sur téléphone.

Le comparatif Blender livré avec la revue emploie les maillages et poses extraits du moteur à cadrage et éclairage communs. La version antérieure provient de la révision 0a82aa047678068f8a6d0900b183b309502bb93c. La modification de galerie survenue depuis est conservée. La révision après modification correspond au commit de cette fiche.

## Vérification

- Ouvrir `/p07.html` pour voir la veille, la course, les rafales et la visière. Faire glisser pour tourner le modèle. Le paramètre `?webgl` force le rendu de compatibilité.
- Dans la galerie, examiner P-07. En campagne, le premier groupe du niveau 13 réunit un P-07, une sonde et un synthétique.
- Lancer `node --test tests/p07-infantry.test.mjs`. Les contrôles portent sur le déploiement, les dégâts et le déplacement, les obstacles, l’IEM, les impacts au VX-9 et les transformations des deux prises et du canon dans les deux qualités.
- Les contrôles automatisés ne couvrent ni la campagne intégrale ni les performances sur appareils physiques.
