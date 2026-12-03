# Niveau 12 : restructuration du Dôme de Résonance

## Ce qui change dans le jeu

- D'un côté, une zone de triage dédiée aux survivants : brancards à matelas profilés, châssis roulants, cloison de protection, repères rouges et lumière chaude.
- En face, un banc pour calibrer les quatre émetteurs : bobines profilées, chemin de câble, verre de protection, lumière bleu froid renforcée à l'activation du dôme.
- Les deux ailes sont de vraies structures ouvertes sur le passage, avec ancrages circulaires, auvents pliés et poutres triangulées. La modélisation reste procédurale et instanciée sur les moteurs WebGPU et WebGL. Aucun téléchargement supplémentaire pour les matériaux.
- Sonorisation existante réemployée (CC0) : air au triage, générateur au banc optique après la remise du noyau en service.

## Implantation

Tous les éléments bloquants importants ont un volume dédié : ancrages, cloisons, brancards, établi, bobine et limites basses des auvents. Le passage par le centre, la sortie à l’est, la console, les quatre émetteurs, les réserves et les rencontres gardent leurs positions. Les 38 tronçons du niveau restent traversables.

Ce document complète [la première revue du niveau 12](M12_NUIT_ORDRE_REVUE_20261202.md), qui portait sur les surfaces et les consoles. Les captures de cette restructuration sont réalisées dans le jeu avec une caméra identique dans les deux versions.

## Contrôles

14 tests ciblés réussis (relief, collisions, acoustique, chargement de mission). Contrôle du vrai jeu en paysage émulé iPhone 14 Pro : passage central et deux allers-retours dans les ailes, rotation tactile et saut sans tir, reprise à la brèche et 12 objectifs terminés en scénario contrôlé. Pas de mesure de performance sur téléphone physique.
