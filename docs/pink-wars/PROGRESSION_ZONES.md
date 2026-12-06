# Progression par zone
En entrant dans une zone, le joueur déclenche sa rencontre une seule fois.
Les objectifs de déplacement et de combat n'ont ni cercle au sol ni bouton
de validation. Les ennemis requis doivent toujours être neutralisés. Le
joueur peut se replier sans réinitialiser une rencontre active. Un retour
au point de contrôle réarme la rencontre du checkpoint.

Les chapitres 1 à 8 ont leurs propres événements de zone et des interactions
fonctionnelles (portes, dispositifs, archives, réparations, escorte). La halle
de coulée du chapitre 6 déclenche désormais sa défense à l'entrée, pas dès
l'ouverture du portail. Aux chapitres 9 à 18 et 20, les séquences de déplacement,
de dialogue de proximité et de combat sont décrites dans
`campaign-zone-progression.js`. Les commandes retirées sont retirées avec leurs
collisions lorsqu'il s'agissait de simples pupitres de mission. Les mentions
de stockage et la numérotation des étapes n'ont pas changé.

Dans la citadelle du 19, le franchissement des paliers valide le trajet sans
bouton. Les commandes mécaniques et le registre d'ORDRE restent interactifs.
Au 20 : six commandes de chapitre et les deux coffrets de sortie restent
manuels. La première et la deuxième vague se succèdent sans attente
artificielle ; l'adieu ne se déclenche jamais par la seule proximité.
