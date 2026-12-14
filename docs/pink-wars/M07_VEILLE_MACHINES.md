# Annexe VEILLE : scanner TDM et meuble d’archives

Modèles Blender 4.3.2 réalisés pour l'annexe du niveau 7, sur la passe locale « Lecteur mural ». Base publique : `dbfe244198cd43d20ae748b66b75d5195adcd77e`. Aucun emprunt à une machine commerciale. Reproductible avec `blender -b -t 2 -P art/m07/veille-machines.py -- dist/assets/m07-blender`.

- Scanner : coque moulée et tunnel d'imagerie continu, vis de bride et repères optiques, électronique et fentes de refroidissement. Le plateau patient est posé sur ses rails, le chariot guide la colonne, le coussin de tête est distinct et le câble rejoint le support. Les pieds du scanner et le socle du chariot reposent sur la résine.
- Archives : quatre tiroirs à poignées, embase avec pieds réglables, plan de travail scellé, lecteur de données intégré en 3D avec écran et boutons, et porte-dossiers. L'ancien appareil superposé n'est plus généré.
- Les deux GLB sont intégrés dans la scène de campagne, à la place des anciens maillages. Le maillage de repli couvre le chargement ou un éventuel échec. Pas de nouvelle collision ; les modèles tiennent dans l'emprise au sol d'origine. Le lecteur mural, les ouvrants et les interactions du journal/dossier ne changent pas.
- 16 lots de matière en tout, environ 7 756 triangles et 460 Ko pour les deux GLB, sans textures externes. Le gain de qualité augmente légèrement le coût de la scène, sans mesure de FPS sur appareil réel. Comparaison WebGL en mode Performance et tests ciblés. Aucune mise en ligne.
