# Audit V1.8 · Profondeur des carrières

Audit du 16 décembre 2026 sur `main` (v1.7). Référence : [`ROADMAP_POST_V1.4.md`](ROADMAP_POST_V1.4.md), § 6.

Mesure : `node scripts/audit-carrieres.mjs 100 --assidu` (100 vies par carrière, placées dans le métier puis jouées au hasard jusqu'à 80 ans ; `--assidu` fait aussi les gestes du métier chaque année et sort deux sons par an pour le rap). Une scène est « propre » à une carrière quand on la voit au moins quatre fois plus souvent que dans les autres vies.

## 0. Constat

Beaucoup existe déjà : niveaux et sommets (`careers.js`, `ECHELONS`), gestes et renom (`metiers.js`), légende du métier (`mt_legende`), saisons, finales et cérémonies (`events10.js`), agents et sponsors (`fame.js`), intrigues V1.6 (`intrigues.js`), reconversions (`RECONVERSIONS` : entraîneur, consultant, producteur, réalisateur, directeur artistique).

Le problème n'est pas l'absence de systèmes, mais **des carrières qui s'arrêtent trop tôt, sans raison liée au métier**, et des carrières pauvres en scènes.

| Carrière | Années | Sommet atteint | Scènes propres | Sortie (médiane) | Première cause de sortie |
|---|---|---|---|---|---|
| Politique | 17 | 51 % | 37 | 42 ans | fin du mandat présidentiel (46 %), puis **rien** |
| Football | 6 | 0 % | 8 | **22 ans** | « Revenir trop vite » après une blessure (33 %), **start-up** (29 %) |
| Basket | 6 | 9 % | 6 | **22 ans** | **start-up** (28 %), blessure (23 %) |
| Boxe | 6 | 7 % | **2** | **22 ans** | **start-up** (35 %), blessure (21 %) |
| Entreprise | 20 | 18 % | 26 | 35 ans | rachat accepté (27 %), retraite (20 %) |
| Rap | 7 | 8 % | 17 | **22 ans** | **start-up** (28 %), **reconversion proposée à 22 ans** (51 %) |
| Cinéma | 7 | 2 % | 8 | 26 ans | **reconversion proposée à 25 ans** (74 %) |
| Entraîneur, producteur, réalisateur, consultant | 11 à 13 | 38 à 54 % | **0** | 38 à 40 ans | scènes d'autres métiers (exposition, casting, buzz) |

## 1. Classement des attentes de la feuille de route

| Attente | Classement | Détail |
|---|---|---|
| Niveaux, consécration | **Déjà existante** | Échelons, renom, `mt_legende`, cérémonies. |
| Événements exclusifs : politique, entreprise, rap | **Déjà existante** | 17 à 37 scènes propres. |
| Événements exclusifs : boxe, basket, cinéma | **À améliorer** | 2 à 8 scènes ; le basket emprunte surtout les intrigues du football. |
| Événements exclusifs : métiers de reconversion | **Nouvelle** | Aucune scène propre : ils vivent les scènes de bureau. |
| Personnages récurrents | **Existante mais sous-exploitée** | L'agent n'est qu'un nom ; les PNJ avec mémoire (V1.7) ne servent pas aux carrières. |
| Réussites et échecs propres | **Déjà existante** | Gestes du métier, finales, combats pour le titre. |
| Plusieurs fins | **À améliorer** | Le sport a `fin_carriere_sport` ; un président qui respecte la Constitution sort vers « rien » ; la blessure met fin à la carrière sans choix de reconversion. |
| Reconversions : footballeur → entraîneur, rappeur → producteur, acteur → réalisateur | **Déjà existante** | `RECONVERSIONS`. |
| Reconversions : entrepreneur → politique, sportif → investisseur | **Nouvelle** | Rien ne relie ces carrières. |
| Cohérence | **Défaut** | La scène `startup` (« Tout plaquer et te lancer ») vise aussi les sportifs, les élus et les artistes ; la reconversion des artistes arrive dès 22 ans ; un réalisateur reçoit l'offre d'exposer ses graffs. |

## 2. Plan

1. **Cohérence** (petites corrections mesurées) : `startup` réservée aux métiers ordinaires, reconversion des artistes pas avant 30 ans et 6 ans de carrière, scènes d'entrée (casting, exposition, buzz) fermées aux métiers de reconversion, la rechute après blessure ouvre le choix de fin de carrière, la fin du mandat présidentiel ouvre une vie d'après.
2. **Personnages récurrents** : un PNJ par grande carrière, avec mémoire (entraîneur de coin et rival en boxe, coéquipier ou coach, producteur ou mentor, directeur de cabinet, associé), qui revient dans plusieurs scènes.
3. **Scènes propres** aux carrières pauvres : boxe, basket, cinéma, puis entraîneur, producteur, réalisateur, consultant.
4. **Fins et reconversions** : plusieurs fins par grande carrière (jubilé, retour raté, sortie par la petite porte) ; entrepreneur → politique ; sportif → investisseur.

Critères d'acceptation : médiane de sortie des sportifs au-delà de 28 ans, aucune scène d'un autre métier parmi les premières causes de sortie, au moins 8 scènes propres par grande carrière et 4 par métier de reconversion, scénarios, anti-triche et simulation sans régression.

## 3. Fait

### Étape 1 · Cohérence

- `metierOrdinaire` (`careers.js`) : seules les personnes sans métier ou dans un métier ordinaire reçoivent `startup` (« Tout plaquer »), `casting`, `expo`, `buzz` et le poste proposé par l'ami qui a réussi (`ami_a_reussi`). La fausse crypto (`faux_projet_crypto`) n'est plus proposée aux élus ni aux sportifs.
- Reconversion des artistes (`fame.js`) : pas avant 30 ans ni 6 ans de métier.
- Blessure : la rechute ouvre le choix de fin de carrière (`fin_carriere_sport`) au lieu d'effacer le métier.
- Après la présidence (`scenarios/carrieres.js`) : battu ou parti en respectant la Constitution, la vie d'après revient un ou deux ans plus tard : mémoires, conférences, fondation (suite `apres_fondation`), conseil d'un industriel (suite `apres_enquete`, illégale si l'on nie), retour aux législatives (suite `apres_retour`). Mesure : `node scripts/audit-intrigues.mjs 150 palais` → commencée 87 %, fondation 19 %, enquête 16 %, retour 8 %.

| Carrière | Années (avant → après) | Sortie médiane | Sommet atteint | Première cause de sortie maintenant |
|---|---|---|---|---|
| Football | 6 → 9,5 | 22 → 28 ans | 0 → 6 % | fin de carrière choisie (entraîneur, consultant, salle de sport, raccrocher) |
| Basket | 6 → 10 | 22 → 29 ans | 9 → 25 % | fin de carrière choisie |
| Boxe | 6 → 8,7 | 22 → 26 ans | 7 → 11 % | fin de carrière choisie, dopage |
| Rap | 7 → 18,5 | 22 → 35 ans | 8 → 23 % | reconversion (chroniqueur, beatmaker) |
| Cinéma | 7 → 13 | 26 → 31 ans | 2 → 5 % | reconversion (réalisation, médias) |

Reste de l'étape 1 : les sportifs blessés tôt partent encore avant 30 ans dans un peu plus de la moitié des vies au hasard (le joueur au hasard choisit « Revenir trop vite » une fois sur deux) ; la boxe reste pauvre en scènes (étape 3).

### Étape 2 · Personnages récurrents

- `ENTOURAGE` et `ROLES` (`data/metiers.js`) : la première année dans une grande carrière, `entourage()` (`engine/metiers.js`) fait entrer deux personnes du métier dans ta vie (lien collègue + rôle), une seule fois par carrière. Elles deviennent d'anciens collègues quand tu changes de métier.

  | Carrière | Entourage |
  |---|---|
  | Football, basket | entraîneur, coéquipier (même genre) |
  | Boxe | entraîneur, rival (même genre) |
  | Politique | directeur de cabinet, rival |
  | Entreprise | associé |
  | Rap | producteur, rival |
  | Cinéma | réalisateur fétiche, rival |
  | Entraîneur | joueur prodige, président de club |
  | Producteur | protégé |
  | Réalisateur | acteur fétiche |

- Les fiches et le texte des scènes nomment le rôle (« ton entraîneure », « ta rivale », « ton ancien coéquipier ») ; la section du métier liste l'« Entourage ».
- 24 scènes (`scenarios/carrieres.js`) : chaque choix laisse un souvenir et un sentiment (admiration, rancune, jalousie) ; les scènes suivantes en dépendent (le brassard n'est proposé que si l'entraîneur t'apprécie, la revanche que si le rival t'en veut, la visite à l'hôpital efface la rancune).
- Mesure (`audit-carrieres.mjs 100 --assidu`) : chaque scène d'entourage est vue dans 16 à 42 % des vies du métier. Scènes propres : boxe 2 → 13, cinéma 8 → 14, football 8 → 22, entraîneur 0 → 6, producteur 0 → 5, réalisateur 0 → 5.
- La simulation accepte des collègues sans employeur quand ils ont un rôle.

### Étape 3 · Scènes propres

26 scènes dans `scenarios/carrieres.js`, chacune réservée à un métier (et souvent à un niveau) :

- Basket : dernier tir des play-offs, offre d'un club chinois, draft américaine, sélection nationale.
- Boxe : combat arrangé (illégal, enquête possible), salle du quartier à sauver, titre mondial à Las Vegas, perte de poids avant la pesée.
- Cinéma : transformation physique, festival, témoin d'un abus sur un tournage, série ou cinéma.
- Entraîneur : vestiaire qui se rebelle, poste de sélectionneur, commission d'agent (illégale, enquête possible).
- Producteur : sample non déclaré, rachat du catalogue par une major, beat repris par une star.
- Réalisateur : montage imposé, budget qui explose, premier long métrage.
- Consultant : phrase de trop en direct, émission concurrente, invité qui craque, livre de coulisses.

Correction : l'entourage retient sa carrière d'origine (`r.de`) ; le rival hospitalisé après un combat n'apparaît plus chez les acteurs.

| Carrière | Scènes propres (début V1.8 → maintenant) |
|---|---|
| Basket | 6 → 26 |
| Boxe | 2 → 17 |
| Cinéma | 8 → 22 |
| Entraîneur | 0 → 4 (toutes du métier) |
| Producteur | 0 → 5 |
| Réalisateur | 0 → 5 |
| Consultant | 0 → 5 |

Critères atteints : au moins 8 scènes propres par grande carrière et 4 par métier de reconversion.

### Étape 4 · Fins et reconversions

- **Sportif → investisseur** : nouveau métier `investisseur` (business angel, investisseur, associé d'un fonds, fondateur d'un fonds), proposé en fin de carrière sportive avec au moins 150 000 €. Gestes, entourage (un fondateur) et quatre scènes : choisir entre deux dossiers, bulle, fondateur qui truque ses chiffres (délit d'initié possible), lever son propre fonds.
- **Entrepreneur → politique** : `biz_politique`, la liste municipale te veut (tête de liste → maire, ou colistier).
- **Plusieurs fins** :
  - sport au sommet (niveau 2 et plus) : `jubile_sport` avant la fin de carrière (match d'adieu, départ discret, saison de trop) ; « Raccrocher » peut mener à un retour un à trois ans plus tard (`sp_retour`) ;
  - rap et cinéma : adieux en beauté (`art_adieu`), puis retour réclamé par le public (`art_retour`) ;
  - entreprise : transmettre à un enfant, vendre ou rester aux commandes (`biz_succession`) ;
  - présidence : vie d'après le palais (étape 1).
- Correction : le licenciement économique ne vise plus les métiers sans employeur (reconversions).

Mesures : fins de carrière de football (`audit-intrigues.mjs 150 fin_sport`) : jubilé 91 %, retour 15 %. Après une carrière de football ou de basket, 10 à 15 % des vies deviennent investisseurs ; un entrepreneur sur quatre environ reçoit l'offre municipale. Les adieux d'artiste demandent de rester célèbre (11 % des rappeurs assidus) ; la succession reste rare (2 %), car peu d'entrepreneurs gardent leur entreprise jusqu'à 58 ans.

## 4. Bilan de la V1.8

Toutes les attentes du § 6 de la feuille de route sont couvertes : événements exclusifs, choix, personnages récurrents, réussites et échecs, niveaux, consécration, plusieurs fins, reconversions (footballeur → entraîneur, entrepreneur → politique, rappeur → producteur, acteur → réalisateur, sportif → investisseur). Reste à jouer ces scènes dans une vraie partie.
