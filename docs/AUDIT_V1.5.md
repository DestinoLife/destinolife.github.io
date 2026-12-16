# Audit V1.5 — Destiny Experience

Audit du 16 décembre 2026 sur `main` (v1.4, commit `86cd079`), avant tout code. Référence : [`ROADMAP_POST_V1.4.md`](ROADMAP_POST_V1.4.md).

Légende : ✅ déjà existant · 🟡 existant mais sous-exploité · 🔧 à améliorer · 🆕 nouveau · 🔭 vision V2.

## 0. Le vrai problème, mesuré

**Destino a beaucoup de carrières, mais un nouveau joueur ne les trouve pas. Il croit que le jeu tourne en rond, alors que les possibilités existent.**

Mesure faite avec `node scripts/nouveau-joueur.mjs`, sur 150 vies par profil. Le profil « passif » clique seulement sur Vieillir et répond aux événements ; c'est le joueur perdu. Le profil « curieux » fait en plus 2 activités au hasard par an.

| | Passif | Curieux |
|---|---|---|
| Événements différents par vie | 146 | 146 |
| Années vides entre 0 et 40 ans | 0,4 | 0,5 |
| Métiers tenus dans une vie (sur 32) | 1,7 | 2,5 |
| Vies qui touchent au sport | **1 %** | 3 % |
| Vies qui touchent à la politique | **0 %** | 25 % |
| Vies qui touchent à l'art ou à la musique | 15 % | 30 % |
| Vies qui ouvrent une entreprise | **0 %** | 0 % |
| Vies célèbres (notoriété ≥ 50) | **0 %** | **0 %** |
| Métiers jamais vus en 150 vies | footballeur, basketteur, politique, dictateur, légionnaire, développeur, professeur, infirmier, comptable, livreur | basketteur, dictateur, légionnaire, développeur, professeur, infirmier, comptable, livreur, entraîneur |

Événements les plus fréquents (dans 80 à 100 % des vies) : choix d'une ambition, brevet, orientation, rencontre, **un PNJ qui demande un prêt, trouve un emploi, se marie, perd son emploi**, deuil d'un parent, krach boursier.

**Ce que ça veut dire :**
1. **Ce n'est pas un manque d'événements.** Une vie en voit environ 146 de différents et presque aucune année n'est vide. Ajouter des événements ne réglerait rien.
2. **Les grands destins sont cachés derrière des onglets et des actions qu'il faut connaître.** Le joueur perdu n'en atteint presque aucun. Le menu promet président, footballeur ou star, mais le déroulement des années n'ouvre jamais ces portes de lui-même.
3. **Sans porte ouverte, toutes les vies se ressemblent** : école, brevet, orientation, petit emploi, rencontre, et les mêmes nouvelles des proches (prêt, mariage, chômage). C'est ce tronc commun qui donne l'impression que le jeu se répète.

**Conséquence pour la V1.5.** La priorité est de **faire venir les possibilités au joueur pendant ses années**, avec des « portes d'entrée » : un événement qui propose un vrai chemin au bon âge et selon son profil (recruteur si tu es en forme, casting, liste municipale, reprise d'un commerce, concours, stage). Ces portes s'ajoutent au tronc commun sans le remplacer. Le menu ne doit promettre que des destins qu'un joueur peut effectivement atteindre. Les cartes du menu viennent donc **après** les portes d'entrée.

**Objectif chiffré pour le joueur passif :**
- au moins 60 % des vies se voient proposer au moins un grand destin (sport, art, politique, entreprise) avant 30 ans ;
- plus aucun métier jamais vu en 150 vies ;
- moins de 25 % des événements d'une vie communs à la moitié des vies (30 à 40 % aujourd'hui).

### Étape 2 faite : portes d'entrée (16 décembre 2026)

- `src/data/portes.js` ajoute 6 portes : club sportif de l'enfance, intérim, sortie de diplôme, Légion, entraîneur, liste municipale.
- `porteDeLAnnee` (`flow.js`) les tire avec les 8 portes qui existaient déjà : détections foot, basket et boxe, freestyle, casting, expo, buzz, start-up.
  - Entre 9 et 45 ans, si aucune porte n'est venue depuis 3 ans, il y a une chance sur deux qu'une porte se présente.
  - Seules les portes réellement possibles peuvent sortir (`canApply`, époque, âge).
