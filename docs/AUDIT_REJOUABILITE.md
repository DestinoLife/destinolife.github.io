# Audit « Rejouabilité et destins » · v1.9.4

Audit du 19 décembre 2026 sur `main` (v1.9.4 et la descente de police plein écran). Référence : [`ROADMAP_REJOUABILITE_ET_DESTINS.md`](ROADMAP_REJOUABILITE_ET_DESTINS.md), § 16 « Première mission » et § 18.21 « Lot 0 ».

Cet audit **ne modifie pas le jeu**. Il répond aux dix questions du § 16, classe l'existant en six catégories, donne la matrice des vies du § 18.22 et propose un premier lot.

## Méthode

Trois mesures sur les vraies règles du jeu, plus une lecture du code.

1. **`node scripts/audit-destins.mjs 50 --detail`** (nouveau script). On joue 50 vies normales jusqu'à l'âge d'entrée, on les place dans un destin, puis on suit 8 ans de jeu. Pendant ces années, le joueur simulé répond au hasard aux scènes et fait trois activités par an. « Démissionner » est exclu, sinon tout le monde quitte son destin en deux ans. Chaque scène reçue est comparée à celles d'un **témoin** : un salarié ordinaire de 27 ans (comptable, commercial, caissier ou développeur). Une scène compte comme **propre au destin** si le témoin ne la reçoit jamais, ou au moins quatre fois moins souvent.
2. **`node scripts/audit-carrieres.mjs 60`** (existant, V1.8). Il mesure la profondeur des grandes carrières, de l'entrée jusqu'à 80 ans.
3. **`node scripts/audit-intrigues.mjs`** (existant, V1.6). Il mesure jusqu'où vont les intrigues longues.

**Limites.**
- Le joueur simulé choisit au hasard. Il ne vise rien et ne rejoue pas une scène pour la réussir.
- Les chiffres disent ce que le jeu **propose**, pas ce qu'un joueur **ressent**.
- Placer un personnage directement dans un destin (président à 50 ans, par exemple) saute le chemin pour y arriver. Ce chemin est mesuré à part, par `audit-carrieres`.

## 1. Mesure principale : une année dans chaque destin

