# Chapitre 04 bis — station Est de JANUS

Aperçu jouable isolé : `/niveau4bis.html`. Le chapitre 4 officiel reste `/niveau4.html`. L’aperçu ne change ni les routes de campagne ni les profils AEGIS. Les points de contrôle sont propres au 4 bis et à GHJU ou LYLU. Les commandes en cours, les KO et les tests en mode debug ne sont pas écrits en sauvegarde.

La scène est construite dans un nouveau module de rendu. Elle reprend la géographie fonctionnelle, la narration, les contrôles, les modèles d’ennemis et la logique de mission, sans charger l’ancien décor. Le terminal d’archive est un nouveau modèle Blender (`art/m04bis/build_archive.py`), exporté en GLB Meshopt. Les surfaces utilisent des textures existantes du projet. Les assemblages sont groupés par secteur et matière ; seules les lumières proches sont simulées, et les zones derrière les pièces fermées ne sont pas soumises au rendu.

## Chemin des dix concepts
1. Train sanitaire 7 et quai de JANUS, poste de garde, grue et entrée.
2. Sas d’inspection et deux portiques ; le lecteur ouvre le vantail.
3. Cour ouverte du réacteur, dégagements de combat et passerelle.
4. Hangar ouest, racks de drones étagés, pont roulant et relais.
5. Atelier serveur, réseaux électriques, rangées et registre.
6. Local du relais est, transformateur à ailettes et armoire murale.
7. Passage nord, conduite, brides et caillebotis.
8. Anneau : deux cages au sol, troisième sur le portique, colonne qui décroît avec les stabilisateurs.
9. Portique à 6 m par la rampe est ; confrontation avec le gardien BS01 et son blindage progressif.
10. Archive sous les poutres, terminal PINK hors réseau.

Les deux relais, les trois stabilisateurs, la réduction progressive du blindage du gardien, les renforts et le journal utilisent la logique de JANUS. En mode `?debug=1`, dix vues de référence sont disponibles, sans écrire dans les sauvegardes. La fidélité de la première version reste à resserrer sur la densité architecturale, les matériaux et les ombres : ce ne sont pas des décors validés par rapport aux références ni des tests sur appareils physiques.

### Passe environnement 01–02 : quai et sas

- Quai : deux auvents à ossature ancrée, vitrages en retrait des châssis, drains et descentes d’eau, chariots sanitaires et coffrets électriques latéraux. Le poste du badge reçoit un plan de travail avec registre, radio et éclairage ambre.
- Sas : cloisonnement du passage, soubassement métallique, boîtes de dérivation raccordées aux chemins de câbles, portiques carénés, marquage latéral et lecteur identifiable. Le plan du seuil et les interactions existantes sont conservés.
- Les objets et cloisons au sol ont des collisions limitées à leur empreinte. Les matériaux restent partagés et les éléments fixes assemblés par secteur. Le nombre de lumières dynamiques actives ne change pas.
- Cette passe est limitée au 4 bis. Le chapitre officiel, le format des sauvegardes et les rencontres ne changent pas.

### Passe environnement 03–04 : cour et hangar

- Cour : portails de service encadrés, prises d’air et conduites à brides, traverse de refroidissement et éclairage sur support, renforts sous le tablier. Les rampes et la passerelle existantes gardent leur accès.
- Hangar : verrières alignées sur les véritables volumes de toiture, treuil détaillé, établis de maintenance avec étau et drone ouvert, dévidoirs et berceaux de drones variés. Les baies sont volontairement partiellement occupées.
- Les objectifs, vagues et clés de sauvegarde du 4 bis ne changent pas. Les tests contrôlent le parcours vers le relais, les nouveaux obstacles, les points d’apparition et la rampe principale. Pas de changement du chapitre 4 officiel.

### Passe environnement 05–06 : atelier serveur et relais est

- Atelier : allées denses de baies avec modules en retrait, câbles raccordés aux chemins suspendus, grilles latérales et postes de diagnostic. Les étagères privilégient un nombre raisonnable de modules visibles par profil.
- Relais est : nouvelle armoire à levier et voyant, transformateur raccordé, hotte et cheminement des câbles fixé. Le levier et le voyant suivent l’état du relais existant. Le transformateur est placé à distance du point d’apparition du renfort.
- Interface, temporisation, sauvegardes et accès du chapitre officiel sont inchangés. Tests ciblés sur les passages de l’atelier, l’accès au relais et la reprise.

### Passe environnement 07–08 : passage nord et anneau

- Passage nord : conduite de refroidissement sur selles et brides boulonnées, boîtes de dérivation et faisceaux ancrés, trappes affleurantes et accès de maintenance factice contre le mur. Le passage au centre et les portes existantes restent libres.
- Anneau : colonne sur un socle de béton et d’acier, pylônes reliés à des anneaux de maintien, refroidissement et distribution électriques visibles, stabilisateurs détaillés. Le rendu évolue avec la puissance de mission déjà existante.
- Positions des objectifs, des ennemis, règles de progression et clés de sauvegarde conservées. Tests sur traversée, accès des deux stabilisateurs au sol et points d’apparition.

### Passe environnement 09–10 : portique BS01 et archive PINK

- Portique : charpente à poteaux ancrés, poutres traversantes, contreventements et éclairage de travail. Grilles, crochets et câbles restent en rive, hors de la rampe et de l’accès au stabilisateur.
- Archive : poste sous portique habillé de panneaux, câbles fixés, casier batteries et pièces, fauteuil, tiroirs, lampe de travail et carnet. Le véritable terminal PINK et son interaction sont conservés.
- Vérification mécanique de l’accès depuis la rampe et de l’accès de face ou latéral vers l’archive. Aucun changement de phase du gardien, de texte, de sauvegarde ou de chapitre officiel.

### Passe de rendu

- Sur le profil compact, ne pas soumettre la cour au GPU derrière le sas fermé. Depuis la cour, les berceaux et baies qui ne peuvent pas être vus à travers les ouvertures sont écartés ; les façades restent visibles. Le contrôle par ouverture ne s’applique pas aux caméras XR.
- Carte d’ombres réutilisée lorsque la scène est immobile. Une porte qui bouge, le changement de point de vue du personnage ou les combattants actifs rétablissent le rafraîchissement. Les chapitres qui n’utilisent pas cette option conservent le comportement antérieur.
- Aucune géométrie visible supprimée, aucune texture réduite et aucun changement de collision ou progression.

### Passage en campagne

- La reconstruction JANUS est le chapitre 04 de la campagne à `/niveau4.html`. La sélection et la sortie du chapitre 03 utilisent cette adresse ; l’ancien lien d’aperçu redirige dessus avec ses paramètres. L’ancien rendu n’est plus chargé et l’ancien script d’aperçu n’est plus publié.
- La sauvegarde persistante par personnage reprend la clé du 4 bis, sans migration destructive. L’ancienne version n’avait que des points de contrôle de session ; la progression de campagne AEGIS déjà enregistrée est inchangée. À la fin du nouveau chapitre, seule la reprise de la partie terminée est effacée une fois son résultat enregistré.
- Le compte rendu conserve « Retour au refuge » et « Accueil ». Le lien dans « Suite à donner » ouvre directement la Ligne 9 avec le même personnage, le profil graphique et l’intention VR. Les ouvertures en mode de test n’écrivent pas dans la campagne.
