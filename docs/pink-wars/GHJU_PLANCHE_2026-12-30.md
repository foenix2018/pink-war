# GHJU refaite d'après ses planches (30 décembre 2026)

Demande : « améliore-les un maximum pour que ça ressemble à la perfection, posture incluse », pour tout le jeu, puis « ok on
l'intègre comme ça » et « les ombres sont très marquées et assombrissent le visage, comme les paupières et les poches sous les yeux ».

## Dans le jeu
- `ghju-civil-v6.glb` (98 231 triangles, 9,4 Mo, 9 images) remplace la v5 : planque, galerie, vallée, essai du T-01.
  Veste noire à liserés roses, t-shirt blanc, cargo, chaussures, queue-de-cheval haute, visage de la planche.
- `ghju-tete-v6.glb` (56 550 triangles, 2,2 Mo) : la même tête, casque retiré, sur les tenues 1 à 6 et dans l'épilogue
  (`dist/hero-head.js`). L'ancien portrait reste le secours si le fichier ne se charge pas.
- Visage : les ombres peintes de la planche sont retirées de la couleur (cernes, paupières, mâchoire). La lumière du jeu fait
  seule le modelé ; normales adoucies sur la peau et légère diffusion (émission 5 à 7 %).
- Posture : `civil_idle` part de la pose de la planche, avec les petites variations du clip d'origine.

## Règles
- Ne pas remettre d'ombre peinte dans `ghju-peau` : elle s'ajoute à celle du moteur et creuse le regard.
- `lylu-civil-hideout.js` reconnaît ces modèles au nœud `<id>-visage` : ni portrait rapporté, ni volumes de musculation dessus.
  L'entraînement garde son effet sur la silhouette civile (`lylu-civil-fit.js`, force 0,55).
- Pour régénérer : `tools/blender/heros_planche/LISEZMOI.md`.

## Non vérifié
Captures en rendu logiciel seulement : ni iPhone, ni Dell, ni Mac, ni casque. Le visage vu à travers la visière
(`face_ghju.pwm`) est encore l'ancien.
