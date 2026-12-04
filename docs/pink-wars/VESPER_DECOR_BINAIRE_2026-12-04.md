# Pink Wars : décor de Vesper sans surcoût base64

Le premier niveau charge les données Blender et leurs textures dans un seul
fichier binaire local, au lieu de deux modules JavaScript contenant du base64.
Le fichier contient les 14 lots, les 25 images et les métadonnées d'origine.
Les blocs compressés et les images sont inchangés octet pour octet : aucune
simplification de maillage, de matériaux ou de texture. Les données de
navigation, collisions et objectifs n'ont pas changé.

- Ancien maillage : 5 598 566 octets.
- Anciennes textures : 2 881 354 octets.
- Nouveau fichier (sommaire inclus) : 6 360 583 octets, environ **25 % de moins**.
- Les deux modules historiques sont encore utilisés si le fichier binaire ne
  répond pas, est invalide, ou si le jeu est ouvert depuis un fichier local.
- Les URLs temporaires des images sont libérées après leur chargement.

Ces chiffres sont les tailles des fichiers, sans compression éventuelle du
serveur. Ils ne mesurent ni le débit Vercel ni le délai sur un iPhone ou Mac
physique. Régénérer le fichier après tout réexport Blender avec
`node tools/build-vesper-01-pack.mjs`.
