// Scènes des enquêtes de police (moteur : src/engine/enquete.js, affaires : src/data/affaires.js).
// Toutes enchaînées (chain) : jamais tirées au hasard, elles suivent le dossier en cours.
// Le texte, les choix et les résultats se lisent dans le dossier : une même scène sert à toutes les affaires.
import { AFFAIRES } from '../affaires.js';
import { aff, confianceChef, dossier, equipe, lectures, piste, source } from '../../engine/enquete.js';
import { equipier } from '../../engine/police.js';
import { souvenir } from '../../engine/npc.js';
import { clamp, chance } from '../../engine/rng.js';

const AGE = [17, 70];
const cap = (t) => t[0].toUpperCase() + t.slice(1);
// « Moi, je dirais : le fils Morel » ; un prénom garde sa majuscule
const bas = (t) => (/^(Le|La|Les|L’|Elle|Son|Sa|Un|Une)\b/.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
const nom = (s, role) => equipier(s, role)?.prenom;
// enchaine : pas de texte de résultat, la scène suivante s'affiche directement
// Sans dossier (scène restée en file après un départ de la police) : on passe
const passer = { t: 'Continuer', hide: (s) => !!aff(s), r: '', enchaine: 1 };
const scene = (id, txt, ch, o = {}) => ({ id, cat: 'Enquête', age: AGE, w: 0, chain: 1, cond: (s) => !!aff(s), txt: (s) => (dossier(s) ? equipe(s, txt(s, dossier(s))) : 'Le dossier a été repris par un collègue.'), ch: [...ch, passer], ...o });
const eq = (t) => (s) => equipe(s, typeof t === 'function' ? t(s) : t);
const cle = (s, n, i) => Object.keys(dossier(s)?.A[n] || {})[i];

// L'affaire de l'an dernier (s.carriere.echo)
const echo = (s) => { const e = s.carriere?.echo; const A = e && AFFAIRES[e.id]; return A ? { e, A, V: A.versions[e.v] } : null; };
const finEcho = { t: 'Continuer', hide: (s) => !!echo(s), r: '', enchaine: 1 };
const sceneEcho = (id, txt, ch) => ({ id, cat: 'Enquête', age: AGE, w: 0, chain: 1, cond: (s) => !!echo(s), txt: (s) => (echo(s) ? equipe(s, txt(s, echo(s))) : ''), ch: [...ch.map((c) => ({ ...c, fx: (s) => ({ ...(typeof c.fx === 'function' ? c.fx(s) : c.fx), enqEcho: 1 }) })), finEcho] });

export const ENQUETES = [
  // 1-2. Signalement et briefing
  scene('enq_signal', (s, { A }) => `${A.signal} {chef} : ${A.brief}`, [
    { t: 'Prendre l’affaire', fx: { enq: ['prendre', 'seul'] }, r: 'Tu ouvres un dossier neuf. La première page reste blanche un long moment.' },
    { t: (s) => `La prendre avec ${nom(s, 'binome')}`, hide: (s) => !nom(s, 'binome'), fx: { enq: ['prendre', 'binome'] }, r: eq('{binome} attrape sa veste : « On y va. » À deux, vous ferez une démarche de plus.') },
    { t: 'Proposer de la confier à quelqu’un d’autre', fx: { enq: ['prendre', 'laisser'] }, r: eq('{chef} la donne à {rival}. Tu croiseras souvent ce dossier sous son bras, dans le couloir.') },
  ]),

  // 3. Terrain : pas le temps de tout faire
  scene('enq_terrain', (s, { A, a }) => `${A.titre}. ${a.visites > 1 ? `Encore ${a.visites} démarches` : 'Une dernière démarche'} avant de rendre compte à {chef}.${a.vus.length ? '' : ' Par où commencer ?'}`, [
    ...[0, 1, 2, 3].map((i) => ({
      t: (s) => source(s, cle(s, 'sources', i)),
      hide: (s) => !dossier(s) || aff(s).vus.includes(cle(s, 'sources', i)),
      fx: (s) => ({ enq: ['voir', cle(s, 'sources', i)] }),
      r: (s) => equipe(s, dossier(s)?.V.dit[cle(s, 'sources', i)] || ''),
    })),
    { t: 'Rentrer au bureau avec ce que tu as', hide: (s) => !aff(s)?.vus.length, fx: { enq: ['bureau'] }, r: '', enchaine: 1 },
  ]),

  // 4. Analyse : relier, repérer ce qui cloche (on ne te dit pas si tu as raison)
  scene('enq_analyse', (s, { a }) => `Au bureau, tu étales tes notes : ${a.vus.length} démarche${a.vus.length > 1 ? 's' : ''}, des versions qui ne collent pas toutes. Qu’est-ce qui cloche ?`, [
    ...[0, 1, 2].map((i) => ({
      t: (s) => equipe(s, lectures(s)[i]?.[0] || ''),
      hide: (s) => !lectures(s)[i],
      fx: { enq: ['lire', i] },
      r: 'Tu l’entoures deux fois dans ton carnet.',
    })),
    { t: 'Rien ne colle encore', fx: { enq: ['lire', -1] }, r: 'Tu refermes le carnet. Il manque une pièce, tu le sens.' },
  ]),

  // 5. Pistes : il y a de fausses pistes
  scene('enq_piste', () => 'Trois pistes sur le tableau du bureau. Laquelle vas-tu défendre devant {chef} ?', [0, 1, 2].map((i) => ({
    t: (s) => piste(s, cle(s, 'pistes', i)),
    fx: (s) => ({ enq: ['piste', cle(s, 'pistes', i)] }),
    r: (s) => dossier(s)?.A.rPiste || 'Tu épingles cette piste au centre du tableau.',
  }))),

  // 6. Coordination : un autre service, un ancien, ton binôme, ou personne
  scene('enq_coord', () => 'Avant de passer voir {chef}, tu peux t’appuyer sur quelqu’un. Ou pas.', [
    { t: 'Demander une vérification à un autre service', fx: { enq: ['coord', 'labo'] }, r: (s) => (dossier(s)?.a.preuve ? 'Le service rappelle deux jours plus tard : les éléments concordent avec ta piste.' : 'Le service rappelle deux jours plus tard : rien ne concorde. Rien du tout.') },
    { t: (s) => `Demander l’avis de ${nom(s, 'mentor')}`, hide: (s) => !nom(s, 'mentor'), fx: { enq: ['coord', 'mentor'] },
      r: (s) => {
        const d = dossier(s);
        if (!d) return '';
        if (d.a.lu === 1) return equipe(s, '{mentor} relit tout : « Tu as vu ce qu’il fallait voir. Maintenant, il faut le prouver. »');
        const k = d.V.lectures.find((l) => l[2])[1][0];
        return equipe(s, `{mentor} relit tout, longtemps : « Moi, je creuserais de ce côté : ${d.A.sources[k].toLowerCase()}. »`);
      } },
    { t: (s) => `Demander ce qu’en pense ${nom(s, 'binome')}`, hide: (s) => !nom(s, 'binome'), fx: { enq: ['coord', 'binome'] },
      r: (s) => {
        const d = dossier(s);
        if (!d) return '';
        const autres = Object.keys(d.A.pistes).filter((k) => k !== d.V.vrai);
        const avis = chance(0.65) ? d.V.vrai : autres[chance(0.5) ? 0 : 1];
        return `${nom(s, 'binome')} réfléchit : « Moi, je dirais : ${bas(piste(s, avis))}. Mais je peux me tromper. »`;
      } },
    { t: 'Y aller directement, sans perdre de temps', fx: { enq: ['coord', 'seul'] }, r: 'Tu prends le dossier sous le bras et tu frappes à sa porte.' },
  ]),

  // 7. Décision devant le chef
  scene('enq_decision', (s, { a }) => `Bureau de {chef}. « Alors ? Je t’écoute. » Ta piste : « ${piste(s, a.piste)} ».${a.retour ? ' Cette fois, il faut trancher.' : ''}`, [
    { t: (s) => dossier(s)?.A.agir || 'Demander l’interpellation', fx: { enq: ['decider', 'agir'] }, r: '', enchaine: 1 },
    { t: 'Obtenir des aveux, quitte à forcer un peu', hide: (s) => !dossier(s) || !!dossier(s).A.sansAveux, fx: { enq: ['decider', 'aveux'] }, r: '', enchaine: 1 },
    { t: 'Demander encore un peu de temps', hide: (s) => !aff(s) || !!aff(s).retour, fx: { enq: ['temps'] }, r: eq('{chef} soupire : « Une semaine. Pas un jour de plus. »') },
    { t: (s) => dossier(s)?.A.classer || 'Proposer de classer l’affaire', fx: { enq: ['decider', 'classer'] }, r: '', enchaine: 1 },
  ]),

  // 8-9. Résultat, réaction du chef, et ce que tu en fais
  scene('enq_fin_resolue', (s, { a, V }) => `Affaire résolue : ${V.verite} ${a.force ? '{chef} : « Le résultat est là. Mais la prochaine fois, tu fais les choses dans les règles. »' : '{chef} passe la tête dans ton bureau : « Du travail propre. Je m’en souviendrai. »'}`, [
    { t: (s) => `Partager le mérite avec ${nom(s, 'binome')}`, hide: (s) => !nom(s, 'binome'),
      fx: (s) => { const b = equipier(s, 'binome'); if (b) { b.rel = clamp(b.rel + 6); souvenir(s, b, 'Tu as partagé avec ton binôme le mérite d’une affaire.', 2); } return { enqClore: 1, bonheur: 2 }; },
      r: eq('{binome} ne dit rien, mais t’apporte un café le lendemain. Et le surlendemain.') },
    { t: 'Fêter ça avec l’équipe', fx: (s) => { for (const r of ['mentor', 'binome', 'rival']) { const p = equipier(s, r); if (p) p.rel = clamp(p.rel + 3); } return { enqClore: 1, bonheur: 5, sante: -1 }; },
      r: eq('Un bar près du commissariat, tard. {mentor} raconte ses vieilles affaires ; même {rival} trinque avec toi.') },
    { t: 'Rentrer dormir douze heures', fx: { enqClore: 1, bonheur: 3, sante: 2 }, r: 'Tu dors comme une pierre. Au réveil, tu penses déjà au dossier suivant.' },
  ]),
  scene('enq_fin_libre', () => 'Le parquet juge ton dossier trop mince et ne te suit pas. Tu avais peut-être vu juste, mais rien pour le prouver. {chef} : « Des preuves, pas des intuitions. »', [
    { t: 'Garder le dossier sous la main', fx: { enqClore: 1, perf: 2 }, r: 'Tu le ranges dans le tiroir du haut. Pas dans les archives.' },
    { t: 'Te remettre en question', fx: { enqClore: 1, intel: 1, bonheur: -2 }, r: 'Tu relis tout, une nuit entière. Tu vois enfin ce qui manquait.' },
  ]),
  scene('enq_fin_erreur', (s, { a, V }) => `Ta piste, « ${piste(s, a.piste)} », était la mauvaise. Deux semaines plus tard, la vérité tombe : ${V.verite} {chef} ferme la porte : « On s’est trompé de personne. Explique-moi. »`, [
    { t: (s) => `Assumer devant ${nom(s, 'chefbrigade') || 'ton chef'}`, fx: (s) => { confianceChef(s, 6); return { enqClore: 1, perf: -2 }; }, r: eq('{chef} t’écoute jusqu’au bout. « Au moins, tu ne te caches pas. »') },
    { t: 'Aller présenter tes excuses', fx: { enqClore: 1, karma: 4, bonheur: -2 }, r: 'La porte s’ouvre à peine. Puis un peu plus. « Merci d’être venu{e}. Personne ne l’avait fait. »' },
    { t: 'Rejeter la faute sur l’autre service', fx: (s) => { confianceChef(s, -5); const b = equipier(s, 'binome'); if (b) b.rel = clamp(b.rel - 6); return { enqClore: 1, karma: -4 }; },
      r: eq('{chef} ne répond rien. {binome} a tout entendu, et te regarde autrement.') },
  ]),
  scene('enq_fin_nullite', () => 'L’avocat obtient l’annulation des aveux : arrachés sous la pression, ils ne valent rien. Le dossier s’effondre. {chef}, glacial : « Ma signature est sur cette procédure. »', [
    { t: 'Assumer, sans chercher d’excuse', fx: (s) => { confianceChef(s, 5); return { enqClore: 1, perf: -1 }; }, r: eq('{chef} hoche la tête, lentement. « On repart de zéro. Dans les règles. »') },
    { t: 'Dire que tout le monde fait pareil', fx: (s) => { confianceChef(s, -6); return { enqClore: 1, karma: -3 }; }, r: '« Pas dans mon équipe. » La conversation s’arrête là.' },
  ]),
  scene('enq_fin_classee', (s, { A }) => `${A.type === 'Disparition' ? 'Tu choisis d’attendre. Sa mère appelle le commissariat chaque matin.' : 'L’affaire est classée sans suite. La victime l’apprend par un courrier de deux lignes.'} {chef} signe sans un mot.`, [
    { t: 'Appeler toi-même la famille ou la victime', fx: { enqClore: 1, karma: 3, bonheur: -2 }, r: 'Tu expliques, tu t’excuses presque. Un long silence, puis : « Merci d’avoir appelé. »' },
    { t: 'Passer à autre chose', fx: { enqClore: 1 }, r: 'D’autres dossiers attendent. Celui-là, tu l’oublies. Presque.' },
  ]),

  // L'année suivante : les conséquences
  sceneEcho('enq_echo_resolue', (s, { A }) => (A.type === 'Affaire interne'
    ? `L’inspection générale clôt « ${A.titre} ». Certains collègues te saluent plus froidement ; d’autres te serrent la main un peu plus fort.`
    : `Un an après « ${A.titre} », une lettre arrive au commissariat, à ton nom. Quelques lignes, à la main : « Vous avez pris le temps. Merci. »`), [
    { t: 'Garder ça pour toi', fx: { bonheur: 3 }, r: 'Tu n’en parles à personne. Mais tu y repenses souvent, et ça te tient debout.' },
    { t: (s) => `En parler à ${nom(s, 'chefbrigade') || 'ton chef'}`, fx: (s) => { confianceChef(s, 3); return { perf: 2 }; }, r: eq('{chef} hoche la tête : « C’est pour ça qu’on fait ce métier. Ne l’oublie pas. »') },
  ]),
  sceneEcho('enq_echo_libre', (s, { A, V }) => `« ${A.titre} » ressort : tu avais vu juste. ${cap(V.verite)}`, [
    { t: 'Demander à reprendre le dossier', fx: (s) => { confianceChef(s, 4); return { perf: 4, renom: 1 }; }, r: 'Cette fois, le dossier est épais. Tout tient.' },
    { t: 'Laisser un collègue s’en charger', fx: { bonheur: -2 }, r: eq('{rival} récupère le dossier, et les félicitations avec.') },
  ]),
  sceneEcho('enq_echo_erreur', (s, { A }) => `La personne mise en cause à tort dans « ${A.titre} » a porté plainte. L’inspection te convoque pour une audition.${(equipier(s, 'chefbrigade')?.conf ?? 50) >= 65 ? ' {chef} vient témoigner pour toi : « Une erreur, pas une faute. »' : ''}`, [
    { t: 'Dire exactement ce qui s’est passé', fx: (s) => { confianceChef(s, 3); return { karma: 3, perf: -3 }; }, r: 'Tu racontes tout, tes erreurs comprises. Trois heures d’audition, puis un simple rappel à l’ordre.' },
    { t: 'Minimiser ton rôle', out: [
      { p: 0.5, fx: {}, r: 'Tu t’en tiens à la version officielle. Ça passe, cette fois.' },
      { p: 1, fx: (s) => { confianceChef(s, -8); return { perf: -8, karma: -3 }; }, r: 'Le procès-verbal contredit ta version. Un blâme est inscrit à ton dossier.' },
    ] },
  ]),
  sceneEcho('enq_echo_nullite', (s, { A }) => `L’avocat de « ${A.titre} » raconte ta procédure dans le journal local. Ton nom n’y est pas, mais au commissariat, tout le monde sait.`, [
    { t: 'Faire profil bas', fx: { bonheur: -3 }, r: 'Quelques semaines de regards en coin, puis l’affaire s’oublie.' },
    { t: 'Demander une formation sur les auditions', fx: (s) => { confianceChef(s, 4); return { perf: 3, intel: 1 }; }, r: eq('{chef} signe la demande le jour même : « Enfin une bonne idée. »') },
  ]),
  sceneEcho('enq_echo_classee', (s, { A }) => (A.type === 'Violences'
    ? `Elle est revenue au commissariat, le visage tuméfié. Cette fois, elle veut porter plainte. « ${A.titre} » n’aurait jamais dû être classée.`
    : A.type === 'Disparition' ? 'Inès est rentrée d’elle-même, au bout de trois semaines, amaigrie. Sa mère ne te dit plus bonjour.'
      : `Un an après « ${A.titre} », tu croises la victime au marché. Elle détourne les yeux.`), [
    { t: 'Aller vers elle, et assumer', fx: { karma: 2, bonheur: -1 }, r: 'Quelques mots maladroits. Elle t’écoute, sans rien promettre.' },
    { t: 'Détourner les yeux à ton tour', fx: { bonheur: -3 }, r: 'Tu changes de trottoir. Ça ne passe pas, ce genre de chose.' },
  ]),
];