- Les portes existantes s'ouvrent maintenant sur un potentiel (forme, charisme, art), et plus seulement sur un talent rare. Elles s'ouvrent aussi à qui a un petit emploi.

Joueur passif, 150 vies :

| | Avant | Après |
|---|---|---|
| Grand destin proposé avant 30 ans | non mesuré (quasi nul) | **97 %** |
| Vies qui touchent à l'art | 15 % | 39 à 51 % |
| Vies qui touchent à l'entreprise (métier entrepreneur) | 8 % | 34 % |
| Vies qui touchent à la politique | 0 % | 7 à 14 % |
| Vies qui touchent au sport | 1 % | 1 à 8 % (ça varie d'une simulation à l'autre) |
| Métiers tenus | 1,7 | 2,6 à 2,8 |

Ce qui reste :
- **Sport faible** : le joueur passif ne s'entraîne pas. La porte du club s'ouvre dans 18 % des vies, puis la détection dans environ 7 %.
- **Légion et entraîneur jamais proposés** : ils exigent une forme ou une compétence que le joueur passif n'a pas. C'est voulu : on ne propose pas l'impossible.
- **Développeur et professeur** : diplôme long et conditions strictes.
- **Célébrité à 0 %** et **aucune entreprise possédée** : c'est le rôle des étapes 6 (pistes) et V1.7 et V1.8.
- **Tronc commun inchangé** : 30 à 40 % des événements d'une vie sont communs à la moitié des vies. C'est l'étape 3.

### Étape 3 faite en partie : tronc commun (16 décembre 2026)

- Proches (`npc.js`) : 0,45 initiative par an au lieu de 0,6, et une initiative déjà vue revient plus rarement (pénalité 1,4 au lieu de 0,8).
- Scènes « Vraies vies » qui ne dépendent que de l'âge (ni `si` ni `qui`) : poids 0,5 (`outils.js`).
- Start-up : poids 0,3 dans le tirage normal. Elle sortait dans 87 % des vies.

Mesure sur 400 vies du joueur passif ; à 150 vies, l'écart d'une simulation à l'autre atteint 20 événements :

| Version | Part des événements d'une vie communs à la moitié des vies | Événements concernés |
|---|---|---|
| v1.4 | 33 % | 74 |
| Portes seules | 37 % | 84 |
| Portes et allègements | **31 %** | **72** |

**Objectif < 25 % non atteint.** Les portes ont elles-mêmes créé du tronc commun : casting, buzz et intérim sortent chacun dans plus de la moitié des vies. Une tentative à 0,3 pour les scènes génériques a donné un résultat pire, et elle a été abandonnée. Le vrai levier est d'écrire **plus de portes et de récits propres à chaque chemin**, pour que chaque porte soit plus rare : c'est le rôle des V1.6 et V1.8. Les naissances, deuils, brevet, orientation et rencontre restent communs, et c'est normal.

### Étape 4 faite : création réordonnée (16 décembre 2026)

