// Vie au travail : bureau, chantier, caisse, hôpital, école… et les périodes sans emploi.
import { E, c, x, S, annee, job, catJob, salarie, bureau, sansJob, enf, st, entreprise } from './outils.js';

const ancien = (n) => (s) => salarie(s) && (s.carriere.annees ?? 0) >= n;
const soin = job('aide_soignant', 'infirmier', 'medecin');

export const TRAVAIL = [
  // ---------- Tous les salariés ----------
  E('tra_entretien', 'Travail', [20, 64], 'Entretien annuel. Ta responsable lit ta fiche en découvrant visiblement ton nom de famille.', [
    x('Demander une augmentation', S('charisme', 0.2), [{ salMult: 0.04, bonheur: 6, comp: { negociation: 20 } }, '+4 %. Elle a noté « fait preuve d’audace ».'], [{ bonheur: -3, comp: { negociation: 10 } }, '« Le contexte est compliqué. » Le contexte l’est depuis 2008.']),
    c('Demander une formation', { comp: { management: 25 }, perf: 4 }, 'Trois jours dans un hôtel avec moquette. Tu apprends vraiment quelque chose.'),
    c('Dire que tout va bien', { perf: 2 }, 'Douze minutes, tout compris.'),
  ], { si: entreprise, multi: 1, w: 0.8 }),
  E('tra_salaires', 'Travail', [22, 63], 'Un tableau traîne dans l’imprimante : tous les salaires du service. Ton collègue, même poste, gagne 340 € de plus.', [
    x('Aller voir la direction avec des arguments', S('charisme', 0.3), [{ salMult: 0.06, bonheur: 6 }, 'Rattrapage en deux mois. « Une erreur historique. »'], [{ perf: -5, bonheur: -6 }, '« Comment avez-vous eu ce document ? » Mauvaise question, mauvaise réunion.']),
    c('Le montrer à toute l’équipe', { reputation: 6, perf: -8, karma: 2 }, 'Le lendemain, la machine à café ressemble à une assemblée générale.'),
    c('Remettre la feuille', { bonheur: -5 }, 'Tu ne regardes plus jamais ce collègue pareil.'),
  ], { si: salarie }),
  E('tra_visio', 'Travail', [22, 64], 'Réunion en visio. Tu te crois en muet et tu dis exactement ce que tu penses de la réunion.', [
    c('« C’était pour détendre l’atmosphère »', { charisme: 2, reputation: 3 }, 'Deux personnes rient. Dont le directeur. Sauvé{e}.'),
    c('Couper la caméra et changer de prénom', { bonheur: 2 }, '« Utilisateur 1 » n’est pas revenu.'),
    c('Développer ton propos', { karma: 3, perf: -4, reputation: 5 }, 'La réunion hebdomadaire est supprimée. On t’applaudit dans les couloirs.'),
  ], { si: bureau, an: 2020 }),
  E('tra_harcelement', 'Travail', [20, 63], 'Ton chef te rabaisse devant tout le monde, chaque jour, depuis des mois. Ce matin, tu as vomi avant d’entrer.', [
    x('Tout noter et alerter', 0.65, [{ bonheur: 8, karma: 4, comp: { droit: 20 } }, 'Trois collègues témoignent à leur tour. Il quitte l’entreprise.'], [{ bonheur: -8, perf: -5 }, '« Il a un management exigeant. » Tu montes un dossier avec un avocat.']),
    c('Aller voir le médecin du travail', { sante: 7, bonheur: 4, perf: -4 }, 'Arrêt immédiat. En sortant, tu respires pour la première fois depuis l’été.'),
    c('Démissionner', { job: null, bonheur: 5 }, 'Tu poses ton badge sur son bureau. Tes mains ne tremblent plus.', { h: 'Tu perds ton emploi' }),
    c('Serrer les dents', { sante: -10, bonheur: -12 }, 'Les dimanches soir deviennent impossibles.'),
  ], { si: salarie, w: 0.8 }),
  E('tra_accuse_collegue', 'Travail', [22, 63], 'Une jeune collègue te confie, la voix basse, ce que le directeur commercial lui a fait dans la voiture.', [
    c('La croire et l’accompagner', { karma: 10, bonheur: -2, reputation: 2 }, 'Plainte, enquête, d’autres femmes parlent. Il ne reviendra pas.'),
    c('Lui conseiller de ne pas faire de vagues', { karma: -10 }, 'Elle démissionne le mois suivant. Tu sais pourquoi.'),
    c('Aller voir toi-même la direction', { karma: 3, perf: -2 }, 'Tu aurais dû lui demander avant. Vous y retournez ensemble.'),
  ], { si: salarie, w: 0.7 }),
  E('tra_alerte', 'Travail', [24, 62], 'En rangeant un dossier, tu découvres que ton entreprise maquille des contrôles de sécurité.', [
    x('Alerter les autorités', 0.6, [{ karma: 12, reputation: 8, bonheur: 3 }, 'L’usine est inspectée à temps. Un inspecteur te serre la main longtemps.'], [{ karma: 12, job: null, bonheur: -8 }, 'Ton poste est « réorganisé » la semaine suivante. Le procès, lui, dure.'], { h: 'Tu risques ta place' }),
    c('En parler à ta hiérarchie', { karma: 4, perf: -5 }, 'On te remercie. On corrige la moitié. On te surveille.'),
    c('Reposer le dossier', { karma: -9, bonheur: -5 }, 'Chaque article sur un accident te donne des sueurs.'),
  ], { si: salarie, w: 0.7 }),
  E('tra_ia', 'Travail', [22, 62], 'Un logiciel fait désormais en quarante secondes ce qui te prenait deux jours. Ton chef trouve ça « enthousiasmant ».', [
    c('Apprendre à t’en servir mieux que personne', { comp: { ia: 45 }, perf: 10, intel: 3 }, 'On vient te voir de trois étages plus bas.'),
    c('Défendre ce que la machine ne sait pas faire', { charisme: 3, perf: 4, comp: { eloquence: 15 } }, 'Tu récupères les clients furieux. Il y en a beaucoup.'),
    c('Faire comme si elle n’existait pas', { perf: -10, bonheur: -3 }, 'Le logiciel, lui, sait que tu existes.'),
  ], { si: bureau, an: 2023 }),
  E('tra_teletravail', 'Travail', [23, 63], 'Retour au bureau obligatoire, cinq jours sur cinq. Tu avais déménagé au bord de la mer.', [
    x('Négocier trois jours chez toi', S('charisme', 0.35), [{ bonheur: 8, comp: { negociation: 20 } }, 'Accord signé. Réunion du lundi, pieds dans le sable.'], [{ bonheur: -6, sante: -3 }, 'Quatre heures de train par jour. Tu finis beaucoup de romans.']),
    c('Démissionner', { job: null, bonheur: 6 }, 'La mer, elle, ne demande pas de badge.', { h: 'Tu perds ton emploi' }),
    c('Obéir', { bonheur: -5, perf: 3 }, 'Tu es au bureau. En visio avec des gens qui sont aussi au bureau.'),
  ], { si: bureau, an: 2021 }),
  E('tra_pot_depart', 'Travail', [22, 64], 'Pot de départ de la doyenne : quarante et un ans de maison. On lui offre une clé USB.', [
    c('Prendre la parole pour elle', { karma: 5, charisme: 3, bonheur: 4 }, 'Tu racontes le jour où elle a sauvé ta première semaine. Elle pleure dans son mousseux.'),
    c('Organiser un vrai cadeau', { money: -60, karma: 6, bonheur: 5 }, 'Un vélo. Elle fait le tour du parking, sous les applaudissements.'),
    c('Manger les petits fours', { bonheur: 1 }, 'Ceux au saumon partent vite.'),
  ], { si: salarie }),
  E('tra_mail_tous', 'Travail', [22, 63], 'Tu viens d’envoyer « Il est vraiment insupportable » à toute l’entreprise. Au lieu de ta meilleure amie.', [
    c('Répondre à tous : « Je parlais de mon chat »', { charisme: 3, bonheur: 3 }, 'On t’envoie des croquettes pendant deux ans.'),
    c('Aller t’excuser en personne', { karma: 4, perf: -2 }, '« Vous savez, ma femme dit pareil. »'),
    c('Débrancher le serveur', { casier: 'Entrave à un système informatique', perf: -20, reputation: 8 }, 'Trop tard. Mais quelle légende.', { h: 'Très mauvaise idée' }),
  ], { si: bureau, an: 1999 }),
  E('tra_stagiaire', 'Travail', [26, 63], 'Le stagiaire de 3e te suit toute la semaine. Il te demande à midi : « Et sinon, tu aimes ton travail ? »', [
    c('Répondre honnêtement', { karma: 3, bonheur: -1, intel: 1 }, 'Le silence dure. Il note quelque chose dans son cahier.'),
    c('Lui montrer ce qui te plaît vraiment', { bonheur: 6, comp: { pedagogie: 20 } }, 'Dans son rapport, tu es « la personne qui rend ça intéressant ».'),
    c('L’envoyer faire des photocopies', { karma: -2 }, 'Il fera son rapport sur la photocopieuse.'),
  ], { si: salarie }),
  E('tra_noel_entreprise', 'Travail', [21, 63], 'Soirée de fin d’année. Le directeur financier est sur une table, en train de faire du karaoké.', [
    c('Monter avec lui', { charisme: 3, bonheur: 6, reputation: 3 }, 'Duo mémorable. Tes notes de frais passent désormais toutes seules.'),
    c('Filmer', { karma: -2, bonheur: 4 }, 'La vidéo « a fuité ». Personne ne sait comment.'),
    c('Rentrer tôt', { sante: 2 }, 'Le lundi, tout le monde t’envie ta dignité.'),
  ], { si: entreprise }),
  E('tra_reconversion', 'Carrière', [30, 54], 'À la boulangerie, tu regardes l’artisane pétrir. Tu penses à ton tableau de suivi trimestriel. Quelque chose craque.', [
    x('Passer un CAP le soir', 0.7, [{ bonheur: 12, comp: { manuel: 60 } }, 'Un an à 4 heures du matin. Ton premier pain est dense comme un pavé. Tu l’aimes.'], [{ bonheur: 2, sante: -4, comp: { manuel: 30 } }, 'Le corps dit non. Mais tes brioches du dimanche sont célèbres.'], { cout: 900 }),
    c('Tout plaquer lundi', { job: null, bonheur: 10, money: -1500 }, 'Tu n’as plus de salaire, et tu chantes sous la douche.', { h: 'Tu perds ton emploi' }),
    c('Acheter une baguette et rentrer', { bonheur: -2 }, 'Elle est encore chaude. Tu ne la finis pas.'),
  ], { si: ancien(5) }),
  E('tra_vae', 'Travail', [32, 58], 'Vingt ans que tu fais le travail d’un cadre, sans le diplôme. On te parle de validation des acquis.', [
    x('Monter le dossier', S('intel', 0.45), [{ perf: 12, salMult: 0.05, bonheur: 11 }, 'Le jury se lève. Tu as un diplôme, et ta mère l’a photocopié douze fois.'], [{ bonheur: -4, comp: { management: 20 } }, 'Validation partielle. Il reste deux modules.'], { cout: 300 }),
    c('« Ça changera quoi ? »', { bonheur: -3 }, 'Le nouveau cadre a 26 ans. Il te demande comment marche le logiciel.'),
  ], { si: (s) => ancien(8)(s) && ['aucun', 'brevet', 'cap', 'bac'].includes(s.etudes.niveau), an: 2002 }),
  E('tra_rupture_conv', 'Travail', [26, 62], 'On te propose une rupture conventionnelle et un chèque. Ta chaise, elle, est déjà sur une annonce en ligne.', [
    x('Négocier le double', S('charisme', 0.25), [{ money: 14000, job: null, comp: { negociation: 25 } }, 'Ils voulaient vraiment que tu partes. Ça se paie.'], [{ money: 6500, job: null, bonheur: -3 }, 'Ils n’ont pas bougé. Toi, si.'], { h: 'Tu quittes ton emploi' }),
    c('Refuser et rester', { perf: 5, bonheur: -2 }, 'Tu changes de service. L’ambiance aussi.'),
  ], { si: ancien(4), an: 2008 }),
  E('tra_accident_collegue', 'Travail', [20, 63], 'Un collègue s’effondre dans le couloir. Il ne respire plus. Tout le monde est figé.', [
    c('Masser, et faire appeler le 15', { karma: 12, reputation: 8, bonheur: 5, comp: { soin: 40 } }, 'Onze minutes de massage. Son cœur repart. Il t’invite à tous ses anniversaires.'),
    c('Chercher le défibrillateur', { karma: 9, comp: { soin: 25 } }, 'Il était derrière la plante verte. Ta course lui a sauvé la vie.', { si: (s) => annee(s) >= 2007 }),
    c('Rester pétrifié{e}', { bonheur: -9 }, 'Quelqu’un d’autre a su. La semaine suivante, tu t’inscris aux premiers secours.'),
  ], { si: salarie }),
  E('tra_syndicat', 'Travail', [24, 60], 'Élections professionnelles. Personne ne veut être élu. On murmure ton prénom.', [
    c('Te présenter', { karma: 4, reputation: 6, perf: -3, comp: { leadership: 35, droit: 15 } }, 'Élu{e} à 83 %. Tu lis le Code du travail aux toilettes.'),
    c('Voter et retourner travailler', { karma: 1 }, 'C’est déjà ça.'),
    c('T’en moquer', { reputation: -2 }, 'Trois mois plus tard, tu cherches désespérément un représentant.'),
  ], { si: salarie }),
  E('tra_chef_jeune', 'Travail', [42, 64], 'Ton nouveau chef a l’âge de tes chaussettes. Il t’appelle « champion{|ne} ».', [
    c('L’aider à ne pas se noyer', { karma: 4, perf: 6, comp: { pedagogie: 20 } }, 'Au bout d’un an, il te demande conseil pour tout. Même pour son divorce.'),
    c('Attendre qu’il se trompe', { bonheur: 2, perf: -4 }, 'Il se trompe. Et c’est toute l’équipe qui paie.'),
    c('L’appeler « mon grand »', { bonheur: 6, reputation: 3 }, 'Égalité. Vous éclatez de rire en pleine réunion.'),
  ], { si: salarie }),
  E('tra_senior_placard', 'Travail', [54, 64], 'On a déplacé ton bureau près de l’imprimante. Plus de réunions, plus de mails. Officiellement, tout va bien.', [
    x('Te battre', 0.5, [{ bonheur: 7, perf: 8, comp: { droit: 15 } }, 'L’inspection du travail passe. Ton bureau retrouve sa fenêtre.'], [{ bonheur: -8, money: 9000, job: null }, 'Transaction, chèque, silence. Trente ans dans un carton.']),
    c('Transmettre ce que tu sais aux plus jeunes', { karma: 6, bonheur: 6, comp: { pedagogie: 30 } }, 'Ils font la queue près de l’imprimante.'),
    c('Écrire un roman sur ton temps de travail', { art: 8, bonheur: 5 }, 'Chapitre 1 : « L’imprimante ». C’est très bon.'),
  ], { si: salarie }),
  E('tra_badge_oublie', 'Travail', [20, 64], 'Le métro est bloqué. La réunion la plus importante de l’année commence dans neuf minutes.', [
    x('Finir en courant', S('forme', 0.3), [{ perf: 6, forme: 2 }, 'Tu entres en sueur, à l’heure, et décroches tout.'], [{ perf: -4, sante: -2 }, 'Arrivée à 10 h 14, une seule chaussure.']),
    c('Présenter depuis le quai, au téléphone', { charisme: 3, perf: 4 }, 'Trois voyageurs applaudissent à la fin.', { si: (s) => annee(s) >= 2000 }),
    c('Aider la dame qui fait un malaise à côté de toi', { karma: 8, perf: -3 }, 'Le client l’apprend. C’était sa tante.'),
  ], { si: bureau }),
  E('tra_client_fou', 'Travail', [18, 64], 'Un client hurle que tu as « gâché sa vie ». Il s’agit d’un bon de réduction de 1,50 €.', [
    c('Lui sourire jusqu’au bout', { perf: 4, bonheur: -3 }, 'Il revient le lendemain avec des excuses et des madeleines.'),
    c('Lui donner 1,50 € de ta poche', { money: -2, karma: 3, bonheur: 2 }, 'Silence total. Il part sans prendre la pièce.'),
    c('Dire ce que tu penses', { bonheur: 7, perf: -10 }, 'Toute la file applaudit. Ton responsable, moins.'),
  ], { si: job('caissier', 'livreur', 'commercial', 'plonge', 'securite') }),
  // ---------- Sans emploi ----------
  E('cho_conseiller', 'Travail', [19, 62], 'Ta conseillère emploi a huit minutes. Elle te propose un poste de « ninja de la relation client » à 62 km.', [
    c('Y aller, pour voir', { job: 'commercial', bonheur: 2 }, 'C’est un centre d’appels. Mais l’équipe est drôle.', { h: 'Nouvel emploi' }),
    c('Expliquer ce que tu sais vraiment faire', { charisme: 2, comp: { persuasion: 20 } }, 'Elle enlève ses lunettes, t’écoute, et dépasse ses huit minutes.'),
    c('Dire non', { bonheur: -2 }, 'Elle coche une case. Laquelle ?'),
  ], { si: (s) => sansJob(s) && s.id.statut !== 'sans_papiers', multi: 1 }),
  E('cho_regard', 'Vie', [22, 62], 'Au dîner, on te demande : « Et toi, tu fais quoi dans la vie ? » Cela fait sept mois que tu cherches.', [
    c('« Je cherche. Vous recrutez ? »', { charisme: 4, bonheur: 3 }, 'Rires. Puis quelqu’un te tend vraiment une carte.'),
    c('Inventer un métier', { bonheur: 4, art: 1 }, 'Te voilà « test{eur|euse} de matelas ». Trois personnes te demandent conseil.'),
    c('Prétexter un appel', { bonheur: -5 }, 'Tu restes longtemps sur le balcon.'),
  ], { si: sansJob }),
  E('cho_benevole', 'Vie', [20, 62], 'Entre deux candidatures, tu donnes un coup de main à l’épicerie solidaire. La responsable part en retraite dans un mois.', [
    c('Prendre sa suite', { karma: 8, bonheur: 8, job: 'caissier', jobLvl: 2 }, 'Contrat signé sur un cageot de poireaux. Te voilà chef{|fe} de rayon d’un genre spécial.', { h: 'Nouvel emploi' }),
    c('Continuer comme bénévole', { karma: 6, bonheur: 5 }, 'Trois matins par semaine, tu te sens utile.'),
  ], { si: (s) => sansJob(s) && s.id.statut !== 'sans_papiers' }),
  E('cho_entretien_absurde', 'Travail', [20, 60], 'Septième entretien pour le même poste. On te demande de te décrire « en un légume ».', [
    c('« L’artichaut : il faut aller au cœur »', { charisme: 4, bonheur: 4, comp: { persuasion: 15 } }, 'Ils adorent. Ils embauchent quelqu’un d’autre, mais ils adorent.'),
    c('Te lever et partir', { bonheur: 7, karma: 1 }, 'Dans l’ascenseur, une autre candidate te dit : « Moi, j’ai dit poireau. »'),
    x('Demander s’ils se moquent de toi', 0.3, [{ job: 'commercial', jobLvl: 1, bonheur: 8 }, '« Enfin quelqu’un qui ose ! » Tu commences lundi.'], [{ bonheur: 2 }, 'Silence. Puis : « On vous rappellera. »']),
  ], { si: sansJob }),
  // ---------- Métiers ----------
  E('met_livreur_pluie', 'Travail', [18, 60], 'Pluie battante, 23 h. La commande : un seul yaourt, sixième étage, sans pourboire depuis trois livraisons.', [
    c('Monter le yaourt', { sante: -2, karma: 1 }, 'Une vieille dame, qui voulait surtout entendre quelqu’un. Vous parlez dix minutes.'),
    c('Manger le yaourt sous un porche', { bonheur: 4, perf: -5 }, 'Parfum vanille. Aucun regret.'),
    c('Lancer un collectif de livreurs', { karma: 6, reputation: 5, comp: { leadership: 25 } }, 'Vous êtes quarante devant le siège. On parle de vous au journal régional.'),
  ], { si: job('livreur') }),
  E('met_cuisine_rush', 'Travail', [18, 62], 'Samedi soir, 94 couverts. Le chef part en claquant la porte au milieu du service. Toute la brigade te regarde.', [
    x('Prendre les commandes', S('charisme', 0.35), [{ jobLvl: 1, bonheur: 9, comp: { management: 30 } }, '94 assiettes, zéro retour. Le patron te tend le tablier du chef.'], [{ bonheur: -3, comp: { management: 20 } }, 'Les frites ont flambé. Mais tout le monde a mangé.']),
    c('Rester à ton poste', { perf: 3 }, 'La salle attend une heure. Ton poste, au moins, est impeccable.'),
  ], { si: job('plonge') }),
  E('met_chantier_chaleur', 'Travail', [18, 62], '39 °C sur le toit. Un jeune intérimaire titube. Le conducteur de travaux veut finir avant ce soir.', [
    c('Arrêter le chantier', { karma: 8, reputation: 5, perf: -4 }, 'Coup de chaleur évité de peu. Le gamin t’appelle encore « chef ».'),
    c('L’envoyer à l’ombre et faire sa part', { karma: 5, sante: -6 }, 'Tu finis à genoux. Lui, il va bien.'),
    c('Continuer', { karma: -7, sante: -5 }, 'Il tombe de l’échelle à 16 h 12. Une jambe. Ça aurait pu être pire.'),
  ], { si: job('chantier') }),
  E('met_caisse_auto', 'Travail', [18, 62], 'On installe huit caisses automatiques. Tu dois apprendre aux clients à se passer de toi.', [
    c('Organiser une « caisse où l’on papote »', { karma: 5, bonheur: 7, perf: 5 }, 'C’est la file la plus longue du magasin. Et la plus heureuse.'),
    c('Te former à autre chose', { comp: { management: 25, compta: 15 }, perf: 4 }, 'Tu passes en gestion des stocks. Les caisses, elles, sont en panne.'),
    c('Les regarder avec haine', { bonheur: -3 }, '« Article inattendu dans la zone d’ensachage. »'),
  ], { si: job('caissier'), an: 2008 }),
  E('met_garde_dernier', 'Travail', [20, 64], 'Chambre 12, une patiente de 94 ans te demande si tu peux rester « juste cinq minutes ». Tu as onze chambres en retard.', [
    c('Rester', { karma: 8, bonheur: 3, perf: -2 }, 'Elle te parle de 1944. Au matin, son lit est vide. Tu es content{e} d’être resté{e}.'),
    c('Promettre de revenir', { karma: 1, bonheur: -4 }, 'Tu reviens à 4 heures. Elle dort. Tu t’assois quand même.'),
    c('Expliquer que tu ne peux pas', { bonheur: -5 }, '« Je sais, mon petit. Vous courez tous. »'),
  ], { si: soin }),
  E('met_soin_manque', 'Travail', [22, 64], 'Deux soignants pour quarante-deux patients. Le planning du mois prochain est pire. On te demande de « tenir ».', [
    c('Alerter la presse', { karma: 7, reputation: 5, perf: -6 }, 'Un reportage, une visite ministérielle, trois postes. Et une convocation.'),
    c('Tenir', { sante: -8, karma: 4, bonheur: -5 }, 'Tu tiens. Un pansement après l’autre.'),
    c('Passer en libéral', { salMult: 0.08, bonheur: 5 }, 'Quarante kilomètres par jour, et le temps de dire bonjour.', { si: job('infirmier', 'medecin') }),
  ], { si: soin }),
  E('met_prof_silence', 'École', [22, 64], 'Au fond de la classe, une élève n’a pas dit un mot depuis septembre. Sur sa copie blanche : « Aidez-moi. »', [
    c('La retenir après le cours', { karma: 10, bonheur: -2, comp: { pedagogie: 30 } }, 'Elle parle, enfin. Le soir même, elle dort en lieu sûr.'),
    c('Prévenir l’assistante sociale', { karma: 8, comp: { pedagogie: 15 } }, 'La bonne personne, le bon jour. Elle t’écrira dans dix ans.'),
    c('Corriger la copie : zéro', { karma: -12, bonheur: -8 }, 'Tu la relis la nuit. Trop tard pour l’effacer.'),
  ], { si: job('professeur') }),
  E('met_prof_parents', 'École', [22, 64], 'Un père exige que tu relèves la moyenne de son fils : 6 sur 20, « une injustice ». Il connaît le recteur.', [
    c('Ouvrir les copies une à une', { charisme: 3, karma: 2 }, 'À la quatrième, il regarde son fils. Le recteur n’appellera pas.'),
    c('Mettre 10', { karma: -5, bonheur: -4 }, 'Le lendemain, quatorze parents font la queue.'),
    c('Proposer du soutien le mercredi', { karma: 6, comp: { pedagogie: 25 } }, 'Le fils finit à 13. Le père apporte des chocolats, sans un mot.'),
  ], { si: job('professeur') }),
  E('met_medecin_desert', 'Médecine', [28, 70], 'Un village t’offre une maison et un cabinet. Le dernier médecin est parti il y a six ans. La fanfare est prête.', [
    c('T’installer', { bonheur: 9, karma: 8, sante: -4 }, '43 patients le premier jour, trois pots de miel, et une poule.'),
    c('Venir deux jours par semaine', { karma: 5, bonheur: 3 }, 'La salle d’attente devient le café du village.'),
    c('Décliner', { karma: -1 }, 'La fanfare range ses cuivres.'),
  ], { si: job('medecin') }),
  E('met_avocat_coupable', 'Justice', [26, 68], 'Ton client te sourit : « Entre nous, c’est bien moi. » L’audience commence dans une heure.', [
    c('Défendre ses droits, sans mentir', { karma: 3, comp: { droit: 30, eloquence: 20 } }, 'Peine juste, procédure respectée. C’est ça, le métier.'),
    c('Plaider l’innocence', { money: 4000, karma: -8, reputation: 4 }, 'Relaxé. Il te fait un clin d’œil. Tu ne dors pas.'),
    c('Te retirer du dossier', { karma: 4, perf: -5 }, 'Un confrère te remplace. Il ne posera pas de questions.'),
  ], { si: job('avocat') }),
  E('met_dev_panne', 'Travail', [22, 62], 'Vendredi, 17 h 58. Tu pousses une petite correction en production. À 18 h, plus rien ne marche. Nulle part.', [
    x('Réparer dans la panique', S('intel', 0.35), [{ perf: 7, comp: { prog: 35 } }, 'Une virgule. Deux millions d’utilisateurs. Une virgule.'], [{ perf: -8, sante: -3 }, '4 heures du matin. Tu restaures une sauvegarde de mardi.']),
    c('Prévenir tout de suite l’équipe', { karma: 3, perf: 3, comp: { management: 15 } }, 'À cinq, c’est réglé en quarante minutes. Et on ne déploie plus le vendredi.'),
    c('Éteindre ton téléphone', { perf: -18, bonheur: 4 }, 'Excellent week-end. Lundi très court.'),
  ], { si: job('developpeur') }),
  E('met_compta_trou', 'Travail', [24, 64], 'Il manque 0,01 € dans le bilan. Il est 21 h. Tu sais très bien que tu ne dormiras pas.', [
    c('Chercher jusqu’au bout', { perf: 6, sante: -2, comp: { compta: 35 } }, 'À 1 h 20, tu trouves le centime. Et derrière lui, un détournement de 80 000 €.'),
    c('Ajouter une pièce de 1 centime', { bonheur: 6, perf: -3 }, 'Scotchée sur le dossier. Le commissaire aux comptes rit. Un peu.'),
  ], { si: job('comptable') }),
  E('met_secu_enfant', 'Travail', [20, 62], 'Tu arrêtes un voleur à la sortie du magasin. Il a 9 ans. Dans son sac : du jambon et des couches.', [
    c('Payer et appeler une assistante sociale', { money: -22, karma: 11 }, 'Une mère seule, trois enfants, un logement sans chauffage. Les choses bougent enfin.'),
    c('Le laisser partir', { karma: 5 }, 'Il te regarde comme si tu étais fou, puis court.'),
    c('Appliquer le règlement', { perf: 3, karma: -8, bonheur: -6 }, 'Les policiers non plus ne savent pas où regarder.'),
  ], { si: job('securite') }),
  E('met_police_annonce', 'Police', [21, 62], 'C’est ton tour d’annoncer la nouvelle. Tu es devant la porte. À l’intérieur, on entend un dessin animé.', [
    c('Sonner, dire les mots simplement', { karma: 8, bonheur: -8, comp: { mental: 30 } }, 'Tu restes jusqu’à l’arrivée d’un proche. Ton service est fini depuis trois heures.'),
    c('Demander à ta collègue de le faire', { bonheur: -5, karma: -1 }, 'Dans la voiture, aucun de vous deux ne démarre.'),
  ], { si: job('police') }),
  E('met_legion_lettre', 'Travail', [19, 50], 'Un jeune de ta section ne reçoit jamais de courrier. Il fait semblant de ne pas regarder.', [
    c('Lui écrire anonymement', { karma: 8, bonheur: 4 }, 'Il lit la lettre onze fois. Toute la section s’y met.'),
    c('L’inviter chez toi à la permission', { karma: 7, bonheur: 5, addRel: { lien: 'ami', genre: 'h', rel: 70 } }, 'Il repeint ta cuisine pour dire merci.'),
  ], { si: job('legion') }),
  E('met_patron_paie', 'Business', [24, 66], 'Le 28 du mois. La trésorerie ne permet pas de payer tout le monde. Tu peux payer l’équipe, ou te payer toi.', [
    c('Payer l’équipe', { money: -3500, karma: 9, perf: 8 }, 'Ils l’apprennent des années plus tard. Aucun n’est jamais parti.'),
    c('Te payer d’abord', { karma: -8, perf: -8 }, 'Deux démissions avant le 5.'),
    c('Tout leur dire', { karma: 5, perf: 5, comp: { management: 30, leadership: 20 } }, 'La comptable propose un plan. Le livreur aussi. Ça passe.'),
  ], { si: (s) => job('entrepreneur')(s) || (s.business || []).length > 0 }),
  E('met_patron_burn', 'Business', [26, 66], 'Tu fêtes le plus gros contrat de ta vie. Seul{e}, au bureau, à 2 heures du matin, avec un sandwich.', [
    c('Embaucher un bras droit', { money: -6000, bonheur: 8, sante: 5, comp: { management: 25 } }, 'Premier week-end en trois ans. Tu ne sais pas quoi en faire.'),
    c('Appeler quelqu’un que tu aimes', { bonheur: 5, rel: { lien: 'partenaire', d: 8 } }, '« Il est 2 heures. Bravo. Rentre. »'),
    c('Ouvrir le dossier suivant', { perf: 6, sante: -6, bonheur: -5 }, 'Le sandwich est toujours là, jeudi.'),
  ], { si: (s) => catJob(s) === 'business' }),
  E('met_artiste_page', 'Art', [18, 75], 'Six mois sans créer. La page est blanche, le micro est muet, les pinceaux sont secs.', [
    c('Partir loin de tout', { money: -700, art: 7, bonheur: 5 }, 'Dans une gare, une phrase entendue par hasard. Tout revient.'),
    c('T’obliger chaque matin', { art: 5, bonheur: -2, comp: { mental: 20 } }, 'Quarante matins mauvais. Le quarante et unième est le bon.'),
    c('Recycler un vieux succès', { money: 2500, notoriete: -3, karma: -2 }, 'Ça se vend. Tu évites la radio.'),
  ], { si: (s) => catJob(s) === 'artiste' }),
  E('met_star_fan', 'Image', [18, 75], 'Une adolescente t’écrit : « Votre travail m’a empêchée de faire une bêtise. »', [
    c('Lui répondre à la main', { karma: 8, bonheur: 8 }, 'Tu joins aussi le numéro d’une ligne d’écoute. Elle t’écrit encore.'),
    c('La publier, anonymement', { notoriete: 5, karma: 2 }, 'Des centaines d’autres lettres arrivent.'),
    c('Laisser ton équipe répondre', { karma: -3 }, 'Elle reçoit une photo dédicacée. Par une machine.'),
  ], { si: (s) => st(s, 'notoriete') >= 30 }),
  E('met_elu_permanence', 'Politique', [22, 80], 'Permanence du samedi. Un homme pose sur ton bureau ses trois classeurs de lettres restées sans réponse. Depuis neuf ans.', [
    c('Tout lire', { karma: 8, perf: 5, comp: { droit: 15 } }, 'Page 211, une erreur d’administration. Deux coups de fil. Il ne trouve plus ses mots.'),
    c('Transmettre à ton équipe', { perf: 1 }, 'Le quatrième classeur commence.'),
    c('Prendre une photo avec lui', { notoriete: 3, karma: -5 }, 'La photo est belle. Ses classeurs sont restés sur la chaise.'),
  ], { si: (s) => s.carriere?.id === 'politique' }),
  E('met_sport_enfant', 'Sport', [17, 42], 'Un enfant malade a un rêve : te rencontrer. L’hôpital est à deux heures, la veille d’un match.', [
    c('Y aller', { karma: 10, bonheur: 8, perf: -2 }, 'Il te bat aux petits chevaux. Le lendemain, tu joues pour lui.'),
    c('L’inviter au stade', { karma: 8, bonheur: 6, notoriete: 3 }, 'Il entre sur la pelouse en te tenant la main. Très fort.'),
    c('Envoyer un maillot', { karma: 2 }, 'Il dort avec. Il aurait préféré toi.'),
  ], { si: (s) => catJob(s) === 'sport' }),
  E('met_acteur_role', 'Cinéma', [18, 75], 'Pour le rôle, il faudrait perdre dix-huit kilos en deux mois. « L’académie adore ça », dit l’agent.', [
    x('Accepter', 0.35, [{ notoriete: 12, sante: -14, money: 15000 }, 'Prix d’interprétation. Ton médecin, lui, ne t’applaudit pas.'], [{ sante: -16, bonheur: -6 }, 'Le film sort un mercredi. Et repart le mercredi suivant.'], { h: 'Mauvais pour la santé' }),
    c('Proposer de jouer le rôle autrement', { art: 6, charisme: 3, karma: 2 }, 'Un regard suffit. Le réalisateur réécrit la scène.'),
    c('Refuser', { sante: 2, bonheur: 2 }, 'Tu manges une tarte en regardant quelqu’un d’autre maigrir.'),
  ], { si: job('acteur') }),
  E('met_influence_verite', 'Réseaux', [18, 60], 'Tu publies par erreur une vidéo sans filtre, sans lumière, en pyjama, où tu dis que tu n’en peux plus.', [
    c('La laisser', { notoriete: 8, karma: 4, bonheur: 6 }, 'C’est ta vidéo la plus vue. Les commentaires disent tous : « Moi aussi. »'),
    c('La supprimer', { bonheur: -4 }, 'Trop tard, elle circule. Et les gens sont gentils, pour une fois.'),
    c('En faire une série sponsorisée', { money: 6000, karma: -5, notoriete: 2 }, '« Craquer avec style, en partenariat avec… »'),
  ], { si: job('influenceur') }),
  E('met_crime_mere', 'Réseau', [17, 45], 'La mère d’un de tes clients t’attend en bas. Elle ne crie pas. Elle te montre la photo de son fils, avant.', [
    c('L’écouter jusqu’au bout', { karma: 6, bonheur: -8 }, 'Tu ne vends plus à son fils. Tu penses à tous les autres.'),
    c('Payer la cure du fils', { money: -3000, karma: 10 }, 'Anonymement. Elle sait que c’est toi.'),
    c('Passer ton chemin', { karma: -9, reputation: 2 }, 'La photo est restée par terre. Tu as marché à côté.'),
  ], { si: (s) => catJob(s) === 'crime' }),
  E('met_arnaque_victime', 'Vie', [18, 60], 'Tu reconnais une voix au supermarché : c’est une de tes « cibles ». Elle raconte à la caissière qu’elle a tout perdu.', [
    c('Lui rendre l’argent sous la porte', { money: -2500, karma: 12, bonheur: 4 }, 'Une enveloppe sans nom. Tu dors, pour une fois.'),
    c('Changer de rayon', { karma: -8, bonheur: -6 }, 'Elle a acheté des pâtes. Et rien d’autre.'),
  ], { si: job('escroc') }),
  E('tra_voisin_patron', 'Travail', [24, 60], 'Ton travail te vole tes soirées depuis un an. Ce soir, le spectacle de l’école, l’anniversaire d’un ami ou le rapport ?', [
    c('Fermer l’ordinateur', { bonheur: 8, perf: -3, rel: { lien: 'enfant', d: 6 } }, 'Personne n’a jamais reparlé du rapport.'),
    c('Faire le rapport', { perf: 6, bonheur: -6 }, 'Il a été lu. En diagonale. Par une personne.'),
    c('Faire les trois, mal', { sante: -3, bonheur: 1 }, 'Tu envoies le rapport depuis les toilettes de l’école.'),
  ], { si: (s) => bureau(s) && enf(4, 11)(s).length > 0 }),
];
