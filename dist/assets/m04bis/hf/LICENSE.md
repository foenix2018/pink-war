# JANUS (niveau 4) — textures photographiées CC0

Import via Hugging Face : https://huggingface.co/datasets/hanshuo123i/polyhaven-textures-1k, révision `1e9f0c560ef92f1422dbaa3f2e8776f4903648f1`. Les originaux sont de Poly Haven, Rob Tuytel (CC0 1.0; https://polyhaven.com/license).

- [Metal Plate](https://polyhaven.com/a/metal_plate), largeur réelle 0,5 m : tôle larmée des passerelles, couronne et du portique, remplace le relief procédural. Cartes 256² partagées par tous les matériaux concernés. 
- [Green Metal Rust](https://polyhaven.com/a/green_metal_rust), largeur réelle 1 m : peinture et acier piqués des carters et équipements. Cartes 1024² (albédo, normal OpenGL), 512² (rugosité); mêmes dimensions que les trois maps remplacées.
- Albédos neutralisés pour préserver les gris de JANUS : l'acier n'est pas repeint vert ; la luminance de la photographie de finition est ramenée à celle de la carte précédente. Les trois canaux s'alignent sur la même échelle physique.

Les sources HF et sommes SHA-256 sont dans `sources.json`. Les textures remplacent des ressources existantes et ne modifient que le niveau 4 par le fichier `m04bis-art.js`. Aucun mesh, niveau, transition, collider ni HUD modifié.
