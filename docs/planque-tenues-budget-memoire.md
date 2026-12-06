# AEGIS — mémoire au chargement d’une tenue

Le changement de tenue cumule le corps civil (qui reste disponible pour la
restitution), le décor de la Planque et les modèles de l’armure. Les deux GLB
civils embarquent plusieurs cartes 2048 × 2048. La limite existante de 512 px
s’appliquait aux cartes séparées de l’armure, pas aux images intégrées des GLB
civils. Autre coût évitable : la ville derrière les vitres peut se charger ou
être recalculée pendant l’inspection.

- Le chargeur civil du refuge traite les images l’une après l’autre et ne
  conserve que la version redimensionnée : 768 px sur iPhone/iPad, 1024 px
  sur le profil économique Mac, 512 px en mode de secours. Les petites cartes,
  la transparence, les matériaux, les maillages et les animations sont conservés.
- Le panorama dynamique ne charge pas et n’est pas recalculé pendant le
  vestiaire ou un transfert sur ces profils. La vue reprend ensuite.
- Le profil économique Mac adopte le transfert de l’armure déjà utilisée
  sur téléphone : une seule armure 3D entre le cylindre et le personnage.
  Le mode haute qualité et le casque VR restent hors de ce profil.
- Pas de changement de sauvegarde, de conditions de fabrication ou des
  chapitres. La taille des GLB téléchargés est identique ; c’est l’empreinte
  des images décodées qui baisse. La vérification navigateur ne suit pas les
  règles de mémoire du GPU ou de Safari d’un iPhone physique.
