# Aube nouvelle : environnement et traitement du moment clé

## Références (avant travail)
- [Guerrilla, Nubis Evolved](https://www.guerrilla-games.com/read/nubis-evolved) : même direction artistique pour ciel, lumière et atmosphère. On ne reprend ni le code ni la méthode volumétrique de Guerrilla ; l'aube n'ajoute pas une nouvelle lumière et utilise la sphère déjà présente.
- [The Art of Journey, par Jenova Chen](https://blog.playstation.com/2012/08/27/the-art-of-journey-releases-in-september/) : composition d'un dénouement qui laisse le paysage et la silhouette respirer.
- [Kloppenheim 06 Pure Sky](https://polyhaven.com/a/kloppenheim_06_puresky) (Greg Zaal et Jarod Guest, [CC0](https://polyhaven.com/license)) : exposition photographique de nuages, compacte et locale, avec dégradé de repli.
- [Gretag Eidophor en collection au Science Museum](https://collection.sciencemuseumgroup.org.uk/objects/co8356532/gretag-eidophor-type-ep21-television-projector) et [bloc optique](https://collection.sciencemuseumgroup.org.uk/objects/co8355776/eidophor-xenon-lamp-in-housing) : séparer le corps, les refroidisseurs, la monture et le verre au lieu d'éclairer un seul volume. Aucune image du musée intégrée.
- [Créer les visages de Horizon Forbidden West](https://www.guerrilla-games.com/read/creating-the-many-faces-of-horizon-forbidden-west) : traiter les points d'identité lisibles en gros plan. La projection est une sculpture volumétrique fictive, pas un visage copié ni une texture de personne réelle.

## Ce qui a changé
- Ciel : fondu photographique, direction et teinte du soleil existant synchronisées, brume qui s'éclaircit ; arrêt qui restitue intégralement lumière et brume à la mission. La texture tient dans une carte WebP de 17 026 octets.
- Terrasse : béton réparé, 77 dalles métrées et jointées dans une seule maille, sans changer l'emprise ni la collision. Supports et trappes du socle ancrés à leur géométrie.
- Système de projection : deux corps avec ailettes, bagues, verres bombés, fourches et câbles. Les composants répétitifs sont regroupés et réutilisent les matériaux et lumières existants. La silhouette formée de points rose et bleu a une tête, des mains et des épaules distinctes (454 points en compact, 870 en complet), dans une unique maille instanciée.
- Narration : cadrage, points de progression, chronologie des deux signaux et reprise de contrôle restent intacts.

## Exigence de production à poursuivre
Le 3 décembre, Antony a demandé ce degré de modélisation pour chaque moment important, qu'il soit porté par un personnage, une sculpture ou un système. Identifier cet élément au niveau et à la phase narrative réellement joués, travailler sa silhouette, sa logique d'assemblage et le détail visible à la distance de jeu, puis vérifier un plan rapproché in-engine et la séquence réelle. Ne pas traiter des objets périphériques comme preuve que le moment principal est fini. Préserver la version compacte iOS, les sauvegardes et la fonction des interactions.
