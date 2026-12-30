# Shaheen : sons libres et finition visuelle

Sources déjà présentes dans le jeu au commit `2729c7f0892ea4451214e6c57a816ad83738cc2e`. Aucun téléchargement de musique, aucune réinterprétation de modèle acoustique aéronautique. Ce sont des effets sonores de jeu. Aucun nouveau fichier audio dans la publication.

- **Rotor** : Kenney, Sci-Fi Sounds, `spaceEngineSmall_000`, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), [source](https://kenney.nl/assets/sci-fi-sounds). Le fichier `audio/cc0-machinery/enemy-rotor.m4a` est la transcription AAC existante de `loop-rotor.ogg`; comparaison des deux décodages mono 24 kHz : corrélation 0,999629, décalage 0, durée originale 5 s. Passage en boucle avec court fondu de raccord; OGG en repli. Provenance : `audio/cc0-machinery/kenney-motor-manifest.json`.
- **Ouverture/fermeture** : enregistrements déjà approuvés, Tomlija (« shutter »), conversion/modification par themias, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), [source](https://freesound.org/people/Tomlija/sounds/99565/), mixes Pink Wars (vitesse, filtrage, niveaux, transitoires Kenney CC0). Rampe lourde et porte cabine/panneaux/trappes : variantes heavy et medical existantes. Lecture unitaire à vitesse nominale et fondu pour suivre l’ouverture. Attribution complète : `assets/audio/doors/CREDITS.md` et `manifest.json`.
- **Contact de fin / arrêt rotor** : Joseph Sardin, BigSoundBank, CC0 / équivalent domaine public ; extraits existants, source et transformations dans `audio/cc0-mechanical/manifest.json`.

L'option `rosee-settings.sound=false` coupe l'audio. `reduceMotion=true` désactive le balancement et la poussière. `?effects=0` désactive également ces deux effets visuels dans le banc Shaheen. Le groupe de présentation du maillage existant est indépendant du repère de collision, qui n'est pas modifié ; aucune nouvelle géométrie de véhicule. La poussière est un seul groupe de points réutilisés, 32 maximum mobile / 56 maximum ordinateur, un seul appel de dessin lorsqu'ils sont visibles. Aucun compositing GPU lourd ajouté.

## Empreintes des sources consultées

- `assets/audio/doors/CREDITS.md` : 1885 o, blob `09d55a45d58004ad598703cd32cbb24e500009c1`, SHA256 `bfa9c3f8473e244e3598bc22cf47bb77b94d54b3e3f904feeaeefb030e16f1d2`
- `assets/audio/doors/heavy-close.wav` : 189370 o, blob `9b1599c87572975549df3874664d4c516f47ca8d`, SHA256 `0ff15026db4904825afcacfcfa2383c291f4b01ffe6c8a56cbf9a2f942c1223d`
- `assets/audio/doors/heavy-open.wav` : 180962 o, blob `4214ed50caeec5226d78cd1f0f76cbeaff9852d9`, SHA256 `a4372c8cd28ceac0907064a12b4125ccdfaa8c2411ebaeec82bed2b5208a4d01`
- `assets/audio/doors/manifest.json` : 3713 o, blob `0cc86acd956ae7edebb447a6500384695d1b9e10`, SHA256 `2766c547558a3a4f62c720cbcfaed5ae740e3aaa5c7a473ead92f8fb6c34fc0b`
- `assets/audio/doors/medical-close.wav` : 145830 o, blob `4dbfab0fb310d1a7cb606f5715f150a4a134acfe`, SHA256 `8a4c926055676d6d1635ce4ab3af400e3a0a7c140566125085102964d774aeeb`
- `assets/audio/doors/medical-open.wav` : 139598 o, blob `0105ece9170bd457c857c4ca930fd06954ea0a53`, SHA256 `0688c4015062790285fe628b94e38c98212a950a759e3bb6fdcd296061fd83be`
- `audio/cc0-machinery/enemy-rotor.m4a` : 36995 o, blob `9efc88becf74cd13db65be43ffe82ec8a2a63379`, SHA256 `9e16145bf2dd949e316070156da48281ab342aeef158dcbf590ddc7014683104`
- `audio/cc0-machinery/kenney-motor-manifest.json` : 1185 o, blob `639b59369e3a3c93039e4aa271a7a62ca76eb23c`, SHA256 `41dd4dc290adbf54d83e8ff2ff0d628fe9339acac4105ee6c9ba68f4f146ec8b`
- `audio/cc0-machinery/loop-rotor.ogg` : 116880 o, blob `2c98998e0f8b922ce9695496ab991832cd603330`, SHA256 `2bec8ff75d81f0c37a6b78bd63beea6c70375e49ee30b0bbe7f38d654d576831`
- `audio/cc0-mechanical/contact-ferme-a.wav` : 4700 o, blob `695eaa5e2a073954f71428c667297824e771f39b`, SHA256 `b67ecfe00b9b4c5f067994bd5b148dd52e3686e9d836372073effb91710cf8b0`
- `audio/cc0-mechanical/manifest.json` : 2834 o, blob `89339cff80d412cefd934e1f4b129c8384dda9c2`, SHA256 `1368db9f9893e426048cb395053a9d277dc43b0b0dfe5c60f143c1b84f3b9e8b`
- `audio/cc0-mechanical/rotor-coupure.wav` : 24524 o, blob `475efda2204224dd9900aba359412e36b124c387`, SHA256 `9b18772cd2039961085f193351fa8d10c03f128d69dc75c82ca4012770ff28a7`
- `door-audio.js` : 3375 o, blob `1ddec1ec0a4be1081a9aa7404e65b9ea793bc653`, SHA256 `b519239d968b124c00085722817145286da6c108f476b764f05074245c5f9400`
- `motor-sample-audio.js` : 3194 o, blob `98565f88fb996ba7d7d404d922ceaa17ab36c490`, SHA256 `10ec093157dd7ded527715c6b6e5e01ff158366e98f0bfa9af28c7b6e811ee66`
