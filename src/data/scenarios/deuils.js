// Un deuil différent selon le proche disparu (avant : un seul texte pour toutes les pertes).
// Mis en file par family() dans engine/flow.js ; le prénom arrive par s.mem[clé].
const deuil = (id, txt, ch) => ({ id, cat: 'Deuil', forced: 1, w: 0, txt, ch });

export const DEUIL_PAR_LIEN = {
  mere: 'deuil_parent', pere: 'deuil_parent', conjoint: 'deuil_conjoint', partenaire: 'deuil_conjoint', enfant: 'deuil_enfant', petitenfant: 'deuil_enfant',
  fratrie: 'deuil_fratrie', ami: 'deuil_ami', grandparent: 'deuil_grandparent',
};

const enfantOuAdo = (s) => s.age < 25;
export const DEUILS = [
  // De 4 à 12 ans : un enfant ne vide pas d'armoire et ne noie pas son chagrin
  deuil('deuil_petit', (s) => (s.age < 7 ? 'On te dit que {deuil} est parti{deuil_accord} très loin. Tu demandes quand vous irez {deuil_pron} chercher.' : '{deuil} est mort{deuil_accord}. Les grands parlent bas et te servent des gâteaux. Toi, tu regardes sa chaise.'), [
    { t: 'Faire un dessin pour {deuil}', fx: { bonheur: 3, art: 1 }, r: 'On le pose à côté des fleurs. C’est le seul objet en couleurs de la pièce.' },
    { t: 'Dormir avec une photo', fx: { bonheur: 1 }, r: 'Le cadre laisse une marque sur ta joue. Personne ne te dit de le ranger.' },
    { t: 'Poser toutes tes questions', fx: { bonheur: 4, intel: 1, rel: { lien: 'parents', d: 6 } }, r: 'Les adultes n’ont pas toutes les réponses. Ils te serrent fort, et ça aide.' },
  ]),
  deuil('deuil_parent', (s) => (s.age < 18 ? '{deuil_parent} est mort{deuil_parent_e}. Des adultes te parlent doucement. Tu n’entends que le frigo.' : 'Il faut vider l’armoire de {deuil_parent}. Son odeur est encore dans les manteaux.'), [
    { t: 'Garder un vêtement', fx: { bonheur: 3 }, r: 'Trop grand, usé aux coudes. Tu le mets les jours difficiles.' },
    { t: 'Faire parler la famille toute la nuit', fx: { bonheur: 4, rel: { lien: 'fratrie', d: 8 } }, r: 'Des histoires que tu ne connaissais pas. Vous riez, et c’est bien.' },
    { t: 'Tenir bon devant les autres', fx: { bonheur: -5, sante: -2 }, r: 'Tu craques trois mois plus tard, dans un rayon de supermarché.' },
  ]),
  deuil('deuil_conjoint', 'Le côté de {deuil_conjoint}, dans le lit, reste froid. On te dit que le temps fait les choses. On ne te dit pas combien.', [
    { t: 'Dormir au milieu', fx: { bonheur: 2 }, r: 'La première nuit est la plus longue. La centième un peu moins.' },
    { t: 'Accepter chaque invitation', fx: { bonheur: 5, rel: { lien: 'ami', d: 6 } }, r: 'Tes amis se sont organisés en secret : un dîner par soir pendant un mois.' },
    { t: 'Te couper du monde', fx: { bonheur: -7, sante: -5 }, r: 'Les volets restent fermés jusqu’au printemps. Puis quelqu’un sonne.' },
  ]),
  deuil('deuil_enfant', 'Il n’existe pas de mot pour ce que tu es devenu{e}. {deuil_enfant} n’est plus là.', [
    { t: 'Rejoindre d’autres parents endeuillés', fx: { bonheur: 5, karma: 2 }, r: 'Ils ne disent pas « courage ». Ils disent le prénom. C’est la seule chose qui aide.' },
    { t: 'Créer quelque chose à son nom', fx: { bonheur: 6, karma: 8 }, r: 'Une bourse, un tournoi, un arbre. Son prénom continue d’être prononcé.' },
    { t: 'Ne plus jamais en parler', fx: { bonheur: -10, sante: -4 }, r: 'Sa chambre reste comme elle était. Toi aussi.' },
  ]),
  deuil('deuil_fratrie', 'Plus personne n’a partagé ta chambre, tes bêtises et tes secrets. {deuil_fratrie} est parti{deuil_fratrie_e} avec la moitié de ton enfance.', [
    { t: 'Raconter une bêtise à l’enterrement', fx: { bonheur: 4, charisme: 1 }, r: 'L’église entière rit. C’était exactement l’éloge qu’il fallait.' },
    { t: 'Retourner à la maison d’enfance', hide: enfantOuAdo, fx: { bonheur: 3 }, r: 'Les nouveaux propriétaires te laissent entrer. Vos tailles sont encore marquées sur la porte.' },
    { t: 'Penser à tout ce que vous n’avez pas dit', fx: { bonheur: -5 }, r: 'Tu écris la lettre quand même.' },
  ]),
  deuil('deuil_ami', 'Le numéro de {deuil_ami} est toujours dans ton répertoire. Tu as failli appeler pour lui raconter sa propre cérémonie.', [
    { t: 'Réunir toute la bande', fx: { bonheur: 5, rel: { lien: 'ami', d: 6 } }, r: 'Une chaise vide, un verre plein. Vous le faites chaque année, désormais.' },
    { t: 'Prendre soin de sa famille', fx: { karma: 8, bonheur: 2 }, r: 'Tu passes réparer un volet. Tu restes pour le dessert.' },
    { t: 'Noyer ton chagrin', hide: (s) => s.age < 18, fx: { sante: -6, bonheur: -3 }, r: 'Les soirées s’enchaînent. Le numéro est toujours là.' },
  ]),
  deuil('deuil_grandparent', 'On t’a donné la boîte à couture, ou à outils, de {deuil_grandparent}. Au fond, un vieux bonbon et une photo de toi.', [
    { t: 'Manger le bonbon', fx: { bonheur: 6 }, r: 'Il a un goût de 1980. Tu pleures en souriant.' },
    { t: 'Refaire sa recette', fx: { bonheur: 5 }, r: 'Il manque quelque chose. Tu appelles toute la famille : personne ne sait quoi.' },
    { t: 'Ranger la boîte', fx: { bonheur: -2 }, r: 'Tu la retrouveras au bon moment.' },
  ]),
  // En détention : pas d'enterrement libre. Le décor reste la prison (where), la nouvelle arrive par un surveillant.
  { ...deuil('deuil_prison', 'Un surveillant t’appelle au bureau. {deuil_prison} est mort{deuil_prison_e}. L’enterrement a lieu jeudi, sans toi.', [
    { t: 'Demander une permission de sortir', out: [
      { p: (s) => ((s.justice.peineTotale || 0) > 2 ? 0.2 : 0.45), fx: { bonheur: 3 }, r: 'Accordée. Menotté{e}, entre deux gendarmes, tu restes dix minutes au fond du cimetière. Assez pour dire au revoir.' },
      { p: 1, fx: { bonheur: -6 }, r: 'Refusée. Jeudi, à l’heure de la cérémonie, tu fixes le mur de ta cellule.' }] },
    { t: 'Écrire une lettre à lire à la cérémonie', fx: { bonheur: 2, rel: { lien: 'parents', d: 6 } }, r: 'Quelqu’un la lit à voix haute. On te raconte au parloir que personne n’a pu finir sans pleurer.' },
    { t: 'Ne rien montrer en promenade', fx: { bonheur: -5, reputation: 2 }, r: 'Ici, pleurer, c’est donner une prise. Tu pleures la nuit, sans bruit.' },
  ]), where: 'prison' },
];
