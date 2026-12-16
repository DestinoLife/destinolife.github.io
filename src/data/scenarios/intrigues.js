// V1.6 « Dark Side & Life Stories » : intrigues de plusieurs années, côté légal ou illégal.
// Chaque intrigue part d'une décision, puis revient en 3 ou 4 étapes (Living Stories : chaque suite plante la suivante).
// Le même personnage ({nomFil}) suit toute l'intrigue. Les choix illégaux portent la mention « Illégal ».
import { E, c, x, suite, job, catJob, st, S, conj, enf } from './outils.js';

const illegal = { h: 'Illégal' };
const elu = (s) => job('politique')(s) && (s.carriere?.niveau ?? 0) >= 1;
const president = (s) => s.pouvoir?.type === 'pays';
const patron = (s) => job('entrepreneur')(s) || (s.business || []).length > 0;
const sportif = job('foot', 'basket');
const rappeur = job('rappeur');
const acteur = job('acteur');
const flic = job('police');
const ombre = (s) => catJob(s) === 'crime' || st(s, 'crime') >= 22;
// Face cachée : un choix illégal d'une intrigue, ou une vie dans le crime. Les proches peuvent la découvrir.
const FACES = ['pol_dette', 'pol_marche', 'biz_maquille', 'foot_efface', 'ombre_sac', 'rap_argent', 'cine_silence', 'flic_indic'];
const faceCachee = (s) => FACES.some((f) => s.flags[f]) || catJob(s) === 'crime' || st(s, 'crime') >= 45;
const tenu = (s) => catJob(s) !== 'crime' && !(s.justice.recherche > 0);

