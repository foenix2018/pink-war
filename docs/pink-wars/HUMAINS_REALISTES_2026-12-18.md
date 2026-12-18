
## Chapitre 13 sur iPhone : corps humains allégés (2026-12-18)

- Retour : « Le niveau 13 ne se lance pas sur iPhone » (page « Un problème récurrent est survenu » = processus WebContent tué, donc mémoire).
- Mesure (Chromium, agent iPhone, DPR 3) : textures du chapitre 13 ≈ 218 Mo contre ≈ 79 Mo au chapitre 12. L'écart vient des corps humains (5 à 10 textures chacun, deux en 1024², une douzaine de variantes chargées). Le crash lui-même n'est pas reproductible hors iPhone.
- Correctif : `tools/lite-humans.py` écrit `dist/assets/humans/lite/*.glb` (mêmes maillages et matériaux, images réduites de moitié, 5,5 Mo au total) ; `human-actor.js` (`humanLite`, `humanBodyUrl`) les sert sur iPhone / iPad / Android, `?humanlite=1|0` pour forcer. Le chapitre 13 prend aussi l'art compact sur téléphone même en qualité haute (`m13-art.js`).
- Résultat mesuré : textures du chapitre 13 218 → 120 Mo. Régénérer les versions légères si un corps change : `python3 -I tools/lite-humans.py`.
- Limites : aucun iPhone physique, le plantage n'est pas reproduit, le gain est une réduction mesurée de mémoire GPU ; l'aspect des corps de loin est jugé sur le principe (texture 512 au lieu de 1024).
