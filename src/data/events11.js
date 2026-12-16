// Événements v0.17 « Living Stories & Lifestyle » : six récits qui reviennent des années plus tard,
// puis la vie avec un véhicule et des loisirs. Les suites (w: 0) ne sont jamais tirées au hasard :
// elles naissent d'une graine plantée par un choix.
import { rnd, pick } from '../engine/rng.js';
import { exposerFil, filDe } from '../engine/stories.js';
import { vehicules, loisirDe } from '../engine/lifestyle.js';
import { metierOrdinaire } from './careers.js';

const libre = (s) => s.justice.prison === 0 && !s.cavale;
const single = (s) => !s.relations.some((r) => r.vivant && (r.lien === 'partenaire' || r.lien === 'conjoint'));
const ami = (s) => s.relations.filter((r) => r.vivant && r.lien === 'ami').sort((a, b) => b.rel - a.rel)[0];
const PF = ['Inès', 'Clara', 'Nour', 'Léa', 'Aminata', 'Elif', 'Camila', 'Maeva', 'Sarah', 'Lina', 'Jade', 'Yasmine'];
const PH = ['Adam', 'Hugo', 'Rayan', 'Diego', 'Moussa', 'Emre', 'Tiago', 'Lucas', 'Nathan', 'Samir', 'Théo', 'Malik'];
const nomPour = (g) => pick(g === 'f' ? PF : PH);
const genreAttire = (s) => (s.id.attirance === 'hf' ? pick(['h', 'f']) : s.id.attirance || (s.id.genre === 'f' ? 'h' : 'f'));
// Prépare le personnage d'un récit (prénom, genre, accords) au premier événement
const personnage = (s, g = pick(['h', 'f'])) => {
  s.tmp.nomFil = nomPour(g);
  s.tmp.g = g;
  s.tmp.pil = g === 'f' ? 'elle' : 'il';
  s.tmp.Pil = g === 'f' ? 'Elle' : 'Il';
  s.tmp.pe = g === 'f' ? 'e' : '';
};
const data = (s, extra = {}) => ({ nomFil: s.tmp.nomFil, g: s.tmp.g, ...extra });
const suite = (id) => ({ w: 0, cond: (s) => filDe(s, id), pre: exposerFil });

