# Audit · Crime et justice

Audit du 16 décembre 2026 sur `main` (v1.8). Demande de Samy : que nos choix pèsent vraiment, côté crime comme côté justice, et que le jeu soit moins répétitif. Il veut, en règle générale et pas seulement pour ces exemples :

- tuer quelqu'un, y compris un proche, de plusieurs façons, avec plus ou moins de chances d'être pris pendant l'enquête ;
- un procès où le ou la juge pose des questions, avec les conseils de l'avocat ;
- balancer le réseau, un montage financier ou un dopage, avec de vraies conséquences ;
- des représailles et des attaques : drive-by, cyberattaque ;
- des braquages dont on choisit le scénario et le véhicule ;
- des petits délinquants qui se font prendre plus souvent, sans que ce soit systématique.

Mesure : `node scripts/audit-crime.mjs 120`. Chaque délit est tenté une fois à 16 ans et à 25 ans, puis des vies de guetteur (dès 15 ans), d'escroc (dès 22 ans) et des vies témoins sont jouées au hasard jusqu'à 60 ans.

## 0. Constat

| Système | Où | État |
|---|---|---|
| Délits | `crime()` dans `activities.js` | Une chance fixe par délit. **Aucun effet de l'âge** : à 16 ans comme à 25 ans, 15 à 33 % de « pris sur le fait » et 30 à 40 % de « recherché » par tentative. |
| Enquête | `s.justice.recherche` (0 à 5) et `s.justice.motif` | Une seule jauge et **un seul motif : le dernier délit efface les précédents**. Chaque année, chance d'interpellation = recherche × 11 %. L'interpellation donne **1 à 4 ans quel que soit le crime**. Rien ne dépend de la méthode, des témoins, des complices ni du véhicule. |
| Procès | événement `proces` | **Un seul choix**, puis le hasard : ami avocat, commis d'office, ténor, plaider coupable ou fuir. Pas de questions, pas de conseils. Relaxe dans 29 à 41 % des procès. |
| Mineurs | — | **Aucune justice des mineurs** : 8 % des guetteurs vont en prison avant 18 ans, jugés comme des adultes. |
| Balancer | `flag: 'balance'` (`events.js`), indic | Le marqueur est posé mais **jamais relu** : personne ne va en prison, aucune représaille. |
| Réseau | `s.reseau` (`economy.js`), `events4/5` | Riche : points, guetteurs, chaleur, taupe, guerre de gangs (une voiture tire sur ton point). Mais pas de gérant ni de tête de réseau nommés, qu'on pourrait balancer ou qui pourraient se venger. |
| Attaques | — | **Aucune attaque à l'initiative du joueur** : pas de drive-by, pas d'incendie, pas de cyberattaque (la compétence `cyber` ne sert qu'à dépanner un parent). |
| Tuer quelqu'un | — | **Absent** (seulement être juré dans un procès d'assises). |
| Braquage | `braquage_j1` à `braquage_j3` | **Un seul scénario** (une bijouterie, trois jours). Le « scooter volé » n'est que du texte : les véhicules possédés (`s.biens`) ne servent jamais. |
| Prison | événements `prison_*` | Riche : parloir, codétenu, caïd, mutinerie, fouille, religion. |

Parcours mesurés :

| Vie | Interpellations | Procès | Condamnations | Prison ferme | Prison avant 18 ans |
|---|---|---|---|---|---|
| Guetteur dès 15 ans | 1,2 par vie | 1,4 (relaxe 31 %) | 1,7 | 3,1 ans | 8 % |
| Escroc dès 22 ans | 1,1 | 1,3 (relaxe 29 %) | 1,4 | 2,9 ans | — |

## 1. Classement

| Attente | Classement |
|---|---|
| Prison, réseau, guerre de gangs | **Déjà existante** |
| Enquête | **À améliorer** : un dossier par crime, des preuves |
| Procès | **À améliorer** : questions du ou de la juge, conseils de l'avocat |
| Justice des mineurs | **Nouvelle** |
| Balancer | **Existante mais sous-exploitée** : marqueur sans effet |
| Représailles | **Nouvelle** (le drive-by subi existe déjà, seulement pendant une guerre de territoire) |
| Attaques (réseau rival, entreprise, cyber) | **Nouvelle** |
| Tuer quelqu'un | **Nouvelle** |
| Braquages au choix, véhicules | **À améliorer** |
| Équilibre des petits délits | **À améliorer** |

## 2. Plan (un seul moteur, appliqué partout)