export const INTRIGUES = [
  // ---------- 1. Politique : le prix du pouvoir ----------
  E('pol_industriel', 'Politique', [28, 75], '{nomFil}, à la tête d’un grand groupe de BTP, t’invite à dîner. « Ta prochaine campagne, je la finance. Entre gens sérieux, on se rend service. »', [
    c('Accepter, sans rien déclarer', { money: 30000, karma: -10, gouv: { pop: 5 }, flag: 'pol_dette', seme: ['pol_faveur', 1, 3] }, 'Les affiches sont plus grandes cette année. Personne ne demande qui paie.', illegal),
    c('Accepter, mais tout déclarer', { karma: 3, gouv: { pop: 2 }, seme: ['pol_faveur', 1, 3] }, 'Tout est déclaré. {nomFil} sourit quand même : un service reste un service.'),
    c('Refuser poliment', { karma: 6, gouv: { pop: -2 }, seme: ['pol_vengeance', 2, 4] }, '« Dommage. » {Pil} repose sa serviette et ne finit pas son dessert.'),
  ], { si: elu, inconnu: true, w: 4 }),
  suite('pol_faveur', 'Politique', '{nomFil} revient. Il ne s’agit plus de dîner : un marché public de 40 millions, et son groupe veut le gagner.', [
    c('Lui donner le marché', { flag: 'pol_marche', karma: -12, gouv: { aut: 5, loyaute: 6 }, seme: ['pol_journaliste', 2, 4] }, 'Le chantier commence en fanfare. Tu coupes le ruban à côté de {nomFil}.', illegal),
    c('Ouvrir un vrai appel d’offres', { karma: 8, gouv: { loyaute: -6 }, seme: ['pol_vengeance', 1, 3] }, 'Un concurrent l’emporte. {nomFil} ne te salue plus dans les couloirs.'),
  ]),
  suite('pol_journaliste', 'Politique', 'Une journaliste publie la liste des marchés gagnés par le groupe de {nomFil}. Ton nom revient onze fois. La rue gronde.', [
    c('Tout reconnaître et rembourser', { money: -20000, karma: 10, gouv: { pop: -10, tension: -5 }, casier: 'Favoritisme' }, 'Une condamnation, une amende, des excuses publiques. Une partie des électeurs te respecte pour ça.'),
    c('Nier et attaquer le journal en justice', { gouv: { pop: -5, aut: 8, tension: 8 }, seme: ['pol_derive', 1, 2] }, 'Ton avocat parle de « cabale ». Les manifestants, eux, parlent de toi.'),
    c('Faire pression sur la rédaction', { karma: -15, gouv: { aut: 15, tension: 12 }, seme: ['pol_derive', 1, 2] }, 'L’article disparaît du site. La journaliste, elle, ne disparaît pas.', illegal),
  ]),
  suite('pol_derive', 'Politique', 'Les manifestations ne faiblissent pas. Ton conseiller pose un texte sur ton bureau : état d’urgence, presse surveillée, élections « reportées ».', [
    x('Signer : garder le pouvoir pour toujours', 0.5, [{ job: 'dictateur', karma: -25, gouv: { aut: 30, pop: -15 }, notoriete: 15 }, 'L’armée suit. Les journaux se taisent. Tu ne rendras plus le pouvoir.'], [{ karma: -20, gouv: { aut: 20, tension: 25, pop: -20 } }, 'L’armée hésite. Le pays se déchire, et tu tiens à peine.'], { si: president, h: 'Illégal · coup de force' }),
    c('Déchirer le texte et rendre des comptes', { karma: 15, gouv: { aut: -15, pop: 6, tension: -10 } }, 'Tu passes trois heures face aux députés. Tu sors épuisé{e}, mais encore démocrate.'),
    c('Négocier avec l’opposition', { karma: 4, gouv: { tension: -12, loyaute: -5 } }, 'Un accord fragile. Tes alliés te trouvent faible ; le pays respire.'),
  ]),
  suite('pol_vengeance', 'Politique', '{nomFil} finance désormais ton adversaire. Sa chaîne d’info te démolit chaque soir à 20 heures.', [
    c('Tenir bon, sans répondre', { karma: 5, gouv: { pop: -4 } }, 'Tu perds quelques points. Tu ne perds pas ton calme.'),
    x('Dénoncer ses méthodes en direct', S('charisme'), [{ gouv: { pop: 8 }, notoriete: 4 }, 'Ta réponse tourne partout. {nomFil} perd son pari.'], [{ gouv: { pop: -6 } }, 'Tu t’emportes. La séquence passe en boucle, mais pas pour les bonnes raisons.']),
  ]),

  // ---------- 2. Sport : la nuit avant le match ----------
  E('foot_soiree', 'Sport', [17, 36], 'Veille de grand match. {nomFil}, ton coéquipier, a réservé un carré VIP en boîte. « Une heure, pas plus, promis. »', [
    c('Rester à l’hôtel', { forme: 2, karma: 2 }, 'Tu dors à 22 heures. Le lendemain, tu cours comme jamais.'),
    c('Y aller « une heure »', { bonheur: 6, forme: -4, seme: ['foot_video', 1, 2] }, 'Une heure devient quatre. Tu rentres à l’aube, les yeux qui piquent.'),
    c('Y aller et payer la tournée', { money: -3000, bonheur: 10, forme: -6, notoriete: 2, flag: 'foot_fetard', seme: ['foot_video', 1, 2] }, 'Le carré déborde. Les téléphones filment.'),
  ], { si: sportif, inconnu: true, w: 5 }),
  suite('foot_video', 'Sport', 'Une vidéo de la soirée circule : bouteilles, bagarre floue au fond, et ton visage bien net au premier plan. Ton sponsor appelle.', [
    c('T’excuser publiquement', { reputation: -4, karma: 4, seme: ['foot_coach', 1, 2] }, 'Un message sobre, sans excuse bidon. Le sponsor reste… pour l’instant.'),
    x('Nier : « Ce n’est pas moi »', 0.4, [{ karma: -4, seme: ['foot_coach', 1, 2] }, 'Ça passe. De justesse.'], [{ reputation: -12, perdreSponsors: 1, seme: ['foot_coach', 1, 2] }, 'Une deuxième vidéo sort. Ton sponsor annonce la fin du contrat.']),
    c('Payer pour faire retirer la vidéo', { flag: 'foot_efface', money: -20000, karma: -8, seme: ['foot_chantage', 1, 3] }, 'Un « spécialiste » s’en charge. La vidéo disparaît en une nuit.', illegal),
  ]),
  suite('foot_coach', 'Sport', 'L’entraîneur te met sur le banc. « Tu choisis : le foot, ou {nomFil} et ses soirées. »', [
    c('Couper les ponts avec {nomFil}', { forme: 5, bonheur: -5, reputation: 5 }, 'Tu changes de numéro. Ta saison repart.'),
    c('Rester fidèle à ton ami', { bonheur: 4, karma: 4, reputation: -5 }, 'Tu restes sur le banc. {nomFil}, lui, se souviendra de ce que tu as fait.'),
    x('Demander un transfert', 0.5, [{ money: 40000, notoriete: 4, bonheur: 6 }, 'Un autre club te veut. Nouveau maillot, nouvelle ville, nouveau départ.'], [{ bonheur: -6 }, 'Personne ne veut d’un joueur « à problèmes ». Tu restes.']),
  ]),
  suite('foot_chantage', 'Sport', 'Le « spécialiste » a gardé une copie de la vidéo. Il veut 50 000 €, sinon {nomFil} et toi faites la une.', [
    c('Payer', { money: -50000, karma: -5 }, 'Tu paies. Tu sais qu’il pourrait revenir.'),
    c('Porter plainte', { karma: 6, reputation: -8 }, 'Il est arrêté. La vidéo sort quand même, mais l’histoire, c’est lui.'),
    x('Tout raconter toi-même en interview', S('charisme'), [{ reputation: 8, notoriete: 5 }, 'Tu prends tout le monde de vitesse. On parle de ton courage.'], [{ reputation: -8 }, 'L’interview tourne mal. Tu as l’air de te justifier.']),
  ]),

  // ---------- 3. Entreprise : le prix de l’ambition ----------
  E('biz_associe', 'Business', [25, 60], '{nomFil}, ton associé{pe}, propose de « lisser » les comptes avant la levée de fonds. « Deux millions de valorisation en plus. Tout le monde le fait. »', [
    c('Refuser', { karma: 6, bonheur: -2, seme: ['biz_debauche', 2, 4] }, '{nomFil} hausse les épaules. Quelque chose se casse entre vous.'),
    c('Accepter', { money: 40000, karma: -12, flag: 'biz_maquille', seme: ['biz_proche', 2, 4] }, 'Les investisseurs signent. Champagne. Tu bois un peu trop vite.', illegal),
  ], { si: patron, inconnu: true, w: 3 }),
  suite('biz_proche', 'Business', 'Ta comptable te prend à part. « Les chiffres de l’an dernier… Je ne peux pas signer ça. »', [
    c('Lui demander de signer quand même', { karma: -8, seme: ['biz_journaliste', 2, 4] }, 'Elle signe, en tremblant. Elle démissionne le mois suivant.', illegal),
    c('Tout corriger en silence', { money: -30000, karma: 6 }, 'Des nuits de travail pour effacer l’erreur. Personne n’en saura rien. Presque.'),
  ]),
  suite('biz_journaliste', 'Business', 'Un journaliste économique t’appelle. Il a des documents, et il cite {nomFil}.', [
    c('Répondre franchement', { reputation: -6, karma: 4, seme: ['biz_aveu', 1, 3] }, 'L’article est dur, mais il cite ta version.'),
    c('Menacer le journal d’un procès', { money: -15000, seme: ['biz_aveu', 1, 3] }, 'L’article sort quand même, avec ta menace en encadré.'),
  ]),
  suite('biz_aveu', 'Business', 'Entendu{pe} par les enquêteurs, {nomFil} a tout raconté. {Pil} dit que c’était ton idée.', [
    c('Assumer et coopérer', { money: -60000, karma: 10, casier: 'Comptes inexacts' }, 'Amende, casier, mais tu dors de nouveau.'),
    x('Te défendre jusqu’au bout', S('intel'), [{ money: -40000, reputation: -4 }, 'Ton avocat démonte le dossier. Relaxe, mais la réputation est entamée.'], [{ money: -120000, reputation: -12, casier: 'Faux et usage de faux' }, 'Le tribunal ne te croit pas. Condamnation, et ton nom dans tous les journaux.']),
    c('Tout recommencer ailleurs', { money: -50000, bonheur: -6, karma: 2 }, 'Tu vends tes parts et repars de zéro, plus prudent{e}.'),
  ]),
  suite('biz_debauche', 'Business', '{nomFil} a monté une boîte concurrente, et part avec tes trois plus gros clients.', [
    x('Te battre sur la qualité', S('intel'), [{ money: 30000, reputation: 5 }, 'Deux clients reviennent. Le troisième aussi, un an plus tard.'], [{ money: -20000 }, 'La guerre des prix te coûte cher.']),
    c('Racheter sa boîte', { money: -100000, reputation: 4 }, 'Tu signes. {nomFil} redevient ton employé{pe}. L’ambiance est étrange.'),
    c('Laisser faire', { bonheur: -3 }, 'Il y aura d’autres clients.'),
  ]),

  // ---------- 4. Monde souterrain : l’ancien ami ----------
  E('ombre_ami', 'Rue', [20, 55], '{nomFil}, ton ami{pe} d’enfance, roule maintenant en voiture allemande. {Pil} te propose « une affaire simple » : garder un sac chez toi une semaine. 10 000 €.', [
    c('Accepter', { flag: 'ombre_sac', money: 10000, crime: 5, karma: -8, seme: ['ombre_dette', 1, 3] }, 'Le sac reste sous ton lit. Tu ne l’ouvres pas. Tu n’en dors pas.', illegal),
    c('Refuser', { karma: 4, seme: ['ombre_retour', 4, 8] }, '« Comme tu veux. » {Pil} n’insiste pas. C’est presque pire.'),
  ], { si: ombre, inconnu: true, w: 2 }),
  suite('ombre_dette', 'Rue', 'Le sac a disparu de chez toi. {nomFil} dit que maintenant, c’est toi qui dois 60 000 € à ses patrons.', [
    c('Payer', { money: -60000 }, 'Tu vides tout. On te laisse tranquille.'),
    c('Travailler pour eux un an', { crime: 10, recherche: 1, karma: -10, seme: ['ombre_sortie', 1, 3] }, 'Des livraisons la nuit. Tu apprends vite. Trop vite.', illegal),
    x('Aller voir la police', 0.5, [{ karma: 8 }, 'Un enquêteur te protège. Le réseau tombe six mois plus tard.'], [{ bonheur: -15, karma: 4 }, 'Ta plainte fuite. Des menaces, une vitre brisée.']),
  ]),
  suite('ombre_sortie', 'Rue', 'Tu veux arrêter. {nomFil} te regarde longtemps. « Personne ne sort. Sauf moi, peut-être, si tu m’aides. »', [
    c('L’aider à disparaître', { money: -10000, karma: 10 }, 'Un billet pour loin. {Pil} t’envoie une carte postale sans adresse.'),
    c('Dénoncer {nomFil} pour t’en sortir', { karma: -6, recherche: -1 }, 'Tu es libre. {Pil} ne l’est plus.'),
    c('Rester dans le réseau', { money: 30000, crime: 8, karma: -10 }, 'Tu prends sa place. C’est toi, maintenant, qui proposes des affaires simples.', illegal),
  ]),
  suite('ombre_retour', 'Rue', 'Des années plus tard, {nomFil} sort de prison et frappe à ta porte. « Tu avais raison de refuser, ce jour-là. »', [
    c('Lui offrir un toit quelques semaines', { karma: 8, bonheur: 4 }, '{Pil} repart avec un CV et un costume prêté.'),
    c('L’aider à trouver un travail', { karma: 6 }, 'Un ami d’un ami embauche. {Pil} tient bon.'),
    c('Fermer la porte', { bonheur: -3 }, 'Tu entends ses pas dans l’escalier, longtemps.'),
  ]),

  // ---------- Rap : l’argent du quartier ----------
  E('rap_label', 'Musique', [17, 40], '{nomFil}, un grand du quartier, pose un sac sur la console du studio. « Ton album, je le finance. Clip, promo, tout. Tu me dois rien… presque rien. »', [
    c('Prendre l’argent', { flag: 'rap_argent', money: 25000, notoriete: 6, karma: -6, seme: ['rap_clash', 1, 3] }, 'Le clip est tourné en hélicoptère. Personne ne demande d’où vient le budget.', illegal),
    c('Refuser et sortir l’album seul', { karma: 5, seme: ['rap_seul', 1, 2] }, '« T’es sûr ? » {nomFil} reprend son sac. Tu enregistres dans ta chambre.'),
  ], { si: rappeur, inconnu: true, w: 4 }),
  suite('rap_clash', 'Musique', 'Un rappeur rival sort un morceau contre toi. Dernière phrase : « Ton label, c’est la drogue de {nomFil}. » Le quartier attend ta réponse.', [
    x('Répondre en musique', S('art'), [{ notoriete: 10, bonheur: 5, seme: ['rap_descente', 1, 3] }, 'Ton morceau écrase le sien. Des millions d’écoutes.'], [{ notoriete: -3, seme: ['rap_descente', 1, 3] }, 'Ta réponse tombe à plat. Les commentaires sont cruels.']),
    c('Laisser les gars de {nomFil} régler ça', { crime: 6, recherche: 1, karma: -12, flag: 'rap_reglement', seme: ['rap_descente', 1, 2] }, 'Le rival annule sa tournée. On ne sait pas pourquoi. Toi, si.', illegal),
    c('Ignorer', { bonheur: -3, seme: ['rap_descente', 2, 4] }, 'Le silence passe pour de la peur. Tu t’en fiches. Presque.'),
  ]),
  suite('rap_descente', 'Musique', 'Six heures du matin : la police défonce la porte du studio de {nomFil}. Ton album a été payé avec l’argent du trafic, et les enquêteurs veulent t’entendre.', [
    c('Tout raconter', { karma: 6, notoriete: -6, recherche: -1 }, 'Tu sors libre. Dans le quartier, certains ne te parlent plus.'),
    x('Te taire', 0.5, [{ notoriete: 5, crime: 4 }, 'Faute de preuves, ils te relâchent. Ta street cred explose.'], [{ arrest: { motif: 'Blanchiment d’argent', peine: [1, 3] } }, 'Ils avaient les relevés bancaires. Garde à vue, puis procès.'], { h: 'Risqué' }),
    c('Racheter tes droits pour tourner la page', { money: -40000, karma: 4 }, 'Tes morceaux t’appartiennent enfin. L’argent sale, tu l’as remboursé jusqu’au dernier euro.'),
  ]),
  suite('rap_seul', 'Musique', 'Ton album sort sans label ni budget. Le premier jour, 312 écoutes. Puis un morceau se met à tourner sur les réseaux.', [
    x('Tout miser sur une tournée des petites salles', S('charisme'), [{ notoriete: 12, money: 15000, bonheur: 8 }, 'Salles pleines, merch épuisé. Personne ne t’a rien prêté.'], [{ money: -6000, bonheur: -4 }, 'Trois dates annulées. Tu rentres plus pauvre, mais libre.']),
    c('Signer avec une major honnête', { money: 30000, notoriete: 6, bonheur: -2 }, 'Contrat propre, mais ils veulent un refrain plus « radio ».'),
  ]),

  // ---------- Cinéma : le silence du plateau ----------
  E('cine_role', 'Cinéma', [18, 55], '{nomFil}, producteur que tout le monde craint, te propose le rôle de ta vie. « Une seule règle sur mes tournages : ce qui se passe sur le plateau reste sur le plateau. »', [
    c('Accepter', { notoriete: 6, money: 20000, seme: ['cine_accident', 1, 2] }, 'Premier jour de tournage. Tout le monde baisse la voix quand {nomFil} passe.'),
    c('Refuser', { bonheur: -3, karma: 2, seme: ['cine_temoins', 4, 7] }, 'Tu regardes le film sortir sans toi. Il fait un carton.'),
  ], { si: acteur, inconnu: true, w: 4 }),
  suite('cine_accident', 'Cinéma', 'Une cascade tourne mal : le cascadeur ne remarchera peut-être jamais. {nomFil} réunit l’équipe. « Il a improvisé. C’est sa faute. Vous signez tous, ou vous ne travaillerez plus jamais. »', [
    c('Signer la déclaration', { flag: 'cine_silence', money: 30000, karma: -15, notoriete: 4, seme: ['cine_proces', 2, 4] }, 'Ta main tremble. Le film sortira à temps.', illegal),
    c('Refuser et dire ce que tu as vu', { karma: 12, notoriete: -5, seme: ['cine_proces', 2, 4] }, 'Tu es le seul à ne pas signer. Ton téléphone sonne moins.'),
  ]),
  suite('cine_proces', 'Cinéma', 'La famille du cascadeur attaque la production. Leur avocate veut savoir pourquoi toute l’équipe a signé la même phrase, au mot près.', [
    c('Témoigner contre {nomFil}', { karma: 10, notoriete: 3, seme: ['cine_ceremonie', 1, 3] }, 'L’audience est retransmise partout. {nomFil} ne te quitte pas des yeux.'),
    c('Maintenir ta version', { karma: -8, seme: ['cine_ceremonie', 1, 3] }, '« Je n’ai rien vu. » Tu le répètes si bien que tu finis par presque y croire.', { si: (s) => s.flags.cine_silence, h: 'Illégal · faux témoignage' }),
    c('Payer la famille en secret', { money: -50000, karma: 3, seme: ['cine_ceremonie', 1, 3] }, 'Un virement sans nom. Ça ne répare rien, mais ça paie la rééducation.'),
  ]),
  suite('cine_ceremonie', 'Cinéma', 'Tu es nommé{e} pour le grand prix d’interprétation. Devant le tapis rouge, le cascadeur t’attend dans son fauteuil.', [
    c('Lui parler devant les caméras', { karma: 8, notoriete: 6, bonheur: 4 }, 'Tu dis la vérité en direct. Ton discours est plus commenté que le prix.'),
    c('Passer sans le regarder', { karma: -6, bonheur: -6 }, 'Tu souris aux photographes. Tu n’entends plus rien de la soirée.'),
    x('Lui dédier ton prix', 0.4, [{ notoriete: 10, karma: 6, bonheur: 10 }, 'Tu gagnes. Tu descends de scène pour lui tendre la statuette.'], [{ bonheur: -2, karma: 4 }, 'Tu ne gagnes pas. Tu vas quand même t’asseoir à côté de lui.']),
  ]),
  suite('cine_temoins', 'Cinéma', 'Des actrices et des techniciens accusent {nomFil} : menaces, accidents étouffés, carrières brisées. Une journaliste te demande pourquoi, toi, tu avais refusé ce rôle.', [
    c('Raconter ta rencontre avec {nomFil}', { karma: 8, notoriete: 6 }, 'Ton témoignage confirme les autres. {nomFil} est écarté de tous ses films.'),
    c('Ne pas t’en mêler', { bonheur: -2 }, 'D’autres parlent à ta place. Tu te demandes si tu aurais dû.'),
  ]),

  // ---------- Police : l’indic ----------
  E('flic_indic', 'Police', [21, 55], '{nomFil}, petit dealer de ton secteur, te glisse un nom : celui d’un gros trafiquant. « Je t’en donne d’autres. Toi, tu oublies mon coin de rue. »', [
    c('Accepter le marché', { flag: 'flic_indic', perf: 10, karma: -8, seme: ['flic_igpn', 2, 4] }, 'Trois belles affaires en six mois. Ton chef parle de toi pour une promotion.', illegal),
    c('L’arrêter quand même', { perf: 3, karma: 4, seme: ['flic_menace', 1, 3] }, 'Menottes. {nomFil} te regarde. « Tu vas le regretter. »'),
  ], { si: flic, inconnu: true, w: 4 }),
  suite('flic_igpn', 'Police', 'L’IGPN, la police des polices, te convoque. Sur leur table : tes relevés téléphoniques, avec cent appels vers {nomFil}.', [
    c('Tout avouer', { perf: -15, karma: 8, jobLvl: -1 }, 'Rétrogradé{e}, mais pas révoqué{e}. Ton chef ne te regarde plus pareil.'),
    x('Le faire passer pour un simple indic déclaré', S('intel'), [{ perf: 5 }, 'Tu sors un vieux formulaire antidaté. Ça passe.'], [{ casier: 'Corruption', perf: -30, unflag: 'flic_indic' }, 'Le formulaire est faux, et ils le savent. Suspension, puis procès.'], { h: 'Illégal · faux document' }),
    c('Tout mettre sur le dos de {nomFil}', { karma: -10, seme: ['flic_vengeance', 1, 3] }, '{nomFil} tombe pour vingt ans. Toi, on te laisse tranquille.'),
  ]),
  suite('flic_menace', 'Police', 'Sorti de prison, {nomFil} s’est assis sur un banc devant chez toi. Il ne dit rien. Il regarde tes fenêtres.', [
    c('Prévenir ta hiérarchie', { karma: 3, bonheur: -3 }, 'Une patrouille passe deux fois par nuit. Tu dors mal quand même.'),
    c('Aller lui parler, seul{e}', { bonheur: -4, karma: 4 }, '« J’ai fait mon travail. » Il hausse les épaules et s’en va. Il ne revient plus.'),
    c('Lui faire peur avec tes collègues', { karma: -10, crime: 3 }, 'Un contrôle musclé, sans témoin. Il a compris. Tu n’en es pas fier{e}.', illegal),
  ]),
  suite('flic_vengeance', 'Police', 'Depuis sa cellule, {nomFil} a écrit à un journal. Il raconte tout : les rendez-vous, les noms, l’argent.', [
    c('Démissionner avant le scandale', { job: null, karma: 4, bonheur: -8 }, 'Tu rends ta carte et ton arme. Tu rentres chez toi à pied.'),
    x('Nier en bloc', 0.45, [{ perf: -5 }, 'Parole d’un trafiquant contre celle d’un policier. Tu t’en sors.'], [{ casier: 'Corruption', perf: -30, bonheur: -10 }, 'Un collègue confirme sa version. Révocation.']),
  ]),

  // ---------- 5. Les proches découvrent la face cachée ----------
  E('proche_double_vie', 'Amour', [22, 75], '{pnj} pose ton téléphone sur la table. {Pil} a tout lu : les messages, les rendez-vous, l’argent qui ne vient de nulle part. « Qui es-tu, vraiment ? »', [
    x('Tout avouer', 0.55, [{ p: -5, karma: 5 }, '{Pil} pleure longtemps, puis reste. « Plus jamais de secrets. »'], [{ rupture: 1, bonheur: -15 }, '{Pil} fait sa valise le soir même.']),
    x('Mentir encore', S('charisme', 0.15), [{ p: -8, karma: -5 }, '{Pil} fait semblant de te croire. Tu le vois bien.'], [{ rupture: 1, bonheur: -18 }, '« Tu me mens en me regardant dans les yeux. » La porte claque.']),
    c('Promettre d’arrêter', { p: 3, karma: 4, seme: ['proche_promesse', 2, 4] }, '{Pil} te croit. Cette fois, il faudra tenir.'),
  ], { qui: conj, si: faceCachee, w: 2 }),
  suite('proche_promesse', 'Amour', '{nomFil} te regarde rentrer, tard. Ses yeux disent ce qu’{pil} n’ose pas demander : « Tu avais promis. »', [
    c('Montrer que tu as tenu parole', { bonheur: 10, karma: 4 }, 'Tu vides tes poches sur la table. Rien à cacher. {Pil} sourit enfin.', { si: tenu }),
    c('Avouer que tu as replongé', { rupture: 1, bonheur: -14, karma: 3 }, 'La vérité, au moins. Ça ne suffit pas.', { si: (s) => !tenu(s) }),
    c('Te taire et l’embrasser', { bonheur: -2 }, '{Pil} n’insiste pas. Le silence reste entre vous.'),
    x('Demander une dernière chance', 0.35, [{ bonheur: 3 }, '« La dernière. » {Pil} le pense vraiment.'], [{ rupture: 1, bonheur: -16 }, '{Pil} a déjà fait ses cartons.'], { si: (s) => !tenu(s) }),
  ], (s) => conj(s).length > 0),
  E('enfant_double_vie', 'Famille', [35, 85], '{Plien}, {pnj}, a lu l’article sur toi. {Pil} ne te regarde plus pareil. « C’est vrai, ce qu’ils disent ? »', [
    c('Dire la vérité', { p: -4, karma: 6 }, 'Une longue soirée. {Pil} ne te pardonne pas tout, mais {pil} te connaît mieux.'),
    c('Nier', { p: -10, karma: -4 }, '{Pil} hoche la tête. {Pil} ne te pose plus jamais de questions.'),
    c('Lui demander pardon', { p: 4, bonheur: 3, karma: 3 }, 'Tu ne t’es jamais excusé{e} auprès de personne. Tu commences par {plui}.'),
  ], { qui: enf(16, 60), si: faceCachee, w: 1.5 }),
];
