# Boss de fin de chapitre — première intégration jouable

Les quatre fiches décrivent quatre boss au total, aux chapitres 05, 10, 15 et 20. Les modèles sont des créations 3D locales et stylisées, construites pour les mécaniques indiquées. Ils ne sont pas annoncés comme une reproduction vérifiée des concept arts.

| Chapitre | Boss | Mécanique intégrée | Après le combat |
|---|---|---|---|
| 05 · La Ligne Noyée | CERBÈRE-Ω · 12 000 PV | Deux drones, pattes avant indépendantes, charge annoncée, fenêtres ventrale et cœur. Relance locale au début de la dernière phase atteinte. | Relais Orme et monte-charge d’origine. |
| 10 · La Couronne HELIX | BASTION-RX · 28 000 PV | Blindage frontal, radiateurs dorsaux, genoux hydrauliques, réacteur exposé et ondes de choc évitables. | Après Kessler, avant la fin de l’extraction existante. |
| 15 · Les Quatre Enfants | NYX-9 · 40 000 PV | Trois silhouettes leurres, trois générateurs physiques, signaux visuels et sonores, cœur neural derrière un volet. | Après la révélation et la dernière vague à la place du prolongement du combat ordinaire, avant l’extraction. |
| 20 · La Dernière Veille | CONVERGENCE PRIME · 100 000 PV répartis | Alimentations, verrous des anneaux sur des passerelles, puis noyau ; attaques et leurres annoncés. | Le consentement, les 42 secondes d’adieu et le passage silencieux restent les étapes d’origine. |

Les fonctions de collision, dégâts et mise à jour spécialisées sont facultatives : sans elles, le comportement commun des autres ennemis est inchangé. Les dommages restent dans les unités fictives du jeu. Les combats ont des repères sonores et visuels, mais il n’y a pas de nouvelle bande-son exclusive. BASTION débloque le plan existant de blindage nanocomposite. Les récompenses dédiées de détection et de camouflage, ainsi que l’équilibrage des durées sur appareils réels, restent à faire.

Contrôles :
```sh
node --test tests/m05-cerbere.test.mjs tests/ligne9.test.mjs tests/m10-bastion-rx.test.mjs tests/m15-nyx-*.test.mjs tests/m20-prime.test.mjs
```

Les tests couvrent les points faibles, l’ordre des phases, le passage par les vraies fins de mission, la reprise et la non-régression de la séquence d’adieu. Ils ne constituent pas une mesure de performances sur iPhone 14 Pro, MacBook M2 ou Quest.

## Arènes séparées

Après la première intégration, les quatre boss ont été déplacés hors des trajets ordinaires. Chaque salle est un volume traversable réel ajouté au chapitre. L'entrée du joueur, et non son arrivée dans la salle d'histoire précédente, déclenche l'affrontement.

- **05 · Cellule hydraulique Orme** : sas à l'est du poste de commande, deux travées de maintenance, collecteurs et couvertures séparées. La porte verrouille la cellule pendant CERBÈRE, puis permet de revenir transmettre les preuves à Orme et de prendre le monte-charge d'origine.
- **10 · Annexe de blindage HELIX** : venue du quai après les événements Kessler ; elle contient ses propres abris et un sas. BASTION n'apparaît plus sur le passage vers l'extraction. Le quai reste la sortie après le retour de l'annexe.
- **15 · Laboratoire de camouflage** : embranchement à l'ouest de la contre-attaque, avec les trois générateurs physiques et les équipements de NYX-9 dans la même salle. Le sas rend l'accès à la sortie après la victoire.
- **20 · Annexe CONVERGENCE** : salle de 36 × 36 m accessible après le consentement, à l'est du point de séparation. CONVERGENCE PRIME et ses infrastructures restent dans l'annexe. Le retour à la commande canonique est à pied ; les 42 secondes d'adieu et le passage silencieux restent les étapes d'origine.

Aucun portail de téléportation ni levier de fiction superflu ajouté à la traversée. Les portes et couvertures utilisent les volumes de collision du niveau. Pour le N05, les accessoires fixes sont fusionnés par matériau avant rendu.