Principe : pas d'événements isolés, mais un **dossier d'enquête commun** que tous les crimes alimentent. Tous les procès lisent ce dossier, et tous les personnages à balancer viennent de l'**entourage** de la V1.8. Réutiliser les moteurs : Living Stories pour les représailles, `souvenir` et `memoire` pour les proches.

1. **Dossier d'enquête et justice des mineurs** (`engine/justice.js`).
   - Chaque crime ouvre ou alourdit un dossier : motif, peine encourue, preuves (0 à 100), complices, véhicule.
   - Les preuves dépendent de la méthode, des témoins, de la préparation et du véhicule. Ta voiture est facile à retrouver ; une voiture volée ou louée sous un faux nom l'est moins.
   - Chaque année, l'enquête avance : l'interpellation peut tomber tout de suite, des années plus tard, ou jamais (prescription).
   - L'interpellation reprend le motif et la peine du dossier. `recherche` devient un résumé des dossiers (l'interface et les sauvegardes restent compatibles, avec une migration versionnée).
   - Mineurs : garde à vue, rappel à la loi, juge des enfants, mesure éducative, rarement un centre fermé.
   - Les guetteurs et les jeunes délinquants se font contrôler plus souvent, mais vont rarement en prison.
2. **Procès interactif.**
   - Deux ou trois questions du ou de la juge, choisies selon le crime et ton dossier.
   - Ton avocat te souffle une réponse : un commis d'office se trompe souvent, un ténor rarement, un ami entre les deux.
   - Bien répondre allège la peine ; mentir quand les preuves sont lourdes l'aggrave.
3. **Balancer pour de vrai.**
   - On peut donner le gérant, la tête du réseau, le complice, l'associé du montage financier ou le préparateur du dopage (nouveaux rôles d'entourage pour le crime).
   - Ils vont réellement en prison, ce qui se voit sur leur fiche, et ils s'en souviennent.
   - Ta peine baisse, ta réputation de rue s'effondre, et des représailles peuvent arriver des années plus tard : menaces, proche agressé, drive-by sur chez toi.
   - Contre-mesures : déménager, protection, payer.
4. **Attaques et meurtre.** Une action « Frapper un ennemi », avec des cibles et des méthodes :
   - **réseau rival**, celui de ton enfance compris : drive-by, incendie d'un point, intimidation ;
   - **entreprise concurrente** : cyberattaque (la compétence `cyber` compte), espionnage ;
   - **une personne, proche compris** : accident maquillé, poison, tueur payé, en face.
   
   Chaque méthode a sa chance de réussite et laisse plus ou moins de preuves. Un mobile connu (héritage, assurance, conflit récent) attire les soupçons, et un alibi les écarte. Les proches s'en souviennent, et l'héritage est perdu en cas de condamnation. Textes sobres, sans mode d'emploi.
5. **Braquages au choix.**
   - Cible : bijouterie, fourgon blindé, banque, entrepôt.
   - Équipe : amis ou contacts, plus ou moins fiables. Plan : discret ou armé.
   - Véhicule : le tien (selon le modèle : rapide, discret ou repérable), une voiture volée avant le coup, ou une location sous un faux nom. Certaines cibles exigent un véhicule précis.
   - Tout alimente le dossier de l'étape 1.
6. **Équilibre et répétition.** Les petits délits tiennent compte de l'âge et de l'expérience. Les scènes de crime les plus répétées sont relues pour varier.

## 3. Critères d'acceptation

- Un guetteur est interpellé au moins une fois avant 18 ans dans 25 à 40 % des vies, mais va en prison avant 18 ans dans moins de 3 %.
- Au procès, les bonnes réponses réduisent la peine d'au moins un tiers par rapport aux mauvaises.
- Une personne balancée est en prison et le reste dans la sauvegarde ; une représaille arrive dans au moins 30 % des cas en cinq ans.
- Les méthodes de meurtre ont des risques d'arrestation nettement différents (de 15 à 70 %).
- Au braquage, le choix du véhicule change le risque d'arrestation.
- Aucune régression : anti-triche, simulation, scénarios, anciennes sauvegardes.

## Fait

### Étape 1 · dossier d'enquête et justice des mineurs

