// Argent, arnaques, administration et consommation.
import { E, c, x, S, annee, loge, salarie, ami, fratrie, locataire, proprio, voiture, conj, st } from './outils.js';

const fauche = (s) => s.money < 1500;
const aise = (s) => s.money > 15000;

export const ARGENT = [
  E('arg_faux_rib', 'Argent', [28, 85], 'Ton artisan t’envoie un mail : « Nouveau RIB, merci de régler là-dessus. » Le ton est un peu bizarre.', [
    c('L’appeler avant de payer', { intel: 3, bonheur: 2 }, '« Quel mail ? » Sa messagerie était piratée. Tu viens d’éviter le pire.'),
    c('Payer les 2 600 €', { money: -2600, bonheur: -9 }, 'L’argent est déjà à l’autre bout du monde. La banque ne remboursera rien.'),
  ], { an: 2012, si: loge }),
  E('arg_cpf', 'Argent', [20, 62], '« Bonjour, votre compte formation expire ce soir ! » La voix est pressée et connaît ton prénom.', [
    c('Raccrocher et signaler', { intel: 1, karma: 1 }, 'Tes droits n’expirent pas. Les siens, peut-être.'),
    c('Donner le code reçu par SMS', { bonheur: -6 }, 'Tu es désormais inscrit{e} à une formation de sophrologie équine. À 1 900 €. Tes droits ont fondu.'),
    c('Le faire parler vingt minutes', { bonheur: 5, charisme: 1 }, 'Il finit par te raconter sa journée. Elle était pire que la tienne.'),
  ], { an: 2019, finAn: 2035 }),
  E('arg_trop_percu', 'Administration', [22, 70], 'Un courrier : on t’a versé trop d’allocations pendant deux ans. Il faut rendre 2 300 €. Tu n’avais rien demandé.', [
    x('Contester avec une association', 0.5, [{ bonheur: 6, comp: { droit: 20 } }, 'L’erreur venait d’eux. Dette annulée.'], [{ money: -1100, bonheur: -3 }, 'La moitié est effacée. C’est déjà ça.']),
    c('Tout rembourser', { money: -2300, bonheur: -5 }, 'Le dossier est clos. Le frigo aussi.'),
    c('Demander un étalement', { money: -600, bonheur: -3 }, '50 € par mois, longtemps.'),
  ], { si: (s) => !aise(s) }),
  E('arg_loterie_bureau', 'Argent', [20, 66], 'Tes collègues jouent au loto ensemble chaque semaine. Cette fois, tu as oublié de mettre tes 2 €. Ils ont gagné.', [
    c('Les féliciter pour de vrai', { karma: 6, bonheur: -2 }, 'Ils t’offrent une part. Petite, mais de bon cœur.'),
    x('Réclamer ta part', 0.3, [{ money: 1800, reputation: -5 }, 'Tu as tes 1 800 €. Tu déjeunes seul{e}, maintenant.'], [{ reputation: -5, bonheur: -5 }, '« Tu n’avais pas joué. » Le silence dure jusqu’à Noël.']),
    c('Jouer double la semaine suivante', { money: -10 }, 'Zéro bon numéro. Même pas le complémentaire.'),
  ], { si: salarie }),
  E('arg_brocante', 'Argent', [16, 85], 'Vide-grenier. Pour 5 €, une croûte affreuse dans un très beau cadre. Au dos, une signature à moitié effacée.', [
    x('Acheter et faire expertiser', 0.12, [{ money: 4200, bonheur: 12 }, 'Un petit maître breton. L’expert retire ses lunettes, les remet, les retire.'], [{ bonheur: 2 }, 'La croûte est bien une croûte. Elle te regarde depuis l’entrée.'], { cout: 5 }),
    c('Prévenir la vendeuse', { karma: 6, bonheur: 3 }, 'Elle la fait estimer, et t’invite au restaurant avec le résultat.'),
    c('Garder le cadre, jeter la toile', { money: -5, bonheur: 1 }, 'Magnifique cadre. On te posera la question toute ta vie.'),
  ]),
  E('arg_abonnements', 'Argent', [20, 80], 'Tu ouvres enfin ton relevé de compte : onze abonnements, dont une salle de sport où tu es allé{e} deux fois.', [
    c('Tout résilier un dimanche', { money: 420, bonheur: 4, comp: { compta: 10 } }, 'Neuf heures de « Êtes-vous vraiment sûr de vouloir nous quitter ? ».'),
    c('Garder la salle : cette fois, c’est la bonne', { forme: 2, money: -360 }, 'Troisième visite. Record battu.'),
    c('Refermer le relevé', { money: -420 }, 'Ce que tu ne vois pas n’existe pas. Sauf le 5 du mois.'),
  ], { an: 2014, si: (s) => !s.chezParents }),
  E('arg_fin_de_mois', 'Argent', [20, 80], 'Le 19 du mois, il reste 11 € sur ton compte. Douze jours à tenir.', [
    c('Pousser la porte de l’aide alimentaire', { bonheur: 2, karma: 2, sante: 2 }, 'Personne ne te demande de te justifier. On te demande si tu aimes les poireaux.'),
    c('Pâtes, riz, pâtes', { sante: -4, bonheur: -4 }, 'Tu connais désormais 23 façons de préparer les pâtes.'),
    c('Vendre ta vieille guitare', { money: 140, bonheur: -5 }, 'L’acheteur en joue devant toi. Très bien. C’est pire.'),
  ], { si: (s) => fauche(s) && !s.chezParents, multi: 1 }),
  E('arg_huissier_erreur', 'Administration', [24, 80], 'Un huissier sonne pour une dette de 7 400 €. Ce n’est pas la tienne : même nom, même prénom, même jour de naissance.', [
    c('Garder ton calme et fournir les preuves', { charisme: 2, bonheur: -3, comp: { droit: 15 } }, 'Trois mois de courriers pour prouver que tu es toi.'),
    c('Retrouver ton homonyme', { bonheur: 5, karma: 2 }, 'Il est prof de judo et désolé. Vous comparez vos signatures devant une bière.'),
    c('Claquer la porte', { bonheur: -6, money: -500 }, 'Ton compte est bloqué huit jours « à titre conservatoire ».'),
  ], { w: 0.7 }),
  E('arg_placement_vert', 'Banque', [28, 80], 'Ta conseillère bancaire te propose un placement « 100 % responsable ». La brochure montre une éolienne et un bébé.', [
    c('Lire les petites lignes', { intel: 3, comp: { invest: 25 } }, 'Page 34 : pétrole, 22 %. Tu lui montres. Elle rougit.'),
    x('Signer', 0.55, [{ money: 700 }, 'Rendement honnête. Et l’éolienne existe vraiment.'], [{ money: -500, bonheur: -2 }, 'Les frais ont mangé les gains. Et un peu plus.'], { si: (s) => s.money >= 3000 }),
    c('Tout garder sous la main', { bonheur: 1 }, 'L’inflation te remercie.'),
  ], { an: 2010, si: aise }),
  E('arg_jeu_grattage', 'Argent', [18, 85], 'Devant toi au tabac, une vieille dame oublie son ticket à gratter sur le comptoir. Il est gagnant : 500 €.', [
    c('Courir derrière elle', { karma: 8, bonheur: 6 }, 'Elle te met 50 € dans la main et te fait la bise.'),
    c('Encaisser', { money: 500, karma: -9, bonheur: -3 }, 'Le buraliste a tout vu. Tu changes de tabac.'),
    c('Le laisser au buraliste', { karma: 3 }, '« Elle passe tous les matins. » Il le range dans le tiroir.'),
  ]),
  E('arg_don_association', 'Argent', [25, 88], 'Dans la rue, une jeune femme en gilet coloré : « Vous avez deux minutes pour les océans ? »', [
    c('T’engager à 10 € par mois', { money: -120, karma: 4, bonheur: 2 }, 'Tu reçois un autocollant de baleine et une vraie fierté.'),
    c('Courir en mimant un appel', { bonheur: -1 }, 'Ton téléphone sonne pour de vrai au même moment.'),
    c('Discuter une heure', { intel: 3, charisme: 2 }, 'Elle finit sa thèse sur le plancton. C’est passionnant, le plancton.'),
  ], { an: 1995 }),
  E('arg_erreur_banque', 'Banque', [20, 85], 'Ce matin, ta banque t’a crédité de 12 000 €. Tu n’attends rien de personne.', [
    c('Prévenir la banque', { karma: 5, bonheur: 2 }, '« Vous êtes le premier appel honnête de l’année. » Frais offerts pendant un an.'),
    x('Tout placer et rendre le capital plus tard', 0.4, [{ money: 260, karma: -2 }, 'Ils mettent quatre mois à s’en rendre compte. Tu rends les 12 000 €, pas les intérêts.'], [{ money: -400, bonheur: -5 }, 'Repris le lendemain, avec frais de découvert. Tu avais déjà commandé le canapé.']),
    c('Faire comme si tu n’avais rien vu', { bonheur: -3 }, 'Tu ne dors plus. L’argent repart au bout de neuf jours.'),
  ], { w: 0.6 }),
  E('arg_lunettes', 'Santé', [40, 62], 'Tu tends le menu de plus en plus loin. Ton bras n’est plus assez long.', [
    c('Aller chez l’ophtalmo', { money: -180, sante: 2, bonheur: 2 }, 'Neuf mois d’attente pour un rendez-vous. Puis le monde redevient net. Et tu vois tes rides.'),
    c('Lunettes de supermarché', { money: -8 }, 'Tu en as six paires. Aucune n’est jamais là où tu es.'),
    c('Commander toujours le plat du jour', { bonheur: 3 }, 'Tu découvres que tu aimes les rognons.'),
  ]),
  E('arg_caddie', 'Vie', [20, 85], 'À la caisse, la dame devant toi retire un article après l’autre. Elle recompte ses pièces. Il reste le lait.', [
    c('Payer la différence, l’air de rien', { money: -14, karma: 7, bonheur: 5 }, '« Vous aviez fait tomber ça. » Elle n’est pas dupe. Elle sourit.'),
    c('Dire à la caissière d’ajouter le lait au tien', { money: -2, karma: 4, bonheur: 3 }, 'La file entière regarde ses chaussures, puis quelqu’un paie les yaourts.'),
    c('Regarder ailleurs', { karma: -2, bonheur: -3 }, 'Le lait reste sur le tapis.'),
  ]),
  E('arg_preavis', 'Logement', [20, 75], 'Ton ancien propriétaire refuse de rendre la caution : « Trou de punaise dans le mur du salon. »', [
    x('Saisir le conciliateur de justice', 0.7, [{ money: 700, comp: { droit: 15 } }, 'Gratuit, rapide, efficace. Il rend tout, en bougonnant.'], [{ money: 300, bonheur: -2 }, 'Vous coupez la poire en deux. La punaise coûtait cher.']),
    c('Abandonner', { bonheur: -4 }, 'Une punaise à 700 €. Tu aurais pu l’encadrer.'),
    c('Lui envoyer une boîte de punaises', { bonheur: 5, karma: -1 }, 'En recommandé. Il signe l’accusé de réception.'),
  ], { si: locataire }),
  E('arg_taxe_fonciere', 'Administration', [30, 88], 'Ta taxe foncière a pris 34 % en un an. La mairie parle de « dynamique territoriale ».', [
    c('Vérifier le calcul', { money: 380, comp: { compta: 15 } }, 'Ils te comptaient une piscine. C’était un bac à sable.', { si: (s) => st(s, 'intel') >= 45 }),
    c('Payer', { money: -520, bonheur: -2 }, 'Le rond-point, au moins, est très fleuri.'),
    c('Aller au conseil municipal', { charisme: 2, bonheur: 1, comp: { eloquence: 15 } }, 'Tu n’obtiens rien. Mais le maire connaît ton nom.'),
  ], { si: proprio }),
  E('arg_credit_conso', 'Banque', [20, 70], '« Votre réserve d’argent de 3 000 € est disponible ! » La carte est déjà dans l’enveloppe, dorée, avec ton nom.', [
    c('La couper en deux', { karma: 1, comp: { risque: 15 } }, 'Taux réel : 20,9 %. Les morceaux finissent au recyclage.'),
    c('T’offrir des vacances', { money: -900, bonheur: 8 }, 'Le soleil a duré dix jours. Les mensualités, trois ans.'),
  ], { an: 1985, finAn: 2030, si: (s) => !aise(s) }),
  E('arg_ami_affaire', 'Amitié', [24, 65], '{pnj} a un plan : revendre des montres connectées achetées par palettes. « Aucun risque. »', [
    x('Mettre 1 000 €', 0.35, [{ money: 2400, p: 8 }, 'Tout part en dix jours. Vous fêtez ça avec modération. Presque.'], [{ p: -4, bonheur: -3 }, 'Les montres affichent toutes 88:88. Tu en as 140 dans ta cave.'], { cout: 1000 }),
    c('Aider sans investir', { p: 6, comp: { marketing: 20 } }, 'Tu fais les photos. Elles sont mieux que les montres.'),
    c('Refuser', { p: -3 }, '« Tu regretteras. » Six mois plus tard : non.'),
  ], { qui: ami, an: 2015 }),
  E('arg_mot_de_passe', 'Argent', [20, 88], '« Colis bloqué : réglez 1,99 € de frais. » Tu attends justement un colis.', [
    c('Cliquer et payer', { money: -640, bonheur: -7 }, '1,99 €, puis 640 € de chaussures expédiées à l’étranger.'),
    c('Aller voir sur le vrai site', { intel: 2 }, 'Ton colis est chez le voisin. Depuis mardi.'),
    c('Prévenir toute la famille', { karma: 3, rel: { lien: 'parents', d: 3 } }, '« Trop tard », répond la moitié d’entre eux.'),
  ], { an: 2016 }),
  E('arg_prime_ecolo', 'Argent', [28, 80], 'On sonne : « Panneaux solaires à un euro, offre du gouvernement, il faut signer aujourd’hui. »', [
    c('Signer', { money: -4800, bonheur: -8 }, 'Le crédit est bien réel. Les panneaux regardent le nord.'),
    c('Demander un délai de réflexion', { intel: 2 }, 'Le vendeur s’évapore aussitôt. Réponse trouvée.'),
    c('Appeler l’espace conseil de la ville', { intel: 2, money: -1500, bonheur: 4 }, 'Vraies aides, vrai artisan, vraie baisse de facture.'),
  ], { an: 2010, si: proprio }),
  E('arg_permis_points', 'Route', [20, 80], 'Plus que deux points sur ton permis. Le stage de récupération dure deux jours, dans un hôtel près du périphérique.', [
    c('Faire le stage', { money: -230, karma: 1 }, 'Un père y raconte l’accident de sa fille. Plus personne ne regarde son téléphone.'),
    x('Continuer sans rien faire', 0.5, [{ bonheur: -2 }, 'Un an à rouler comme un escargot. Et les points reviennent.'], [{ money: -600, bonheur: -8, perf: -6 }, 'Feu orange très mûr. Permis invalidé, tout est à repasser.']),
  ], { si: (s) => voiture(s), an: 1992 }),
  E('arg_frere_pret', 'Famille', [28, 78], '{pnj} rembourse enfin les 400 € empruntés il y a onze ans. Avec les intérêts : une boîte de chocolats.', [
    c('Accepter', { money: 400, p: 6, bonheur: 4 }, 'Vous mangez les intérêts ensemble.'),
    c('Lui dire de garder l’argent', { p: 12, karma: 4 }, 'Vous vous disputez dix minutes pour savoir qui ne veut pas des 400 €.'),
  ], { qui: fratrie }),
  E('arg_achat_impulsif', 'Argent', [22, 80], 'Il est 2 heures du matin. Tu viens d’acheter un kayak. Tu habites à 400 km du premier lac.', [
    c('L’assumer', { money: -450, bonheur: 6, forme: 4 }, 'Tu découvres les rivières, les gens des rivières, et un bronzage étrange.'),
    c('Le renvoyer avant qu’il n’arrive', { bonheur: -1 }, 'Annuler un kayak : une aventure que tu ne recommandes pas.'),
    c('En faire une étagère', { money: -450, bonheur: 5, art: 2 }, 'Tout le monde te demande où tu l’as trouvée.'),
  ], { an: 2008 }),
  E('arg_cagnotte', 'Vie', [22, 75], 'La maison d’un collègue a brûlé. Quelqu’un doit lancer une cagnotte. Tout le monde attend que ce soit quelqu’un d’autre.', [
    c('La lancer', { money: -100, karma: 8, reputation: 4, comp: { leadership: 15 } }, '6 200 € en trois jours. Il n’arrive pas à parler au téléphone.'),
    c('Donner des meubles', { karma: 6, bonheur: 3 }, 'Ton vieux canapé commence une deuxième vie.'),
    c('Attendre', { karma: -1 }, 'Quelqu’un d’autre le fait. Ouf. Et un peu honte.'),
  ], { si: salarie }),
  E('arg_testament_ami', 'Argent', [45, 88], 'Un voisin sans famille, à qui tu portais le pain chaque matin, t’a couché{e} sur son testament.', [
    c('Accepter', { money: 6500, bonheur: 4 }, 'Avec l’argent, un mot : « Pour les croissants du dimanche. »'),
    c('Tout donner à l’école du quartier', { karma: 12, bonheur: 8 }, 'La bibliothèque porte son nom. Les enfants le prononcent mal.'),
  ], { w: 0.5, si: (s) => st(s, 'karma') >= 55 }),
  E('arg_dentiste', 'Santé', [25, 85], 'Devis du dentiste : 2 900 €. Tu relis. Ce n’est pas une erreur de virgule.', [
    c('Payer', { money: -2900, sante: 5, bonheur: 2 }, 'Tu remords dans une pomme. C’était ton rêve.'),
    c('Passer par l’école dentaire', { money: -700, sante: 4 }, 'Quatre étudiants et une prof penchés sur ta molaire. Ils applaudissent à la fin.'),
    c('Mâcher de l’autre côté', { sante: -6, bonheur: -3 }, 'Pendant deux ans. Puis il n’y a plus d’autre côté.'),
  ]),
  E('arg_budget_couple_bebe', 'Argent', [24, 45], 'Vous refaites les comptes avec {pnj} : en supprimant le superflu, il reste 60 € par semaine. Le superflu, c’est vous.', [
    c('Tenir un an et épargner', { money: 1400, bonheur: -5, p: 5, comp: { compta: 20 } }, 'Le tableau sur le frigo devient une fierté.'),
    c('Garder un restaurant par mois', { money: 500, p: 8, bonheur: 3 }, 'La ligne la plus importante du budget.'),
    c('Déchirer la feuille', { bonheur: 4, money: -300 }, 'On vit une fois. La banque, elle, appelle deux fois.'),
  ], { qui: conj }),
  E('arg_vieux_billets', 'Argent', [30, 85], 'Dans un livre de ta grand-mère, douze gros billets en francs. Plus échangeables depuis longtemps.', [
    c('Les encadrer', { bonheur: 5 }, 'Ils valent désormais plus cher au mur qu’à la banque.'),
    x('Les proposer à un collectionneur', 0.4, [{ money: 340 }, 'Deux étaient rares. Merci mamie.'], [{ bonheur: 1 }, '« Très courants, hélas. » Tu les remets dans le livre.']),
  ], { si: (s) => annee(s) >= 2012 }),
];
