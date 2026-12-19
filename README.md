# Destino

Jeu de simulation de vie en 2D (PEGI 18), avec un aperçu 3D du quartier. Chaque choix fait évoluer le personnage, son décor et son destin.

Version actuelle : **v1.10.0** (v1.0 : la première version complète). Voir [CHANGELOG.md](CHANGELOG.md). Chaque mise à jour a son tag Git et ses notes dans `src/data/changelog.js` ; les suivantes suivront le format v1.x. Feuilles de route : [ROADMAP_V1.md](ROADMAP_V1.md) (jeu 2D) et [docs/v2/ROADMAP.md](docs/v2/ROADMAP.md) (monde 3D).

## Jouer

**👉 https://destinolife.github.io/** (PC et mobile, sauvegarde dans le navigateur)

Un bug, une idée ? Bouton « Signaler un bug » dans le jeu, ou directement dans les [issues](https://github.com/DestinoLife/destinolife.github.io/issues/new/choose). Les infos de la partie sont jointes automatiquement.

Chaque push sur `main` republie le jeu (GitHub Actions → branche `gh-pages`), après la simulation de 300 vies.

## Lancer le jeu en local

```bash
npm install
npm run dev      # http://localhost:5173  (ajoute ?dev pour le compteur de FPS)
npm run build    # version de production dans dist/
npm run sim      # simule 300 vies au hasard pour détecter les bugs
npm run og       # régénère l’image d’aperçu des liens (public/og.png)
node scripts/eco-audit.mjs 150   # fortune obtenue par des joueurs « optimisés » (business, start-up, réseau)
npm run scenarios                   # contrôle des scénarios « Vraies vies » (textes, effets, choix)
node scripts/repeat-audit.mjs 120   # répétition des événements dans une vie
npm run anticheat   # tests anti-triche Hitman (bloquent la publication si un test casse)
npm run business-audit   # rentabilité des stratégies par secteur d’entreprise
npm run fame-audit       # 200 carrières d’artistes et de sportifs
npm run stories-audit    # 300 vies complètes : récits qui ressurgissent, loisirs, véhicules
node scripts/tax-check.mjs   # montants d’impôts sur des profils types
npm run verifier-3d      # quartier 3D dans Edge sans fenêtre : personnages glTF, repli, collisions, caméra (npm run dev lancé)
npm run captures-3d      # captures standard du quartier dans docs/v2/captures/
node scripts/mesure-gpu.mjs   # images par seconde du quartier sur la vraie carte graphique
node scripts/verifier-glb.mjs modele.glb   # un modèle de personnage respecte-t-il les conventions ?
```

## Structure

| Dossier | Rôle |
| --- | --- |
| `src/data/events.js` | **Banque d'événements** (le cœur du jeu). |
| `src/data/scenarios/` | Scénarios « Vraies vies » par thème. Ajoutez-en ici : le mode d'emploi est en tête de `outils.js`. |
| `src/data/events2.js` | Événements V2 : enfance, prison, rue, millionnaire, réseau, voyages, cavale, rap, business, SMS |
| `src/data/world.js` | Biens (voitures, bijoux, art), entreprises, rôles des contacts, destinations, missions du réseau |
| `src/engine/economy.js` | Valeur des biens, business, réseau, voyages, cavale, casino, téléphone, santé (sport obligatoire) |
| `src/data/events3.js` | Événements V3 : petite enfance, école, addictions, symptômes, confiance, monde, foot, politique |
| `src/data/world2.js` | Addictions, maladies, destins des amis d'enfance, pays et situations, expatriation |
| `src/engine/life2.js` | Addictions, maladies, confiance, services des amis, Instapic, actus, foot, blackjack, intro |
| `src/ui/overlays3.js` | Intro animée, messages avec réponses, Instapic, actus, blackjack, santé, foot, expatriation |
| `src/ui/overlays.js` | Téléphone, PC de la start-up, casino, choix de destination, onglet Biens, gestion du réseau |
| `src/data/activities.js` | Actions du menu du bas : activités, crime, carrière, prison |
| `src/data/careers.js` | Métiers, niveaux, salaires, conditions d'embauche |
| `src/data/identity.js` | Origines, prénoms, villes, milieux, traits, talents |
| `src/data/look.js` | Options d'apparence et tenues |
| `src/data/housing.js` | Logements et noms des lieux |
| `src/engine/` | Moteur : temps adaptatif, effets, justice, finances, héritage, sauvegarde |
| `src/render/avatar.js` | Dessin du personnage en SVG |
| `src/render/scene.js` | Les 17 décors (rue, cité, campement, villa, plage, prison…) |
| `src/main.js` | Interface : écran titre, création de perso, HUD, menu du bas |
| `src/engine/npc.js`, `goals.js` | PNJ autonomes, mémoire, sentiments, dynasties, ambitions (v0.10) |
| `src/engine/bank.js`, `credit.js` | Banque, crédits, assurances, immobilier locatif, succession (v0.11) |
| `src/engine/skills.js` | Compétences, employeurs, collègues, carrières (v0.12) |
| `src/engine/sectors.js` | Modèle économique de chaque secteur d’entreprise (v0.13) |
| `src/engine/fame.js` | Réputations, contrats, agents, compétitions, sponsors (v0.14) |
| `src/engine/digital.js`, `src/ui/apps.js` | Applications du téléphone et rencontres (v0.15) |
| `src/engine/epoque.js`, `src/data/epoques.js` | Année de naissance, contenus datés, repères historiques (v0.16) |
| `src/engine/stories.js`, `lifestyle.js` | Récits qui ressurgissent, loisirs, véhicules, aménagement (v0.17) |
| `src/3d/` | Quartier 3D (Babylon.js, chargé à la demande) |
| `src/3d/characters/` | Personnages modélisés (glTF) : chargement, correspondance des os, expressions, repli (V2.1) |
| `tools/blender/` | Scripts Blender : création des corps MPFB, vérification et export des personnages |

## Ajouter un événement

```js
{ id: 'mon_event', cat: 'Rue', age: [18, 40], cond: (s) => s.stats.crime > 20,
  txt: '{ami} te propose un plan louche.',
  ch: [
    { t: 'Accepter', h: 'Argent ▲', out: [
      { p: 0.6, fx: { money: 2000, crime: 3 }, r: 'Ça passe.' },
      { p: 1, fx: { arrest: { motif: 'Recel', peine: [1, 2] } }, r: 'Pris{e} sur le fait.' } ] },
    { t: 'Refuser', fx: { karma: 2 }, r: 'Tu rentres chez toi.' },
  ] },
```

- `sms: 'Numéro inconnu'` fait arriver l'événement comme un message sur le téléphone. `avec: 'famille'` (ou `partenaire`, `enfant`, `parents`, `ami`) affiche ces proches à côté du perso.
- `major: 3` affiche « Décision majeure · se joue sur 3 jours ». Enchaînez les étapes avec `next: 'id_suivant'` et `days: 1` (temps adaptatif).
- Effets disponibles : toutes les stats (`bonheur`, `sante`, `intel`, `apparence`, `forme`, `art`, `crime`, `charisme`, `reputation`, `karma`, `notoriete`), `money`, `recherche`, `casier`, `arrest`, `job`, `jobLvl`, `logement`, `lieu`, `statut`, `flag`, `rel`, `couple`, `enfant`, `mort`, `queue`…
- Textes : `{prenom}`, `{ami}`, `{partenaire}`, `{pays}`, `{€x}` (montant), `{e}` (accord féminin), `{il|elle}`.

Lancez `npm run sim` après chaque ajout : le script signale les textes non remplacés et les effets inconnus.

## Sauvegarde

Locale (`localStorage`), dans `src/engine/save.js`. C'est le seul fichier à remplacer pour brancher une base de données plus tard.
