# Audit V1.7 · Réputation, influence et image publique

Audit du 16 décembre 2026 sur `main` (v1.6). Référence : [`ROADMAP_POST_V1.4.md`](ROADMAP_POST_V1.4.md), § 5.

## 0. Constat

Le jeu a déjà quatre mesures de réputation. Aucune nouvelle jauge n'est donc nécessaire (règle 2.2 : pas de second système de réputation).

| Mesure | Où | Rôle avant la V1.7 |
|---|---|---|
| Image publique `s.rep.public` | `src/engine/fame.js` | Suit le karma et le casier. Ne servait qu'aux sponsors : une offre à partir de 48, une rupture sous 28. |
| Réputation dans le milieu `s.rep.milieux[métier]` | `src/engine/fame.js` | Contrats, offres rivales, promotions (`bonusRep`). |
| Réputation de rue `s.stats.reputation` | Crime, réseau | Missions, rang dans le réseau. |
| Notoriété `s.stats.notoriete` | Partout | Célébrité, sponsors, niveaux des artistes. |

Les PNJ ont déjà une mémoire : `souvenir()` et `ressent()` dans `src/engine/npc.js`. La fiche d'un proche affiche « Ce dont il se souvient ».

## 1. Classement des attentes de la feuille de route

| Attente | Classement | Détail |
|---|---|---|
| Réputations par contexte (public, milieu, rue) | **Déjà existante** | Les quatre mesures ci-dessus. |
| Contradictions (« aimé du public mais détesté des collègues »…) | **Nouvelle** | Rien ne croisait les mesures entre elles. |
| Effets par carrière : footballeur (transferts, sponsors), rappeur et acteur (labels, castings) | **Déjà existante** | `offreContrat`, `saison`, sponsors. |
| Effets par carrière : président (réélection) | **À améliorer** | La réélection ne lisait que la popularité du mandat, pas l'image. |
| Effets par carrière : entrepreneur (investisseurs) | **À améliorer** | La levée de fonds ignorait l'image. |
| Effets par carrière : criminel (respect, méfiance) | **Déjà existante** | Réputation de rue. |
| Le scandale comme intrigue | **Existante mais sous-exploitée** | Un seul événement `scandale`, sans suite, réservé aux artistes et aux sportifs. |
| Mémoire du monde | **Existante mais sous-exploitée** | Les souvenirs ne servaient qu'aux relations ordinaires. |
| Intrigues de la V1.6 | **Défaut** | Elles modifiaient la réputation **de rue** d'un footballeur ou d'un patron. |

## 2. Fait

1. **Correction des intrigues V1.6** : dans `intrigues.js`, le football et l'entreprise agissent maintenant sur l'image publique (`repPublic`) ou sur la réputation dans le milieu (`repPro`).
2. **Ce que les gens disent de toi** (`profilImage` dans `fame.js`). Le jeu croise l'image publique, le milieu, la rue, la notoriété et les **soupçons**. Les soupçons sont calculés, jamais stockés : choix illégaux des intrigues, avis de recherche, casier et karma. Huit profils :
   - aimé de tous ;
   - aimé du public, détesté du milieu ;
   - respecté au travail, controversé en privé ;
   - populaire, mais soupçonné ;
   - célèbre, puis scandaleux ;
   - inconnu du public, influent dans ton milieu ;
   - craint dans la rue ;
   - respecté dans la rue, insoupçonné ailleurs.

   Le profil s'affiche dans la section « Réputation » de la fiche, sans nouveau menu. Chaque changement est noté dans le journal.
3. **Le scandale devient une intrigue** (`src/data/scenarios/image.js`) :
   - quatre départs : artiste ou sportif (le `scandale` mis en file par `fameTick`), élu, patron, personnalité connue ;
   - quatre réponses : reconnaître, nier, contre-attaquer, se retirer. L'élu peut aussi sacrifier son chef de cabinet, et le patron acheter le silence (illégal) ;
   - six suites sur plusieurs années, menées par le même journaliste ou le même rival :

     | Suite | Ce qui se passe |
     |---|---|
     | Enquête | Coopérer, se défendre, ou menacer le journaliste (illégal) |
     | Rival | Un concurrent se sert de la polémique |
     | Couple | Ton couple peut casser |
     | Alliance | Un allié politique te lâche |
     | Retour | Le retour après un retrait |
     | Rédemption | Raconter ta chute ou t'engager |

