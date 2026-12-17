// Enquêtes des postes de veille (zones calmes). Un poste = une enquête : des indices qu'on trouve en lisant ce qui traîne,
// une serrure à code qu'on ouvre en recoupant ces indices (jamais affichée en clair), une clé qu'elle donne.
// Rien ici ne dit la parenté des sphères (révélée au chapitre 15) ni ne promet de pouvoir : lore, clé mémoire, une charge.
//
//  clue.sources : documents du niveau dont la lecture donne l'indice (n'importe lequel suffit)
//  lock.digits  : le code (chaîne de chiffres), composé dans l'ordre de lock.parts
//  lock.parts   : [{clue, ask}] ce que le joueur doit retrouver, dans l'ordre du code ; `ask` n'est révélé qu'après 2 erreurs

const C = (id, label, text, sources, extra = {}) => Object.freeze({ id, label, text, sources: Object.freeze(sources), ...extra });

export const ENQUETES = Object.freeze({
  'ch2-enclave': Object.freeze({
    id: 'ch2-enclave', level: 2, title: 'POSTE DE VEILLE · ENCLAVE DES ÉPARS',
    intro: 'Le poste de la fréquence civile. Inès y notait les messages et les chiffres de la réserve. Elle a laissé une consigne, pas le code.',
    // Notes laissées par Inès sur le terminal : la recette, pas le résultat.
    notes: Object.freeze([
      'Réserve du dispensaire : quatre chiffres.',
      'Je les ai choisis dans ce qu’on a tous sous les yeux, pour que personne d’autre ne les retrouve : l’âge du petit qui compte les néons, le nombre de bols de la cuisine, l’heure du départ du convoi.',
      'Dans cet ordre. Deux chiffres pour les bols, un pour chacun des autres. Je n’écris pas plus : le Directoire lit aussi nos écrans.'
    ]),
    clues: Object.freeze({
      age: C('age', 'L’âge du petit', 'Malik, 9 ans : il compte les néons, il dessine l’école du marché.', ['registre-soins', 'dessins'], { value: '9' }),
      bols: C('bols', 'Les bols de la cuisine', 'La cuisine commune a servi 19 bols hier. Le reste est parti à la tour.', ['cuisine'], { value: '19' }),
      heure: C('heure', 'Le départ du convoi 03', 'Départ du convoi 03 à 4 h, d’après la fréquence civile.', ['radio'], { value: '4' })
    }),
    locks: Object.freeze({
      'reserve-ines': Object.freeze({
        id: 'reserve-ines', label: 'RÉSERVE DU DISPENSAIRE', digits: '9194',
        parts: Object.freeze([{ clue: 'age', ask: 'l’âge du petit' }, { clue: 'bols', ask: 'le nombre de bols' }, { clue: 'heure', ask: 'l’heure du départ' }]),
        opens: 'memoire-vesper', reward: Object.freeze({ charges: 1, notice: 'RÉSERVE D’INÈS OUVERTE · CLÉ MÉMOIRE · UNE CHARGE' })
      })
    }),
    keys: Object.freeze({
      'memoire-vesper': Object.freeze({ id: 'memoire-vesper', label: 'Clé mémoire « Vesper avant »', memory: 'vesper-avant',
        text: 'Une clé de stockage au ruban rose. Étiquette d’Inès : « Pour ceux qui voudront savoir comment c’était. »' })
    })
  })
});

// Souvenirs rejouables sur la table holographique : pas de dialogue radio, une courte scène lue ligne à ligne.
export const MEMORIES = Object.freeze({
  'vesper-avant': Object.freeze({
    id: 'vesper-avant', title: 'VESPER AVANT', stamp: 'SOUVENIR RECONSTITUÉ · ENCLAVE DES ÉPARS · COPIE D’INÈS VARGA',
    scene: 'skyline',
    lines: Object.freeze([
      'Une ville en néons roses et bleus, des fougères sur les toits. Le marché couvert est plein.',
      'Un enfant court entre les étals, un dessin à la main : « Papa répare le robot ».',
      'Des machines à quatre pattes portent des caisses. Personne ne les regarde : elles font partie de la ville.',
      'Un haut-parleur grésille : « Mise à jour du réseau, ce soir. Aucun service ne sera interrompu. »',
      'Les néons tremblent. Le dessin tombe. La fin de l’enregistrement est vide.'
    ]),
    footer: 'Il manque la fin : quelqu’un l’a effacée avant Inès.'
  })
});
export const enqueteFor = id => ENQUETES[id] || null;
