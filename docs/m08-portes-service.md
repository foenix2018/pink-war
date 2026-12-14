# Pink Wars · JANUS : trois accès de service

Les trois ouvertures déjà dimensionnées de l'instrumentation JANUS, de la conservation HELIX et de la vidéosurveillance ORDRE deviennent des portes facultatives. La commande d'interaction ouvre les vantaux à deux feuilles en 0,60 s. Les portes de scénario gardent leur fonctionnement initial ; les trois nouvelles ne déclenchent ni objectif ni vague et le point de contrôle restaure leurs états fermés. Une fois ouverte, une porte reste ouverte jusqu'au point de contrôle ou au redémarrage, sans blocage en cours de franchissement.

Les dimensions et l'orientation sont celles du plan de chapitre : passage de 2,8 m par 2,7 m. Les rails, lecteurs et habillages existants sont conservés. Le boîtier de collision ne couvre que le passage, et disparaît à la fin de la course des vantaux.

Vérification automatisée : **`node --test tests/418-m08-janus.test.mjs`**, sept tests au moment de la passe. Vérifie notamment l'absence de raccourci avant le badge, la conservation des verrous principaux, le franchissement réel après animation dans `ArenaGame` et la réinitialisation de la porte au checkpoint. Pas de publication, ni de mesure sur appareil physique.

Vérification complémentaire dans l'entrée officielle `niveau8.html`, Chromium / WebGL logiciel : même caméra, captures de la porte fermée puis ouverte à la touche F, point de chapitre inchangé, franchissement et absence d'erreur page contrôlés. Les trois portes ont aussi été traversées dans les deux sens dans la simulation automatisée.
