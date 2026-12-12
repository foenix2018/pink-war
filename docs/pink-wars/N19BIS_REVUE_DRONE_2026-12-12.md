# N19 — Contrôle des points d’entrée de la citadelle

La page autonome du drone importait le décor historique `m19-art.js`, tandis que la campagne officielle et le mode Créateur utilisaient la citadelle `m19bis-approach.js`. Le drone autonome importe maintenant lui aussi la scène utilisée en jeu. Les douze repères correspondent aux véritables secteurs, et les calques utilisent les collisions statiques et routes extérieures de la scène jouée. Les commandes de vol, l’orbite, la vue verticale et le cadrage d’ORDRE sont conservés. Le mode d’inspection n’écrit ni progression, ni sauvegarde.

La campagne, ses collisions, son moteur de sauvegarde et le passage au refuge ne sont pas modifiés dans ce lot. Les tests de parcours couvrent séparément les marches, plates-formes, sas, commandes, combats et leurs états de reprise. Après la scène spécifiquement auditée, le compte rendu du 19 s’ouvre et CONVERGENCE est le prochain chapitre au refuge ; il ne s’agit pas d’une téléportation automatique.

Le test de la station `s1-1` du décor historique dans `tests/m19-revue.test.mjs` échoue aussi sur le commit de départ, et ne vise pas le décor actuellement joué. Ce décor n’a pas été modifié. Casque VR et appareils physiques non vérifiés.
