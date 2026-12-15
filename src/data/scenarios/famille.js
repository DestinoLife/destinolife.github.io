// Parents qui vieillissent, frères et sœurs, histoires de famille.
import { E, c, x, S, annee, parent, fratrie, salarie, loge } from './outils.js';

export const FAMILLE = [
  E('fam_perdu_voiture', 'Famille', [32, 72], '{Plien} a garé sa voiture sur un trottoir et ne sait plus comment rentrer. Il fait nuit.', [
    c('Prendre rendez-vous à la consultation mémoire', { p: 6, bonheur: -6, karma: 3 }, 'Le mot tombe doucement : Alzheimer. Au moins, vous savez.'),
    c('Mettre ça sur la fatigue', { bonheur: -2 }, 'Le mois suivant, c’est la plaque de cuisson qui reste allumée.'),
    c('En parler à toute la famille', { p: 3, rel: { lien: 'fratrie', d: 6 } }, 'Vous vous répartissez les visites sur un grand calendrier.'),
  ], { qui: parent(68) }),
  E('fam_ehpad', 'Famille', [35, 78], '{Plien} ne peut plus vivre seul{pe}. Il faut choisir, et personne ne veut dire le mot.', [
    c('Un établissement près de chez toi', { money: -4200, p: -3, bonheur: -5 }, 'La première visite est terrible. À la dixième, {pil} triche aux cartes.'),
    c('L’accueillir chez toi', { p: 18, sante: -6, bonheur: -3, karma: 8 }, 'Le salon devient une chambre. Vos soirées changent, en bien aussi.', { si: loge }),
    c('Des aides à domicile', { money: -2500, p: 8 }, 'Trois passages par jour. {Pil} garde son fauteuil et sa vue.'),
    c('Laisser les autres décider', { p: -12, karma: -4, bonheur: -4 }, 'On t’envoie l’adresse par message.'),
  ], { qui: parent(76) }),
  E('fam_aidant', 'Famille', [35, 70], 'Médicaments, papiers, courses, nuits coupées : deux ans que tu t’occupes de {plien}, sans un jour de pause.', [
    c('Demander un relais', { sante: 6, bonheur: 5 }, 'Une semaine de répit. Tu dors onze heures la première nuit.'),
    c('Continuer sans rien dire', { p: 8, sante: -9, bonheur: -8 }, 'C’est ton médecin qui finit par dire stop.'),
    c('Prendre un congé d’aidant', { p: 10, perf: -6, karma: 4 }, 'Trois mois moins payés, mais trois mois ensemble.', { si: (s) => salarie(s) && annee(s) >= 2017 }),
  ], { qui: parent(72) }),
  E('fam_conduite', 'Route', [38, 75], 'À {page} ans, {plien} conduit toujours. La voiture a de nouvelles bosses chaque semaine.', [
    c('Cacher les clés', { p: -14, karma: 1 }, 'Plainte pour vol. C’est toi que la police interroge.'),
    c('Proposer un test de conduite', { p: 2, karma: 2 }, 'Le moniteur descend blanc comme un linge. Les clés sont rendues sans un mot.'),
    c('Organiser un taxi pour le marché', { money: -400, p: 8 }, 'Le chauffeur devient un ami de la famille.'),
  ], { qui: parent(80) }),
  E('fam_chute', 'Santé', [35, 75], '{Plien} est resté{pe} dix heures par terre dans la salle de bains avant qu’un voisin n’entende.', [
    c('Installer une téléassistance', { money: -300, p: 5, karma: 2 }, '{Pil} râle contre le bracelet. Puis {pil} s’en sert.', { si: (s) => annee(s) >= 1985 }),
    c('Passer tous les soirs', { p: 14, bonheur: -3, forme: 1 }, 'Vous parlez plus en un mois qu’en dix ans.'),
    c('Refaire la salle de bains', { money: -3800, p: 8 }, 'Douche plate, barres, sol antidérapant. Plus jamais ça.'),
  ], { qui: parent(72) }),
  E('fam_test_adn', 'Famille', [25, 70], 'Un test ADN rapporté de l’étranger pour rire. Résultat : tu as un demi-frère, de trois ans ton aîné.', [
    c('Le contacter', { bonheur: 6, addRel: { lien: 'ami', genre: 'h', rel: 55 } }, 'Il a ton nez. Vous restez quatre heures dans un café.'),
    c('En parler d’abord à tes parents', { rel: { lien: 'parents', d: -8 }, karma: 2, bonheur: -2 }, 'Un long silence. Puis toute l’histoire, enfin.'),
    c('Jeter le résultat', { bonheur: -5 }, 'On ne jette pas une chose pareille. Elle revient la nuit.'),
  ], { si: (s) => parent(0)(s).length > 0, an: 2015, w: 0.6 }),
  E('fam_maison_enfance', 'Famille', [35, 80], 'La maison de ton enfance est à vendre. Sur la porte de la cuisine, il y a encore vos tailles au crayon.', [
    c('Démonter la porte et l’emporter', { bonheur: 8, comp: { manuel: 10 } }, 'L’agent immobilier ne dit rien. Il a fait pareil chez lui.'),
    c('Faire un dernier tour des pièces', { bonheur: 3 }, 'Dans ton souvenir, le jardin était immense. Il fait quarante mètres carrés.'),
    c('Ne pas y retourner', { bonheur: -3 }, 'Les nouveaux propriétaires repeignent en gris.'),
  ]),
  E('fam_gommettes', 'Famille', [35, 80], 'Vous videz l’appartement d’une vieille tante. {pnj} a collé une gommette rouge sur tout ce qui vaut quelque chose.', [
    c('Tirer au sort, pièce par pièce', { p: 6, karma: 2, bonheur: 2 }, 'Tu repars avec la soupière affreuse. Tu l’adores.'),
    c('Laisser les objets, garder les photos', { p: 10, karma: 5 }, '{pnj} décolle les gommettes une à une.'),
    c('Passer par le notaire', { money: -1500, p: -18 }, 'Tout est partagé, même les petites cuillères. Sauf les souvenirs.'),
  ], { qui: fratrie }),
  E('fam_brouille_tondeuse', 'Famille', [28, 78], 'Vous ne vous parlez plus depuis quatre ans, {pnj} et toi. Plus personne ne sait exactement pourquoi.', [
    x('Faire le premier pas', S('charisme', 0.4), [{ p: 28, bonheur: 9 }, '« C’était à cause de la tondeuse, non ? » Vous en pleurez de rire.'], [{ p: 4, bonheur: -3 }, 'Ça raccroche. Mais ça avait décroché.']),
    c('Attendre ses excuses', { bonheur: -4, p: -3 }, '{Pil} attend les tiennes.'),
  ], { qui: (s) => fratrie(s).filter((r) => r.rel < 50) }),
  E('fam_reveillon', 'Famille', [20, 85], 'Réveillon. Ton oncle lance le sujet politique à 20 h 12. Record battu.', [
    c('Répondre point par point', { charisme: 1, bonheur: -4, comp: { eloquence: 15 } }, 'Minuit passe sans que personne ne le remarque.'),
    c('Lancer un jeu de société', { bonheur: 5, karma: 1 }, 'La guerre continue. Mais autour d’un plateau.'),
    c('T’installer à la table des enfants', { bonheur: 8 }, 'Débat très sérieux sur les dinosaures. Enfin.'),
  ]),
  E('fam_parents_separation', 'Famille', [26, 60], 'Tes parents sont mariés depuis toujours. Ils t’annoncent qu’ils se séparent, en souriant.', [
    c('Les soutenir tous les deux', { rel: { lien: 'parents', d: 9 }, karma: 2 }, 'Ton père apprend à cuisiner, ta mère à voyager.'),
    c('Prendre le parti de ta mère', { rel: { lien: 'mere', d: 8 }, bonheur: -5 }, 'Les repas de famille se font désormais en deux services.'),
    c('Leur demander d’attendre', { rel: { lien: 'parents', d: -8 } }, '« On a déjà attendu trente ans. »'),
  ], { si: (s) => parent(58)(s).length === 2 }),
  E('fam_depannage_pc', 'Famille', [25, 65], '{Plien} t’appelle : « L’Internet a disparu. » C’est la quatrième fois cette semaine.', [
    c('Dépanner à distance', { p: 6, bonheur: -1, comp: { cyber: 8 } }, 'L’icône était dans la corbeille. Avec les photos de vacances.'),
    c('Aller lui apprendre, carnet en main', { p: 12, comp: { pedagogie: 15 } }, 'Tout est noté. Une semaine plus tard, {pil} t’envoie une blague. Volontairement.'),
    c('Laisser sonner', { p: -7 }, 'Un message de quatre minutes t’attend.'),
  ], { qui: parent(55, 88), an: 2000 }),
  E('fam_recette', 'Famille', [22, 70], '{Plien} est la seule personne à connaître la recette du dimanche. Rien n’est écrit. « On met à l’œil. »', [
    c('Passer un dimanche à tout noter', { p: 12, bonheur: 6, comp: { manuel: 10 } }, '« À l’œil », ça fait 240 grammes. Vous avez pesé.'),
    c('Enregistrer sa voix pendant qu’{pil} cuisine', { p: 8, bonheur: 5 }, 'La bande dure deux heures. On y parle surtout des voisins.'),
    c('« La prochaine fois »', { bonheur: -1 }, 'On dit toujours ça.'),
  ], { qui: parent(50) }),
  E('fam_derniere_mer', 'Famille', [35, 78], 'Les médecins parlent en semaines. {Plien} voudrait revoir la mer, une dernière fois.', [
    c('Tout organiser', { money: -900, p: 20, bonheur: 5, karma: 8 }, 'Le fauteuil s’enfonce dans le sable. Les pieds dans l’eau, {pil} rit.'),
    c('Amener la mer dans la chambre', { p: 8, bonheur: -2, karma: 3 }, 'Des coquillages, du sel, un enregistrement des vagues. {Pil} ferme les yeux et y est.'),
    c('Suivre l’avis des médecins', { p: -2, bonheur: -5 }, 'C’était raisonnable. Tu détestes ce mot, depuis.'),
  ], { qui: parent(74), w: 0.6 }),
  E('fam_confiance', 'Famille', [38, 78], '{Plien} te tend une feuille : « Si je ne peux plus parler, c’est toi qui diras ce que je veux. D’accord ? »', [
    c('Accepter d’être sa personne de confiance', { p: 14, karma: 4, bonheur: -2 }, 'Vous parlez de la fin, puis du repas de midi.'),
    c('Dire que c’est trop lourd', { p: -4, karma: 1 }, '« Je comprends. Je demanderai à quelqu’un d’autre. »'),
    c('Changer de sujet', { p: -6, bonheur: -3 }, 'La feuille reste pliée sur le buffet.'),
  ], { qui: parent(68), an: 2005 }),
  E('fam_alibi', 'Famille', [22, 70], '{pnj} est en garde à vue et te demande de confirmer un mensonge : « Dis que j’étais chez toi hier soir. »', [
    c('Refuser de mentir, payer l’avocat', { money: -1500, p: 4, karma: 5 }, 'Une semaine de rancune. Puis un merci.'),
    x('Mentir', 0.5, [{ p: 15, karma: -6 }, 'Les policiers notent. Personne ne vérifie.'], [{ casier: 'Faux témoignage', p: 5, bonheur: -8 }, 'Un voisin t’a vu{e} ailleurs. Te voilà convoqué{e} aussi.'], { h: 'Illégal' }),
    c('Raccrocher', { p: -20, bonheur: -4 }, 'Le silence après la tonalité est très long.'),
  ], { qui: fratrie }),
  E('fam_addiction', 'Famille', [24, 68], '{pnj} a encore vendu quelque chose qui t’appartenait. « Demain j’arrête, je te jure. »', [
    c('L’accompagner en centre de soins', { p: 12, bonheur: -3, karma: 6 }, 'La première rechute arrive. La première année sans aussi, plus tard.'),
    c('Ne plus prêter, mais rester là', { p: 4, karma: 3 }, 'Tu apprends à dire non sans fermer la porte.'),
    c('Couper les ponts', { p: -25, bonheur: -6 }, 'Tu dors mieux. Et tu guettes les sirènes.'),
  ], { qui: fratrie, w: 0.7 }),
  E('fam_camping_car', 'Famille', [18, 48], '{Plien} part faire le tour d’Europe en camping-car et te confie la maison, le courrier et onze plantes.', [
    c('Dire oui à tout', { p: 8, bonheur: 4 }, 'Neuf plantes sur onze survivent. Tu en rachètes deux.'),
    c('Sous-louer en douce', { money: 900, p: -10, karma: -4 }, 'Le voisin raconte tout dès le retour.', { h: 'Risque de dispute' }),
    c('Partir avec', { bonheur: 9, p: 12 }, 'Six mètres carrés à trois. Une aventure humaine.'),
  ], { qui: parent(50, 75) }),
  E('fam_valise_grenier', 'Famille', [25, 80], 'Au grenier, une valise : des lettres, un uniforme, les photos d’un homme que personne ne sait nommer.', [
    c('Mener l’enquête aux archives', { intel: 5, bonheur: 5 }, 'C’était ton arrière-grand-oncle. Il avait caché trois familles pendant la guerre.'),
    x('Faire expertiser', 0.25, [{ money: 2400, bonheur: 4 }, 'Un musée rachète l’uniforme. Tu gardes les lettres.'], [{ bonheur: 1 }, 'Valeur marchande : nulle. Valeur tout court : immense.']),
    c('Refermer la valise', { bonheur: -1 }, 'Chaque famille a ses fantômes.'),
  ]),
  E('fam_cousinade', 'Famille', [25, 85], 'Cousinade géante : 84 personnes, des badges avec des prénoms, et un arbre de six mètres accroché au mur.', [
    c('Y aller et parler à tout le monde', { bonheur: 8, charisme: 2 }, 'Tu découvres un cousin boulanger, une cousine pilote et un sosie.'),
    c('Rester près du buffet', { bonheur: 3 }, 'C’est là que se disent les vraies choses.'),
    c('Trouver une excuse', { bonheur: -1 }, 'Les photos arrivent toute la semaine. Ils étaient 83.'),
  ]),
  E('fam_prenom_oublie', 'Famille', [38, 78], '{Plien} te regarde gentiment et demande : « Vous êtes de la famille ? »', [
    c('« Oui. On regarde des photos ? »', { p: 10, bonheur: -4, karma: 4 }, 'Sur l’une d’elles, son doigt se pose : « Ça, c’est mon enfant. » C’est toi.'),
    c('Corriger et insister', { p: -4, bonheur: -8 }, '{Pil} s’agite, perdu{pe}. Vous pleurez tous les deux.'),
    c('Mettre sa chanson préférée', { p: 12, bonheur: 3 }, '{Pil} connaît toutes les paroles. Toutes.'),
  ], { qui: parent(78) }),
  E('fam_tuteur', 'Famille', [24, 48], '{pnj} te demande si tu t’occuperais de ses enfants « au cas où il arriverait quelque chose ».', [
    c('Accepter', { p: 16, karma: 5 }, 'Vous signez, puis vous trinquez en espérant que ça ne serve jamais.'),
    c('Demander à y réfléchir', { p: -2 }, 'C’est honnête. {pnj} le reconnaît.'),
    c('Refuser', { p: -12 }, '« Au moins, c’est clair. »'),
  ], { qui: (s) => fratrie(s).filter((r) => r.age >= 24 && r.age <= 50) }),
  E('fam_inconnue_obseques', 'Deuil', [30, 85], 'Aux obsèques d’un oncle, une femme pleure au premier rang. Personne ne la connaît.', [
    c('Aller lui parler', { karma: 4, bonheur: 2 }, 'Trente ans d’une autre vie. Elle te montre une photo de lui, hilare.'),
    c('Prévenir ta tante', { bonheur: -4 }, 'Le café d’après est le plus tendu de l’histoire familiale.'),
    c('Faire comme si de rien n’était', { karma: 1 }, 'En partant, elle te remercie d’un signe de tête.'),
  ]),
  E('fam_pere_retrouve', 'Famille', [20, 60], 'Un homme t’écrit. Il dit être ton père. Les dates collent, et il a joint une photo de toi bébé.', [
    c('Accepter un café', { bonheur: 4, karma: 2 }, 'Il n’a pas d’excuse. Il le dit lui-même. Vous verrez.'),
    c('Lui répondre tout ce que tu as sur le cœur', { bonheur: 7 }, 'Huit pages. Il les mérite toutes.'),
    c('Ne pas répondre', { bonheur: -2 }, 'C’est aussi une réponse.'),
  ], { si: (s) => !!s.flags.pere_absent }),
  E('fam_langue', 'Racines', [20, 70], 'Au mariage d’un cousin, tu réalises que tu ne comprends plus la langue de tes grands-parents.', [
    c('Prendre des cours du soir', { money: -250, intel: 5, bonheur: 5 }, 'Ton accent est catastrophique. Ta famille pleure de joie.'),
    c('Ne plus parler français avec {plien} le dimanche', { p: 14, intel: 3 }, 'Au début, tu dis surtout « oui » et « sel ».'),
    c('Sourire et hocher la tête', { bonheur: -3 }, 'Tu viens peut-être d’accepter de chanter.'),
  ], { qui: parent(0), si: (s) => s.id.origine !== 'france' }),
  E('fam_nom', 'Famille', [25, 65], 'On peut désormais changer de nom sur simple demande en mairie. Tu repenses à celui que tu portes, et à l’autre.', [
    c('Ajouter le nom de ta mère', { bonheur: 6, rel: { lien: 'mere', d: 12 } }, 'Elle relit trois fois ta nouvelle carte d’identité.'),
    c('Garder le tien tel quel', { bonheur: 2 }, 'On l’écorche depuis toujours. C’est le tien.'),
  ], { an: 2022 }),
  E('fam_repas_dimanche', 'Famille', [24, 60], '{Plien} t’attend tous les dimanches midi. Tous. Cette semaine, tu avais prévu de ne rien faire du tout.', [
    c('Y aller quand même', { p: 7, bonheur: 1 }, 'Poulet, purée, sieste dans le canapé. Tu as de nouveau dix ans.'),
    c('Inverser : l’inviter chez toi', { p: 10, bonheur: 3, money: -45 }, '{Pil} critique la cuisson et repart avec les restes.', { si: loge }),
    c('Dire la vérité : tu es épuisé{e}', { p: 2, sante: 3 }, 'Une heure plus tard, une barquette de purée t’attend sur le palier.'),
  ], { qui: parent(50) }),
  E('fam_photo_famille', 'Famille', [25, 75], 'Pour la photo de famille, {pnj} veut que tout le monde porte du beige. Tout le monde.', [
    c('Porter du beige', { p: 5, bonheur: 1 }, 'On dirait une secte. Une secte très unie.'),
    c('Venir en chemise à perroquets', { p: -4, bonheur: 7 }, 'C’est la seule photo que tout le monde a gardée.'),
    c('Prendre la photo toi-même', { p: 3 }, 'Solution élégante. On te cherche encore sur le cliché.'),
  ], { qui: fratrie }),
];
