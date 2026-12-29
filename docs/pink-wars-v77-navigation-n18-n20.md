# Pink Wars V77 — N18 / N20, transitions plus fluides

V76, V75, V74 et V73 conservées dans la livraison cumulative. Pas de changement de maillage, texture, lumière, modèle animé, HUD, scénario ou de collision physique.

## N18, carte officielle 18bis

- Utilisation du raster exact déjà vérifié sur N16/N17. Les 16 129 cellules gardent la valeur du calcul d'origine, porte du cœur fermée et ouverte.
- La carte 18bis ne comporte qu'un changement de collision à la dernière étape (le sceau). La navigation est désormais reconstruite au démarrage/reprise et au changement de sceau, pas à chacun des 21 objectifs. Les hooks de décor, porte et énergie restent exécutés aux 22 appels. Les autres cartes, notamment le mode historique, conservent leur logique d'origine.
- Test Node : construction du réseau 119,3 → 19,7 ms, passage du sceau 64,3 → 0,51 ms. Test des 21 objectifs et reprise pour GHJU et LYLU ; 2 reconstructions dans le parcours sans reprise, contre 22 auparavant. Trajet réel testé avec le moteur de collision vers chaque objectif. 10 tests réussis.

## N20, version V50 réellement chargée

La page officielle n'utilise pas le fichier niveau20.js de l'ancienne version. Le correctif modifie uniquement le module du plan dans la carte de modules embarqués une fois décompressée, via un petit adaptateur vérifié. Le paquet source compressé reste strictement identique. Si la signature du module change, le moteur d'origine reste disponible. Aucune modification de la logique des monte-charges, du boss, de la vallée, du consentement ou des assets.

- Test du moteur **embarqué** : 168 100 cellules de navigation identiques avant/après, 269–270 colliders représentatifs réels provenant du sas, de l'arène, des montages de poteaux et des monte-charges.
- Construction initiale 231,9 → 179,8 ms ; trois états successifs du sas et du verrou de l'arène, ancien calcul 147,7–189,8 ms, nouveau 1,8–3,8 ms. Le cache des hauteurs ne modifie pas les obstacles recalculés, y compris les fermetures et niveaux réels de la cabine.
- Deux tests directs sur le paquet d'origine et le nouveau correctif, et dix tests supplémentaires sur chargement/contrôles et moteurs partagés : réussis.

22 tests au total. Mesures CPU Node, pas de test iPhone réel ni de mesure FPS ou temps de chargement graphique complet. Aucun versement GitHub/Vercel.
