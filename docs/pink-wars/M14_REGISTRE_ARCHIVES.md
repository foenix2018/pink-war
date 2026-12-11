# Chapitre 14 · Registre de transition

Le lecteur remplace le pupitre générique au milieu de l’allée. Il est micro-positionné devant le mur nord plein, à gauche de l’accès de service : armoire ventilée, deux gaines retenues au fond, prise de cartouche visible et moniteur lisible. Le joueur se place devant le lecteur sur la dalle d’origine, hors du passage central. Les baies et les deux pièces adjacentes restent inchangées.

L’affichage est lié au vrai registre de mission : attente, disponible, copie en cours, copie vérifiée. Le délai de 25 secondes, les renforts, la sauvegarde et l’accès au terminal A sont inchangés. On peut s’écarter après l’activation. Les collisions couvrent l’armoire et la tête du lecteur ; le modèle de secours ne demande aucune seconde interaction.

Le modèle est généré par `tools/blender/m14_archive_copy.py`. Vérification locale : parcours et reprise GHJU/LYLU, contrôle des états et du repli, comparatifs WebGL en profils normal et compact. Pas de mesure sur appareil ou de déploiement.
