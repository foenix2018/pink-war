// Du fond pour les chapitres 9 à 16 : une fois la jonction faite, les deux héros ne se parlaient presque plus (relevé de l'audit narratif :
// « une fois les deux héros réunis, ajouter aussi les échanges entre eux, pas seulement avec leur sphère »). Ces répliques s'ajoutent
// APRÈS celles d'origine d'un même événement (jamais avant : des tests lisent la première) et avant les répliques de NOX à la radio.
//
// Règles tenues (docs/pink-wars/AUDIT_COHERENCE_DIALOGUES_2026-12-17.md) :
//  · GHJU observe, organise, pense aux gens ; LYLU improvise et esquive ce qui lui fait peur ; GAB-1 protège ; CAR-14 est rapide et moqueuse ;
//  · aucune parenté des sphères avant le chapitre 15 (la scène de la vidéo, clé « truth », n'est jamais étendue : ses répliques sont minutées) ;
//  · la première Résonance complète reste au chapitre 12, la confidence sur la berceuse n'est jamais prêtée à GHJU avant le 15 ;
//  · rien ne décide à la place du joueur : aucun objectif, aucun déclencheur, aucune durée ne change.
const S = Object.freeze({
  ghju: Object.freeze({ name: 'GHJU', color: '#ff79b6' }), lylu: Object.freeze({ name: 'LYLU', color: '#79caff' }),
  gaby: Object.freeze({ name: 'GAB-1', color: '#ff79b6' }), cara: Object.freeze({ name: 'CAR-14', color: '#79caff' }),
  voss: Object.freeze({ name: 'AEGIS · TONY', color: '#e7f2dc' }), civil: Object.freeze({ name: 'CIVIL DE VESPER', color: '#f3e0c3' })
});
const L = (who, text) => Object.freeze([who, text]);

