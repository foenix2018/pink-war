# Pink Wars : démarrage allégé de la planque

Sur téléphone, le premier affichage ne dépend plus de l'armure jouable,
de sa copie dans la capsule ni du rendu 3D derrière la baie vitrée. Le
personnage en civil reste jouable. La ville démarre en s'approchant de
la baie ou en demandant la vue large ; la photo reste visible jusqu'au
premier rendu complet du paysage. L'atelier conserve l'aperçu et le
transfert de tenue : le modèle jouable charge à la demande.

Le plafond d'affichage mobile de la planque est de 0,82 et 550 000 pixels.
Le choix de qualité enregistré n'est pas réécrit. Le menu se rend
disponible après le premier rendu réussi, pas avant.

Sur une erreur de rendu ou une perte du contexte WebGL, le jeu arrête
la boucle et affiche « Rouvrir en mode léger ». Ce mode conserve le
personnage et les paramètres du lien, mais démarre en vue à la première
personne avec WebGL et le plafond mobile. Ce n'est pas un mécanisme
contre une fermeture complète du processus Safari.

Mesures à la même arrivée AEGIS en profil iPhone émulé/WebGL logiciel :
- 852 × 393 vers 698 × 322, environ 33 % de pixels de moins ;
- aucune requête de l'armure et de la ville à la première vue ;
- les décors, les collisions et la progression restent inchangés.

Le résultat ne constitue pas un test sur un iPhone physique.
