# Forêt des Sources — galets du lit de la rivière

Sur la passe locale « Vallons » (base publique `dbfe244198cd43d20ae748b66b75d5195adcd77e`), la rivière reçoit des dépôts de galets irréguliers qui suivent les courbes et les hauts-fonds. Les formes sont arrondies en 3D, avec une base enterrée, des hauteurs variées et des tons minéraux humides. Les pierres qui affleurent restent basses, les autres laissent passer l'eau au-dessus. Le lit central et les passages restent dégagés.

- En mode Performance : 83 pierres posées (dont 12 qui affleurent), une seule géométrie indexée de 2 924 triangles et un appel de dessin. Les autres profils conservent les mêmes rochers qui affleurent et densifient les petits galets. Aucune texture ou dépendance externe ajoutée.
- Ni shader d'eau, ni débit, ni profil de berge, ni pierres de franchissement déplacées. Aucune nouvelle collision et aucune modification du relief, du moulin ou des arbres. Le lit est partagé entre la campagne et l'exploration.
- 67 tests ciblés. Comparaison moteur WebGL à éclairage et caméra identiques ; sur le gué 168 798 → 171 722 triangles pour toute la vue et tableau des collisions identique. Ce n'est pas une mesure de FPS sur appareil réel. Aucun déploiement.