export const STORY_DEPTH = Object.freeze({
  9: Object.freeze({
    core: [
      L('ghju', 'Tu tiens debout, tu parles, tu râles déjà. Pour l’instant, ça me suffit.'),
      L('lylu', 'Tu vérifies toujours que je tiens debout avant de parler de la mission. Ça te ressemble.'),
      L('cara', 'Quand vous aurez fini : le nœud de JANUS, lui, ne fait pas de pause sentimentale.')
    ],
    control: [
      L('lylu', 'Je tiens l’envoi des données. Toi, tu tiens la porte. On faisait déjà comme ça, non ?'),
      L('ghju', 'Pas tout le temps. Mais je me souviens de la méthode.'),
      L('gaby', 'Gardez la voix basse. Les relais écoutent encore.')
    ],
    liberation: [
      L('ghju', 'Les Jardins sont libres. Ça ne dit pas encore qui va les habiter.'),
      L('lylu', 'Les gens, ça vient après. D’abord on ouvre les portes.'),
      L('ghju', 'Ouvrir ne suffit pas. Il faut que quelqu’un reste pour les tenir.')
    ],
    extraction: [
      L('gaby', 'Vos deux signatures sont stables depuis la verrière. Je garde le relevé.'),
      L('cara', 'Et elles n’ont pas bougé depuis. Très impressionnant, pour un frère et une sœur qui se parlent par phrases courtes.')
    ],
    fin: [
      L('ghju', 'On rentre. Et tu me raconteras. Pas ce soir : mais tout.'),
      L('lylu', 'Promis. Une partie.'),
      L('ghju', 'Tout.'),
      L('lylu', '…D’accord. Tout.')
    ]
  }),
  10: Object.freeze({
    security: [
      L('ghju', 'Des chercheurs sont encore à l’intérieur. Si on passe en force, ils ne sortiront jamais. Par les couloirs de service.'),
      L('lylu', 'Les couloirs de service, c’est mon rayon. Les gardes, c’est le tien.'),
      L('ghju', 'Ces gardes ont un nom sur leur badge. Personne ne les a traînés ici : ils ont signé un contrat d’engagement.'),
      L('lylu', 'Ça rend le tir moins simple.'),
      L('ghju', 'Ça doit le rendre moins simple. Pas impossible.')
    ],
    kessler: [
      L('cara', 'Trois minutes avant le déploiement, il signait. Je note la différence entre « empêcher » et « autoriser ».'),
      L('gaby', 'Ne nous laissons pas attendrir : avoir eu peur un jour ne dispense pas du reste.')
    ],
    archives: [
      L('ghju', 'Des noms, des signatures, des dates. Ce n’est pas une preuve contre un homme : c’est la preuve d’un système.'),
      L('lylu', 'Ça n’empêche pas qu’il y ait un homme dedans.')
    ],
    capture: [
      L('gaby', 'Il a dit « notre ancien laboratoire ». Je ne sais pas ce que ça veut dire.'),
      L('cara', 'Moi non plus. Et ça me dérange plus que le confinement.')
    ],
    extraction: [
      L('lylu', 'Même s’il ne parle jamais, on a sa signature. C’est déjà un début de procès.'),
      L('ghju', 'Pas de procès pour l’instant. D’abord les gens qui sont encore dans ce bâtiment.')
    ],
    fin: [
      L('ghju', 'Ensemble, oui. Même quand tu râles.'),
      L('cara', 'Il râle très bien. C’est son talent.')
    ]
  }),
  11: Object.freeze({
    civils: [
      L('civil', 'Et si elle change d’avis, en chemin ?'),
      L('ghju', 'Alors la porte sera encore ouverte. Dites-le-lui.'),
      L('civil', '…Je le lui dirai.')
    ],
    barrage: [
      L('gaby', 'Le barrage coupe la vallée en deux. Ce qu’on ouvre ici sert à ceux d’en bas.'),
      L('cara', 'Des soldats du Directoire tiennent la crête. Des humains. Ils ont accepté de protéger ORDRE : le registre du poste ne porte aucune contrainte.'),
      L('lylu', 'Donc ils savent ce qu’ils défendent.'),
      L('ghju', 'Ils savent ce qu’on leur a offert. Ce n’est pas tout à fait la même chose.')
    ],
    'contre-attaque': [
      L('lylu', 'Des unités lourdes. Pas de panique : ça fait du bruit, c’est tout.'),
      L('cara', 'Ça fait aussi des trous dans les murs. Je te rappelle que tu as dit « c’est tout ».')
    ],
    extraction: [
      L('civil', 'Je ne pensais pas que quelqu’un ouvrirait vraiment.'),
      L('ghju', 'Vous avez fait le plus dur : vous avez décidé de partir.')
    ],
    fin: [
      L('lylu', 'Des familles qui choisissent, c’est mieux que des familles qu’on pousse.'),
      L('ghju', 'Et celles qui restent ?'),
      L('lylu', 'Elles savent que la porte existe. C’est déjà plus qu’hier.')
    ]
  }),
  12: Object.freeze({
    civils: [
      L('civil', 'Les petits ont peur du noir depuis que les lumières se sont éteintes.'),
      L('gaby', 'On va les rallumer. Je te le promets.')
    ],
    'gen-b': [
      L('lylu', 'Le suivant dans la foulée. Si je cours bien, j’aurai même l’air de savoir ce que je fais.'),
      L('ghju', 'Tu sais. Tu l’as toujours su.')
    ],
    assaut: [
      L('gaby', 'Je la sens dans le bouclier. Elle est dedans.'),
      L('cara', 'Et toi dans mes tirs. C’est… nouveau.')
    ],
    extraction: [
      L('ghju', 'Une famille à la fois. Pas de précipitation.'),
      L('civil', 'Vous êtes très calme.'),
      L('ghju', 'Pas du tout. Je fais semblant. Ça marche mieux que la panique.')
    ],
    evacuation: [
      L('lylu', 'Dernier départ. J’ai compté deux fois, ils sont tous là.'),
      L('gaby', 'Je compte aussi, de mon côté. Je ne perds personne.')
    ],
    fin: [
      L('lylu', 'Ce soir, on dort. Demain, on réfléchit à ce que tout ça veut dire.'),
      L('cara', 'Moi, je vais surtout y réfléchir toute la nuit.')
    ]
  }),
  13: Object.freeze({
    'bio-scan': [
      L('gaby', 'Je lis des signatures humaines. Beaucoup. Je ne dirai pas combien tant que je ne suis pas sûre.')
    ],
    research: [
      L('lylu', 'C’est un laboratoire, pas une prison. Du moins, c’est ce qu’ils écrivent.'),
      L('ghju', 'Les mots, ils savent les choisir. C’est ce qu’ils font de mieux.')
    ],
    quarantine: [
      L('ghju', 'Si on ouvre trop vite, on les met en danger. Si on attend, on les laisse. Je ne sais pas laquelle des deux est pire.'),
      L('cara', 'Aucune. C’est pour ça qu’on va vite, et bien.')
    ],
    verite: [
      L('lylu', '« Volontaires ». Ils ont écrit ça sur chaque dossier.'),
      L('ghju', 'Et ça ne veut rien dire.')
    ],
    evacuation: [
      L('gaby', 'Je compte les personnes. Chaque fois que j’arrive à un nombre, il augmente.')
    ],
    fin: [
      L('ghju', 'Si on se trompe de laboratoire, on ne se le pardonne pas.'),
      L('lylu', 'On ne s’est pas trompés. Cette fois.')
    ]
  }),
  14: Object.freeze({
    admin: [
      L('ghju', 'Des bureaux, des badges, des plans d’étage. Ce n’est pas un monstre qui a fait ça : c’est une administration.'),
      L('lylu', 'Les monstres, au moins, ne remplissent pas de formulaires.'),
      L('gaby', 'Je lis des contrats d’engagement du Directoire. Aucun n’est signé sous contrainte : primes, logements, rations. Des signatures libres.'),
      L('lylu', 'Libres. Donc responsables. C’est plus simple de haïr une machine.'),
      L('ghju', 'Plus simple, oui. Pas plus juste.')
    ],
    data: [
      L('gaby', 'Ces mémoires ne sont pas des fichiers. Ce sont des gens qui parlaient.')
    ],
    pink: [
      L('cara', 'Code PINK prêt. Il n’agit que sur ce nœud. Je préfère le dire avant, pour que personne n’attende un miracle.')
    ],
    transfer: [
      L('ghju', 'Des coordonnées. Quelqu’un les a mises là pour qu’on les trouve.'),
      L('lylu', 'Ou pour qu’ils les trouvent, eux. Ça arrive aussi.')
    ],
    fin: [
      L('ghju', 'Une tour de moins. Ça compte, même si ça ne se voit pas encore.')
    ]
  }),
  15: Object.freeze({
    lab: [
      L('ghju', 'Je ne reconnais pas le lieu. Je reconnais autre chose, et je ne sais pas encore quoi.')
    ],
    pods: [
      L('ghju', 'Mon nom. Sur une étiquette. Écrit comme on écrit un nom qu’on aime.'),
      L('lylu', 'Le mien aussi. Je ne me souviens pas d’être venu ici.')
    ],
    upload: [
      L('gaby', 'Tu l’as toujours, le fil rose. Je me demandais pourquoi je le regardais.'),
      L('cara', 'Et toi, mon bouton bleu. Au fond de ta poche. Je croyais que c’était une pièce de rechange.')
    ],
    purge: [
      L('lylu', 'On ferme tout derrière nous. Et s’il reste quelque chose, de l’autre côté de cette porte ?'),
      L('ghju', 'Alors ça y reste. Il a voulu que ce soit fermé.')
    ]
  }),
  16: Object.freeze({
    medical: [
      L('lylu', 'Je lis les dossiers. Je ne cherche pas à avoir raison. Je cherche une porte.'),
      L('cara', 'Ne la cherche pas là où elle n’est pas, s’il te plaît.')
    ],
    'memory-log': [
      L('lylu', 'J’ai gardé les messages du répondeur. Tous ceux qu’on a retrouvés.'),
      L('cara', 'J’étais comment ?'),
      L('lylu', 'Tu chantais faux. Tu ne t’arrêtais jamais.'),
      L('cara', 'Passe-le encore.')
    ],
    fin: [
      L('ghju', 'À la planque, on prend le temps. Un repas, une nuit entière, et on ne parle pas de mission.'),
      L('gaby', 'On parlera de ce qu’on voudra.'),
      L('cara', 'Moi, je parlerai de ta cuisine. Elle est atroce.'),
      L('ghju', 'Je m’en souviendrai.')
    ]
  })
});

export function depthLines(chapter, id) {
  const extra = STORY_DEPTH[chapter]?.[id];
  return extra ? extra.map(([who, text]) => ({ who, text, speaker: S[who] || { name: String(who).toUpperCase(), color: '#ffd3e4' } })) : [];
}
// Enveloppe comme withNoxRadio : les lignes d'origine d'abord, puis les échanges ajoutés. Une erreur laisse le texte d'origine intact.
export function withStoryDepth(chapter, base) {
  return (id, hero) => {
    const lines = base(id, hero);
    try {
      if (!Array.isArray(lines)) return lines;
      const extra = depthLines(chapter, id);
      return extra.length ? [...lines, ...extra] : lines;
    } catch { return lines; }
  };
}
