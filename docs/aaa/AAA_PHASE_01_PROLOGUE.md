# PROLOGUE — Le jour de la Chute (préquel `prologue.html`)

**Statut : clos par décision du créateur (8 décembre 2026).** Le préquel reste un récit illustré d'images fixes, sans scène 3D animée : le branchement des incréments 1–2 est retiré (`prologue.html`, `story-prologue.js`, `story-prologue.css` revenus à leur état du 7 décembre, `story-prologue-world.js` supprimé). Les améliorations de façades restent dans les modules `m00-vesper-*`, qui ne sont plus chargés par aucune page. Le paragraphe ci-dessous décrit l'historique.

## État initial (7 décembre 2026, commit `016ae4e3`)
- `prologue.html` = lecteur de dix archives de Mara Voss (texte à machine à écrire + illustration par entrée). Aucune 3D.
- La scène 3D de Vesper (`m00-vesper-*`, 1 042 lignes, testée par `tests/m00-vesper-*.test.mjs`) existait mais **aucune page ne la chargeait** : `initPrologueRenderer` n'était importé nulle part, alors que `M00_LE_JOUR_DE_LA_CHUTE_2026-12-03.md` la décrit comme point d'entrée.
- Rendue en harnais, cette scène montrait des façades beige-liège (albédo `concrete_floor`, sable Poly Haven), des immeubles en volumes simples et des fenêtres en aplats.
- Production identique au dépôt pour ces fichiers (empreintes SHA-256 comparées).

## Modifications effectivement faites
1. **Branchement** : `dist/story-prologue-world.js` (nouveau) charge `m00-vesper-renderer.js` 450 ms après le premier affichage, derrière le lecteur (`#prequel-world`, calque fixe). Repli silencieux sur le lecteur seul si le rendu échoue ou tarde ; désactivation par `?prologue3d=0` et en mode « économie de données » ; arrêt à `pagehide`.
2. **Mise en scène** : dix entrées → six tableaux (`[0,1,1,2,3,4,3,5,5,5]`, ordre chronologique conservé avant la Chute) ; le temps du tableau avance depuis l'arrivée sur l'entrée ; mouvement réduit = vue figée (déjà géré par `vesperFrame`).
3. **Mise en page** (`story-prologue.css`) : le lecteur devient une feuille vitrée ; colonne de 640 px à gauche en paysage ≥ 900 px, feuille basse (scène sur les 36 % supérieurs) en portrait. Sans 3D (échec, opt-out) le lecteur garde exactement son ancienne mise en page.
4. **Façades** (`m00-vesper-architecture.js`) : albédo du calcaire et du trottoir = `vesper-concrete_diff_512.jpg` (béton neutre déjà livré, niveau 3) ; normales et rugosité inchangées. Aucun nouvel asset.
5. **Dérive corrigée au passage** : `dist/story-map-data.js` régénéré (les objectifs des chapitres 19 et 20 ont été reformulés en amont ; le test « generated map data is current » échouait).
6. Test `tests/prologue-world-wiring.test.mjs` (4 tests).

7. **Incrément 2 — lecture des façades** : encadrement en saillie de chaque baie (linteau + deux jambages en acier sombre) sur les façades latérales, même encadrement + meneau central + appui de calcaire sur les façades de tête ; calcaire éclairci (`0xd8d1c4`, plus de teinte tan) ; reflets : le panorama du ciel est copié en carte d'environnement (`scene.environment`, intensité 0,7 / 0,55 en profil compact) pour que vitrages et acier reflètent le ciel. Ajouts = boîtes fusionnées par lot (aucun nouvel appel de dessin par fenêtre) ; nombre de triangles ajoutés non mesuré.

## Nouveaux assets
Aucun (`story-prologue-world.js` est du code ; le béton neutre existait déjà).

## Comparatif avant / après (captures réelles du jeu qui tourne, Chromium + SwiftShader)
Dossier `captures/phase01/` (≈ 30 images) : `avant-prologue-*` (lecteur seul, bureau 1440 × 900 et iPhone 393 × 852), `avant-3d-orphelin-*` (scène 3D non branchée, façades beige), `apres-prologue-*` (lecteur + scène : entrées 1, 4, 5, 6, 10) et `apres-3d-i2-*` (sept tableaux de la scène après l’incrément 2).

## Performances (rendu logiciel, serveur local : ordres de grandeur, pas des cadences)
| | Sans 3D (`?prologue3d=0`, = avant) | Avec 3D |
|---|---|---|
| Lecteur utilisable | 82 ms | 67 ms |
| Scène 3D visible | — | ≈ 3 s |
| Requêtes | 8 | 42 |
| Octets reçus | 291 Ko | 2 916 Ko |
Contenu de la scène (état initial, inchangé) : 52 lots d'architecture, 2 648 triangles de repères, 9 788 triangles de détails d'intérieur, 6 véhicules, 6 piétons. Aucune cadence mesurée sur appareil.

## Contrôle qualité
- Tests : voir `AAA_TEST_REPORT.md`. Aucune erreur JavaScript ni requête échouée pendant les captures (bureau et iPhone émulés). Un test de la zone échoue déjà avant mes modifications (`374-heritiers-du-silence` : « Acte I and II follow the bible chapter by chapter »).
- Non vérifié : appareil physique, WebGPU natif (aucun adaptateur ici), écoute, VR.

## Note AAA provisoire : 63 / 100
Direction artistique 6/10 · modélisation 9/15 (immeubles encore en volumes simples, fenêtres en aplats) · architecture 6/10 · textures 7/10 · éclairage 6/10 · level design 6/10 · gameplay 8/10 (lecteur intact, navigation inchangée) · son 2/5 (aucun travail) · narration 5/5 (texte et chronologie inchangés) · collisions 5/5 (sans objet) · optimisation 2/10 (+2,6 Mo pour la 3D, différée et désactivable, rien de mesuré sur appareil). Aucun bloquant constaté.

## Défauts résiduels
Immeubles en boîtes chanfreinées (relief de façade limité aux encadrements), reflets discrets, trottoirs et chaussée à motif répétitif, ciel couvert très uniforme (panorama `vesper-morning-sky.webp` utilisé mais peu contrasté), piétons et véhicules très simples, aucun son d'ambiance propre à la scène.

## Prochaine action
Incrément 3 : enseignes et commerces de rez-de-chaussée, balcons et corniches, brume d'altitude, mobilier urbain, variété des véhicules et des silhouettes ; ambiance sonore des six tableaux ; mesure de triangles avant / après.
