// La vie du service de police (moteur : src/engine/service.js, § 20.8 de la feuille de route).
// Mises en file par serviceTick, une par an au plus. {qui} : le collègue dont parle la scène.
import { AFFAIRES } from '../affaires.js';
import { equipe } from '../../engine/enquete.js';
import { RITUELS, concerne, svc } from '../../engine/service.js';
import { enService, equipier } from '../../engine/police.js';
import { chance, clamp } from '../../engine/rng.js';

const AGE = [18, 70];
const qui = (s) => concerne(s)?.prenom || 'Ton collègue';
const f = (s) => concerne(s)?.genre === 'f';
const il = (s) => (f(s) ? 'elle' : 'il'), Il = (s) => (f(s) ? 'Elle' : 'Il'), e = (s) => (f(s) ? 'e' : '');
// {qui} : le prénom du collègue concerné ; {qe}, {qil}, {Qil} : ses accords (le {e} habituel reste celui du joueur)
const remplir = (s, t) => equipe(s, (typeof t === 'function' ? t(s) : t).replace(/\{qui\}/g, qui(s)).replace(/\{qe\}/g, e(s)).replace(/\{qil\}/g, il(s)).replace(/\{Qil\}/g, Il(s)));
const scene = (id, txt, ch, trajet = false) => ({ id, cat: 'Police', age: AGE, w: 0, chain: 1, cond: enService, txt: (s) => remplir(s, txt),
  ch: ch.map((c) => ({ ...c, t: typeof c.t === 'string' && c.t.includes('{') ? (s) => remplir(s, c.t) : c.t, r: typeof c.r === 'string' && c.r ? (s) => remplir(s, c.r) : c.r, fx: trajet ? avecTrajet(c.fx) : c.fx })) });
// Les scènes de parcours appliquent toujours la suite (départ, retraite…), quel que soit le choix
const avecTrajet = (fx) => (s) => ({ ...(typeof fx === 'function' ? fx(s) : fx || {}), trajet: 1 });
const rel = (role, d) => (s) => { const r = role === 'qui' ? concerne(s) : equipier(s, role); if (r) r.rel = clamp(r.rel + d); };
const conf = (d) => (s) => { const c = equipier(s, 'chefbrigade'); if (c) c.conf = clamp((c.conf ?? 50) + d); };
const avec = (...g) => (fx) => (s) => { g.forEach((x) => x(s)); return fx; };
const rituel = (s) => RITUELS[svc(s).rituel] || RITUELS.cafe;
const premiere = (s) => AFFAIRES[s.carriere.enq?.faites?.[0]]?.titre;
const tous = (d) => (s) => s.relations.forEach((r) => { if (r.vivant && r.lien === 'collegue' && r.de === 'police') r.rel = clamp(r.rel + d); });

