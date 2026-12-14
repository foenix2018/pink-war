# Niveau 17 — Toits au débouché nord d’AEGIS

Le contrôle en lumière de jour a isolé deux pièces qui ressortaient de la
silhouette : l’ancien pignon rectangulaire et le départ du toit de la rue
adjacente, qui se répétait au-dessus du bâtiment de la place.

Le comble de la rue commence maintenant au-delà des six mètres réellement
occupés par les immeubles de la place. Le pignon suit la coupe de sa
mansarde, jusqu’au solin ; les joints de zinc sont pris sur le versant.
Le zinc de ce raccord a sa propre patine en coordonnées métriques, sans
carte répétée. Balcons, commerces, base des bâtiments, passages, collisions,
soleil et éclairages sont inchangés.

Contrôle : angles correspondants depuis le sol et au-dessus du toit,
profil compact, et deux rayons de non-régression sur les zones où les pièces
dépassaient. La variante compacte du zinc ne télécharge que la petite carte.

Régénérer la carte par `python tools/pink-wars/build_m17_roof_zinc.py` puis
réexporter la seule zone 3 et ses métadonnées :
`blender -b --threads 2 --python-exit-code 1 -P art/m17/build.py -- 3 /tmp/m17-roof-final`.
