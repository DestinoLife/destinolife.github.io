// Chantier Crime et justice · étape 2 : questions de l'audience.
// Chaque réponse a un type : 'nier' (bon si le dossier est mince), 'expliquer' (reconnaître et donner le contexte :
// bon si les preuves sont là), 'procedure' (attaquer la procédure : ne marche qu'avec un bon avocat).
export const QUESTIONS = {
  stup: [
    ['Les enquêteurs ont trouvé 4 000 € en liquide chez vous. D’où vient cet argent ?', ['Des économies, des petits boulots au noir', 'nier'], ['Je reconnais : je vendais, parce que je n’avais rien d’autre', 'expliquer'], ['Mon avocat conteste les conditions de la perquisition', 'procedure']],
    ['Votre numéro apparaît 300 fois sur la ligne d’un point de deal. Vous l’expliquez comment ?', ['Je prête souvent mon téléphone', 'nier'], ['On m’a mis la pression dans le quartier, j’ai cédé', 'expliquer'], ['Ces écoutes n’ont jamais été autorisées par un juge', 'procedure']],
    ['Qui vous fournissait ?', ['Je ne sais pas de quoi vous parlez', 'nier'], ['Je ne peux pas donner de nom, j’ai une famille, mais je regrette', 'expliquer'], ['Mon client n’a pas à répondre à cette question', 'procedure']],
  ],
  vol: [
    ['Une caméra vous filme à deux rues des faits, à l’heure des faits. Que faisiez-vous là ?', ['Je rentrais chez moi, c’est mon quartier', 'nier'], ['J’étais là, oui. J’avais besoin d’argent, c’était stupide', 'expliquer'], ['Ces images ne permettent pas de vous identifier', 'procedure']],
    ['On a retrouvé l’objet volé chez vous. Comment est-il arrivé là ?', ['Je l’ai acheté à quelqu’un, je ne savais pas', 'nier'], ['C’est moi. Je veux rembourser la victime', 'expliquer'], ['La fouille a eu lieu sans témoin', 'procedure']],
    ['La victime dit avoir eu très peur. Vous avez quelque chose à lui dire ?', ['Ce n’était pas moi', 'nier'], ['Je suis désolé{e}. Je n’ai pas pensé à elle', 'expliquer'], ['Je laisse parler mon avocat', 'procedure']],
  ],
  violence: [
    ['Trois témoins vous désignent. Ils mentent tous ?', ['Ils se trompent, il faisait nuit', 'nier'], ['J’ai perdu le contrôle. Je ne cherche pas d’excuse', 'expliquer'], ['Les témoins ont été entendus ensemble, leurs récits se contaminent', 'procedure']],
    ['Pourquoi aviez-vous une arme sur vous ce soir-là ?', ['Je n’avais pas d’arme', 'nier'], ['J’avais peur, on m’avait menacé{e} la veille', 'expliquer'], ['L’arme n’a jamais été expertisée correctement', 'procedure']],
    ['Vous rendez-vous compte de ce que vous avez fait ?', ['Je n’ai rien fait', 'nier'], ['Oui. J’y pense chaque nuit depuis', 'expliquer'], ['Mon client conteste les faits', 'procedure']],
  ],
  fraude: [
    ['Des virements de votre société partent vers une société écran à Chypre. Pourquoi ?', ['Des prestations de conseil, tout est facturé', 'nier'], ['On m’a conseillé ce montage, j’aurais dû refuser', 'expliquer'], ['Ces relevés ont été obtenus sans commission rogatoire', 'procedure']],
    ['Vos associés disent que vous étiez au courant de tout. Vrai ?', ['Je signais ce qu’on me donnait', 'nier'], ['Je savais. J’ai laissé faire', 'expliquer'], ['Leurs déclarations sont intéressées, ils négocient leur peine', 'procedure']],
    ['Combien les victimes ont-elles perdu, selon vous ?', ['Il n’y a pas de victimes', 'nier'], ['Trop. Je veux mettre en place un remboursement', 'expliquer'], ['Le montant du préjudice n’est pas établi', 'procedure']],
  ],
  general: [
    ['Vous étiez où, la nuit des faits ?', ['Chez moi, seul{e}', 'nier'], ['J’étais sur place. Je vais tout vous expliquer', 'expliquer'], ['Mon avocat a des observations sur la garde à vue', 'procedure']],
    ['Pourquoi devrais-je croire que vous ne recommencerez pas ?', ['Parce que je n’ai jamais commencé', 'nier'], ['J’ai un projet, un travail qui m’attend, des gens qui comptent sur moi', 'expliquer'], ['Ce n’est pas la question posée au tribunal', 'procedure']],
    ['Avez-vous quelque chose à ajouter ?', ['Je suis innocent{e}', 'nier'], ['Je demande pardon', 'expliquer'], ['Je laisse le dernier mot à mon avocat', 'procedure']],
  ],
};

export const familleMotif = (m) => (/stup|trafic|importation|go-fast|deal/i.test(m) ? 'stup'
  : /meurtre|assassinat|homicide|violence|incendie|menaces|fourgon|braquage|main armée|enlèvement|rébellion|outrage/i.test(m) ? 'violence'
  : /blanchi|fraude|escroquerie|corruption|initié|intérêts|abus|électorale|arnaque|informatique|espionnage|dénigrement/i.test(m) ? 'fraude'
  : /vol|cambriol|voiture|recel|pickpocket|tag|dégradation/i.test(m) ? 'vol' : 'general');

// Ce que le tribunal a sous les yeux, selon les preuves du dossier
export const INDICES = [
  [65, ['Le procureur projette les images de vidéosurveillance. La salle se tait.', 'Le dossier fait trois classeurs : écoutes, filatures, analyses ADN.']],
  [40, ['Le dossier repose sur deux témoignages et quelques indices.', 'Les enquêteurs ont des éléments, mais rien d’irréfutable.']],
  [0, ['Le dossier est mince : surtout des soupçons.', 'Ton avocat te glisse : « Ils n’ont presque rien. Ne leur donne rien. »']],
];

// Qualité d'une réponse selon les preuves et l'avocat
export function qualite(type, pr, av) {
  if (type === 'nier') return pr < 40 ? 2 : pr <= 65 ? 0 : -2;
  if (type === 'expliquer') return pr < 40 ? -1 : pr <= 65 ? 1 : 2;
  return av === 'tenor' ? (pr <= 65 ? 2 : 1) : av === 'ami' ? 1 : -1;
}

export const AVOCATS = {
  ami: { fiable: 0.75, relaxe: 0.42, facteur: 0.5 },
  tenor: { fiable: 0.92, relaxe: 0.36, facteur: 0.6 },
  office: { fiable: 0.5, relaxe: 0.12, facteur: 0.95 },
};

export const REACTIONS = {
  2: ['{juge} hoche lentement la tête et prend une note.', 'Le procureur fronce les sourcils : ta réponse l’embarrasse.'],
  1: ['{juge} t’écoute sans t’interrompre.', 'Un assesseur relève la tête et te regarde vraiment.'],
  0: ['{juge} passe à la suite sans commentaire.', 'Ta réponse ne change pas grand-chose.'],
  '-1': ['{juge} soupire.', 'Ton avocat se tasse sur sa chaise.'],
  '-2': ['« Vous vous moquez du tribunal ? » La salle murmure.', 'Le procureur sourit : tu viens de lui offrir son réquisitoire.'],
};