- Les onglets suivent maintenant l'ordre Identité → Personnalité → Naissance → Apparence. Après le choix du genre, on arrive sur Identité.
- **Identité** : prénom, nom, genre et attirance.
- **Naissance** : année (avec une phrase sur l'époque, `EPOQUE_CREA`), ville, milieu, origine, pays et statut.
- Un bouton « Suivant : … » termine chaque onglet. Il est dans le formulaire et pas en bas du panneau, sinon le bas débordait sur mobile (473 px pour 375).
- « Commencer ma vie » reste disponible à tout moment.
- Vérifié dans le navigateur à 375 × 812 et à 1366 × 768.

### Étape 5 faite : destins du menu (16 décembre 2026)

- `src/data/destins.js` : pour chacun des 12 destins du carrousel, le rêve, la pression et le **vrai chemin** dans le jeu. Le texte décrit une porte qui existe. Il contient aussi les réglages de départ (talent, traits, milieu) et les portes qui mènent à ce destin.
- Menu (`titre.js`) : sous le grand mot, le rêve en gras, puis la pression, puis le chemin, avec un fondu en `opacity`. Le bouton « Vivre ce destin » ouvre la création réglée pour ce destin, sur l'onglet Identité. Tout reste modifiable.
  - Le bouton est masqué pour « Encore enfant », « Centenaire ? » et la partie en cours.
- Moteur : `s.reve` est retenu à la création (`createLife`) et vérifié à la sauvegarde. `porteDeLAnnee` multiplie par 6 le poids des portes de ce rêve.
- La Légion peut maintenant s'ouvrir même quand seule la forme manque, avec un choix « S'entraîner six mois, puis se présenter ».
- Accroches dans le style voulu par Samy : le rêve, puis l'intrigue (légale ou illégale) qui peut tout faire basculer. Exemples : « Remplis des salles avec tes textes… mais gare aux soirées en boîte et aux labels payés par le trafic. » et « Fais-toi élire… puis ne rends jamais le pouvoir. La démocratie, ou la dictature ? ». Chaque intrigue cite des événements réels (`ev`). `nouveau-joueur.mjs` s'arrête si un identifiant cité n'existe pas.
- Le « Découvrir » prévu avec une carte qui se retourne est remplacé par la ligne du chemin, toujours visible : il y a moins à cliquer.

Joueur passif qui choisit un rêve (100 vies) :

| Rêve | Porte du rêve vue | Vies qui touchent au domaine |
|---|---|---|
| Footballeur | détection 63 %, club 61 % | sport 22 % (sans rêve : 1 à 8 %) |
| Soldat | Légion 60 % (0 % avant) | militaire 17 % |
| Président | liste municipale 33 % | politique 7 % |

Vérifié dans le navigateur à 1366 × 768 et à 375 × 812, avec et sans partie en cours. Sur mobile, le personnage est monté (`bottom: 44dvh`) et les trois boutons tiennent sur une ligne.

### Étape 6 faite : pistes discrètes (16 décembre 2026)

- `src/engine/decouverte.js` (sans DOM) : `pistes(s)` renvoie au plus deux choses ouvertes et jamais essayées. Il y en a quatre : ouvrir une affaire (dès qu'on a la mise minimale), placer en bourse (5 000 € ou plus), un premier post Instapic, l'appli de rencontre (célibataire majeur). L'époque est respectée avec `existe()` et l'âge avec `TAB_AGE`.
- `s.mem.essaye` est écrit par les actions elles-mêmes (`createBusiness`, `bourseAction`, `datingAction`). Pour Instapic, on se fie aux posts déjà publiés. L'affichage ne fait que lire.
- Affichage : un bloc « Et si tu essayais… » dans l'onglet Vie, sous les ambitions, avec un bouton vers l'onglet concerné. Pas de popup.
- Contrôle dans `nouveau-joueur.mjs` : chaque piste affichée est essayée sur une copie de la vie. Sur 150 vies, **0 piste impossible**. Pistes vues : bourse 100 %, entreprise 99 %, Instapic 79 %, rencontres 69 %.
- Vérifié dans le navigateur sur une vie de 57 ans : les deux pistes s'affichent, et « Biens » ouvre la bourse et les entreprises.
- Hors du critère « 0 entreprise » : le joueur passif ne clique pas, donc la mesure ne peut pas montrer l'effet. La piste lui est seulement proposée.

### Étape 7 mesurée, non codée : récits contemporains (16 décembre 2026)

`scripts/audit-epoques.mjs`, joueur passif, de 16 à 35 ans, 80 vies par décennie. Un événement est « propre à l'époque » s'il apparaît dans au moins 15 % des vies de la décennie et dans moins de 3 % des vies nées en 1960.

| Naissance | Événements différents | Années sans rien de neuf | Propres à l'époque |
|---|---|---|---|
| 1960 | 47 | 0,1 | (référence) |
| 1980 | 48 | 0,1 | 10 |
| 2000 | 47 | 0,1 | 22 (crypto, vidéo virale, paris sportifs, mot de passe, détox numérique, haine en ligne…) |
| 2010 | 48 | 0,1 | 18 |

**Conclusion : la mesure ne justifie pas de nouveaux récits pour la V1.5.** Les vies récentes sont déjà marquées par leur époque, autant que les autres, et le problème du nouveau joueur ne vient pas de là. Les récits en plusieurs étapes après 2008 (réputation numérique, etc.) vont plutôt dans la V1.6, avec les intrigues.

## 1. Ce que voit un nouveau joueur aujourd'hui

1. **Menu** (`src/ui/titre.js`) : carrousel plein écran « Et si tu devenais… » avec 12 destins dessinés (rappeur, médecin, détenu, footballeur, milliardaire, enfant, président, à la rue, police, champion, soldat, centenaire), « Commencer une vie », « Vie au hasard », badge 18+. Les destins sont **décoratifs** : ni promesse, ni risque, ni lien avec la partie.
2. **Création** (`src/main.js`, `renderCreator`) : choix homme ou femme, puis l'éditeur s'ouvre **directement sur Apparence**. Onglets : Identité (nom, ville, **année de naissance**), Origines (pays, statut), Apparence, Personnalité. L'identité et l'époque viennent après le look.
3. **Tutoriel** (`src/ui/guide.js`) : 4 étapes (HUD, lieu, menu, bouton Vieillir), présenté par un mentor. Il fonctionne et reste tel quel.
4. **Déblocages** (`src/data/unlocks.js`) : onglets par âge (Activités et École 3 ans, téléphone 11, Crime 12, Carrière et Biens 16, majorité 18) avec un message à chaque palier. Ils annoncent un onglet, pas une possibilité de vie.
5. **Époques** (`src/engine/epoque.js`, `src/data/epoques.js`) : `existe(s, type, id)` et `depuis()` centralisent ce qui existe à une date. Le menu ne s'en sert pas.

## 2. Classement des points de la V1.5

| Point de la roadmap | État | Constat dans le code |
|---|---|---|
| Vitrine des destins au menu | 🔧 | Le carrousel existe (12 destins), sans rêve, pression, mots-clés ni lien avec la partie. |
| Découvrir un destin sans le choisir | 🆕 | Aucune vue « en savoir plus ». |
| Destins adaptés à l'époque | 🟡 | `existe()` et `DEPUIS` existent, inutilisés par le menu. |
| Lien destin → objectif de vie | 🟡 | Les **ambitions** (`src/data/ambitions.js`, 3 au plus) existent, mais on les choisit plus tard, sans rapport avec le menu. |
| Création : identité avant apparence | 🔧 | L'éditeur s'ouvre sur Apparence ; l'année de naissance est cachée dans Identité. |
| Tutoriel | ✅ | À conserver sans changement. |
| Découverte en contexte | 🆕 | Aucun moteur de suggestions. Les déblocages sont seulement par âge. |
| Chaîne sportive (tournoi → recruteur → essai → agent → club) | 🟡 | Un événement « recruteur » (`events.js`) et l'essai (`activities.js`) existent, sans chaîne entre eux. Les agents existent dans `fame.js`. |
| Systèmes jamais essayés | 🆕 | Rien ne retient ce que le joueur a déjà essayé. |
| Années contemporaines | 🔧 | Sur 452 scénarios « Vraies vies », une soixantaine seulement dépendent de l'époque, et une trentaine sont liés à 2008 ou après. À mesurer par un script avant d'écrire (voir § 4). |
| Mesures (destins consultés, systèmes essayés) | 🆕 | Rien. À faire en local seulement, sans envoi. |
| Ville partagée, multijoueur | 🔭 | Hors V1.5. |

## 3. Architecture minimale proposée

Aucun nouveau menu, aucun second tutoriel, aucun système en double.

1. **`src/data/destins.js` (nouveau, données seulement)** : pour chaque destin du carrousel, le rêve, la pression, trois mots-clés, l'ambition correspondante (`AMBITIONS`) et la condition d'époque, exprimée avec `existe()`. `titre.js` lit ces données au lieu de sa liste actuelle.
2. **Menu (`titre.js`)** :
   - chaque carte affiche le rêve et la pression en deux lignes ;
   - un bouton « Découvrir ce destin » retourne la carte pour montrer trois moments réellement jouables (tirés des événements existants) et ses risques ;
   - « Vivre ce destin » ouvre la création avec l'ambition préremplie, que le joueur peut changer.
   - « Commencer une vie » et « Vie au hasard » ne changent pas.
   - Animations limitées à `transform` et `opacity`.
3. **Création (`main.js`)** :
   - ordre des onglets : Identité → Personnalité → Naissance (année, pays, statut, milieu) → Apparence ;
   - après le choix du genre, on arrive sur Identité ;
   - l'année de naissance passe dans Naissance, avec un mot sur l'époque (« En 1980 : télévision, football pro, grandes entreprises »).
4. **Découverte en contexte : `src/engine/decouverte.js` (nouveau, sans DOM)** :
   - une seule fonction, `pistes(s)`, qui renvoie au plus une ou deux possibilités réellement ouvertes. Elle s'appuie sur l'âge, `existe()`, `TAB_AGE`, la carrière, l'argent, les compétences et les relations, sans aucune condition en double ;
   - affichage discret dans un écran existant (une ligne dans le récapitulatif de l'année ou dans l'onglet Vie), jamais en popup ;
   - `s.mem.essaye` retient les systèmes déjà essayés, pour proposer ce qui ne l'a pas encore été.
5. **Chaînes de talent** : le moteur Living Stories (`stories.js`, `seme`) relie les événements sportifs qui existent déjà : tournoi, recruteur, essai, agent, contrat. Même principe ensuite pour la musique et l'entreprise.
6. **Années contemporaines** :
   - d'abord, un script `scripts/audit-epoques.mjs` qui compte les événements vus entre 16 et 35 ans selon la décennie de naissance ;
   - ensuite, des récits en plusieurs étapes après 2008 (orientation, premier emploi, réseaux sociaux, réputation numérique), écrits avec `E` et `seme`, pas des événements isolés.

## 4. Fichiers concernés

| Fichier | Changement |
|---|---|
| `src/data/destins.js` | nouveau (données) |
| `src/ui/titre.js`, `src/style-titre.css` | carte rêve et pression, retournement « Découvrir » |
| `src/main.js` | ordre des onglets de création, ambition préremplie |
| `src/engine/decouverte.js` | nouveau (pistes) |
| `src/engine/life2.js` (migration) | `s.mem.essaye` ajouté de façon idempotente |
| `src/engine/save.js` | validation des nouveaux champs |
| `src/data/scenarios/*.js` | chaînes de talent, récits contemporains |
| `scripts/audit-epoques.mjs`, `scripts/anticheat.mjs` | mesure et nouveaux tests |

## 5. Risques de régression

- **Sauvegardes** : nouveaux champs ajoutés par une migration idempotente, et les anciennes parties doivent se charger.
- **Coffre anti-triche** : une ambition préremplie passe par `handle()` ; aucune écriture directe dans l'état.
- **Tests 3D** : `verifier-3d` et les captures cherchent des boutons du menu par leur texte. Il faut garder les libellés « Commencer une vie » et « Vie au hasard », et l'aria-label « Visiter le quartier en 3D ».
- **Performances** : le menu dessine déjà 3 personnages en SVG. Les cartes ne doivent ajouter ni flou, ni ombre animée, ni dégradé.
- **Âges** : une piste ne doit jamais proposer une chose impossible. Un test de `npm run sim` vérifie à chaque année que chaque piste affichée est bien réalisable.

## 6. Critères d'acceptation mesurables

- Le menu montre le rêve et la pression de chaque destin. « Découvrir » ne cite que des moments qui existent dans le jeu.
- Un destin impossible à l'époque n'est jamais proposé comme accessible.
- La création s'ouvre sur Identité, et l'apparence vient en dernier.
- Le tutoriel est inchangé : ses 4 étapes s'affichent.
- `pistes(s)` ne renvoie jamais une possibilité impossible : 0 erreur sur 300 vies simulées.
- Années contemporaines : plus d'événements différents vus entre 16 et 35 ans pour une naissance après 1995. L'objectif chiffré sera fixé après la première mesure.
- anticheat, sim (0 avertissement), scenarios (0 problème), business-audit, build et verifier-3d au vert.

## 7. Ordre de travail proposé (revu après la mesure du § 0)

1. **Mesure de départ** : `scripts/nouveau-joueur.mjs` (fait) et le compte par époque.
2. **Portes d'entrée** : pour chaque grand destin et chaque métier jamais vu, un événement qui propose le chemin au bon âge, selon les stats, l'époque et les déblocages. On réutilise ce qui existe (recruteur, essai, agents, liste électorale, ouverture d'entreprise, filières d'études), relié par `seme`. Ensuite, nouvelle mesure.
3. **Moins de tronc commun** : espacer ou varier les nouvelles des proches (`pnj_pret`, `pnj_emploi`, `pnj_mariage`, `pnj_chomage`) quand elles reviennent dans toutes les vies.
4. **Création réordonnée** : Identité, Personnalité, Naissance, puis Apparence.
5. **Cartes du menu** : rêve et pression, « Découvrir », « Vivre ce destin » relié à une porte d'entrée et à une ambition. On ne promet que ce que l'étape 2 rend réellement atteignable.
6. **Pistes discrètes** (`decouverte.js`) pour les systèmes qui ne passent pas par un événement : entreprise, investissements, téléphone.
7. **Récits contemporains** (après 2008), si la mesure par époque montre un manque.
8. Vérifications complètes, changelog, sortie de la v1.5 (avec ton accord).
