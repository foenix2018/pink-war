# Collisions de tir : passerelles et plateformes N12
- Les garde-corps du pourtour et des liaisons routières utilisent leurs pièces visibles pour les tirs : pieds, montants, trois traverses, capots et poutre de rive des rampes. La limite physique de marche n’est pas changée.
- Les poutres inclinées utilisent la même orientation que les boîtes rendues dans Three.js. Les tirs passent dans les jours, s’arrêtent sur une pièce réellement traversée et produisent un impact métal sur la face touchée. Même règle pour les tirs des deux camps.
- Le test de géométrie compare les intersections et les normales à l’objet Three.js. Le test de jeu vérifie une touche à travers un jour, un tir arrêté par la traverse et une traversée à pied toujours bloquée.
- Ne pas généraliser ce correctif aux armoires, câbles ou au reste du mobilier : ils gardent leurs propres volumes. Prochaine priorité après ce lot : étagères et mobilier ouvert des autres zones de combat, sans changer l’entretien manuel ni la progression.

## Mobilier
- Trois tables ajourées : maintenance, poste de défense et embarquement. Les anciens volumes pleins ne bloquent plus sous la table. Le plateau, les quatre pieds et les accessoires conservent une collision de tir propre ; le passage du joueur reste inchangé.
- Quatre brancards ont ensuite reçu des collisions de tir formées sur leurs pièces visibles : deux au triage, un au repos et un dans l’annexe médicale. Le vide sous les couchages laisse passer les tirs, pas les pieds ni le couchage.
- Dans la réserve, un tir peut entrer dans une niche libre de l’étagère et touche le panneau arrière, pas l’avant invisible de l’ancienne boîte. Les tablettes, les montants et les caisses restent solides. Le meuble est tourné de 90° et partage cette orientation entre rendu et collision.
- Le déplacement et la disposition des abris restent inchangés.
