# Chapitre 14 · Réserve de conservation

Référence : [rayonnage photographié par la Library of Congress, p. 30](https://loc.gov/preservation/outreach/tops/pres_week2020/offsite_storage_tops2020.pdf#page=30).
Les boîtes munies de prises et de cotes, l'ordonnancement par fonds et le
dégagement devant les étagères inspirent la composition. Les textures et
codes visibles en jeu sont originaux ; aucune photo n'est importée.

Deux rangées de boîtes et le meuble à plans racontent une pièce de stockage,
pas un serveur ni un poste de consultation. Aucun bouton ni écran ajouté.
Le rangement ancien est remplacé avec ses collisions, la porte et l'objectif
de copie ne bougent pas. Le profil compact conserve tous les volumes utiles
et les différents formats, en simplifiant les chanfreins et les petits traits.

Reconstruction avec `blender -b -P tools/blender/m14_conservation.py`
et `blender -b -P tools/blender/m14_conservation.py -- --compact`.
Tests : `node --test tests/m14-conservation-room.test.mjs tests/m14-revue.test.mjs`.