| Destin (âge d'entrée) | Années jouées | Scènes par an | Propres au destin | Communes avec le témoin | Où partent ceux qui quittent |
|---|---|---|---|---|---|
| Salarié ordinaire, témoin (27) | 174 | 2,1 | — | 100 % | politique 9, sans emploi 12, street-art 5… |
| Footballeur titulaire en Ligue 1 (22) | 292 | 2,6 | **63 %** | 37 % | politique 12, sans emploi 8, entraîneur 2 |
| Président de la République (50) | 285 | 2,2 | **64 %** | 36 % | **sans emploi 35 sur 35** |
| Maire (38) | 348 | 2,0 | 56 % | 44 % | sans emploi 16 |
| Rappeur disque d'or (25) | 93 | 2,0 | 64 % | 36 % | redescend dans le rap 45 |
| Entrepreneur à succès (35) | 238 | 1,9 | 50 % | 50 % | politique 14, sans emploi 13 |
| Gérant d'un point de deal (24) | 335 | 2,0 | 53 % | 47 % | politique 11 |
| Gardien de la paix (24) | 200 | 2,3 | **41 %** | 59 % | politique 10, street-art 7, entreprise 6, influence 4 |
| Médecin (32) | 200 | 2,3 | **42 %** | 58 % | politique 13, street-art 8, cinéma 7 |
| Légionnaire (22) | 211 | 2,0 | **29 %** | 71 % | entreprise 9, politique 9, cinéma 5 |
| Retraité (66) | 173 | 1,9 | 76 % ¹ | 24 % | **influence 19, rap 14**, politique 8 |

¹ Le retraité diffère surtout par l'âge (deuils, santé, petits-enfants) : ce chiffre ne mesure pas un métier.

**Lecture.** Les destins les plus travaillés (football, présidence, mairie, rap) donnent à peu près deux scènes sur trois qui leur sont propres. Les métiers de terrain (police, médecine, Légion) restent proches d'une vie de bureau : sur une année de policier, il y a **0,24 scène de police par an** (`mt_police_rapport`, `mt_police_pont`, `corruption_flic`). Le reste, ce sont des prêts aux amis, des mariages et des invitations à se lancer ailleurs. Dans tous les destins, `ambition_choix` (« Une nouvelle étape commence ») arrive à la prise de poste ; c'est le seul accueil commun.

## 2. Réponses aux dix questions du § 16

### 1. Qu'est-ce qui change vraiment après être devenu footballeur professionnel ?

**Beaucoup, mais seulement sur le terrain.**
- Ce qui existe :
  - contrats et fins de contrat avec de vrais clubs fictifs ;
  - offres, agent, transferts ;
  - sélection nationale, Coupe du monde et finale ;
  - finales de championnat ;
  - blessures (`blessure`, `mt_sport_genou`), dopage et commission de discipline ;
  - sponsors ;
  - l'intrigue `foot_*` : soirée, vidéo, coach, chantage.
- Ce qui ne change pas :
  - Le quotidien reste celui de tout le monde : pas de vestiaire avec des coéquipiers suivis (le PNJ `coeq_concurrence` n'apparaît qu'une fois dans 17 % des vies), pas de supporters ni de médias qui réagissent au match de la semaine.
  - Le logement, les amis et la famille ne réagissent pas au statut.
  - La pyramide est rude : 43 % des carrières passent le niveau 2, aucune n'atteint le Ballon d'or dans `audit-carrieres`.
- **Entrée** : surtout cohérente (club vers 10 ans, détection entre 12 et 17 ans). Mais l'activité « Tenter les essais pro » (15-27 ans) peut faire signer un parent de 26 ans au niveau « Centre de formation ».

### 2. Qu'est-ce qui change vraiment après être devenu président ?

**Le pouvoir est là ; la personne disparaît derrière.**
- Ce qui existe :
  - `s.pouvoir` (popularité, autorité, tension, mandats, guerres) ;
  - un panneau dédié ;
  - environ 15 scènes `pres_*` (pétrole, canicule, fuite, attentat, frère, milliardaires…) ;
  - la réélection et les guerres.
- Ce qui manque :
  - **Aucun entourage persistant** : pas de Premier ministre, pas de conseiller suivi d'une scène à l'autre (le seul personnage récurrent est `pnj_mentor`).
  - Pas d'opposition incarnée, pas de journalistes récurrents.
  - La vie privée suit son cours ordinaire : demande en mariage, rupture, prêt à un ami, comme pour un comptable.
- **Après le palais** : les 35 présidents sortis de la mesure deviennent tous « sans emploi ». L'intrigue `apres_palais` démarre dans 85 % des cas mais **n'atteint jamais sa troisième étape** (0 %). Ex-président n'est pas un statut.

### 3. Quelles réactions de reconnaissance sont réellement jouées ?

**Presque aucune en dehors des chiffres.**
- Les données existent :
  - notoriété ;
  - image publique et réputation par milieu (`s.rep`, `fame.js`) ;
  - un portrait d'image (`profilImage` : « adoré », « scandaleux », « craint dans la rue »…) ;
  - un rang social (`npc.js`, « Célébrité nationale »).
- Leurs effets réels :
  - promotions (`bonusRep`) ;
  - chances aux trophées ;
  - jalousie des proches (`npc.js`) ;
  - **cinq scènes seulement** qui dépendent de la notoriété : `paparazzi`, `mt_scene_fan`, `prison_journaliste`, `vetements_collab`, `label_louche`.
- Ce qui n'existe pas :
  - un inconnu qui reconnaît le joueur ;
  - un serveur qui refuse d'être payé ;
  - un voisin qui demande un autographe ;
  - un regard différent après un scandale dans la vie de tous les jours.
- **Affiché mais pas joué** : le portrait d'image et le rang social se lisent sur la fiche, mais ne déclenchent rien.

### 4. Quelles carrières reçoivent des scènes ordinaires incohérentes avec leur statut ?

- Le filtre `decale` (`flow.js`) écarte déjà les scènes de bureau (« ton chef », « tes collègues », « entretien annuel ») pour le sport, les artistes, la politique et l'entreprise. C'est efficace : aucune scène de bureau chez le footballeur ou le président.
- **Les métiers de reconversion sont classés comme salariés** (`cat: 'classique'` dans `fame.js`) et passent à travers le filtre :
  - les réalisateurs reçoivent `caisse_detournee` (« la caisse et les stocks sont mal contrôlés ») dans 27 % des vies ;
  - les consultants télé reçoivent `tra_entretien` (« entretien annuel ») dans 25 % des vies ;
  - les réalisateurs reçoivent aussi `tra_noel_entreprise` et `tra_chef_jeune`.
- **Policiers et légionnaires** reçoivent les scènes d'entreprise (`tra_noel_entreprise` avec un « directeur financier », `col_afterwork`), car `salarie()` les classe avec les employés de bureau.
- **Cumuls surprenants** : un policier, un médecin ou un légionnaire en poste est très souvent invité à devenir street-artiste, acteur ou influenceur (`expo`, `casting`, `buzz`). En huit ans, 10 policiers sur 50 partent en politique et 7 dans le street-art.
- **Âge** : un retraité de 66 à 74 ans qui sort un son devient « Rappeur underground », et un retraité qui poste des vidéos devient « Micro-influenceur » (33 retraités sur 50 dans la mesure, via les activités `son` et `video`, autorisées jusqu'à 70 ans).

### 5. Quels personnages récurrents se souviennent vraiment des décisions ?

**Une vraie mémoire, mais étroite.**
- Ce qui existe :
  - chaque PNJ a des souvenirs pondérés (`r.souv`, `souvenir()`), des sentiments (`ressent`, rancune) et des traits (`npc.js`) ;
  - ces souvenirs sont relus par les intrigues `mem_*` (`image.js` : un proche ressort une vieille histoire), par `pnj_emploi` et `pnj_retour` (`npc.js`), et pour l'aide d'un proche (`flow.js`).
- Ses limites :
  - **57 choix de scènes** écrivent un souvenir (clé `souv`), auxquels s'ajoutent 8 appels directs dans le moteur, sur environ 2 800 choix au total : la plupart des choix faits envers un proche ne laissent aucune trace.
  - Dans `audit-intrigues`, l'intrigue « mémoire » démarre dans 28 % des vies et n'atteint jamais trois étapes.
  - Les collègues (chef et binôme créés à l'embauche, `skills.js`) existent, mais presque aucune scène ne les réutilise.

### 6. Quelles intrigues durent plusieurs années, et quelles sont leurs limites ?

Le moteur existe : récits plantés qui reviennent (`stories.js`, `planter`), suites `_b`/`_c` (`recits.js`, `grandir.js`) et 39 suites d'intrigues (`intrigues.js`). Mesure `audit-intrigues` :

| Intrigue | Commencée | 3 étapes ou plus |
|---|---|---|
| Scandale (image) | 99 % | 44 % |
| Sport (`foot_*`) | 40 % | 28 % |
| Rap | 41 % | 18 % |
| Politique | 30 % | 15 % |
| Entreprise | 46 % | 13 % |
| Ombre (crime) | 49 % | 10 % |
| **Police (`flic_*`)** | 30 % | **4 %** |
| **Après le palais** | 85 % | **0 %** |
| **Succession d'entreprise** | 9 % | **0 %** |
| **Adieux d'artiste** | **0 %** | 0 % |
| Proches (double vie, promesse) | 35 % | 1 % |

Limite commune : les intrigues sont **attachées au métier du moment**. Elles s'arrêtent si le joueur en change, et presque aucune ne traverse plusieurs systèmes (famille, carrière et justice à la fois).

### 7. Quelles fins de carrière ouvrent une vraie nouvelle vie ?

- **Sport : oui.**
  - `jubile_sport` et `fin_carriere_sport` arrivent dans 9 cas sur 10.
  - La suite est variée : entraîneur 18 %, entreprise 17 %, investisseur 15 %, consultant 13 %.
  - Il existe un retour possible (`sp_retour`).
- **Rap : oui, mais toujours la même.** 86 % des rappeurs finissent chroniqueurs ou beatmakers par `reconversion`.
- **Politique : non.** 58 % ne font plus rien après leur carrière ; ex-président n'est pas un statut (question 2).
- **Entreprise : non.** Après une vente ou une faillite, 65 % ne font plus rien, et la succession n'arrive presque jamais (0 % à 3 étapes).
- **Police, médecine, Légion : départ à la retraite à 64 ans** (`retraite`), sans reconversion propre.

### 8. Quels systèmes réutiliser sans rien dupliquer ?

| Besoin du plan | Système existant à étendre |
|---|---|
| Accès progressif à un métier | `canApply`, `applyJob` (`careers.js`, `flow.js`), cursus d'études (`enroll`, `s.etudes`) pour une école ou une formation, portes de l'année (`portes.js`) pour la découverte |
| Collègues, chef, équipe | `embauche` (`skills.js`) crée déjà un chef et un binôme ; `metiers.js` crée des collègues |
| Scènes de métier | `metiers-evenements.js` (`metierTick`), `scenarios/travail.js`, gestes de `metiers.js` |
| Intrigues longues | `scenarios/intrigues.js` (suites), `stories.js` (`planter`) |
| Mémoire des PNJ | `souvenir`, `ressent`, `blesse` (`npc.js`) |
| Reconnaissance | `s.rep`, `profilImage`, `repPublic`/`repPro` (`fame.js`), notoriété |
| Cohérence d'une scène | `eligible` + `decale` (`flow.js`), `scripts/coherence.mjs` (CI) |
| Après la carrière | `RECONVERSIONS` et l'effet `reconversion` (`fame.js`), `s.mem.mandats` (`pouvoir.js`) |
| Parcours rejouables | `jouerVie` (`scripts/histoires.mjs`), `audit-destins.mjs`, `audit-carrieres.mjs` |

### 9. Quels parcours déterministes ajouter ?

Les tests de « parcours dirigés » demandés (§ 14.2, § 18.23, § 20.12) **n'existent pas encore** : les audits actuels jouent au hasard. Il faut un script `scripts/parcours.mjs` qui enchaîne des choix imposés et vérifie l'état à chaque étape. À faire dans cet ordre :
1. employé qui découvre la police → candidature → sélection → école → affectation (§ 20.12, n° 3 et 4) ;
2. parent avec un enfant en bas âge qui se forme à un nouveau métier (n° 1) ;
3. jeune footballeur → centre de formation → pro → blessure → reconversion (§ 14.2) ;
4. maire → député → ministre → président → fin de mandat (§ 14.2) ;
5. salarié qui perd son emploi, se forme et retrouve un poste (§ 18.23, n° 2).

### 10. Quel est le plus petit premier lot visible et mesurable ?

**« Devenir policier pour de vrai »** (§ 20.5 à 20.8). C'est la dernière consigne ajoutée à la feuille de route et le destin le plus creux de la mesure. Il réutilise des moteurs déjà en place. Le détail est en section 5.

## 3. Classement de l'existant

| Catégorie | Éléments |
|---|---|
| **Déjà présent et fonctionnel** | Univers du football (contrats, sélection, Coupe du monde, blessures, dopage, sponsors, fin de carrière et reconversions). Pouvoir du maire et du président (`s.pouvoir`, réélections, guerres, scènes `pres_*`/`maire_*`). Filtre anti-bureau pour les métiers sans patron. Scandale en plusieurs années. Justice, procès et prison. Album de fin. Statistiques anonymes (mesure des indicateurs du § 14.5). |
| **Présent mais superficiel ou mal relié** | Reconnaissance (données riches, cinq scènes). Mémoire des PNJ (environ 65 choix l'écrivent, peu la relisent). Collègues et chef (créés, peu utilisés). Police (0,24 scène de métier par an, intrigue `flic_*` à 4 % au bout). Médecine et Légion (moins d'une scène propre sur deux). Après la politique et après l'entreprise (« sans emploi »). Parentalité (les enfants coûtent et ont leurs scènes, mais ne limitent ni une formation, ni une carrière, ni une mutation). |
| **Documenté mais pas vérifié en jeu** | Coéquipiers et vestiaire, supporters, médias récurrents (cités dans `fame.js` sans scène dédiée mesurée). Dépendances et réseaux sociaux (le joueur simulé ne s'en sert pas). |
| **À améliorer** | Métiers de reconversion classés « salariés » (scènes de caisse et d'entretien annuel). Policiers et légionnaires qui reçoivent des fêtes d'entreprise. Retraités qui deviennent « rappeur underground » ou « micro-influenceur ». Essais pro à 26 ans qui mènent au centre de formation. Invitations constantes à changer de vie pendant un métier de terrain. |
| **À créer** | Accès progressif aux métiers réglementés (candidature, sélection, formation, affectation). Disponibilité et charge de vie (parent, formation, métier prenant). Statut d'ex-président et d'ex-élu. Validateur de cohérence central, avec exceptions déclarées (§ 20.10). Tests de parcours dirigés. Reconnaissance par des inconnus dans la vie courante. |
| **À repousser à la V2** | Lieux 3D propres à chaque univers (vestiaire, commissariat, palais). Le § 15 interdit que la 3D passe avant la profondeur 2D. |

## 4. Matrice des vies (§ 18.22)

Profondeur : ★ nom et quelques scènes · ★★ boucle propre mais courte · ★★★ univers avec étapes, intrigue et sortie. Les mesures sont en section 1, ou dans `audit-carrieres` (AC) et `audit-intrigues` (AI).

| Famille | Présence dans le code | Profondeur | PNJ récurrents | Arcs | Sorties | Incohérences vues | Tests | Priorité |
|---|---|---|---|---|---|---|---|---|
| Vie quotidienne (livreur, plonge, BTP, commerce, sécurité) | `careers.js`, gestes `metiers.js`, 1 à 3 scènes `mt_*` par métier | ★★ | chef et binôme créés à l'embauche | rares | démission, licenciement, retraite | — | sim, coherence | moyenne |
| Études et formation | cursus, filières, formation continue (`skills.js`) | ★★ | camarades (`grandir.js`) | `gr_*_b/c` reviennent adulte | diplôme, abandon | essais pro à 26 ans → centre de formation | sim | moyenne |
| Santé et aide (aide-soignant, infirmier, médecin) | 4 à 5 scènes `mt_sante_*`/`met_medecin_*` | ★ | — | aucun | retraite | scènes d'entreprise | AD 42 % propres | moyenne |
| Éducation (professeur) | 4 scènes `met_prof_*` + 2 `job('professeur')` | ★ | — | aucun | retraite | — | — | basse |
| Services publics (pompier, administration) | **absents** | — | — | — | — | — | — | plus tard |
| Police et justice | police : 6 niveaux, 8 scènes ciblées, intrigue `flic_*` ; avocat : 3 niveaux | ★ | indic, IGPN | `flic_*` 4 % à 3 étapes (AI) | retraite | **recrutement immédiat** ; scènes d'entreprise | AD 41 % propres | **haute** |
| Armée (Légion) | 4 niveaux, 3 scènes | ★ | — | aucun | retraite | scènes d'afterwork | AD 29 % propres | moyenne |
| Sport (foot, basket, boxe) | univers complet (`fame.js`, `events.js`, `intrigues.js`) | ★★★ | agent, coach | `foot_*` 28 % à 3 étapes | jubilé, reconversions variées | essais pro tardifs | AC, AI, AD 63 % | moyenne (déjà avancé) |
| Arts et médias (rap, cinéma, street-art, influence) | contrats, labels, scènes `mt_scene_*`, intrigues | ★★ | label, rival | rap 18 %, cinéma 14 % | reconversion, toujours la même | retraités rappeurs ou influenceurs | AC, AI | moyenne |
| Entreprise | `economy.js`, `sectors.js`, scènes `mt_patron_*`, intrigue `biz_*` | ★★ | associé | `biz_*` 13 %, succession 0 % | vente, faillite → rien | — | business-audit, AC | moyenne |
| Politique | `pouvoir.js` complet, `maire_*`, `pres_*`, intrigue `pol_*` | ★★★ | mentor | `pol_*` 15 %, après le palais 0 % | **« sans emploi »** | vie privée inchangée au palais | AC, AI, AD 64 % | haute (sortie) |
| Illégal (réseau, escroc, braquage, cavale, prison) | `justice.js`, réseau, procès, prison, cavale (audit V1.6) | ★★★ | taupe, indic | ombre 10 % | prison, sortie, rechute | — | AUDIT_CRIME, AD 53 % | basse (déjà avancé) |
| Précarité (chômage, dettes, rue) | `bank.js`, rue, aides, surendettement | ★★ | — | peu | reconstruction possible | — | coherence | moyenne |
| Vie familiale (parent, aidant, couple) | jalons de couple, `enfants.js` (crèche, parent solo…), dynastie | ★★ | partenaire, enfants | `proche_*` 1 % à 3 étapes | séparation, héritage | **les enfants ne limitent aucun choix** | sim | **haute** (§ 20.3) |
| Vie discrète (retraite, bénévolat) | `vieillesse.js`, activités | ★★ | amis, petits-enfants | peu | — | carrières de star ouvertes après 66 ans | AD | basse |
| Destin imprévisible | portes de l'année (`portes.js`), défis, `destins.js` | ★★ | — | — | — | portes trop fréquentes pendant un métier de terrain | — | basse |

AD = `audit-destins` (part des scènes propres au destin).

## 5. Proposition : premier lot « Devenir policier pour de vrai »

**Problème du joueur.** Aujourd'hui, on « postule » et on porte l'uniforme le jour même. Ensuite, on reçoit une scène de police tous les quatre ans et des invitations à devenir street-artiste.

**Ce que le joueur doit vivre :**
1. une annonce ou un proche qui fait découvrir le concours ;
2. une candidature, puis des épreuves (sport, écrit, oral) avec un résultat compréhensible ;
3. une année d'école de police, payée comme élève, qui n'est pas compatible avec un autre emploi ;
4. une affectation avec un chef et un binôme qui reviennent ;
5. une première mission, puis une évaluation.

Si le joueur a de jeunes enfants, la formation demande de trouver une solution de garde.

**Systèmes réutilisés :**
- `canApply`/`applyJob`, qui deviennent une candidature au concours au lieu d'une embauche ;
- `s.etudes` (un cursus `ecole_police`) pour l'année d'école ;
- `embauche` (`skills.js`) pour le chef et le binôme ;
- `metierTick` et `metiers-evenements.js` pour les scènes de service ;
- l'intrigue `flic_*` existante, raccordée au binôme ;
- `souvenir()` pour que le chef se rappelle les choix.

**Données ajoutées :** seulement l'étape du parcours (`s.carriere.parcours` ou un drapeau de cursus), avec une migration de sauvegarde. Les policiers déjà en poste le restent.

**Corrections de cohérence incluses dans le lot :**
- les policiers et légionnaires ne reçoivent plus les fêtes d'entreprise ;
- les métiers de reconversion ne reçoivent plus les scènes de caisse ni l'entretien annuel ;
- les retraités ne deviennent plus « rappeur underground » ou « micro-influenceur » ; leurs activités restent possibles, sans changer de métier.

**Critères d'acceptation :**
- `audit-destins` : part des scènes propres au policier **au moins 60 %** (41 % aujourd'hui), au moins **1 scène de service par an** (0,24 aujourd'hui) ;
- un parcours dirigé `scripts/parcours.mjs police` passe : découverte, concours, école, affectation, première mission, évaluation, avec l'âge, la chronologie et la sauvegarde vérifiés à chaque étape ;
- un parent d'un enfant de 2 ans ne peut pas entrer à l'école sans solution de garde, et le jeu lui dit pourquoi ;
- une ancienne sauvegarde de policier se charge et garde son grade ;
- anti-triche, simulation, scénarios, cohérence et build passent ;
- captures du jeu réel aux étapes clés (PC et mobile).

**Lots suivants, dans l'ordre du § 16 corrigé par cet audit :**
1. disponibilité parentale et validateur de cohérence central (§ 20.3, 20.4, 20.10) ;
2. reconnaissance dans la vie courante (§ 4) ;
3. statut d'ex-président et d'ex-élu, avec une vraie suite (§ 10) ;
4. vestiaire et supporters pour le football ;
5. entourage du président ;
6. succession d'entreprise et adieux d'artiste (deux intrigues à 0 %).
