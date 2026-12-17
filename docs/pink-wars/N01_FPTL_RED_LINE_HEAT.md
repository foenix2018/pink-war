# AEGIS 07 : FPTL issu de Red Line Heat

Le véhicule de cour est tiré du véritable constructeur FPT de Red Line Heat
(`js/modules/vehicles/fpt-rlh-v645.js`, révision `6107d6c3a0d8f76e4ed7b51aaa4352cd2ed8bb9f`).
Seul le modèle est utilisé : ni adaptation du simulateur, ni commande de conduite.

La transformation est un export statique : caisse, cabine, roues, dévidoirs
extérieurs et accessoires du modèle RLH. Les coffres sont fermés, et le contenu
qu'ils masquent n'est pas exporté. La carrosserie utilise une teinte rouge
patinée, des valeurs de rugosité plus élevées et des salissures graduées selon
la hauteur. Le vitrage d'origine est conservé, avec son intérieur.
La géométrie est groupée par matériau et compressée par gltfpack 0.25
(`-c -si 0.60`). Le véhicule est exposé à son échelle cohérente et sa collision
suit son nouvel encombrement. Les autres véhicules restent inchangés.

Reproduction : copier le constructeur léger et la page de cuisson dans
`dist/.fpt-export`, avec GLTFExporter de Three.js r180, servir la page et
enregistrer le tampon binaire `window.asset`. Compresser ce GLB avec la
commande gltfpack ci-dessus. La scène du jeu charge seulement le GLB final.