4. **Mémoire du monde** : l'effet `memoire` écrit un souvenir chez les parents, le partenaire, les enfants de 10 ans et plus, la fratrie et les amis proches. Un souvenir blessant nourrit la rancune ; un beau geste nourrit l'admiration.
5. **L'image pèse dans la carrière** :
   - **réélection** : l'image publique compte dans les voix, jusqu'à ±0,2. Elle s'affiche avec la popularité ;
   - **levée de fonds** : une mauvaise image ou un avis de recherche fait fuir les investisseurs, et le message d'échec le dit.

## 3. Mesures

`node scripts/audit-image.mjs 300` (vies au hasard) :

| Profil | Vu au moins une fois dans la vie |
|---|---|
| Inconnu du public, influent dans ton milieu | 28 % |
| Aimé du public, détesté du milieu | 7 % |
| Populaire, mais soupçonné | 4 % |
| Respecté au travail, controversé en privé | 4 % |
| Craint dans la rue | 3 % |
| Respecté dans la rue, insoupçonné ailleurs | 2 % |
| Aimé de tous | 1 % |

Une vie ordinaire n'a pas de profil (image publique entre 49 et 60 pour 80 % des vies à 40 ans) : seules les vies exposées en reçoivent un.

`node scripts/audit-intrigues.mjs 40 image,elu` (scandale forcé, choix au hasard) :

| Intrigue | Commencée | 3 étapes ou plus |
|---|---|---|
| Scandale d'un sportif | 98 % | 68 % |
| Scandale d'un élu | 98 % | 25 % |

Vérifications : scénarios 0 problème, anti-triche 67 sur 67, simulation 0 avertissement, build OK.

## 4. Fait (deuxième étape)

1. **Les artistes lisent l'image publique** (`fame.js`, `events10.js`) :
   - l'offre d'un label ou d'un studio : jusqu'à ±12 % ;
   - l'offre d'un club : moitié moins ;
   - la réussite de l'année d'un artiste ;
   - la cérémonie : le discours engagé dépend de l'image publique (le public), les remerciements simples de la réputation dans le milieu (le jury). Les deux choix l'indiquent.
2. **Les proches reparlent de leurs souvenirs** (`image.js`), avec tous les souvenirs du jeu, pas seulement ceux des scandales :

   | Scène | Quand | Ce qui se passe |
   |---|---|---|
   | `mem_rancune` | Un proche garde une blessure d'au moins deux ans | Il la cite. Tu t'excuses enfin, tu t'expliques, ou tu changes de sujet. |
   | `mem_fierte` | Un proche garde un beau souvenir | Il te raconte ce qu'il n'oubliera jamais. |
   | `mem_enfant_question` | Après une affaire publique, ton enfant de 12 ans ou plus | Il retrouve un article en ligne. Tu dis tout, tu minimises, ou tu refuses de répondre. |

   Chaque souvenir n'est cité qu'une fois. Seuls ceux qui s'adressent au joueur (« Tu as… ») sont cités.

Mesure (`node scripts/audit-intrigues.mjs 80 memoire,scandale_memoire`, choix au hasard) :

| Vie | Rancune | Fierté | Question de l'enfant |
|---|---|---|---|
| Sans scandale forcé | 6 % | 43 % | 3 % |
| Élu avec scandale à 34 ans | 16 % | 51 % | 11 % |

Vérifications : scénarios 0 problème, anti-triche 67 sur 67, simulation 0 avertissement, build OK.

## 5. Reste à faire pour la V1.7

- Jouer un scandale complet dans une vraie partie.
