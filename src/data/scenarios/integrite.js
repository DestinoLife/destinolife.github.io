// Corruption et intégrité dans la police (moteur : src/engine/integrite.js, § 20.7 de la feuille de route).
// Mises en file par integriteTick : jamais tirées au hasard. Aucune méthode, seulement des choix et leur prix.
import { equipe } from '../../engine/enquete.js';
import { MOTIFS, decision, integ, preuves } from '../../engine/integrite.js';
import { enService, equipier } from '../../engine/police.js';
import { clamp } from '../../engine/rng.js';

const AGE = [18, 70];
const scene = (id, txt, ch) => ({ id, cat: 'Police', age: AGE, w: 0, chain: 1, cond: enService, txt: (s) => equipe(s, txt(s)), ch });
const eq = (t) => (s) => equipe(s, typeof t === 'function' ? t(s) : t);
const rel = (role, d) => (s) => { const r = equipier(s, role); if (r) r.rel = clamp(r.rel + d); };
const avec = (...f) => (fx) => (s) => { f.forEach((g) => g(s)); return fx; };
const conjoint = (s) => s.relations.find((r) => r.vivant && ['conjoint', 'partenaire'].includes(r.lien));
const prochePris = (s) => s.relations.find((r) => r.id === integ(s).proche);
const nomProche = (s) => prochePris(s)?.prenom || 'Ton frère';
const relProche = (d) => (s) => { const r = prochePris(s); if (r) r.rel = clamp(r.rel + d); };
const QUI = { binome: '{binome}, et le coup porté à un homme menotté', mentor: 'la salle des scellés, et la part de {mentor}', chefbrigade: 'les chiffres que {chef} voulait arranger' };

const SANCTION = { blame: 'un blâme inscrit à ton dossier', suspension: 'six mois de suspension sans salaire', revocation: 'la révocation', poursuites: 'la révocation, et la transmission au parquet' };
const famille = (s) => { const c = conjoint(s); return c ? ` ${c.prenom} est ${c.genre === 'f' ? 'venue' : 'venu'} t’attendre devant le bâtiment.` : ''; };

