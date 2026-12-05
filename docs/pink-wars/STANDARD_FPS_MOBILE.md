# Pink Wars : standard de production pour iPhone

**Promesse :** un FPS conçu d’abord pour le mobile, dont on reconnaît le combat à l’oreille et les niveaux à leur silhouette. Le spectacle sert la campagne de GHJU, LYLU, GAB‑1 et CAR‑14. Si un effet gêne la visée, la lecture ou la fluidité sur iPhone 14 Pro, on retravaille l’effet. On ne sacrifie pas les commandes pour un rendu plus chargé.

## Références, sans copier leur identité

- [Call of Duty: Warzone Mobile, guide officiel historique d’Activision](https://www.callofduty.com/fr/blog/2024/03/call-of-duty-warzone-mobile-complete-control-plus-customization-controller-options) : options de visée distinctes, disposition de l’ATH et gyroscope. Pour Pink Wars : une disposition par défaut simple et complète, des options avancées séparées ; aucune action essentielle derrière un menu ou un deuxième toucher.
- [Arena Breakout, présentation officielle](https://arenabreakout.com/) : l’éclairage et le son font partie de la lecture tactique sur petit écran. Pour Pink Wars : distinguer pas, moteur, préparation, tir et impact ; priorité à la direction et à l’occultation, puis à l’ambiance. Un joueur reconnaît un danger avant de le voir.
- [Delta Force, notes officielles de mise à jour](https://www.playdeltaforce.com/en/detail.html?content_id=de0db9f6a0ac1a4621a864eaa9442413c49d&father_content_id=de0db9f6a0ac1a4621a864eaa9442413c49d) : réglages des commandes et du mix de tirs, pas et ambiance maintenus ensemble. Pour Pink Wars : revoir le mix dans de vraies scènes chargées, pas seulement sur des extraits d’armes.

Ces jeux sont des références de conception, pas des mesures équivalentes entre applications natives et jeu Web. Le [ProMotion de l’iPhone 14 Pro](https://support.apple.com/fr-fr/111849) n’implique pas que Pink Wars tourne à 120 i/s. La priorité est une cadence régulière. Utiliser [Safari Web Inspector, Timelines](https://webkit.org/web-inspector/timelines-tab/) pour distinguer temps de rendu, activité JavaScript et mémoire ; ne pas assimiler les compteurs logiciels au FPS mesuré sur appareil.

## Règles à appliquer à chaque lot

1. **Contrôles avant spectacle.** Une seule action voulue par geste ; mouvement + visée + tir tiennent ensemble ; aucune touche bloquée après une pause, la perte de focus, un changement d’orientation ou un geste ramené par iOS. Réglages tactiles et manette stables, gyroscope optionnel. Ne jamais rendre le gyroscope obligatoire.
2. **Lisibilité et son.** Réticule visible sur fond clair comme sombre, silhouettes lisibles, boutons dans la zone sûre, repères calés sur les vrais objets du jeu. En combat, un tir menaçant ou une indication de danger passe devant la réverbération, les câbles et la musique. Pas de flash pleine page ajouté pour compenser un effet peu lisible.
3. **Densité visuelle maîtrisée.** Le N11 reste la référence de modélisation, mais chaque niveau garde matériaux et formes propres. WebGPU d’abord, assets complexes Blender/GLB quand nécessaire. Réunir les pièces opaques fixes dans une même zone et un même étage, réduire les détails non visibles, charger à la demande. Garder les objets interactifs, portes, collisions et silhouettes séparés. En cas de pression GPU : baisser d’abord la résolution, les ombres et effets d’arrière-plan ; ne jamais dégrader l’ATH ou la collision.
4. **Identité plutôt que copie.** L’environnement explique ce qu’on voit : les lignes rouges alimentent les installations d’ORDRE, les baies bleues transmettent des données. Chaque boss et moment familial a une signature. Le silence après le sacrifice reste un choix narratif, pas un « trou sonore » à combler.
5. **Comparer et livrer.** Un lot vient avec un avant/après à caméra fixe, le scénario reproduit, le moteur effectivement utilisé, les mesures prises et ce qui reste non vérifié. Versionner sur GitHub ; ne pas confondre la branche de travail et Vercel. Un test Chromium émulé ne valide pas Safari sur téléphone.

## Seuils de recette proposés (pas des résultats)

| Profil | i/s moyennes | 95 % des images ≤ | 99 % des images ≤ | Images > 50 ms |
| --- | ---: | ---: | ---: | ---: |
| Référence : Auto / WebGPU | 57 (cible nominale 60) | 20 ms | 33,4 ms | ≤ 0,5 % |
| Repli : Performance ou WebGL2 | 29 (cible nominale 30) | 36 ms | 50 ms | ≤ 1 % |

Une perte de contexte graphique, un plantage ou une commande bloquée invalide la session, même si les moyennes sont bonnes. Tester dix minutes de jeu **actif** au minimum, après échauffement, hors pause et écran éteint ; refaire à chaud. Quantifier séparément trois lancements à froid : navigateur prêt → première image jouable **et** commandes actives. Documenter version iOS, version GitHub, moteur, profil, orientation et conditions du test. La cible 60 n’est pas déclarée atteinte avant les quatre parcours sur le même commit et l’iPhone physique.

## Les quatre parcours à tester en premier

1. **Stand :** entrée, déplacement + visée + tir, cible mobile, choix d’arme, pause et reprise. Répéter tactile puis manette ; identifier les tirs sans s’aider du HUD.
2. **Planque :** entrée à froid et à chaud, traversée appartement/gym/atelier, chargements GHJU puis LYLU, sortie stand et retour. Examiner les pics liés au chargement ; vérifier qu’un affichage d’arme ou un changement de tenue n’interrompt pas la session.
3. **N11 :** escalier et palier, traversée extérieure puis intérieur, pluie/éclair, engagement. Comparer les temps d’image sans sacrifier signalétique et continuité de la géométrie.
4. **N19 :** baie de serveurs, attaque lourde en mouvement, explosion et neutralisation d’ORDRE. Vérifier la lisibilité et la provenance sonore sous forte charge, puis reprise au checkpoint. N20 : vérifier séparément que la mise en silence n’est pas perdue.

### Outil de recette GitHub

`node tools/pink-mobile-quality.mjs mesure.json` évalue un rapport ou la liste des rapports. Le JSON doit contenir `device: {model, physical, browser, os}`, `revision`, `scenario` (`stand`, `planque-tenues`, `n11-traversee`, `n19-ordre`), `renderer`, `profile`, `presentedFrameIntervalsMs`, `coldStartMs`, `crashes`, `contextLosses` et les booléens `checks: {touchControls, pauseResume, audioDirection, objectivesReadable, checkpointResume}`. Ne pas reconstruire de fausses images à partir d’un FPS moyen. Le champ `physical` est une déclaration du testeur ; le script n’identifie pas un appareil à sa place. L’outil signale les échecs et ne modifie aucun réglage du jeu.

**Premier chantier :** entrée et prise en main au stand, puis chargement des deux tenues dans la planque. Mesurer ces deux parcours avant d’augmenter à nouveau le coût des décors.
