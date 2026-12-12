# N19 — Hall des sentinelles, modernisation de la nef de transition

Le Hall ne possède pas son propre panneau dans la planche : ce passage conserve les volumes canoniques entre le pont rouge et la salle d’ORDRE. La lumière froide du sas mène au béton à joints décalés de la nef, côté service ambre puis côté observation bleuté. Deux balises rubis fixes indiquent le jambage ; les véritables états du sas restent sur les lampes d’état et sur les pupitres.

- Trois réflecteurs rabattus modélisés dans Blender, actualisables depuis `tools/build-m19-hall-fixture.py`. Ils accompagnent les trois sources existantes, sans nouvelle source, sont fixés aux traverses et ont une alimentation apparente. Habillage entièrement décoratif.
- Voûtes en matériau minéral, sol à grands joints décalés et bandes périphériques anti-dérapantes. Sept couverts gardent leur empreinte de collision et reçoivent des faces renforcées.
- La porte reste montée dans les guides existants. Aucun changement de plan de collision, d’IA, de déclenchement de vague, de verrouillage, de chemin, de sauvegarde ou de texte. Salle d’ORDRE inchangée.

Tests qui couvrent la liaison avec Dernier seuil, l’activation de la vague, les gardes, l’ouverture et le retour depuis la salle d’ORDRE : `node --test tests/*m19bis*.test.mjs`. Comparaisons au même cadrage du module de scène officiel sous Chromium/WebGL ; profil compact et seuil ouvert inspectés. Pas de mesure sur iPhone ou Mac physique. Rien publié.