export const INTEGRITE = [
  // ---------- Les tentations ----------
  scene('int_rapport', () => '{binome} a perdu son sang-froid pendant une interpellation : un coup de trop, sur un homme déjà menotté. Le compte rendu est à signer. « On écrit qu’il s’est débattu. Tu me couvres ? »', [
    { t: 'Signer le compte rendu tel quel', fx: avec(rel('binome', 8))({ faute: ['bavure', 2], karma: -6, bonheur: -3 }), r: eq('Ta signature au bas d’un mensonge. {binome} te tape sur l’épaule. Toi, tu dors mal.') },
    { t: 'Refuser, et signaler les faits', fx: { signale: 'binome', karma: 5 }, r: eq('L’inspection ouvre une enquête sur {binome}. Au vestiaire, on ne te parle plus pareil.') },
    { t: 'Refuser de signer, sans le dénoncer', fx: { silence: 'binome', karma: 1 }, r: eq('Tu écris ta propre version, sobre. {binome} signe seul la sienne. Ce que tu as vu, tu le gardes.') },
  ]),
  scene('int_proche', (s) => `${nomProche(s)} t’appelle depuis une cellule de garde à vue, dans ton propre commissariat : alcool au volant, un accrochage. « Tu peux arranger ça, non ? Personne ne saura. »`, [
    { t: 'Faire disparaître la procédure', fx: avec(relProche(10))({ faute: ['proche', 2], karma: -6 }), r: (s) => `Le dossier n’existe plus. ${nomProche(s)} te serre dans ses bras. Mais un collègue a vu le registre.` },
    { t: 'Refuser : la procédure suivra son cours', fx: avec(relProche(-15))({ karma: 3, bonheur: -3 }), r: (s) => `« Tu choisis ton uniforme plutôt que moi. » ${nomProche(s)} ne t’appelle plus de l’année.` },
    { t: 'Lui trouver un bon avocat, rien de plus', fx: avec(relProche(3))({ money: -800, karma: 2 }), r: 'Tu ne touches à rien, mais tu restes à ses côtés. Il finit par comprendre, un peu.' },
  ]),
  scene('int_info', () => 'Un homme bien habillé t’invite à déjeuner. Il travaille « pour des gens intéressés » par une affaire de ton service : 1 500 € pour savoir où en est l’enquête.', [
    { t: 'Prendre l’argent et parler', fx: { faute: ['info', 2, 1], money: 1500, sale: 1500, tenu: 'info', enveloppe: 1, karma: -8 }, r: 'Un déjeuner, une enveloppe. Il a maintenant ton nom, et ta voix enregistrée sur son téléphone.' },
    { t: 'Refuser et partir', fx: { karma: 2 }, r: 'Tu laisses ta part de l’addition sur la table, et tu t’en vas.' },
    { t: 'Refuser, et signaler l’approche', fx: { signale: 'dehors', karma: 3 }, r: eq('Tu rédiges un rapport le soir même. {chef} le lit deux fois : « Bien. Très bien. »') },
  ]),
  scene('int_chiffres', () => '{chef} pose une pile de plaintes sur ton bureau : « Ces cambriolages, tu les passes en dégradations. Les chiffres de fin d’année, c’est ma tête. »', [
    { t: 'Obéir et requalifier les plaintes', fx: (s) => { const c = equipier(s, 'chefbrigade'); if (c) c.conf = clamp((c.conf ?? 50) + 8); return { faute: ['chiffres', 1], karma: -4 }; }, r: eq('Les cambriolages deviennent des dégradations. {chef} te remercie d’un signe de tête.') },
    { t: 'Refuser poliment', fx: (s) => { const c = equipier(s, 'chefbrigade'); if (c) c.conf = clamp((c.conf ?? 50) - 8); return { karma: 2 }; }, r: '« Je m’en souviendrai. » Et il s’en souvient.' },
    { t: 'Refuser et prévenir la direction', fx: { signale: 'chefbrigade', karma: 4 }, r: eq('La direction ouvre une enquête sur les chiffres du commissariat. {chef} ne te dit plus bonjour.') },
  ]),
  scene('int_scelles', () => 'En rangeant la salle des scellés, tu comptes : il manque de l’argent saisi, et deux montres. {mentor}, gêné : « Ça se fait depuis des années. Une petite part, pour les primes qu’on n’a jamais. Tu en veux ? »', [
    { t: 'Prendre ta part', fx: avec(rel('mentor', 8))({ faute: ['scelles', 2, 1], money: 2500, sale: 2500, karma: -8 }), r: 'Une enveloppe dans ton casier. Tu fais désormais partie de quelque chose. Tu ne sais pas encore quoi.' },
    { t: 'Signaler à l’inspection', fx: { signale: 'mentor', karma: 6 }, r: 'L’inspection vient compter. Trois collègues sont suspendus. Au service, on t’appelle « la balance ».' },
    { t: 'Alerter une journaliste', fx: { lanceur: 1, karma: 4 }, r: 'Tu envoies tes photos à une journaliste d’investigation. Rien ne sort encore : elle vérifie tout.' },
    { t: 'Te taire', fx: { silence: 'mentor' }, r: 'Tu refermes la porte de la salle des scellés. Dans ta tête, elle reste ouverte.' },
  ]),

  // ---------- S'enfoncer, ou être tenu ----------
  scene('int_enveloppe', () => 'Ton contact revient, avec une enveloppe plus épaisse. Cette fois, il ne veut plus seulement savoir où en est l’enquête : il veut des noms.', [
    { t: 'Accepter encore', fx: { faute: ['enveloppe', 2, 1], money: 3000, sale: 3000, karma: -8, bonheur: -5 }, r: 'Tu comptes les billets dans ta voiture. Chez toi, tu ne racontes plus rien de tes journées.' },
    { t: 'Arrêter là', fx: { enveloppe: 0, tenu: 'enveloppe', bonheur: -2 }, r: '« Comme tu veux. » Sa voix n’a pas changé. C’est ce qui t’inquiète.' },
    { t: 'Tout aller raconter à l’inspection', fx: { seDenoncer: 1, bonheur: 3 }, r: 'Tu poses l’enveloppe sur le bureau de l’inspectrice. Elle la regarde longtemps, puis toi.' },
  ]),
  scene('int_chantage', () => 'Un message, sans nom : une photo de toi, une enveloppe à la main. « On a encore besoin de toi. Sinon, l’inspection reçoit ça. »', [
    { t: 'Céder', fx: { faute: ['chantage', 2], bonheur: -6 }, r: 'Tu fais ce qu’on te demande. Tu ne dors plus que quelques heures par nuit.' },
    { t: 'Refuser, advienne que pourra', fx: { denonce: 1, bonheur: -2 }, r: 'Tu effaces le message. Trois semaines plus tard, l’inspection te convoque.' },
    { t: 'Aller toi-même tout dire à l’inspection', fx: { seDenoncer: 1, bonheur: 2 }, r: 'Tu poses la photo sur le bureau de l’inspectrice avant qu’on la lui envoie.' },
  ]),
  scene('int_remords', (s) => `Des mois ont passé. Tu repenses à ${QUI[integ(s).silence[0]] || 'ce que tu as vu'}. Tu ne l’as dit à personne.`, [
    { t: 'Parler enfin', fx: (s) => ({ signale: integ(s).silence[0] || 'dehors', karma: 4 }), r: 'Tu racontes tout, des mois après. On te demande pourquoi si tard. Tu n’as pas de bonne réponse.' },
    { t: 'En parler à quelqu’un qui t’aime', hide: (s) => !conjoint(s) && !s.relations.some((r) => r.vivant && r.lien === 'ami'), fx: (s) => { integ(s).silence = []; return { bonheur: 4 }; }, r: 'Tu n’as rien réglé. Mais tu n’es plus seul{e} à porter ça.' },
    { t: 'Garder ça pour toi', fx: (s) => { integ(s).silence = []; return { bonheur: -4 }; }, r: 'Tu ranges ça avec le reste. Ça prend de la place.' },
  ]),

  // ---------- Lanceur d'alerte, et l'intégrité reconnue ----------
  scene('int_lanceur', () => 'L’article sort : « Scellés : le commissariat qui se servait ». Tes photos sont en une. La direction cherche d’où vient la fuite.', [
    { t: 'Témoigner à visage découvert', fx: (s) => { s.relations.filter((r) => r.vivant && r.de === 'police' && r.role !== 'chefbrigade').forEach((r) => { r.rel = clamp(r.rel - 12); }); return { signale: 'dehors', notoriete: 8, renom: 2, bonheur: -3 }; },
      r: 'Ton visage au journal de 20 h. Le préfet promet une enquête. Au service, plus personne ne déjeune avec toi.' },
    { t: 'Rester anonyme', fx: { signale: 'dehors' }, r: 'La fuite reste sans nom. L’enquête de l’inspection, elle, avance, et trois collègues sont suspendus.' },
    { t: 'Nier avoir parlé', fx: { karma: -2, bonheur: -2 }, r: 'Tu nies. La journaliste protège sa source. Tu te sens lâche, et soulagé{e}.' },
  ]),
  scene('int_reconnu', () => 'La direction te reçoit : « Vous avez signalé ce que d’autres ont laissé passer. Nous cherchons quelqu’un pour accompagner ceux qui hésitent à le faire. »', [
    { t: 'Devenir {référent|référente} déontologie', fx: (s) => { s.relations.filter((r) => r.vivant && r.de === 'police' && r.role === 'rival').forEach((r) => { r.rel = clamp(r.rel - 6); }); return { renom: 2, perf: 5, karma: 3 }; },
      r: 'Une plaque sur ta porte. Ceux qui frappent le font tard, discrètement. Certains collègues t’évitent.' },
    { t: 'Refuser : tu préfères le terrain', fx: { perf: 2 }, r: '« Je comprends. La porte reste ouverte. »' },
  ]),

  // ---------- L'inspection : soupçon, enquête, décision ----------
  scene('int_igpn_soupcon', (s) => `Convocation à l’Inspection générale. Objet du soupçon : ${MOTIFS[integ(s).igpn?.motif] || 'des manquements'}. L’inspectrice le précise d’emblée : « À ce stade, c’est un soupçon. Pas une preuve. »${conjoint(s) ? ` Le soir, ${conjoint(s).prenom} voit bien que quelque chose ne va pas.` : ''}`, [
    { t: 'Tout reconnaître', hide: (s) => !integ(s).fautes.length, fx: { igpn: 'aveu', bonheur: 2 }, r: 'Tu racontes tout. Ça dure quatre heures. En sortant, tu respires mieux que depuis des mois.' },
    { t: 'Répondre à tout, pièces à l’appui', fx: { igpn: 'coop' }, r: (s) => (integ(s).fautes.length ? 'Tu réponds, mais certaines réponses ne collent pas. L’inspectrice les relit à voix haute.' : 'Tu réponds à chaque question, plannings et comptes rendus à l’appui. L’inspectrice prend des notes.') },
    { t: 'Nier en bloc', hide: (s) => !integ(s).fautes.length, fx: { igpn: 'nie' }, r: '« Je ne vois pas de quoi vous parlez. » L’inspectrice note, sans lever les yeux.' },
    { t: 'Te taire et prendre un avocat', fx: { igpn: 'avocat' }, r: 'Ton avocate parle pour toi. 1 500 € d’honoraires, et un dossier qui avance moins vite.' },
  ]),
  scene('int_igpn_decision', (s) => {
    const d = decision(s);
    if (d === 'blanchi') return 'Conclusions de l’inspection : la dénonciation ne reposait sur rien. L’enquête est classée, ton dossier reste blanc.';
    if (d === 'doute') return 'Conclusions : faute de preuves suffisantes, l’enquête est classée. L’inspectrice te raccompagne : « Je n’ai pas pu le prouver. Ça ne veut pas dire que je vous crois. »';
    return `Conseil de discipline. ${preuves(s) >= 100 ? 'Tes aveux sont au dossier.' : 'Les preuves sont sur la table.'} Sanction proposée : ${SANCTION[d]}.${famille(s)}`;
  }, [
    { t: 'Reprendre le travail', hide: (s) => !['blanchi', 'doute'].includes(decision(s)), fx: { igpnFin: 'accepte' }, r: '' , enchaine: 1 },
    { t: 'Demander qui t’a dénoncé{e}', hide: (s) => decision(s) !== 'blanchi', fx: avec(rel('rival', -10))({ igpnFin: 'accepte' }), r: 'On ne te le dira pas. Mais tu as ta petite idée, et ça se voit.' },
    { t: 'Tout reconnaître, maintenant', hide: (s) => decision(s) !== 'doute', fx: { igpn: 'aveu', igpnFin: 'accepte', karma: 6, bonheur: 3 }, r: 'L’inspectrice repose son stylo. « Pourquoi maintenant ? » Tu ne sais pas. Parce que c’était trop lourd.' },
    { t: 'Accepter la sanction', hide: (s) => ['blanchi', 'doute'].includes(decision(s)), fx: { igpnFin: 'accepte', karma: 2 }, r: (s) => (['revocation', 'poursuites'].includes(s.tmp?.igpn) ? 'Tu rends ta carte et ton arme. Tu rentres chez toi à pied.' : 'Tu signes. Tu reviendras, et il faudra tout regagner.') },
    { t: 'Faire un recours', hide: (s) => !['suspension', 'revocation'].includes(decision(s)), fx: { igpnFin: 'recours' }, r: (s) => `Deux mille euros d’avocat. Décision finale : ${SANCTION[s.tmp?.igpn] || 'la même'}.` },
  ]),
  scene('int_reparer', (s) => `Le temps a passé depuis ${integ(s).sanction?.type === 'suspension' ? 'ta suspension' : integ(s).sanction?.type === 'blame' ? 'ton blâme' : 'tes aveux'}. Au vestiaire, certains te regardent encore de travers.`, [
    { t: 'Témoigner devant les élèves de l’école', fx: { reparer: 'temoigner', karma: 5, renom: 1 }, r: 'Tu racontes ta chute à quarante élèves. Personne ne bouge. À la fin, une main se lève : « Comment on dit non ? »' },
    { t: 'Demander pardon à ceux que tu as trahis', fx: { reparer: 'pardon', karma: 3, bonheur: 3 }, r: 'Certains acceptent tes excuses. D’autres non. C’est leur droit.' },
    { t: 'Faire ton travail, irréprochable', fx: { reparer: 'travail', perf: 8 }, r: 'Pas de discours. Des dossiers propres, l’un après l’autre. Ça finit par se voir.' },
  ]),
];
