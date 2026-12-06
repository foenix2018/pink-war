# Niveau 19 bis · Citadelle d’ORDRE

Entrée autonome : `dist/niveau19bis.html`. Depuis le dépôt : `npm start`, puis ouvrir `/niveau19bis.html`. Le 19 de la campagne, son menu, les checkpoints de campagne et le N20 ne sont pas modifiés. Le seul état écrit par ce niveau est sa validation locale de reconnaissance (`pink-wars-m19bis-recon-v1`).

## Zone 01 jouable · Découverte
Construit depuis le premier concept, sans reprendre les secteurs ou le terrain du N19. Au départ, le joueur est placé à flanc de ruines ; le viaduc déchiré encadre à gauche, des blocs fracturés et une épave bordent le chemin, et la forteresse domine le fond du vallon. Les ailes échelonnées et les sept masses de la citadelle sont des volumes 3D. Le ciel de tempête et la lumière rose se concentrent derrière l’axe central. Deux cheminements terrestres descendent sur un relief commun et rejoignent la console de reconnaissance. Les textures de surface proviennent des jeux Poly Haven CC0 déjà présents (voir `dist/m15-scan-materials.js` et leurs licences dans le dépôt).

Contrôles existants de marche : clavier AZERTY/QWERTY, souris glissée, manette et navigation tactile. Saut et accroupissement. La console se déclenche avec F ou le bouton d’action. Le profil de rendu suit la politique WebGPU/WebGL du projet. Les preuves de ce lot sont en WebGL mobile émulé, pas sur appareil physique.

## Suite
La frontière de ce lot est la console à la fin de la zone 01. Les zones 02–10 ne sont pas encore construites. Le tracé, les rencontres, l’ascension, la salle des sentinelles et le visage original d’ORDRE seront intégrés dans le 19 bis, et non recopiés dans la campagne. Pas de validation artistique globale, de modes combat/TPS/XR ou de déploiement Vercel à ce stade.
