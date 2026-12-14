# Niveau 17 — Structures métalliques du Relais et du Fret

L’acier de la charpente et des poteaux du Relais n’utilise plus une teinte
uniforme. L’acier nu accroche la lumière sur les assemblages ; l’oxydation
matifie les zones exposées. Le zinc des tôles reste plus diffus. À la gare,
la fonte de la halle reste sombre et le portique jaune garde une peinture
non métallique, avec transparence du métal seulement dans les éclats.

Les trois cartes locales séparent couleur, relief, et indicateurs de
rugosité et de métal. Le grain suit les montants et poutres sans texture
bouclée. La source réfléchie est un ciel HDR local, orienté avec le même
soleil que les ombres et rayons de jour. Pas de chromage général ni d’effet
de brillance sur le béton ou les tissus.

Contrôle des éléments existants : les immeubles bordant la sortie de fret
étaient ouverts à l’arrière, ce qui faisait flotter les toitures depuis les
voies. Les retours et pignons sont fermés dans les volumes déjà occupés.
Traversée, rails, collisions, consoles et éclairages restent inchangés.
Le GLB historique du fret et ses seuils de poids sont conservés ; les retours
ont trois maillages sobres et sont attachés à la zone 6, pas au niveau entier.

Régénérer les cartes par `python tools/pink-wars/build_m17_structural_metal.py`
puis exporter le Relais : `blender -b --threads 2 --python-exit-code 1 -P art/m17/build.py -- 5 /tmp/m17-metal-structural`.
