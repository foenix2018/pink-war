# Niveau 2 · flèche commune et parcours
Le HUD de campagne réutilise la même flèche et le même affichage de distance que le chapitre 1, sans ajout de panneau dans le décor. La flèche désigne d'abord le passage praticable, puis l'objectif, avec une distance mesurée sur le chemin. Elle se recalcule quand un sas ou un rideau s'ouvre ; un passage en attente ne s'affiche pas à 0 m.
- Le routeur vérifie les collisions du couloir, du marché, de la rue et du Transit. Au pont, il utilise la hauteur du tablier et des marches : montée à droite, terminal à +12 m, descente par la gauche.
- Pendant les défenses et les combats qui exigent de nettoyer la zone, la flèche ne détourne pas le joueur vers un pupitre verrouillé. Le texte de mission demeure.
- Le chemin n'ajoute, ne déplace ni n'active aucun objectif. Les sauvegardes et les contrôles ne sont pas modifiés. Le résultat est limité au HUD à l'écran du niveau 2 de campagne ; la vue casque n’est pas changée.
