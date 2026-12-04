# Pink Wars : chargement commun aux 20 chapitres

- Le personnage jouable conserve exactement la même enveloppe, le même squelette
  et les mêmes animations. Le navigateur lit la charge gzip originale en
  binaire au lieu d'évaluer un fichier JavaScript avec 7,37 Mio de base64.
  Fichier de 5,53 Mio contre 7,37 Mio dans le dépôt. Le format historique
  reste utilisable quand la nouvelle ressource est absente.
- Les séquences M09 et M20 n'importent plus le modèle jouable entier juste
  pour orienter des articulations. Les fonctions de pose sont dans un petit
  module séparé. Le personnage est toujours chargé sur le chemin où il est
  réellement créé.
- L'adaptateur S-19 partagé lit désormais une version gzip de 2,24 Mio au lieu
  du GLB brut de 6,61 Mio. Les octets décompressés sont identiques à ceux du
  GLB approuvé. Le rotor, l'iris, les hitboxes et la logique de déplacement
  ne changent pas. Le GLB d'origine est le repli si le gzip est absent, et le
  modèle natif reste disponible si les deux chargements échouent.

Les valeurs décrivent les fichiers locaux, pas le gain de débit réseau de
Vercel ni le délai sur un iPhone ou un Mac physique. Le bénéfice de S-19 ne se
déclenche que sur les scènes où elle est chargée. Les 20 entrées utilisent
le même chemin de chargement des personnages et l'adaptateur partagé. Les
tests comparent les deux modèles octet par octet et vérifient les modes
gzip, corps HTTP déjà décompressé et repli interne sans DecompressionStream.
