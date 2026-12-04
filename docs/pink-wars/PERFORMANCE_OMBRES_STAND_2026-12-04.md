# Pink Wars : ombres du stand AEGIS

Le stand dissocie la lumière, les ombres de contact et les quatre cartes
d'ombres dynamiques des projecteurs. Les projecteurs restent allumés et
les contacts statiques ainsi que ceux des cibles sont conservés sans cartes
dynamiques.

- iPhone : Auto et Économie n'activent pas les quatre cartes. Haute qualité
  réactive les cartes si le profil les autorise.
- Mac : le mode Économie du moteur ne laisse pas le stand réactiver les cartes.
  Haute qualité garde les ombres calculées.
- Quest : la politique initiale n'est pas changée. La réduction automatique de
  la qualité, lorsqu'elle s'applique, peut toujours mettre les cartes en veille.

La mise en veille arrête aussi le travail de recalcul côté JavaScript. Le retour
en Haute qualité redessine les quatre cartes à la première image utile. La
gestion d'ombres extérieure ne pilote plus les cartes du stand en parallèle.
Les positions, cibles, contrôles et groupes de collision du stand sont inchangés.

Cette branche inclut le plafonnement de la ville derrière les vitres qui était
déjà présent dans main, ainsi que son budget Mac Auto/Économie à 900 000 pixels.
Le mode Performance reste à 850 000 pixels sur Mac et les plafonds iPhone de
la branche maillages sont conservés.

La mesure des passes ne mesure pas les FPS. Le jeu reste à mesurer sur les
appareils physiques.
