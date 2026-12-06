# Planque : limiter le pic mémoire des armures sur mobile

Le chargement réduisait les textures d’armure après leur décodage. La Planque mobile charge désormais des WebP précalculés de 384 pixels maximum pour ces cartes, y compris les cartes du carbone de la tenue 6. Les originaux restent inchangés pour la campagne et les profils non compacts. Génération : `python3 tools/bake-refuge-armor-maps.py` (Pillow avec WebP).

Le modèle civil est limité à 512 px sur téléphone et à 384 px en mode de secours. Lorsque l’armure est portée, ses allocations graphiques civiles sont relâchées sans modifier le modèle ni son squelette. Elles sont recréées quand le personnage revient à sa tenue civile.

La Planque mobile garde le panorama fixe de Vesper, mais décharge les ressources de la ville 3D pendant le chargement, l’essayage et tant que l’armure reste active. Un chargement de la ville déjà lancé est ignoré et son résultat est libéré. Les sauvegardes, le transfert de la tenue et la logique de fabrication ne changent pas.
