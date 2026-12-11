# Chapitre 19 · Débrancher un dieu

Le chapitre 19 de la campagne charge la citadelle créée sur
[la branche 19 bis](https://github.com/foenix2018/pink-war/tree/f93917814931de20c38a19b82c120655359de9d3).
Le menu de campagne, le refuge, le chargement et les liens historiques utilisent
`niveau19.html`. Les anciens liens de recette `niveau19bis.html` transmettent
leurs paramètres au chapitre officiel. Le chapitre 20 conserve son contenu.

Le registre de la salle d’ORDRE valide le chapitre après l’échange canonique.
Le bilan ouvre le chapitre 20 ou le sas du refuge avec le même personnage.
GHJU et LYLU ont chacun leur checkpoint de la citadelle. Les sauvegardes de
la précédente carte restent stockées, mais la reprise repart de l’approche
sur la nouvelle carte jusqu’au premier nouveau point de contrôle. Les
chapitres déjà marqués terminés dans le journal du refuge le restent.

Le contrôle Créateur reprend la caméra de la campagne et permet de piloter
CAR-14 ou GAB-1 en choisissant un secteur. Le paysagement et les salles
viennent des maillages Three.js de la branche 19 bis. La provenance des
textures est conservée dans [le registre des ressources](../../dist/assets/m19bis/SOURCES.md).

La référence avant intégration est le commit `817cf732`. Les tests ciblés
couvrent la géométrie des salles, les passages et accès, les objectifs,
l’échange avec ORDRE, les checkpoints et le raccordement à la campagne.

[Comparatif issu du moteur](N19_CITADELLE_AVANT_APRES.jpg). Les vues WebGL
compactes reprennent le même repère local et le même champ autour du
projecteur dans les deux salles. Elles comparent la projection principale
et sa mise en scène dans la géométrie réellement jouable.

Les 100 tests ciblés passent. La reprise du dernier poste, le dialogue
complet, la validation dans la sauvegarde LYLU et les liens de sortie ont
été vérifiés dans Chromium sous WebGL. Le démarrage et le HUD tactile ont
aussi été contrôlés sous WebGL avec un iPhone 14 Pro émulé. Le mode
Créateur a affiché la salle d’ORDRE sans modifier de checkpoint.
Le WebGPU logiciel de Chromium a perdu son contexte. Une panne simulée
démontre le redémarrage automatique sous WebGL avec le même personnage
et le même checkpoint. Les appareils Apple physiques et le casque Quest
restent à tester.

## Passe d’immersion — viaduc, approche de la citadelle

Les deux portées conservées forment un tablier continu, porté par trois
piles. Les chevêtres et plaques d’appui relient le béton aux piles au lieu
de laisser la dalle au-dessus du vide ou de faire dépasser un fût dans
la voie. Les deux autres piles gardent leurs cassures. La rupture du
tablier laisse les armatures visibles ; la voie conserve son wagon
d’origine, recalé en hauteur, et reçoit rails et traverses distincts.
Le béton est projeté à l’échelle sous le tablier sans importer de cartes.

Référence structurelle : [viaduc ferroviaire, piles et tablier, relevé HAER
DE-12-C](https://loc.gov/pictures/item/de0215/) et [appuis du pont Eads,
archive photographique HAER](https://tile.loc.gov/storage-services/master/pnp/habshaer/mo/mo0300/mo0361/data/mo0361cap.pdf#page=2).
Aucune photographie n’est intégrée. Les deux tracés à pied, la collision
au pied des piles et les objectifs n’ont pas changé.
Captures dans le module de rendu de la campagne en Chromium/WebGL compact,
sans validation sur appareil physique.
