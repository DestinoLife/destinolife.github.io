// Distribution (qui vit dans le quartier) et vie des PNJ : flâner, s'asseoir, discuter entre eux,
// cuisiner, se reposer au coin du feu, saluer le joueur, le suivre en balade.
import { SKINS, HAIR_COLORS, EYES, look3d } from '../data/look.js';
import { lienNom } from '../engine/core.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { repousserDecor, ecarter } from './collisions.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const PRENOMS = {
  f: ['Camille', 'Chloé', 'Manon', 'Sofia', 'Jade', 'Nina', 'Aïcha', 'Louise', 'Yasmine', 'Clara', 'Maëlys', 'Zoé'],
  h: ['Yanis', 'Théo', 'Karim', 'Léon', 'Lucas', 'Rayan', 'Bilal', 'Hugo', 'Malo', 'Sacha', 'Nathan', 'Elias'],
};

// Palette de tenues chaleureuse : chaque habitant a ses couleurs
const HAUTS = ['#f3ead8', '#d9a441', '#c0603f', '#7ea58a', '#2f4a6b', '#8e3b46', '#5b7fa6', '#f4f1ea', '#6b7a4a', '#e6b8a2', '#3a3a44', '#b98a5e'];
const BAS = ['#2f3a56', '#4a5f86', '#c9b48f', '#2a2a2e', '#6d6a66', '#5a4a3a', '#7d8a6a'];
const CHAUSSURES = ['#f2efe8', '#2a2420', '#8a5a3a', '#e9e1d3', '#3a3f4a'];
export const tenueAleatoire = () => ({ top: pick(HAUTS), basC: pick(BAS), shoes: pick(CHAUSSURES) });

export function lookAleatoire(genre) {
  const iPeau = Math.floor(Math.random() * SKINS.length);
  const fonce = iPeau >= 4;
  let coiffure = genre === 'f' ? pick(['long', 'queue', 'chignon', 'boucles', 'court', 'tresses', 'long']) : pick(['court', 'fade', 'boucles', 'rase', 'court', 'fade']);
  if (fonce && coiffure === 'boucles' && Math.random() < 0.6) coiffure = 'afro';
  const naturels = fonce ? [0, 1] : [0, 1, 2, 3, 4, 5, 6];
  return {
    peau: SKINS[iPeau], coiffure, cheveuxC: HAIR_COLORS[pick(naturels)][0], yeux: pick(EYES)[0],
    barbe: genre === 'f' ? 'none' : pick(['none', 'none', 'trois', 'barbe', 'moustache', 'bouc']),
    corpulence: pick(['mince', 'normal', 'normal', 'costaud']), style: pick(['casual', 'casual', 'chic', 'street', 'sport']),
    acc: Math.random() < 0.18 ? ['lunettes'] : [], foulardC: '#4b3a78',
  };
}

const MAISON_LIENS = ['conjoint', 'partenaire', 'enfant', 'mere', 'pere', 'fratrie', 'grandparent'];
const PARC_LIENS = ['ami', 'collegue', 'ex', 'cousin', 'oncle', 'neveu', 'excollegue', 'petitenfant'];