- `src/engine/justice.js` : jusqu'à 6 dossiers (`s.justice.dossiers` : motif, peine encourue, preuves de 0 à 100). Un nouveau délit ne remplace plus le précédent ; la jauge « recherché » affiche le dossier le plus lourd, et tous les effets existants (`recherche`, `motif`) l'alimentent sans changement.
- Chaque année, un crime grave bien documenté (braquage, meurtre) n'est jamais lâché ; un délit ordinaire s'use, sauf dossier très lourd. Prescription après 8 ans (20 pour un crime grave).
- Une interpellation porte la peine encourue du dossier (stupéfiants 2 à 7 ans, vol 0 à 1 an, braquage 5 à 12 ans…). Un jugement ne clôt que son dossier : les autres enquêtes continuent.
- Mineurs : garde à vue, puis `juge_enfants` (reconnaître, nier, laisser parler ses parents). La mesure dépend des antécédents : rappel à la loi, mesure éducative, sursis probatoire, puis centre éducatif fermé. Un ado du réseau ou déjà connu passe par des contrôles (`controle_mineur`).
- Fiche : « Enquêtes en cours » (soupçons, indices, dossier lourd) et « Juge des enfants ». Migration des anciennes sauvegardes (la recherche en cours devient un dossier) ; contrôle des dossiers dans `save.js`.

| Mesure (120 vies) | Avant | Après |
|---|---|---|
| Guetteur interpellé avant 18 ans | 7 % | 34 % |
| Guetteur en prison avant 18 ans | 8 % | 0 % |
| Guetteur : prison ferme par vie | 3,1 ans | 3,8 ans |
| Escroc : interpellations par vie | 1,1 | 0,9 |

### Étape 2 · procès interactif