export const EVENTS11 = [
  // ---------- 1. Le projet de l'ami ----------
  { id: 'projet_ami', cat: 'Amitié', age: [18, 32], once: 1, cond: (s) => libre(s) && !!ami(s),
    pre: (s) => { const a = ami(s); s.tmp.nomFil = a.prenom; s.tmp.g = a.genre; s.tmp.pe = a.genre === 'f' ? 'e' : ''; },
    txt: '{nomFil} lance un food-truck de quartier qui marche déjà le week-end. Ton ami{pe} te propose de devenir associé{e} pour 3 000 €.', ch: [
      { t: 'Devenir associé{e}', c: (s) => s.money >= 3000, h: '3 000 € · risqué', fx: (s) => ({ money: -3000, bonheur: 3, graine: { id: 'projet_ami_bilan', min: 3, max: 6, data: data(s) } }), r: 'Tope là. L’aventure commence.' },
      { t: 'Refuser poliment', fx: (s) => ({ graine: { id: 'ami_a_reussi', min: 6, max: 12, data: data(s) } }), r: '{nomFil} comprend. Un peu déçu{pe}, quand même.' },
      { t: 'L’aider sans investir', fx: (s) => ({ bonheur: 2, rel: { lien: 'ami', d: 4 }, graine: { id: 'ami_a_reussi', min: 6, max: 12, data: data(s, { aide: 1 }) } }), r: 'Tu passes tes samedis à servir des burgers. Belle ambiance.' },
    ] },
  { id: 'projet_ami_bilan', cat: 'Amitié', ...suite('projet_ami_bilan'),
    txt: 'Voilà {ans} ans que tu es associé{e} avec {nomFil}. Le food-truck est devenu une petite affaire, et un repreneur fait une offre pour vos parts.', ch: [
      { t: 'Vendre tes parts', out: [
        { p: 0.6, fx: (s) => ({ money: rnd(18000, 60000), bonheur: 8, finFil: 1 }), r: 'Belle plus-value. Vous fêtez ça autour d’un dernier service.' },
        { p: 1, fx: { money: 2000, finFil: 1 }, r: 'L’affaire valait moins que prévu. Tu récupères à peine ta mise.' },
      ] },
      { t: 'Rester associé{e} pour voir grand', out: [
        { p: 0.45, fx: (s) => ({ money: rnd(40000, 120000), bonheur: 10, finFil: 1 }), r: 'Trois camions, un restaurant : ta part vaut une petite fortune.' },
        { p: 1, fx: { bonheur: -8, finFil: 1 }, r: 'L’expansion était de trop. Tout s’arrête, et ta mise avec.' },
      ] },
    ] },
  { id: 'ami_a_reussi', cat: 'Amitié', ...suite('ami_a_reussi'),
    txt: (s) => (s.filActif?.data?.aide ? '{nomFil} a fait de son food-truck une entreprise florissante. Ton ami{pe} n’a pas oublié tes samedis derrière le comptoir.' : '{nomFil} a fait de son food-truck une entreprise florissante, celle où tu as refusé d’investir. Ton ami{pe} t’appelle quand même.'), ch: [
      { t: 'Accepter le poste qu’on te propose', c: (s) => libre(s) && s.age < 60 && metierOrdinaire(s), h: 'Nouveau métier', fx: { job: 'commercial', jobLvl: 1, bonheur: 4, finFil: 1 }, r: 'Te voilà responsable commercial chez ton ami{pe}.' },
      { t: 'Le féliciter sincèrement', fx: (s) => ({ bonheur: s.filActif?.data?.aide ? 5 : 2, karma: 2, finFil: 1 }), r: 'Vous trinquez à sa réussite. Vraiment content{e} pour {plui}.' },
      { t: 'Avoir un pincement au cœur', fx: { bonheur: -3, finFil: 1 }, r: 'Et si tu avais dit oui ?' },
    ] },

  // ---------- 2. Le premier amour ----------
  { id: 'recit_premier_amour', cat: 'Amour', age: [14, 18], once: 1, cond: (s) => libre(s),
    pre: (s) => personnage(s, genreAttire(s)),
    txt: 'Cet été, {nomFil} et toi êtes inséparables : longues soirées, musique, promesses. Ton premier amour.', ch: [
      { t: 'Vivre l’histoire à fond', fx: (s) => ({ bonheur: 8, graine: { id: 'retrouvailles', min: 12, max: 26, data: data(s) } }), r: 'Un été que tu n’oublieras jamais. Puis la rentrée vous sépare.' },
      { t: 'Garder ça pour toi', fx: (s) => ({ bonheur: 4, graine: { id: 'retrouvailles', min: 15, max: 30, data: data(s) } }), r: 'Personne n’en saura rien. C’était à vous.' },
      { t: 'Rester amis', fx: { charisme: 1 }, r: 'Vous préférez ne rien gâcher.' },
    ] },
  { id: 'retrouvailles', cat: 'Amour', ...suite('retrouvailles'),
    txt: 'Des années plus tard, dans une file d’attente, quelqu’un dit ton prénom. C’est {nomFil}, ton premier amour.', ch: [
      { t: 'Prendre un verre ensemble', c: (s) => single(s) && s.age <= 75, out: [
        { p: 0.5, fx: { coupleFil: 1, bonheur: 12, finFil: 1 }, r: 'Les années ont passé, pas l’évidence. Vous voilà ensemble.' },
        { p: 1, fx: { bonheur: 4, amiFil: 1, finFil: 1 }, r: 'Une belle soirée de souvenirs. Vous restez amis.' },
      ] },
      { t: 'Échanger des nouvelles', fx: { bonheur: 5, amiFil: 1, finFil: 1 }, r: 'Vous vous promettez de garder contact. Cette fois, vous le faites.' },
      { t: 'Sourire et passer ton chemin', fx: { bonheur: 2, finFil: 1 }, r: 'Certains souvenirs sont plus beaux intacts.' },
    ] },

  // ---------- 3. Le camarade harcelé ----------
  { id: 'recit_harcelement', cat: 'École', age: [10, 15], once: 1, cond: (s) => libre(s),
    pre: (s) => personnage(s),
    txt: 'Dans la cour, une bande s’acharne sur {nomFil} : son sac vidé par terre, les rires, les insultes.', ch: [
      { t: 'Le défendre', out: [
        { p: 0.7, fx: (s) => ({ karma: 6, reputation: 2, graine: { id: 'dette_honneur', min: 15, max: 25, data: data(s) } }), r: 'La bande recule. {nomFil} te regarde comme un héros.' },
        { p: 1, fx: (s) => ({ karma: 6, sante: -5, graine: { id: 'dette_honneur', min: 15, max: 25, data: data(s) } }), r: 'Tu prends un coup, mais tu ne recules pas.' },
      ] },
      { t: 'Prévenir un adulte', fx: (s) => ({ karma: 3, graine: { id: 'dette_honneur', min: 18, max: 30, data: data(s, { discret: 1 }) } }), r: 'Le CPE intervient. Ça se calme.' },
      { t: 'Regarder ailleurs', fx: (s) => ({ karma: -2, graine: { id: 'remords', min: 8, max: 16, data: data(s) } }), r: 'Ce n’est pas ton problème. Enfin… c’est ce que tu te dis.' },
      { t: 'Rire avec les autres', fx: (s) => ({ karma: -7, reputation: 2, graine: { id: 'passe_ressurgit', min: 10, max: 30, data: data(s) } }), r: 'Quelqu’un filme. Tout le monde rit. Sauf {nomFil}.' },
    ] },
  { id: 'dette_honneur', cat: 'Souvenir', ...suite('dette_honneur'),
    txt: '{nomFil}, que tu avais défendu{pe} au collège, a fait du chemin. {Pil} ne t’a jamais oublié{e} et veut te rendre la pareille.', ch: [
      { t: 'Accepter son coup de pouce', fx: (s) => (s.carriere ? { jobLvl: 1, bonheur: 6, finFil: 1 } : { money: 5000, bonheur: 6, finFil: 1 }), r: (s) => (s.carriere ? 'Une recommandation au bon endroit, et te voilà promu{e}.' : '{Pil} t’aide à repartir du bon pied.') },
      { t: 'Juste boire un café ensemble', fx: { bonheur: 6, amiFil: 1, finFil: 1 }, r: 'Une amitié commence, vingt ans après.' },
    ] },
  { id: 'remords', cat: 'Souvenir', ...suite('remords'),
    txt: '{nomFil} publie un long message : le collège, la cour, les années à se reconstruire. Tu te souviens de ce jour où tu as regardé ailleurs.', ch: [
      { t: 'Lui écrire pour t’excuser', fx: { karma: 5, bonheur: 2, finFil: 1 }, r: '{Pil} te répond simplement : « Merci. Ça compte. »' },
      { t: 'Ne rien faire', fx: { karma: -2, bonheur: -2, finFil: 1 }, r: 'Le malaise reste.' },
    ] },
  { id: 'passe_ressurgit', cat: 'Passé', ...suite('passe_ressurgit'),
    txt: 'Une vieille vidéo refait surface : toi, au collège, en train de te moquer de {nomFil}. Elle circule partout.', ch: [
      { t: 'T’excuser publiquement', fx: { repPublic: -3, karma: 4, finFil: 1 }, r: 'Tes excuses sont jugées sincères. On passe à autre chose.' },
      { t: 'Contacter {nomFil} en privé', out: [
        { p: 0.6, fx: { karma: 5, bonheur: 3, finFil: 1 }, r: '{Pil} accepte tes excuses. Ça te libère d’un poids.' },
        { p: 1, fx: { karma: 2, bonheur: -3, finFil: 1 }, r: '{Pil} ne veut pas te parler. Tu le comprends.' },
      ] },
      { t: 'Faire comme si de rien n’était', fx: { repPublic: -10, karma: -3, finFil: 1 }, r: 'Le silence est mal pris. Tu traînes cette histoire.' },
    ] },

  // ---------- 4. La bêtise de jeunesse ----------
  { id: 'betise_jeunesse', cat: 'Adolescence', age: [14, 18], once: 1, cond: (s) => libre(s),
    txt: 'Un soir, ta bande décide de taguer le gymnase du lycée. Tout le monde te regarde.', ch: [
      { t: 'Suivre la bande', out: [
        { p: 0.65, fx: { reputation: 3, graine: { id: 'passe_judiciaire', min: 8, max: 22 } }, r: 'Personne ne vous voit. Le lendemain, tout le lycée en parle.' },
        { p: 1, fx: { casier: 'Dégradation de bien public', graine: { id: 'passe_judiciaire', min: 8, max: 22 } }, r: 'Les caméras vous ont filmés. Convocation au commissariat.' },
      ] },
      { t: 'Rentrer chez toi', fx: { karma: 2 }, r: 'On te traite de trouillard. Tu dors tranquille.' },
    ] },
  { id: 'passe_judiciaire', cat: 'Passé', w: 0, pre: exposerFil,
    cond: (s) => filDe(s, 'passe_judiciaire'),
    txt: (s) => (s.stats.notoriete >= 25 || ['politique', 'police', 'avocat'].includes(s.carriere?.id) ? 'Un journaliste fouille ton passé et retrouve l’histoire du gymnase tagué quand tu étais ado.' : 'Le fils d’un voisin s’est fait prendre à taguer un mur. Ses parents te demandent conseil : tu as connu ça.'), ch: [
      { t: 'Assumer et en parler franchement', fx: { repPublic: -2, karma: 3, finFil: 1 }, r: 'On apprécie ta franchise. Les erreurs de jeunesse se pardonnent.' },
      { t: 'Minimiser', out: [
        { p: 0.5, fx: { finFil: 1 }, r: 'L’histoire ne va pas plus loin.' },
        { p: 1, fx: { repPublic: -8, finFil: 1 }, r: 'Ta version ne tient pas. Ça te colle à la peau quelques semaines.' },
      ] },
    ] },

  // ---------- 5. Le coup de main ----------
  { id: 'coup_de_main', cat: 'Voisinage', age: [20, 75], once: 1, cond: (s) => libre(s) && !s.chezParents,
    pre: (s) => personnage(s),
    txt: '{nomFil}, qui habite sur ton palier, vient de perdre son travail. {Pil} n’ose pas te demander 500 € pour le loyer.', ch: [
      { t: 'Lui prêter 500 €', c: (s) => s.money >= 500, fx: (s) => ({ money: -500, karma: 4, graine: { id: 'gratitude', min: 2, max: 8, data: data(s) } }), r: '{Pil} a les larmes aux yeux.' },
      { t: 'Lui trouver des petits boulots', fx: (s) => ({ karma: 2, charisme: 1, graine: { id: 'gratitude', min: 3, max: 10, data: data(s, { conseil: 1 }) } }), r: 'Tu passes quelques coups de fil. Ça l’aide un peu.' },
      { t: 'Refuser gentiment', r: 'Tu n’as pas les moyens. {Pil} comprend.' },
    ] },
  { id: 'gratitude', cat: 'Voisinage', ...suite('gratitude'),
    txt: '{nomFil} a retrouvé une bonne situation. {Pil} frappe à ta porte avec une enveloppe et un grand sourire.', ch: [
      { t: 'Ouvrir l’enveloppe', out: [
        { p: 0.6, fx: { money: 1500, bonheur: 6, finFil: 1 }, r: 'Trois fois la somme, et un mot : « Tu m’as sauvé{e} la mise. »' },
        { p: 1, fx: { bonheur: 8, amiFil: 1, finFil: 1 }, r: 'Une invitation à dîner chaque dimanche. Une vraie amitié.' },
      ] },
      { t: 'Refuser l’argent', fx: { karma: 4, bonheur: 5, amiFil: 1, finFil: 1 }, r: '« Garde-le. On est voisins. » Vous devenez inséparables.' },
    ] },

  // ---------- 6. Le professeur qui y croyait ----------
  { id: 'recit_prof', cat: 'École', age: [12, 17], once: 1, cond: (s) => libre(s) && s.stats.intel >= 45,
    pre: (s) => personnage(s),
    txt: '{nomFil}, ton professeur de français, te retient après le cours : « Tu as quelque chose. Ne lâche rien. »', ch: [
      { t: 'L’écouter', fx: (s) => ({ intel: 4, bonheur: 3, graine: { id: 'hommage_prof', min: 18, max: 32, data: data(s) } }), r: 'Ces mots te portent longtemps.' },
      { t: 'Hausser les épaules', fx: { intel: 1 }, r: 'Tu oublies vite… ou presque.' },
    ] },
  { id: 'hommage_prof', cat: 'Souvenir', ...suite('hommage_prof'),
    txt: '{nomFil}, ton ancien professeur de français, part à la retraite. Ses anciens élèves lui organisent une fête surprise.', ch: [
      { t: 'Y aller et lui faire un discours', fx: { bonheur: 9, charisme: 2, karma: 2, finFil: 1 }, r: '{Pil} pleure en t’écoutant. « Je le savais. »' },
      { t: 'Lui écrire une lettre', fx: { bonheur: 5, finFil: 1 }, r: 'Sa réponse, manuscrite, trône encore sur ton bureau.' },
      { t: 'Ne pas y aller', fx: { finFil: 1 }, r: 'Tu avais autre chose de prévu.' },
    ] },

  // ---------- Véhicules ----------
  { id: 'panne', cat: 'Véhicule', w: 0, cond: (s) => vehicules(s).length > 0 && libre(s),
    pre: (s) => (s.tmp.vehicule = vehicules(s)[0].nom.toLowerCase()),
    txt: 'Ta {vehicule} refuse de démarrer un matin de pluie. Le garagiste annonce 900 € de réparations.', ch: [
      { t: 'Réparer', c: (s) => s.money >= 900, fx: { money: -900 }, r: 'Comme neuve. Ou presque.' },
      { t: 'Bricoler toi-même', out: [{ p: 0.5, fx: { bonheur: 3 }, r: 'Un tuto, deux heures, et ça repart !' }, { p: 1, fx: { money: -1400, bonheur: -3 }, r: 'Tu as aggravé la panne. Facture salée.' }] },
    ] },
  { id: 'accident_vehicule', cat: 'Véhicule', w: 0, cond: (s) => vehicules(s).length > 0 && libre(s),
    pre: (s) => (s.tmp.vehicule = vehicules(s)[0].nom.toLowerCase()),
    txt: 'Un soir, sur une route mouillée, ta {vehicule} glisse dans un virage.', ch: [
      { t: 'Freiner fort', out: [{ p: 0.6, fx: { bonheur: -3 }, r: 'Gros frisson, mais rien de cassé.' }, { p: 1, fx: { sante: -15, money: -2500 }, r: 'Le choc est violent. Hôpital, franchise d’assurance.' }] },
      { t: 'Contre-braquer', out: [{ p: (s) => 0.4 + (s.stats.forme || 0) / 300, fx: { bonheur: 2 }, r: 'Réflexe parfait. Tu repars, les mains tremblantes.' }, { p: 1, fx: { sante: -20, money: -3500 }, r: 'Tu finis dans le fossé.' }] },
    ] },
  { id: 'radar', cat: 'Véhicule', w: 0, cond: (s) => vehicules(s).some((v) => v.permis) && libre(s),
    txt: 'Flash ! Un radar t’a pris à 92 au lieu de 80.', ch: [
      { t: 'Payer l’amende', fx: { money: -135 }, r: '135 €, un point en moins. Tu lèves le pied.' },
      { t: 'Contester', out: [{ p: 0.2, r: 'Le radar était mal réglé. Amende annulée !' }, { p: 1, fx: { money: -375 }, r: 'Contestation rejetée, amende majorée.' }] },
    ] },

  // ---------- Loisirs ----------
  { id: 'loisir_concours', cat: 'Loisir', w: 0, cond: (s) => !!loisirDe(s),
    pre: (s) => { const l = loisirDe(s); if (l) s.tmp.loisirConcours = l.nom.toLowerCase(); },
    txt: 'Ton club de {loisirConcours} t’inscrit à un concours régional. Tu es parmi les meilleurs.', ch: [
      { t: 'Donner tout ce que tu as', out: [{ p: 0.4, fx: { bonheur: 10, charisme: 2 }, r: 'Premier prix ! Ta photo est dans le journal local.' }, { p: 1, fx: { bonheur: 3 }, r: 'Belle performance, et de belles rencontres.' }] },
      { t: 'Y aller pour le plaisir', fx: { bonheur: 5 }, r: 'Tu repars sans médaille, mais le sourire aux lèvres.' },
    ] },
];