// Qui est dans le quartier : les vrais proches de la vie en cours, sinon une distribution de démonstration
export function distribution(S, max) {
  const def = (o) => ({ rel: 50, rid: null, outfit: undefined, tenue: o.id === 'joueur' ? null : tenueAleatoire(), ...o, look: look3d(o.look) });
  let joueur, pnjs = [];
  if (S) {
    joueur = def({ id: 'joueur', prenom: S.id.prenom, genre: S.id.genre, age: S.age, look: S.look });
    const vivants = S.relations.filter((r) => r.vivant && r.look && r.lien !== 'contact');
    const titre = (r) => lienNom(r);
    const enfantJoueur = S.age < 18;
    const maison = vivants
      .filter((r) => MAISON_LIENS.includes(r.lien) && (enfantJoueur ? ['mere', 'pere', 'fratrie', 'grandparent'].includes(r.lien) : ['conjoint', 'partenaire', 'enfant'].includes(r.lien) || r.lien === 'mere'))
      .sort((a, b) => MAISON_LIENS.indexOf(a.lien) - MAISON_LIENS.indexOf(b.lien))
      .slice(0, 3);
    const roles = ['cuisine', 'canape', 'fauteuil'];
    maison.forEach((r, i) => pnjs.push(def({ id: 'r' + r.id, rid: r.id, prenom: r.prenom, genre: r.genre, age: r.age, look: r.look, lien: titre(r), rel: r.rel, role: roles[i] })));
    const amis = vivants.filter((r) => !maison.includes(r) && (PARC_LIENS.includes(r.lien) || MAISON_LIENS.includes(r.lien))).sort((a, b) => b.rel - a.rel).slice(0, 4);
    const rolesParc = ['banc', 'groupe', 'groupe', 'flane'];
    amis.forEach((r, i) => pnjs.push(def({ id: 'r' + r.id, rid: r.id, prenom: r.prenom, genre: r.genre, age: r.age, look: r.look, lien: titre(r), rel: r.rel, role: rolesParc[i], groupe: 0 })));
  } else {
    const g = Math.random() < 0.5 ? 'f' : 'h';
    joueur = def({ id: 'joueur', prenom: 'Toi', genre: g, age: 27, look: lookAleatoire(g), demo: true });
    const D = [
      { prenom: 'Nadia', genre: 'f', age: 54, lien: 'Mère', rel: 82, role: 'cuisine' },
      { prenom: 'Jules', genre: 'h', age: 22, lien: 'Frère', rel: 68, role: 'canape' },
      { prenom: 'Léa', genre: 'f', age: 27, lien: 'Meilleure amie', rel: 88, role: 'banc' },
      { prenom: 'Malik', genre: 'h', age: 29, lien: 'Ami', rel: 72, role: 'groupe', groupe: 0 },
      { prenom: 'Inès', genre: 'f', age: 31, lien: 'Voisine', rel: 55, role: 'groupe', groupe: 0 },
      { prenom: 'Rose', genre: 'f', age: 76, lien: 'Voisine', rel: 64, role: 'flane' },
    ];
    D.forEach((d, i) => pnjs.push(def({ id: 'd' + i, ...d, look: lookAleatoire(d.genre) })));
    pnjs[5].look.coiffure = 'chignon';
  }
  // Passants anonymes pour animer le quartier
  const pris = new Set(pnjs.map((p) => p.prenom).concat(joueur.prenom));
  const anonymes = [['groupe', 1], ['groupe', 1], ['flane'], ['kiosque'], ['flane'], ['banc']];
  for (const [role, groupe] of anonymes) {
    if (pnjs.length >= max) break;
    const genre = Math.random() < 0.5 ? 'f' : 'h';
    let prenom = pick(PRENOMS[genre]);
    for (let k = 0; k < 6 && pris.has(prenom); k++) prenom = pick(PRENOMS[genre]);
    pris.add(prenom);
    pnjs.push(def({ id: 'a' + pnjs.length, prenom, genre, age: 18 + Math.floor(Math.random() * 50), look: lookAleatoire(genre), lien: genre === 'f' ? 'Passante' : 'Passant', rel: 40, role, groupe }));
  }
  // Un rôle « groupe » doit avoir un partenaire, sinon il flâne
  const parGroupe = {};
  for (const p of pnjs) if (p.role === 'groupe') (parGroupe[p.groupe] ||= []).push(p);
  for (const l of Object.values(parGroupe)) if (l.length < 2) l[0].role = 'flane';
  return { joueur, pnjs: pnjs.slice(0, max) };
}

