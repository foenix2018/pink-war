# Tenue 6 — Ultimate Carbon

Sixième stade de tenue, au-delà de Bastion, d'après l'illustration de GHJU et LYLU en armure Shadow Unit fournie le 3 décembre 2026.

## Progression et capacités

| Stade | Plan | Fabrication | Total des tenues | Systèmes |
|---|---|---:|---:|---|
| 5 · Bastion | chapitre 15 | 3 000 NP | 5 900 NP | bouclier 180, santé −50 %, bouclier −35 %, jetpack 2 s |
| 6 · Ultimate Carbon | chapitre 17 | 3 500 NP | 9 400 NP | bouclier 240, santé −60 %, bouclier −45 %, jetpack 3 s |

- Le plan `tenue-6` n'apparaît qu'à partir de la mission 17 (et dans les archives des missions suivantes) ; la fabrication exige Bastion, se fait à l'atelier de la planque et équipe immédiatement la tenue.
- Toutes les capacités précédentes sont conservées (double saut, bouclier projeté, jetpack, grappin).
- La sauvegarde garde le stade 6 au rechargement (le plafond historique de 5 est levé).
- Économie (`tools/balance-outfits.mjs`) : les chapitres 11 à 17 utilisent désormais leurs vrais affrontements. À 60 % de récolte, le budget atteint 10 234 NP au chapitre 17 pour 9 400 NP de tenues, soit 834 NP pour les achats facultatifs. Ce n'est pas une garantie si toutes les ressources ont été dépensées en armes.
- L'arène et le stand restent sur Bastion (profil d'essai fixe).

## Modèle

- `tools/blender/ultimate_carbon.py` : dix pièces (cuirasse, abdomen, épaulières, avant-bras, cuisses, tibias) construites sur l'enveloppe réelle de l'armure en pose de liaison ; plaques segmentées et superposées, liserés lumineux, insigne à double chevron « SHADOW UNIT » sur les épaulières, porte-chargeurs, poches de cuisse, sangles et boucles ; tissage carbone 1024² (diffus, relief, rugosité) avec rayures et zones humides.
- `dist/hero-ultimate-carbon.js` : pièces rattachées aux os, fusionnées par matière en quelques maillages skinnés (23 848 triangles pour les dix pièces), téléchargées seulement quand un héros porte la tenue 6. Les épaulières Shadow et les renforts Bastion sont masqués dessous.
- Casque : même casque qu'aux tenues 4–5, finition carbone et visière teintée lumineuse (rose GHJU, bleue LYLU) ; queue de cheval à trois mèches et attache lumineuse pour GHJU.
- Gants : finition 6 carbone sombre à liseré vif.
- Les cylindres de la planque affichent la tenue 6 (aperçu, formation et rangement).

## Vérification

- `tests/425-ultimate-carbon.test.mjs` : données, plan introuvable avant le niveau 17, ordre de fabrication, dégâts, bouclier, jetpack 3 s, financement au chapitre 17.
- `tests/426-ultimate-carbon-model.test.mjs` : vraies pièces Blender, budget de triangles, chargement à la demande, visibilité au seul stade 6, épaulières Shadow retirées puis rétablies, plaques animées par les os, casque, queue de cheval, gants.
- Rendus WebGL (SwiftShader) de `tenues.html` face, trois-quarts et dos pour les deux héros.
- Aucun essai sur iPhone, sur la tablette Dell ni au casque Quest : la cadence sur ces appareils n'est pas mesurée.