export const SERVICE = [
  // ---------- Les nouveaux visages ----------
  scene('svc_recrue', (s) => `Une recrue arrive au service${concerne(s) ? ` : {qui}, ${concerne(s).age} ans, tout juste sorti${e(s)} de l’école` : ', tout juste sortie de l’école'}. {chef} fait les présentations : « Tu te souviens de tes débuts ? À ton tour. »`, [
    { t: 'Prendre {qui} sous ton aile', fx: avec(rel('qui', 15))({ service: 'tuteur', perf: 2 }), r: 'Tu lui montres tout : les raccourcis, les pièges, les gens à qui on peut faire confiance. {qui} prend des notes.' },
    { t: 'Confier {qui} à {mentor}', hide: (s) => !equipier(s, 'mentor'), fx: avec(rel('mentor', 3))({}), r: '{mentor} accepte, en soupirant. « Comme pour toi, à l’époque. »' },
    { t: 'Laisser {qui} se débrouiller', fx: avec(rel('qui', -8))({ perf: 1 }), r: 'Tu as tes propres dossiers. {qui} apprend seul{qe}, et ça se voit.' },
  ]),
  scene('svc_recrue_erreur', () => '{qui} a oublié de notifier ses droits à un suspect. La procédure risque de tomber. {qui} vient te voir, livide : « Je fais quoi ? »', [
    { t: 'L’accompagner chez {chef} pour l’avouer', fx: avec(rel('qui', 6), conf(3))({ karma: 3 }), r: '{chef} passe un savon, puis rattrape ce qui peut l’être. {qui} ne refera jamais cette erreur.' },
    { t: 'Corriger le procès-verbal en douce', fx: avec(rel('qui', 10))({ faute: ['rapport', 1], karma: -4 }), r: 'Une date changée, une signature. {qui} te remercie. Tu viens de lui apprendre autre chose que prévu.' },
    { t: 'Laisser {qui} assumer seul{qe}', fx: avec(rel('qui', -10))({}), r: '{qui} affronte {chef} sans toi. Ça passe, de justesse. {Qil} ne te demandera plus conseil.' },
  ], true),

  // ---------- Les parcours des collègues ----------
  scene('svc_retraite', (s) => `Pot de départ à la retraite de {qui}. Trente-cinq ans de service. ${premiere(s) ? `Dans son discours, {qil} parle de toi, et de « ${premiere(s)} », ta première affaire.` : 'Dans son discours, {qil} parle de toi, la recrue d’autrefois.'} ${rituel(s).fete}`, [
    { t: 'Faire un discours à ton tour', fx: avec(rel('qui', 8), tous(2))({ bonheur: 4 }), r: 'Ta voix tremble à la dernière phrase. {qui} fait semblant de ne pas avoir vu.' },
    { t: 'Lui offrir un cadeau de toute l’équipe', fx: avec(rel('qui', 6))({ money: -60, bonheur: 3 }), r: 'Une canne à pêche, signée par tout le service. « Je n’ai jamais pêché de ma vie. » {Qil} rit le premier.' },
    { t: 'Trinquer, et rentrer tôt', fx: { bonheur: 1 }, r: 'Une poignée de main, un « à bientôt ». Le lundi, son bureau est vide.' },
  ], true),
  scene('svc_nouveau_chef', (s) => `{qui} est promu{qe} commissaire, dans une autre ville. Le dernier soir, {qil} te prend à part : ${(concerne(s)?.conf ?? 50) >= 60 ? '« J’ai laissé un mot sur toi à mon successeur. Un bon. »' : '« Mon successeur se fera son avis. Montre-lui mieux qu’à moi. »'}`, [
    { t: 'Remercier {qui} pour tout', fx: { bonheur: 2 }, r: 'Une poignée de main qui dure. Le lendemain, une nouvelle tête derrière son bureau.' },
    { t: 'Lui dire ce que tu n’as jamais osé dire', fx: { bonheur: 3, charisme: 1 }, r: '{Qil} t’écoute jusqu’au bout. « Tu aurais dû me le dire avant. » Puis il sourit.' },
    { t: 'Aller saluer tout de suite le nouveau chef', fx: { perf: 2 }, r: 'Tu te présentes le premier. Le nouveau chef note ton nom, sans rien laisser paraître.' },
  ], true),
  scene('svc_blesse', () => 'Pendant un contrôle routier, une voiture a forcé le barrage. {qui} a été percuté{qe} : jambe cassée, trois côtes. Tu étais à deux mètres.', [
    { t: 'Passer à l’hôpital chaque soir', fx: avec(rel('qui', 15))({ bonheur: -2, sante: -2 }), r: 'Des soirées à jouer aux cartes sur un plateau-repas. {qui} ne dira jamais merci. Ce n’est pas nécessaire.' },
    { t: 'Reprendre ses dossiers en cours', fx: avec(rel('qui', 6))({ perf: 5, sante: -3 }), r: 'Deux piles de dossiers au lieu d’une. Rien ne prend de retard.' },
    { t: 'Voir le psychologue du service', fx: { bonheur: 4 }, r: 'Tu revois la voiture à chaque fois que tu fermes les yeux. Moins souvent, après quelques séances.' },
  ], true),
  scene('svc_retour', (s) => (svc(s).evt?.quitte ? '' : 'Après des mois d’arrêt, {qui} revient au service, avec une canne et beaucoup de choses à rattraper.'), [], true),
  scene('svc_depart', () => '{qui}, ton binôme depuis des années, a obtenu sa mutation : la mer, une petite ville, un poste tranquille. Pot de départ ce soir.', [
    { t: 'Promettre de lui rendre visite', fx: avec(rel('qui', 6))({ bonheur: 2 }), r: '« Tu dis ça. » Tu le dis, et tu le penses.' },
    { t: 'Lui raconter vos pires interventions', fx: avec(tous(3))({ bonheur: 4 }), r: 'Le service entier rit aux larmes. Certaines histoires étaient même vraies.' },
    { t: 'Partir sans dire au revoir', fx: avec(rel('qui', -10))({ bonheur: -2 }), r: 'Tu n’aimes pas les adieux. {qui} non plus, mais {qui} serait resté{qe} pour toi.' },
  ], true),
  scene('svc_rival_promu', () => '{qui} prend la tête de la BAC, la brigade anticriminalité du commissariat. Promotion annoncée au rapport du matin, sous les applaudissements. Avant toi.', [
    { t: 'Féliciter {qui} sincèrement', fx: avec(rel('qui', 15))({ karma: 2 }), r: '{qui} ne s’y attendait pas. Pour la première fois, vous vous serrez la main pour de vrai.' },
    { t: 'Ravaler ta rancœur', fx: { bonheur: -3 }, r: 'Tu applaudis avec les autres. Ça coûte.' },
    { t: 'Demander des comptes à {chef}', fx: avec(conf(-4))({ bonheur: -1 }), r: '« Ton tour viendra. Pas comme ça. » La porte se referme.' },
  ], true),
  scene('svc_disgrace', () => 'On l’a appris ce matin : {qui} a menti dans un rapport, et ça s’est su. Mutation d’office, dans un service dont personne ne veut. {qui} vide son casier, seul{qe}.', [
    { t: 'L’aider à porter ses cartons', fx: avec(rel('qui', 20))({ karma: 4 }), r: '« Pourquoi tu fais ça ? Je t’ai pourri la vie. » Tu ne sais pas trop. Ça te semblait juste.' },
    { t: 'Laisser partir {qui} sans un mot', r: 'Une page se tourne. Le service respire, un peu.' },
    { t: 'Savourer, discrètement', fx: { karma: -2, bonheur: 1 }, r: 'Tu souris dans ton café. Tu n’en es pas très fier{e}.' },
  ], true),
  scene('svc_ami', (s) => `{qui} t’invite à dîner chez ${il(s) === 'il' ? 'lui' : 'elle'}, pour la première fois. Pas de boulot, a promis {qui}. Vous avez parlé boulot toute la soirée, et pas seulement.`, [
    { t: 'L’inviter chez toi la prochaine fois', fx: avec(rel('qui', 8))({ bonheur: 5 }), r: (s) => `Un dîner, puis d’autres. ${qui(s)} n’est plus seulement un collègue${e(s)} : c’est un${e(s)} ami${e(s)}.` },
    { t: 'Garder une certaine distance', fx: { bonheur: 1 }, r: 'Une belle soirée. Mais au travail, tu préfères que le travail reste le travail.' },
  ], true),

  // ---------- Le quotidien ----------
  scene('svc_pause', () => 'Pause café. {rival} raconte à mi-voix que {chef} aurait « des appuis » pour sa prochaine promotion. Les autres écoutent.', [
    { t: 'En rajouter une couche', fx: (s) => { rel('rival', 5)(s); if (chance(0.4)) conf(-6)(s); return { bonheur: 1 }; }, r: 'Tout le monde rit. Personne n’a vu {chef} passer derrière la vitre. Enfin, presque personne.' },
    { t: 'Défendre {chef}, qui n’est pas là', fx: avec(rel('rival', -5), conf(2))({ karma: 2 }), r: '« Toi, tu cherches une promotion. » Tu hausses les épaules. Tu as dit ce que tu pensais.' },
    { t: 'Parler d’autre chose avec {binome}', fx: avec(rel('binome', 4))({ bonheur: 2 }), r: 'Vos enfants, vos vacances, la série du moment. Dix minutes sans uniforme.' },
  ]),
  scene('svc_desaccord', () => 'Au retour d’une intervention ratée, {binome} et {rival} s’accrochent dans le couloir : chacun accuse l’autre d’avoir laissé filer le suspect. Tous les regards se tournent vers toi.', [
    { t: 'Soutenir {binome}', fx: avec(rel('binome', 8), rel('rival', -8))({}), r: '{binome} te lance un regard reconnaissant. {rival} s’en va en claquant la porte.' },
    { t: 'Donner raison à {rival}', fx: avec(rel('rival', 8), rel('binome', -10))({ karma: 1 }), r: 'C’était vrai. {binome} le sait aussi, et t’en veut quand même.' },
    { t: 'Les calmer, puis tout reprendre au calme', fx: avec(rel('binome', 2), rel('rival', 2))({ perf: 3, charisme: 1 }), r: 'Un café, un tableau blanc, la chronologie minute par minute. L’erreur était collective. Elle ne se reproduira pas.' },
    { t: 'Laisser {chef} trancher', r: '{chef} tranche. Personne n’est content, ce qui veut sans doute dire que c’était juste.' },
  ]),
  scene('svc_celebration', (s) => `Pot au commissariat : ton affaire est bouclée, le suspect a été condamné. ${rituel(s).fete} {chef} lève son gobelet : « À ceux qui ne lâchent rien. »`, [
    { t: 'Remercier toute l’équipe', fx: avec(tous(4))({ bonheur: 3 }), r: 'Tu cites chacun par son prénom, même {rival}. Ce soir, c’est une équipe.' },
    { t: 'Rester jusqu’au bout', fx: avec(tous(2))({ bonheur: 5, sante: -2 }), r: 'Il est deux heures du matin. Quelqu’un chante faux. C’est une bonne soirée.' },
    { t: 'Rentrer tôt retrouver les tiens', hide: (s) => !s.relations.some((r) => r.vivant && ['conjoint', 'partenaire', 'enfant'].includes(r.lien)), fx: { bonheur: 3 }, r: 'Tu rentres avant le dessert. Chez toi, on t’attendait.' },
  ]),
  scene('svc_soutien', () => 'Cette affaire ne te lâche pas. Tu n’en parles pas, mais tu dors mal, et ça se voit. {mentor} pose un café devant toi, et s’assoit.', [
    { t: 'Tout lui raconter', hide: (s) => !equipier(s, 'mentor'), fx: avec(rel('mentor', 8))({ bonheur: 5 }), r: '« Moi, c’était il y a vingt ans. J’y pense encore. Mais moins. » Ça aide, étrangement.' },
    { t: 'Prendre rendez-vous avec le psychologue', fx: { bonheur: 6, sante: 2 }, r: 'Le psychologue du service a l’habitude. Toi, tu découvres que tu as le droit d’aller mal.' },
    { t: 'Poser une semaine de congé', fx: { bonheur: 4, perf: -2 }, r: 'Une semaine loin du commissariat. Tu reviens avec moins de cernes.' },
    { t: 'Serrer les dents', fx: { bonheur: -4, sante: -3 }, r: '« Ça va. » Ça ne va pas. Mais tu tiens.' },
  ]),
  scene('svc_briefing', (s) => `Briefing de 7 h. {chef} distribue les missions, puis s’arrête : « Pour ceux qui sont nouveaux, c’est ${s.id.prenom} qui a bouclé ${premiere(s) ? `« ${premiere(s)} »` : 'sa première affaire ici'}. Si vous avez une question, c’est à ${s.id.genre === 'f' ? 'elle' : 'lui'} qu’il faut la poser. »`, [
    { t: 'Proposer une nouvelle façon de travailler', fx: avec(conf(3))({ perf: 4 }), r: '{chef} t’écoute, puis : « Essaie. Un mois. » Le mois se transforme en habitude.' },
    { t: 'Rougir, et passer à la suite', fx: { bonheur: 2 }, r: 'Le service a une mémoire. Tu en fais partie, maintenant.' },
    { t: 'Rappeler que c’était un travail d’équipe', fx: avec(tous(3))({ karma: 1 }), r: '{binome} sourit dans sa tasse.' },
  ]),
  scene('svc_admin', () => '{admin}, au secrétariat depuis vingt ans, a repéré à temps une erreur dans ton dossier d’heures supplémentaires : trois mois de paie qui seraient partis à la trappe.', [
    { t: 'Lui apporter des fleurs', fx: avec(rel('admin', 12))({ money: -30 }), r: 'Les fleurs trônent sur son bureau tout le mois. Bizarrement, tes papiers passent désormais en premier.' },
    { t: 'Un merci rapide entre deux portes', fx: avec(rel('admin', 2))({}), r: '« De rien. » Au secrétariat, on a l’habitude que personne ne remarque rien.' },
    { t: 'Lui demander de t’apprendre les rouages', fx: avec(rel('admin', 8))({ perf: 3, intel: 1 }), r: 'Formulaires, circuits, qui signe quoi. Tu comprends enfin pourquoi rien n’avance, et comment le faire avancer.' },
  ]),
  scene('svc_autre_service', () => '{voisin}, qui dirige la BAC, débarque dans ton bureau : ton affaire recoupe une de ses enquêtes, et la BAC veut la récupérer. « Vous n’avez pas les moyens. Nous, si. »', [
    { t: 'Proposer de travailler ensemble', fx: avec(rel('voisin', 8))({ perf: 4 }), r: 'Deux services, un tableau commun. Pour une fois, l’information circule.' },
    { t: 'Lui laisser l’affaire', fx: avec(rel('voisin', 6), conf(-3))({ perf: -2 }), r: '{voisin} repart avec ton dossier sous le bras. Ton chef apprend la nouvelle, et ne dit rien.' },
    { t: 'Te battre pour la garder', fx: (s) => { rel('voisin', -10)(s); conf(equipier(s, 'chefbrigade')?.trait === 'protecteur' ? 6 : 2)(s); return { perf: 2 }; }, r: '{chef} te soutient devant le commissaire. L’affaire reste chez vous. {voisin} s’en souviendra.' },
  ]),
  scene('svc_astreinte', (s) => { const c = s.relations.find((r) => r.vivant && r.lien === 'enfant' && r.age < 16); return `Tu es d’astreinte ce soir. ${c ? `C’est l’anniversaire de ${c.prenom}, ${c.age} ans.` : 'C’était le soir de votre anniversaire de rencontre.'} À 19 h, le téléphone sonne : une intervention, maintenant.`; }, [
    { t: 'Y aller : c’est le métier', fx: (s) => { s.relations.forEach((r) => { if (r.vivant && ['conjoint', 'partenaire', 'enfant'].includes(r.lien)) r.rel = clamp(r.rel - 5); }); return { perf: 3, bonheur: -4 }; }, r: 'Tu rentres à minuit. Il reste une part de gâteau, et un mot sur la table.' },
    { t: 'Demander à {binome} de te remplacer', fx: avec(rel('binome', -2))({ bonheur: 4 }), r: '« Tu m’en dois une. » {binome} y va. Tu souffles les bougies avec les autres.' },
    { t: 'Ne pas décrocher', fx: avec(conf(-10))({ perf: -6, bonheur: 2 }), r: 'Une belle soirée. Le lendemain, {chef} t’attend dans son bureau.' },
  ]),
];

// svc_retour n'a pas de choix propre : on en donne deux, selon que le collègue revient ou part
SERVICE.find((x) => x.id === 'svc_retour').ch = [
  { t: 'L’accueillir comme il se doit', fx: (s) => ({ bonheur: 3, trajet: 1 }), r: (s) => (svc(s).evt?.quitte ? remplir(s, 'Le jour de son retour, {qui} pose sa démission sur le bureau du chef : « Je ne peux plus. » Tu comprends.') : remplir(s, 'Banderole dans le couloir, gâteau trop sucré. {qui} fait semblant de râler.')) },
  { t: 'Lui laisser le temps de revenir', fx: (s) => ({ trajet: 1 }), r: (s) => (svc(s).evt?.quitte ? remplir(s, '{qui} ne revient pas : démission, par lettre. Un nouveau binôme arrive la semaine suivante.') : remplir(s, '{qui} reprend doucement, les premières semaines au bureau.')) },
];
// Après le départ, le texte de svc_retour ne doit pas être vide
SERVICE.find((x) => x.id === 'svc_retour').txt = (s) => remplir(s, 'Après des mois d’arrêt, {qui} est attendu{qe} au service. Le jour approche.');