// ---------- Cerveau ----------
const PAPOTE = [
  'Tu as vu ce ciel ?', 'Il fait tellement doux.', 'Le café du kiosque est trop bon.', 'On se fait un ciné ce week-end ?',
  'J’ai enfin fini mon projet !', 'Ma sœur arrive demain.', 'Tu as testé la nouvelle boulangerie ?', 'Haha, arrête !',
  'Sérieux ?!', 'J’adore ce quartier.', 'Raconte, raconte !', 'Non mais attends…', 'C’est trop mignon.', 'On devrait faire ça plus souvent.',
];
const PAPOTE_PLUIE = ['On aurait dû prendre un parapluie !', 'J’adore l’odeur de la pluie.', 'Ça rafraîchit, au moins.'];
const PAPOTE_NUIT = ['Il commence à faire frais.', 'Regarde, on voit les étoiles.', 'Allez, encore cinq minutes.'];
const PAPOTE_MATIN = ['Bien dormi ?', 'J’ai besoin d’un deuxième café.', 'Quelle belle matinée.'];

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export class Cerveau {
  constructor(def, corps, monde, ctx) {
    this.def = def;
    this.c = corps;
    this.m = monde;
    this.ctx = ctx;
    this.etat = 'repos';
    this.chemin = [];
    this.t = Math.random() * 4;
    this.vitMax = def.age >= 70 ? 0.75 : def.age < 13 ? 1.3 : 1.15 + Math.random() * 0.2;
    this.salue = -999;
    this.prev = -1;
    this.papoteCD = 10 + Math.random() * 10;
    this._r = new Vector3();
  }

  // Chemin dans le graphe : du nœud le plus proche jusqu'au nœud cible, puis le point final
  allerVers(x, z, fin) {
    // Chemin calculé sur la grille de navigation (contourne murs, meubles, arbres) ; le point final exact
    // est ajouté même s'il est dans un meuble (place sur un banc, au canapé…)
    const trace = this.ctx.nav?.chemin(this.c.pos.x, this.c.pos.z, x, z);
    if (trace) {
      const der = trace[trace.length - 1];
      if (!der || Math.hypot(der.x - x, der.z - z) > 0.05) trace.push({ x, z });
      this.chemin = trace;
      this.fin = fin;
      this.etat = 'marche';
      return;
    }
    const N = this.m.nav;
    const proche = (px, pz) => N.reduce((b, n, i) => (Math.hypot(n.x - px, n.z - pz) < Math.hypot(N[b].x - px, N[b].z - pz) ? i : b), 0);
    const a = proche(this.c.pos.x, this.c.pos.z), b = proche(x, z);
    const prev = new Map([[a, -1]]);
    const file = [a];
    while (file.length) {
      const n = file.shift();
      if (n === b) break;
      for (const v of N[n].v) if (!prev.has(v)) { prev.set(v, n); file.push(v); }
    }
    const pts = [];
    for (let n = b; n !== -1 && n !== undefined; n = prev.get(n)) pts.unshift({ x: N[n].x, z: N[n].z });
    if (Math.hypot(pts[0]?.x - this.c.pos.x, pts[0]?.z - this.c.pos.z) < 0.5) pts.shift();
    pts.push({ x, z });
    this.chemin = pts;
    this.fin = fin;
    this.etat = 'marche';
  }

  flaner() {
    const N = this.m.nav;
    let cur = this.noeud ?? N.reduce((b, n, i) => (Math.hypot(n.x - this.c.pos.x, n.z - this.c.pos.z) < Math.hypot(N[b].x - this.c.pos.x, N[b].z - this.c.pos.z) ? i : b), 0);
    const voisins = N[cur].v.filter((v) => v !== this.prev);
    const next = pick(voisins.length ? voisins : N[cur].v);
    this.prev = cur;
    this.noeud = next;
    this.chemin = [{ x: N[next].x + (Math.random() - 0.5) * 1.2, z: N[next].z + (Math.random() - 0.5) * 1.2 }];
    this.fin = () => {
      if (Math.random() < 0.3) { this.etat = 'pause'; this.t = 2 + Math.random() * 5; if (Math.random() < 0.4) this.c.geste('telephone', this.t); }
      else this.flaner();
    };
    this.etat = 'marche';
  }

  // Placement initial selon le rôle : la vie est déjà en cours quand on arrive
  installer() {
    const d = this.def, s = this.m.spots, c = this.c;
    if (['cuisine', 'canape', 'fauteuil'].includes(d.role)) {
      const sp = s.maison.find((x) => x.id === d.role);
      c.placer(sp.x, sp.z, sp.yaw);
      c.pos.y = sp.y || 0;
      if (sp.assis) { c.assisCible = c.assis = 1; this.etat = 'assis'; }
      else this.etat = 'cuisine';
      this.spot = sp;
    } else if (d.role === 'banc') {
      const b = s.bancs.find((x) => x.libre);
      if (!b) return this.def.role = 'flane', this.installer();
      b.libre = false;
      c.placer(b.x, b.z, b.yaw);
      c.assisCible = c.assis = 1;
      this.etat = 'assis';
      this.spot = b;
    } else if (d.role === 'groupe' || d.role === 'kiosque') {
      const g = d.role === 'kiosque' ? s.groupes[2] : s.groupes[d.groupe === 1 ? 1 : 0];
      const membres = this.ctx.cerveaux.filter((x) => x.def.role === d.role && (d.role === 'kiosque' || x.def.groupe === d.groupe));
      const i = membres.indexOf(this), n = Math.max(2, membres.length);
      const a = (i / n) * Math.PI * 2 + (d.role === 'kiosque' ? 0.8 : 0.3);
      c.placer(g.x + Math.cos(a) * 0.62, g.z + Math.sin(a) * 0.62);
      c.orienterVers(g.x, g.z);
      c.yaw = c.yawCible;
      const cle = d.role + (d.groupe || 0);
      this.ctx.groupes ||= {};
      this.groupe = this.ctx.groupes[cle] ||= { centre: g, membres, t: 0 };
      this.etat = d.role === 'kiosque' ? 'kiosque' : 'groupe';
      if (d.role === 'kiosque') c.geste('rechauffe', 9999);
    } else {
      const N = this.m.nav;
      const n = Math.floor(Math.random() * N.length);
      c.placer(N[n].x, N[n].z, Math.random() * 6);
      this.noeud = n;
      this.flaner();
    }
  }

  // Évitement : on contourne les personnes (joueur compris) situées devant soi sur le trajet.
  // Résultat dans this._u (pas d'objet créé à chaque image).
  eviter(ux, uz, joueur, reste) {
    const u = this._u || (this._u = { x: 0, z: 0 });
    u.x = ux; u.z = uz;
    if (this.etat === 'suit' || this.fantome > 0 || reste < 0.9) return u;
    const L = this.ctx.persos || [];
    let lx = 0, lz = 0;
    for (let i = -1; i < L.length; i++) {
      const o = i < 0 ? joueur : L[i].c;
      if (o === this.c) continue;
      const dx = o.pos.x - this.c.pos.x, dz = o.pos.z - this.c.pos.z, d = Math.hypot(dx, dz);
      if (d > 1.6 || d < 1e-3) continue;
      const devant = (dx * ux + dz * uz) / d;
      if (devant < 0.3) continue;
      const cote = dx * uz - dz * ux >= 0 ? 1 : -1; // l'autre est à droite → on s'écarte vers la gauche
      const k = (1.6 - d) / 1.6 * devant;
      lx -= uz * cote * k; lz += ux * cote * k;
    }
    const nx = ux + lx * 1.4, nz = uz + lz * 1.4, n = Math.hypot(nx, nz) || 1;
    u.x = nx / n; u.z = nz / n;
    return u;
  }

  // Après un pas : décor, puis écart avec les autres (sauf à l'arrivée, où les places sont serrées)
  collisions(joueur, reste) {
    const col = this.ctx.col, p = this.c.pos;
    const arrivee = this.etat === 'marche' && this.chemin.length <= 1 && reste < 1.5;
    if (col && !arrivee) repousserDecor(p, 0.28, col);
    if (arrivee || this.fantome > 0) return;
    ecarter(p, joueur.pos, this.etat === 'suit' ? 0.75 : 0.6);
    if (this.etat === 'suit') return;
    const L = this.ctx.persos || [];
    for (let i = 0; i < L.length; i++) if (L[i].c !== this.c) ecarter(p, L[i].c.pos, 0.55);
  }

  update(dt, t, joueur) {
    const c = this.c, d = this.def;
    this.t -= dt;
    if (this.fantome > 0) this.fantome -= dt;
    let v = 0;
    const dj = dist(c.pos, joueur.pos);

    if (this.etat === 'marche' || this.etat === 'suit') {
      let cible = this.chemin[0];
      if (this.etat === 'suit') {
        const behind = 1.3;
        cible = { x: joueur.pos.x - Math.sin(joueur.yaw + 0.6) * behind, z: joueur.pos.z - Math.cos(joueur.yaw + 0.6) * behind };
      }
      if (cible) {
        const dx = cible.x - c.pos.x, dz = cible.z - c.pos.z, l = Math.hypot(dx, dz);
        const arrive = this.etat === 'suit' ? l < 0.45 : l < 0.3;
        if (!arrive) {
          const vmax = this.etat === 'suit' ? Math.min(joueur.vitesse + 0.4, 3.2) * Math.min(1, l / 1.2) + (l > 3 ? 1 : 0) : this.vitMax;
          v = Math.min(vmax, l / dt);
          const { x: ux, z: uz } = this.eviter(dx / l, dz / l, joueur, l);
          const ox = c.pos.x, oz = c.pos.z;
          c.pos.x += ux * v * dt;
          c.pos.z += uz * v * dt;
          this.collisions(joueur, l);
          // Coincé (quelqu'un d'immobile sur le chemin) : on passe à travers les gens un court instant
          const fait = Math.hypot(c.pos.x - ox, c.pos.z - oz);
          this.bloque = fait < v * dt * 0.35 ? (this.bloque || 0) + dt : 0;
          if (this.bloque > 1.2) { this.fantome = 1.5; this.bloque = 0; }
          c.orienter(Math.atan2(ux, uz));
        } else if (this.etat === 'marche') {
          this.chemin.shift();
          if (!this.chemin.length) { this.etat = 'repos'; this.fin?.(); }
        } else if (joueur.vitesse < 0.1) c.orienterVers(joueur.pos.x, joueur.pos.z);
      }
      if (this.etat === 'suit' && this.t < 0) this.lacher();
    } else if (this.etat === 'pause') {
      if (this.t < 0) this.flaner();
    } else if (this.etat === 'groupe' || this.etat === 'papote') {
      // Conversation : chacun son tour, gestes, hochements, rires
      const g = this.groupe;
      if (this.etat === 'papote' && g.fin < t) return this.finPapote();
      const libres = g.membres.filter((x) => x.etat === this.etat);
      // Le premier membre disponible mène les tours de parole
      if (libres[0] === this) {
        g.t = (g.t ?? 0) - dt;
        if (g.t < 0) {
          if (g.parleur) g.parleur.c.parle = false;
          const candidats = libres.filter((x) => x !== g.parleur);
          const p = pick(candidats.length ? candidats : libres);
          g.parleur = p;
          g.t = 2.2 + Math.random() * 2.6;
          p.c.parle = true;
          p.c.geste('parle', g.t);
          p.c.emotion(Math.random() < 0.6 ? 'joie' : 'neutre');
          const A = this.ctx.amb.A;
          if (dist(p.c.pos, joueur.pos) < 14 && Math.random() < 0.35) this.ctx.hud.bulle(p.c, pick(A.pluie > 0.5 ? PAPOTE_PLUIE : A.nuit > 0.6 ? PAPOTE_NUIT : A.heure < 11 ? PAPOTE_MATIN : PAPOTE), 2.6, true);
        }
      }
      // Les autres écoutent : hochements, rires
      if (g.parleur !== this && this.t < 0) {
        this.t = 1 + Math.random() * 2.2;
        if (Math.random() < 0.45) { c.geste(pick(['hoche', 'hoche', 'rire']), 1.4); c.emotion(Math.random() < 0.55 ? 'joie' : 'neutre'); }
      }
      const vis = g.parleur && g.parleur !== this ? g.parleur : libres.find((x) => x !== this);
      if (vis) c.regard = vis.c.teteMonde(this._r);
    } else if (this.etat === 'assis' || this.etat === 'cuisine' || this.etat === 'kiosque') {
      if (this.t < 0) {
        this.t = 3 + Math.random() * 5;
        if (this.etat === 'cuisine') c.geste('cuisine', this.t + 0.5);
        else if (Math.random() < 0.25) c.geste(pick(['pense', 'telephone']), 3);
        c.emotion(Math.random() < 0.5 ? 'neutre' : 'tendre');
      }
    }

    // Les flâneurs qui se croisent s'arrêtent pour papoter
    this.papoteCD -= dt;
    if (this.etat === 'marche' && this.papoteCD < 0 && this.def.role === 'flane') {
      for (const o of this.ctx.cerveaux) {
        if (o === this || o.etat !== 'marche' || o.def.role !== 'flane' || o.papoteCD > 0) continue;
        if (dist(o.c.pos, c.pos) < 1.8) { this.papoter(o); break; }
      }
    }

    // Réaction au joueur : regard, salut chaleureux des proches
    if (!['groupe', 'papote', 'dialogue'].includes(this.etat)) {
      if (dj < 5.5) c.regard = joueur.teteMonde(this._r);
      else if (this.etat !== 'cuisine') c.regard = null;
      else c.regard = null;
    }
    if (d.rel >= 60 && dj < 7 && dj > 2.4 && t - this.salue > 90 && !['dialogue', 'suit'].includes(this.etat) && !this.ctx.enDialogue) {
      this.salue = t;
      c.geste('salut', 1.8);
      c.emotion('joie');
      this.ctx.hud.bulle(c, pick([`Coucou ${this.ctx.joueurDef.prenom} !`, `Hé, ${this.ctx.joueurDef.prenom} !`, 'Coucou toi !']), 2.2);
    }
    c.vitesse += (v - c.vitesse) * Math.min(1, dt * 8);
  }

  papoter(o) {
    const g = { membres: [this, o], fin: this.ctx.temps + 6 + Math.random() * 5, t: 0 };
    for (const x of [this, o]) {
      x.etat = 'papote';
      x.t = 1;
      x.papoteCD = 40 + Math.random() * 30;
      x.groupe = g;
    }
    this.c.orienterVers(o.c.pos.x, o.c.pos.z);
    o.c.orienterVers(this.c.pos.x, this.c.pos.z);
  }
  finPapote() {
    for (const x of this.groupe.membres) {
      if (x.etat !== 'papote') continue;
      x.c.parle = false;
      x.groupe = null;
      x.c.regard = null;
      x.flaner();
    }
  }

  // Discussion avec le joueur
  entrerDialogue(joueur) {
    this.avant = { etat: this.etat, chemin: this.chemin, fin: this.fin };
    if (this.etat === 'assis' && this.spot && !this.spot.id) { /* reste assis sur le banc */ }
    this.etat = 'dialogue';
    this.c.parle = false;
    this.c.gestes = this.c.gestes.filter((g) => g.nom === 'rechauffe');
    if (this.c.assis < 0.5) this.c.orienterVers(joueur.pos.x, joueur.pos.z);
  }
  sortirDialogue() {
    const a = this.avant || { etat: 'repos' };
    this.etat = a.etat === 'marche' || a.etat === 'papote' || a.etat === 'pause' ? 'repos' : a.etat;
    if (this.etat === 'repos') this.flaner();
    this.c.emotion('neutre');
  }
  suivre(sec = 75) {
    if (this.spot && this.spot.libre === false && this.def.role === 'banc') this.spot.libre = true;
    this.c.assisCible = 0;
    this.c.pos.y = 0;
    this.etat = 'suit';
    this.t = sec;
  }
  lacher() {
    this.c.regard = null;
    if (['cuisine', 'canape', 'fauteuil'].includes(this.def.role)) {
      const sp = this.spot;
      const dedans = this.c.pos.z > MAISON_PORTE.z && this.c.pos.x < -0.5 && this.c.pos.x > -11.5;
      this.allerVers(MAISON_PORTE.x, 5.6, () => { this.c.orienter(sp.yaw); if (sp.assis) { this.c.assisCible = 1; this.c.pos.y = sp.y || 0; this.etat = 'assis'; } else this.etat = 'cuisine'; });
      if (dedans) this.chemin = [];
      this.chemin.push({ x: MAISON_PORTE.x, z: MAISON_PORTE.z - 1 }, { x: MAISON_PORTE.x, z: MAISON_PORTE.z + 1.2 }, { x: sp.x, z: sp.z });
      if (dedans) this.chemin = [{ x: sp.x, z: sp.z }];
    } else { this.def.role = 'flane'; this.flaner(); }
  }
}
const MAISON_PORTE = { x: -6, z: 12 };
