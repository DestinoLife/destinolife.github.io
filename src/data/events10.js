// Événements v0.14 « Réputation & Entertainment » : contrats, transferts, sponsors, scandales,
// finales et cérémonies, reconversions. Déclenchés par fameTick (w: 0, jamais tirés au hasard).
import { CAREERS } from './careers.js';
import { RECONVERSIONS } from './fame.js';
import { estEnt, estSportif, exposer } from '../engine/fame.js';

const libre = (s) => s.justice.prison === 0 && !s.cavale;
const agent = (s) => !!s.ent?.agent;
const nomReconv = (s, i) => {
  const o = RECONVERSIONS[s.carriere?.id]?.[i];
  return o ? CAREERS[o[0]].niveaux[o[1]][0] : '';
};

export const EVENTS10 = [
  { id: 'offre_contrat', cat: 'Carrière', w: 0, cond: (s) => estEnt(s) && !!s.ent?.offre && libre(s), pre: exposer,
    txt: '{oNom} te propose un contrat de {oDuree}, environ {€oAnnuel} par an. Sans contrat, tu vis de cachets irréguliers.', ch: [
      { t: 'Signer', h: 'Revenus stables', fx: { signer: 1, bonheur: 3 }, r: 'Poignée de main, photo officielle : c’est signé.' },
      { t: 'Négocier', h: (s) => (agent(s) ? 'Ton agent s’en charge' : 'Risqué sans agent'), fx: { negocier: 0.5 }, r: 'La négociation est terminée.' },
      { t: 'Rester libre', h: 'Liberté, revenus en baisse', fx: { libre: 1 }, r: 'Tu préfères garder ta liberté.' },
    ] },
  { id: 'fin_contrat', cat: 'Carrière', w: 0, cond: (s) => estEnt(s) && !!s.ent?.offre && libre(s), pre: exposer,
    txt: 'Ton contrat avec {cNom} arrive à son terme. {oNom} te propose de continuer {oDuree}, environ {€oAnnuel} par an.', ch: [
      { t: 'Prolonger', fx: { signer: 1, repPro: 2 }, r: 'Tu prolonges. La fidélité est appréciée dans le milieu.' },
      { t: 'Négocier une revalorisation', h: (s) => (agent(s) ? 'Ton agent s’en charge' : 'Risqué sans agent'), fx: { negocier: 0.45 }, r: 'Les discussions ont duré des semaines.' },
      { t: 'Partir libre', h: 'Tester le marché l’an prochain', fx: { libre: 1 }, r: 'Tu quittes {cNom} libre de tout engagement.' },
    ] },
  { id: 'offre_rivale', cat: 'Carrière', w: 0, cond: (s) => estEnt(s) && !!s.ent?.offre && !!s.ent.contrat && libre(s),
    pre: (s) => (exposer(s), (s.tmp.oQui = estSportif(s) ? 'Un club plus ambitieux' : 'Une structure plus prestigieuse')),
    txt: '{oQui}, {oNom}, veut te recruter : environ {€oAnnuel} par an pendant {oDuree}. {cNom} n’a pas envie de te laisser partir.', ch: [
      { t: 'Accepter', h: 'Un cran plus haut', fx: { transfert: 1, bonheur: 6 }, r: 'Nouvelle étape : tu rejoins {oNom}.' },
      { t: 'Rester fidèle', fx: { repPro: 4, repPublic: 2, libreOffre: 1 }, r: 'Tu restes. Le public et tes coéquipiers apprécient.' },
      { t: 'T’en servir pour renégocier', h: (s) => (agent(s) ? 'Ton agent s’en charge' : 'Sans agent, ça peut froisser'), fx: { prolongerMieux: 1, libreOffre: 1 }, r: 'Les discussions avec {cNom} sont tendues.' },
    ] },
  { id: 'sponsor_offre', cat: 'Image', w: 0, cond: (s) => estEnt(s) && !!s.ent?.spOffre && libre(s), pre: exposer,
    txt: '{marque} veut t’associer à sa marque : {€somme} par an pendant trois ans. En échange, tu prêtes ton image à leurs campagnes.', ch: [
      { t: 'Accepter', h: 'Revenus · image engagée', fx: { sponsor: 1 }, r: 'Ton visage est bientôt sur les panneaux.' },
      { t: 'Refuser', h: 'Garder ta liberté', fx: { repPro: 1, sponsorNon: 1 }, r: 'Tu refuses poliment. Pas envie d’être un panneau publicitaire.' },
    ] },
  { id: 'scandale', cat: 'Image', w: 0, cond: (s) => estEnt(s) && libre(s),
    pre: (s) => (s.tmp.affaire = ['une vidéo de toi en soirée qui tourne mal', 'des messages privés sortis de leur contexte', 'une altercation avec un photographe', 'un vieux tweet très maladroit'][Math.floor(s.age % 4)]),
    txt: 'Polémique : {affaire} fait le tour des réseaux. Les journalistes attendent ta réaction.', ch: [
      { t: 'Présenter des excuses sincères', fx: { repPublic: -4, karma: 2 }, r: 'Tes excuses sont plutôt bien reçues. L’affaire retombe vite.' },
      { t: 'Nier en bloc', out: [
        { p: 0.45, fx: { repPublic: -2 }, r: 'Personne ne peut rien prouver. L’histoire s’essouffle.' },
        { p: 1, fx: { repPublic: -18, perdreSponsors: 1, notoriete: -4 }, r: 'De nouvelles preuves sortent. Tes sponsors prennent leurs distances.' },
      ] },
      { t: 'Contre-attaquer sur les réseaux', fx: { repPublic: -10, notoriete: 5 }, r: 'Le clash fait des millions de vues. On parle de toi… pas forcément en bien.' },
    ] },
  { id: 'finale_sport', cat: 'Sport', major: 1, w: 0, cond: (s) => estSportif(s) && !!s.ent?.trophee && libre(s), pre: exposer,
    txt: 'Finale : {trophee}. Dernières minutes, le score est serré, et le ballon arrive vers toi.', ch: [
      { t: 'Prendre tes responsabilités', out: [
        { p: (s) => 0.35 + s.stats.forme / 300, fx: { trophee: 1, notoriete: 6, bonheur: 12 }, r: 'Tu marques ! Le stade explose.' },
        { p: 1, fx: { repPro: -3, bonheur: -8 }, r: 'Raté. La défaite te hante plusieurs nuits.' },
      ] },
      { t: 'Jouer collectif', out: [
        { p: 0.5, fx: { trophee: 1, repPro: 4, bonheur: 8 }, r: 'Passe décisive : vous gagnez ensemble.' },
        { p: 1, fx: { bonheur: -5 }, r: 'Vous perdez de peu. Rien à te reprocher.' },
      ] },
    ] },
  { id: 'ceremonie', cat: 'Cérémonie', major: 1, w: 0, cond: (s) => estEnt(s) && !estSportif(s) && !!s.ent?.trophee && libre(s), pre: exposer,
    txt: 'Tu es nommé{e} : {trophee}. Le soir de la cérémonie, ton cœur bat fort quand on ouvre l’enveloppe.', ch: [
      { t: 'Préparer un discours engagé', out: [
        { p: 0.45, fx: { trophee: 1, repPublic: 4, bonheur: 12 }, r: 'Tu gagnes ! Ton discours fait réagir tout le pays.' },
        { p: 1, fx: { repPublic: 2, bonheur: -3 }, r: 'Le prix t’échappe, mais on retient ta présence.' },
      ] },
      { t: 'Rester simple et remercier', out: [
        { p: 0.45, fx: { trophee: 1, repPro: 3, bonheur: 10 }, r: 'Tu gagnes ! Tes remerciements émeuvent la salle.' },
        { p: 1, fx: { bonheur: -3 }, r: 'Ce ne sera pas pour cette fois. Tu applaudis sincèrement.' },
      ] },
      { t: 'Bouder la cérémonie', fx: { repPro: -4, notoriete: 2 }, r: 'Ta chaise vide fait parler. Le milieu n’apprécie pas.' },
    ] },
  { id: 'reconversion', cat: 'Carrière', w: 0, cond: (s) => estEnt(s) && libre(s),
    pre: (s) => ((s.tmp.rc0 = nomReconv(s, 0)), (s.tmp.rc1 = nomReconv(s, 1))),
    txt: (s) => (estSportif(s) ? 'Ton corps encaisse moins bien les saisons. On te souffle qu’il serait temps de préparer l’après.' : 'Les projets se font rares et on parle moins de toi. Ton entourage te pousse à penser à la suite.'), ch: [
      { t: 'Devenir {rc0}', fx: { reconversion: 0, bonheur: 4 }, r: 'Une nouvelle carrière commence.' },
      { t: 'Devenir {rc1}', c: (s) => !!s.tmp.rc1, fx: { reconversion: 1, bonheur: 4 }, r: 'Une nouvelle carrière commence.' },
      { t: 'Continuer coûte que coûte', fx: { bonheur: -2, repPro: 1 }, r: 'Tu y crois encore. Le travail paiera peut-être.' },
    ] },
];
