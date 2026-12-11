# Chapitre 14 · Analyses et instrumentation

Référence visuelle : [banc de mesure photographié par le NIST](https://www.nist.gov/image/219b004parallelbeamdiffractometerjpg).
La masse du socle, le rail et l'alignement des instruments autour du plateau
guident le décor. L’appareil de lecture d'ORDRE est fictif et ne reproduit
ni la technologie ni le mode opératoire de l'appareil réel.

Au poste assis préexistant s’ajoutent le banc de comparaison sur plots,
ses deux têtes face à la cassette, la tablette d'état, un panneau de service
et le rangement latéral des étuis. La tablette montre le vrai état de
`lab-scan` ; elle n'ajoute pas d'interaction. Les parcours restent ouverts,
et le délai existant de 22 secondes est inchangé.

Reconstruction : `blender -b -P tools/blender/m14_analysis_instrument.py`.
Tests : `node --test tests/m14-analysis-room.test.mjs tests/m14-revue.test.mjs`.
