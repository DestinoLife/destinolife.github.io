// Discussions avec le joueur : choix, petites scènes jouées (répliques, gestes, émotions), affinité.
// Avec un vrai proche de Destino, « Discuter » et « Se confier » comptent dans la vie (une fois par an, comme en 2D).
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export const CHOIX = [
  { id: 'discuter', t: 'Discuter', icone: 'bulle', destino: 'temps' },
  { id: 'blague', t: 'Raconter une blague', icone: 'rire' },
  { id: 'compliment', t: 'Faire un compliment', icone: 'etoile' },
  { id: 'confier', t: 'Se confier', icone: 'plume', min: 45, destino: 'confier' },
  { id: 'balade', t: 'Se promener ensemble', icone: 'marche', min: 35 },
  { id: 'calin', t: 'Faire un câlin', icone: 'coeur', min: 65 },
];

// {a|b} : accord selon le genre du PNJ (a masculin, b féminin) ; {J:a|b} : selon le joueur
const R = {
  discuter: {
    j: ['Alors, quoi de neuf ?', 'Comment tu vas, vraiment ?', 'Raconte-moi ta journée.', 'Ça fait plaisir de te voir !'],
    top: ['Ça va super ! Justement, j’avais plein de trucs à te raconter.', 'Franchement ? Une belle journée. Et encore mieux maintenant.', 'Trop {content|contente} de te voir ! Viens, on se pose deux minutes.'],
    ok: ['Tranquille. Le boulot, la routine… et toi ?', 'Ça va, ça va. Un peu {fatigué|fatiguée}, mais ça va.', 'Rien de fou. Mais ça fait du bien de parler.'],
    bof: ['Pas trop le temps, là…', 'Mouais. Pas une super journée.', 'On peut parler une autre fois ?'],
    g: { top: ['parle', 'joie'], ok: ['haussement', 'neutre'], bof: ['non', 'gene'] },
  },
  blague: {
    j: ['Pourquoi les plongeurs plongent en arrière ? Sinon ils tombent dans le bateau.', 'Que fait une fraise sur un cheval ? Tagada, tagada !', 'J’ai une blague sur les ascenseurs… elle marche à tous les étages.', 'Tu connais la blague du château de cartes ? Elle tient pas debout.'],
    top: ['Ahaha ! T’es bête… J’adore.', 'Elle est tellement nulle qu’elle est géniale !', 'Je vais la ressortir, celle-là !'],
    ok: ['Pfff… bon, d’accord, elle est pas mal.', 'Ahah, je la connaissais, mais ça marche toujours.'],
    bof: ['…C’était censé être drôle ?', 'Hmm. On va dire que je n’ai rien entendu.'],
    g: { top: ['rire', 'rire'], ok: ['hoche', 'joie'], bof: ['non', 'gene'] },
  },
  compliment: {
    j: ['Ça te va super bien, ce style.', 'Tu as l’air {rayonnant|rayonnante}, aujourd’hui.', 'Tu sais que t’es quelqu’un de génial ?'],
    top: ['Oh… merci, ça me touche vraiment.', 'Arrête, tu vas me faire rougir !', 'C’est adorable. Toi aussi, tu sais.'],
    ok: ['Ah, merci ! C’est gentil.', 'Ahah, merci, j’ai fait un effort.'],
    bof: ['Euh… merci ? C’est un peu bizarre, non ?', 'Tu veux quelque chose, c’est ça ?'],
    g: { top: ['hoche', 'tendre'], ok: ['pouce', 'joie'], bof: ['haussement', 'gene'] },
  },
  confier: {
    j: ['Je peux te dire un truc ? En ce moment, j’ai un peu de mal.', 'J’ai besoin d’en parler à quelqu’un… Tu as deux minutes ?', 'Je me pose beaucoup de questions sur ma vie, ces temps-ci.'],
    top: ['Bien sûr. Je suis là, prends ton temps.', 'Merci de me faire confiance. On va trouver, ensemble.'],
    ok: ['Je t’écoute. Ça va aller, tu sais.', 'Je comprends. Ça arrive à tout le monde.'],
    bof: ['Hmm… Je ne suis pas {sûr|sûre} d’être la bonne personne pour ça.', 'Tu devrais peut-être en parler à quelqu’un d’autre…'],
    g: { top: ['hoche', 'tendre'], ok: ['pense', 'tendre'], bof: ['haussement', 'gene'] },
  },
  balade: {
    j: ['On marche un peu ? Il fait trop bon.', 'Viens, on fait le tour du parc !'],
    top: ['Carrément, j’allais te le proposer !', 'Avec plaisir, je te suis.'],
    ok: ['Allez, un petit tour alors.'],
    bof: ['Pas maintenant, {désolé|désolée}.', 'Une autre fois, d’accord ?'],
    g: { top: ['hoche', 'joie'], ok: ['hoche', 'joie'], bof: ['non', 'gene'] },
  },
  calin: {
    j: ['Viens là, toi.', 'Un câlin ?'],
    top: ['Ooh… ça fait du bien.', 'Je t’adore, tu sais.'],
    ok: ['Ahah, d’accord, viens là !'],
    bof: ['Euh… on n’est pas si proches, si ?'],
    g: { top: ['calin', 'tendre'], ok: ['calin', 'joie'], bof: ['non', 'gene'] },
  },
};
const BASE = { discuter: 0.78, blague: 0.55, compliment: 0.7, confier: 0.62, balade: 0.72, calin: 0.82 };
const GAIN = { top: 6, ok: 3, bof: -3 };