- `proces` : on choisit d'abord sa défense (ami avocat, commis d'office, ténor à 25 000 €), ou on plaide coupable, ou on fuit.
- `audience` (`src/data/proces.js`, moteur dans `justice.js`) : 2 questions (3 si la peine encourue atteint 5 ans), tirées selon le crime (stupéfiants, vol, violence, fraude), la dernière toujours générale. Les réponses sont mélangées à chaque question.
- Trois types de réponse : nier (bon si le dossier est mince, désastreux face à des preuves lourdes), reconnaître et expliquer (bon quand les preuves sont là), attaquer la procédure (ne marche qu'avec un bon avocat). Le premier énoncé dit ce que le tribunal a sous les yeux.
- L'avocat souffle une réponse : juste dans 92 % des cas pour un ténor, 75 % pour un ami, 50 % pour un commis d'office.
- Délibéré : la relaxe dépend de l'avocat, des preuves et des réponses ; sinon la peine est modulée de −35 % à +35 % par les réponses.

Mesure (`node scripts/audit-crime.mjs 200 --seul=proces`), peine ferme moyenne, réponses toujours bonnes contre toujours mauvaises :

| Affaire | Commis d'office | Ami avocat | Ténor |
|---|---|---|---|
| Cambriolage, dossier mince | 0,7 an contre 2,0 | 0,3 contre 0,8 | 0,3 contre 1,0 |
| Cambriolage, dossier lourd | 1,5 contre 3,3 | 0,6 contre 1,8 | 0,8 contre 2,0 |
| Braquage, dossier moyen | 5,1 contre 8,9 | 2,1 contre 2,9 | 2,1 contre 3,5 |
| Braquage, dossier lourd | 4,5 contre 10,3 | 2,2 contre 5,4 | 2,7 contre 6,9 |

Face à un dossier lourd, la relaxe devient rare (1 à 31 % selon l'avocat et les réponses, contre 30 à 60 % avant). En jeu au hasard, la relaxe passe d'environ 30 % à 8 %, mais les années de prison par vie ne bougent pas (guetteur 3,8 ans, escroc 2,9) : les aveux bien placés allègent les peines.

### Étape 3 · balancer pour de vrai

- Nouveaux rôles (`ROLES`, `ENTOURAGE` dans `metiers.js`) : gérant du point et tête du réseau (carrière réseau), complice (escroquerie), préparateur physique (accepter un dopage), conseiller fiscal (montage offshore).
- Au procès : « Négocier : donner des noms au procureur », puis le choix de la personne (`balance_choix`). Elle va vraiment en prison (`r.libere`, de 1 à 15 ans selon le rôle), sa fiche l'indique (« en prison (encore 12 ans) · tu l'as balancé »), sa rancune est immense ; ta peine encourue est divisée par deux, ta réputation de rue perd 25 points.
- Ailleurs : dénoncer son conseiller fiscal au redressement (pénalités réduites) ; donner son préparateur à la commission de discipline après un contrôle positif (`dopage_aveu`).
- Représailles (graine `represailles`, probabilité selon le rôle : 85 % pour une tête de réseau, 20 % pour un préparateur) en trois crans : menace, tirs sur ta façade, voiture de tes proches incendiée. Contre-mesures : déménager, protection policière, payer, riposter (illégal), profil bas. À sa sortie de prison, la personne revient (`balance_sortie`).
- Contrôle de sauvegarde (`r.libere`).

Mesure (`node scripts/audit-crime.mjs 150 --seul=balance`) : balancer la tête du réseau fait passer la peine encourue de 7 à 4 ans ; représailles dans 83 % des vies (1,3 vague en moyenne) ; la personne est encore en prison dans 87 % des cas à la fin de la mesure.

### Étape 4 · attaques et meurtre

- Fiche d'une personne de 16 ans ou plus (joueur de 16 ans ou plus) : « S'en prendre à lui / à elle » (`attaque_personne`). Six méthodes : faire peur, donner une leçon, maquiller un accident, empoisonner, payer un tueur (20 000 €), en face ; ou renoncer. Les textes racontent les conséquences, jamais le mode opératoire.
- Chaque méthode a sa chance de réussite (forme, intelligence, savoir-faire criminel) et laisse plus ou moins de preuves dans le dossier d'enquête. Un mobile connu (héritage d'un parent aisé, assurance-vie d'un conjoint, disputes récentes) ajoute 25 points de preuves. Raté : la personne survit (tentative de meurtre, 6 à 14 ans encourus) ; après un accident manqué, elle ne sait pas que c'était toi.
- Suites : la famille t'en veut, encore plus si l'on te soupçonne ; l'héritage d'un parent tué reste gelé pendant l'enquête, versé si l'affaire est close, perdu en cas de condamnation (indignité successorale). Un tueur payé peut parler des années plus tard (`tueur_parle`).
- Onglet Crime : « Attaquer un réseau rival » (drive-by, incendie d'un point, démonstration de force, négociation ; le réseau de ton ancien quartier si tu y as fait le guet) avec riposte possible au deuxième cran des représailles ; « Couler un concurrent » (cyberattaque selon la compétence cybersécurité, espionnage, faux avis).

Mesure (`node scripts/audit-crime.mjs 150 --seul=meurtre`), condamnation dans les 12 ans :

| Méthode | Contre un ami | Contre sa mère (milieu aisé, mobile : l'héritage) |
|---|---|---|
| Faire peur | 6 % | 19 % |
| Donner une leçon | 29 % | 63 % |
| Accident maquillé | 21 % | 77 % |
| Poison | 43 % | 80 % |
| Tueur payé | 35 % | 39 % |
| En face | 89 % | 93 % |

### Étape 5 · braquages au choix

- `braq_cible` → `braq_equipe` → `braq_plan` → `braq_vehicule` → `braq_coup` → `braq_fuite` → `braq_partage` (état dans `s.justice.coup`, contrôlé par `save.js`). Les anciens `braquage_j1` à `j3` restent pour les sauvegardes en cours.
- Cibles : bijouterie, fourgon blindé (véhicule lourd obligatoire), agence bancaire, entrepôt la nuit. Équipe : ton ami (50 %, peut te balancer), des pros (30 %, fiables), seul. Plan : discret, armé, complicité intérieure.
- Véhicule : un des tiens (ta plaque mène à toi), une voiture volée la veille (peu de traces, mais un délit de plus), une location sous un faux nom, ou à pied. Tout alimente le dossier d'enquête.

Mesure (`node scripts/audit-crime.mjs 120 --seul=braquage`, pros, plan discret) : condamnation dans les 8 ans avec ton SUV 45 à 78 % selon la cible, avec une voiture volée 9 à 18 %, en location 18 à 28 %, à pied 14 à 17 %.

### Étape 6 · équilibre et répétition

- Petits délits (`crime()` dans `activities.js`) : l'expérience de chaque délit aide (+1,5 % par réussite, jusqu'à +12 %), l'âge compte (−8 % avant 14 ans, −4 % avant 18 ans et après 50 ans), et refaire le même délit dans l'année se paie (−6 % de réussite et +12 % de chances d'être recherché à chaque fois, « on commence à reconnaître ta tête »). Un mineur raté est pris sur le fait un peu plus souvent (62 % contre 55 %).
- Scènes de crime les plus répétées (`mt_reseau_petit`, `mt_reseau_taupe`, `mt_escroc_mamie`, environ deux fois par vie) : trois textes différents qui s'enchaînent d'un passage à l'autre.

| Mesure (120 vies) | Audit | Après le chantier |
|---|---|---|
| Guetteur interpellé avant 18 ans | 7 % | 28 % |
| Guetteur en prison avant 18 ans | 8 % | 0 % |
| Guetteur : prison ferme par vie | 3,1 ans | 4,5 ans |
| Escroc : prison ferme par vie | 2,9 ans | 2,6 ans |
| Vol à l'étalage, pris sur le fait à 16 ans / 25 ans | 0 % / 0 % | 25 % / 0 % (juge des enfants) |
