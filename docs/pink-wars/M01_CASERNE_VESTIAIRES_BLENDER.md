# Niveau 1 · Vestiaires de la Caserne 07

Deux rangées de casiers en tôle pliée, avec lames d’aération, poignées et
porte-étiquettes. Le jeu réutilise la même porte Blender en instances, avec
des variations d’émail. Le banc en hêtre se pose sur des pieds inclinés et
intègre une tablette basse à claire-voie pour le matériel.

La porte animée du casier Veille, sa niche et son contenu restent ceux
du chapitre. La deuxième rangée conserve tous ses compartiments ; la rangée
ouest a exactement un emplacement réservé au casier interactif. Les objets
personnels sur le banc, les collisions, les passages et les éclairages sont
conservés. Le décor d’origine est conservé si le chargement échoue.

Le GLB compressé (29 258 octets) ne contient que trois prototypes de mobilier.
Il est demandé une seule fois à l’approche des vestiaires.

```sh
blender -b -t 2 -P tools/build-m01-locker-room.py -- /tmp/Caserne-07-Vestiaires.blend
node --test --test-concurrency=4 tests/m01-*.test.mjs tests/industrial-hardware.test.mjs
```
