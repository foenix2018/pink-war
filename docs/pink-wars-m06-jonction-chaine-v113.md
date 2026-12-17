# Niveau 6 : jonction coulée → chaîne lourde V113

Base : V112 locale. Le passage de six mètres reste ouvert, sans porte ni nouveau
verrou. La progression, les collisions, les disjoncteurs, et le checkpoint de
la chaîne ne sont pas modifiés.

## Décor

Reprise du raccord entre les deux sols avec vingt-quatre dalles de reprise
en béton gris à joints décalés et douze cassettes métalliques affleurantes.
Gorges de dilatation, ancrages affleurants, deux caniveaux latéraux et vieux
liserés de guidage. Jambages acier à profil H, sabots, éclisses et boulons,
linteau, deux descentes de gaine avec brides et boîtiers solidaires du mur.
Deux luminaires protégés réemploient des lampes du jeu. Panneaux directionnels
existants conservés, ancien encadrement jaune retiré seulement si le nouveau
modèle est chargé. La production Blender utilise les textures existantes,
sans nouvelle carte externe.

Source : `tools/blender/m06_chain_access.py` → `chain-access.glb.gz`,
38 074 octets. L’ancien rendu est le repli en l’absence du GLB.

## Fluidité et validation

Les bras de la ligne calculent et appliquent leur pose de repos une seule fois
après une coupure, puis restent immobiles tant que leur état ne change pas.
Les bras actifs restent animés et les voyants sont actualisés sur changement
de circuit. Vingt tests ciblés couvrent notamment les six mètres du passage,
l’encombrement réel du modèle, l’arrêt/redémarrage des bras et la progression
de la mission.

Pas de test sur matériel physique ni de publication.
