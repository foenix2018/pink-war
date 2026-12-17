# Direction de rendu photoréaliste — 16 décembre 2026

Référence visuelle : [NVIDIA, DLSS 5 et rendu guidé par la 3D](https://developer.nvidia.com/blog/whats-new-for-game-developers-dlss-5-with-3d-guided-neural-rendering-nvidia-ace-updates-and-new-rtx-kit-capabilities/).
Pink Wars n'intègre pas cette technologie. Le but est de retrouver les qualités visibles dans le navigateur, à partir de la vraie géométrie, sans dépendance RTX.

Lors de chaque passe, sonder les objets à hauteur de joueur avant de retoucher. Donner une fonction et des attaches aux détails. Employer des matériaux distincts à l'échelle, varier l'usure selon le contact, conserver les joints et les ombres de proximité. Ajouter de la lumière là où une source existe, sans changer l'identité de la scène. Ne pas substituer un filtre au relief ni faire dormir la navigation ou les collisions sous le décor.

Pour les surfaces compatibles mobile, garder les atlas existants, grouper par matériau et ne pas imposer de traitement plein écran. Vérifier la lisibilité et comparer le coût 3D dans le moteur. Ne pas tirer de conclusion sur les FPS sur appareils physiques à partir d'une émulation.

Première passe : les deux pans du mur de séparation de JANUS autour du sas de l'anneau. Les détails restent dans la paroi et l'ouverture demeure celle prévue par la mission.