export function creerSocial(ctx) {
  const { hud, pont, joueur, joueurDef, amb } = ctx;
  let cible = null, scene = [], tScene = 0, occupe = false;
  const accorde = (txt, genre) => txt.replace(/\{J:([^|}]*)\|([^}]*)\}/g, (_, a, b) => (joueurDef.genre === 'f' ? b : a)).replace(/\{([^|}]*)\|([^}]*)\}/g, (_, a, b) => (genre === 'f' ? b : a));

  const actionsDestino = (p) => (p.def.rid != null && pont.actionsRel ? pont.actionsRel(p.def.rid) : []);
  function choixDispo(p) {
    const actes = actionsDestino(p);
    return CHOIX.filter((c) => !c.min || p.def.rel >= c.min).map((c) => {
      const a = c.destino && actes.find((x) => x.a === c.destino && x.ok);
      return { ...c, vie: !!a };
    });
  }
  const majPanneau = () => cible && hud.dialogue({ def: cible.def, choix: choixDispo(cible), occupe, note: cible.def.rid != null && pont.occupe?.() ? 'Un événement t’attend dans ta vie : réponds-y pour que vos moments comptent.' : '' });

  function salutation(p) {
    const h = amb.A.heure, nom = joueurDef.prenom;
    const bonjour = h >= 18 || h < 5 ? 'Bonsoir' : 'Bonjour';
    if (p.def.rel >= 75) return pick([`${nom} ! Ça me fait tellement plaisir de te voir.`, `Oh, ${nom} ! Viens là.`, `Te voilà ! J’espérais te croiser.`]);
    if (p.def.rel >= 50) return pick([`Salut ${nom} !`, `Hé, ${nom} ! Ça va ?`]);
    return pick([`${bonjour} !`, `${bonjour}… on se connaît ?`, 'Oui ?']);
  }

  // File de petites actions minutées (pas de setTimeout : tout suit la boucle de rendu)
  const plus = (d, fn) => { scene.push({ t: tScene + d, fn }); };

  return {
    get cible() { return cible; },
    ouvrir(p) {
      if (cible) return;
      cible = p;
      ctx.enDialogue = true;
      p.cerveau.entrerDialogue(joueur);
      joueur.orienterVers(p.c.pos.x, p.c.pos.z);
      joueur.vitesse = 0;
      p.c.regard = joueur.teteMonde(p._rj || (p._rj = joueur.pos.clone()));
      joueur.regard = p.c.teteMonde(p._rp || (p._rp = joueur.pos.clone()));
      p.c.emotion(p.def.rel >= 50 ? 'joie' : 'neutre');
      if (p.def.rel >= 60 && p.c.assis < 0.5) p.c.geste('salut', 1.5);
      hud.bulle(p.c, salutation(p), 2.8);
      hud.replique(p.def.prenom, salutation(p));
      ctx.controle.dialogue(p);
      majPanneau();
    },
    fermer() {
      if (!cible) return;
      const p = cible;
      if (!occupe) {
        const mot = pick(['À plus tard !', 'Prends soin de toi.', amb.A.heure >= 18 ? 'Bonne soirée !' : 'Bonne journée !', 'À bientôt !']);
        hud.bulle(p.c, mot, 2.2);
        p.c.geste('salut', 1.4);
      }
      if (p.cerveau.etat === 'dialogue') p.cerveau.sortirDialogue();
      p.c.regard = null;
      joueur.regard = null;
      joueur.parle = false;
      p.c.parle = false;
      cible = null;
      scene = [];
      occupe = false;
      ctx.enDialogue = false;
      ctx.controle.dialogue(null);
      hud.dialogue(null);
    },
    choisir(id) {
      if (!cible || occupe) return;
      const p = cible, def = p.def, Rx = R[id];
      if (!Rx) return;
      const c = CHOIX.find((x) => x.id === id);
      const vie = c.destino && actionsDestino(p).some((x) => x.a === c.destino && x.ok);
      occupe = true;
      majPanneau();
      // 1. Le joueur parle
      const ligneJ = accorde(pick(Rx.j), def.genre);
      joueur.parle = true;
      joueur.geste(id === 'calin' ? 'salut' : 'parle', 2.2);
      joueur.emotion(id === 'confier' ? 'gene' : 'joie');
      hud.bulle(joueur, ligneJ, 2.4);
      hud.replique('Toi', ligneJ);
      // 2. Réaction selon l'affinité et un peu de hasard
      const score = BASE[id] + (def.rel - 50) / 110 + (Math.random() - 0.5) * 0.5;
      const issue = score > 0.78 ? 'top' : score > 0.38 ? 'ok' : 'bof';
      const [geste, emo] = Rx.g[issue];
      const ligneP = accorde(pick(Rx[issue]), def.genre);
      plus(2.3, () => {
        joueur.parle = false;
        joueur.emotion('neutre');
        p.c.parle = true;
        p.c.emotion(emo);
        if (geste === 'calin') {
          // Câlin : on se rapproche, les deux bras autour
          const dx = p.c.pos.x - joueur.pos.x, dz = p.c.pos.z - joueur.pos.z, l = Math.hypot(dx, dz) || 1;
          ctx.controle.rapprocher(p, 0.52);
          joueur.geste('calin', 2.6);
          p.c.geste('calin', 2.6);
          joueur.emotion('tendre');
          void dx; void dz; void l;
        } else p.c.geste(geste === 'tendre' ? 'hoche' : geste, 2.2);
        if (issue !== 'bof' && geste !== 'calin') p.c.geste('parle', 2.4);
        hud.bulle(p.c, ligneP, 2.8);
        hud.replique(def.prenom, ligneP);
        if (issue === 'top' && id === 'blague') joueur.geste('rire', 1.6);
      });
      plus(4.9, () => {
        p.c.parle = false;
        const avant = def.rel;
        def.rel = Math.max(0, Math.min(100, def.rel + GAIN[issue] + (id === 'calin' && issue === 'top' ? 3 : 0)));
        // Destino : l'action compte dans la vie (le coffre anti-triche contrôle comme un clic)
        const r = vie && issue !== 'bof' ? pont.agir('rel3d', def.rid, c.destino) : null;
        if (r?.r) {
          const rel = pont.etat()?.relations.find((x) => x.id === def.rid);
          if (rel) def.rel = rel.rel;
          hud.toast(r.r, 'vie');
        } else if (def.rel !== avant) hud.toast(`${def.prenom} · affinité ${def.rel > avant ? '+' : ''}${def.rel - avant}`, def.rel > avant ? 'bien' : 'mal');
        if (id === 'balade' && issue !== 'bof') {
          occupe = false;
          const pp = p;
          this.fermer();
          pp.cerveau.suivre(80);
          hud.toast(`${def.prenom} t’accompagne.`, 'bien');
          return;
        }
        occupe = false;
        majPanneau();
      });
    },
    update(dt) {
      tScene += dt;
      if (!scene.length) return;
      const prets = scene.filter((s) => s.t <= tScene);
      scene = scene.filter((s) => s.t > tScene);
      for (const s of prets) s.fn.call(this);
    },
  };
}
