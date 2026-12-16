# Audit V1.9 · Monde vivant et vie moderne

Audit du 16 décembre 2026 sur `main` (v1.8.1). Référence : [`ROADMAP_POST_V1.4.md`](ROADMAP_POST_V1.4.md), § 7.

Mesure : `node scripts/audit-monde.mjs 200` (vies jouées au hasard jusqu'à la mort, le joueur ne fait que répondre aux scènes) et `node scripts/audit-monde.mjs 120 --actif` (il fait aussi trois activités possibles par an).

## 0. Constat

Le monde existe, mais il **s'arrête en 2026** et il **ne touche presque jamais le joueur**.

- **Le futur est vide.** 68 % des années jouées tombent après 2026. Les repères historiques (`HISTOIRE`, `epoques.js`) s'arrêtent aux JO de 2024 : une vie n'en voit que 4 à 5, toutes dans le passé. Après 2026, ni élection nationale, ni compétition, ni technologie, ni tendance.
- **L'économie change trop souvent, sans qu'on le voie.** La conjoncture (`ECO`, `economy.js`) change 43 fois par vie, soit une année sur deux ou presque. Le joueur n'en voit qu'une ligne de journal (boom) ou une scène (krach, récession : 1,8 par vie). Une seule scène du jeu (dans `events6.js`) dépend de la conjoncture.
- **Les Actus du téléphone ne parlent que de l'étranger** : 30 nouvelles par vie, toutes sur des crises ou guerres dans d'autres pays (`worldNews`, `life2.js`). Rien sur la France, la politique, le sport, la culture ou la technologie.
- **Les activités ne racontent rien.** Un joueur actif fait 190 activités par vie ; 6 % seulement débouchent sur une scène, presque toutes politiques ou de rencontre. Salle de sport, footing, études, sorties, voyages : une ligne de texte et des points.
- **La vie quotidienne tient bien le rythme** : 1,7 scène par an dans l'enfance, 3 ensuite, presque aucune année sans scène. Mais certaines reviennent trop : `rencontre` (5 fois ou plus dans 69 % des vies actives), `fin_contrat` (56 %), `deuil_ami` (52 %), `municipales` (43 %).
- **L'album de fin** garde 4 portraits et 7 grands moments, pris dans le journal par mots-clés. Il ne range pas la vie par thèmes (réussites, échecs, amours, scandales, entreprises, pouvoir, héritage).

## 1. Classement des attentes de la feuille de route

| Attente | Classement | Détail |
|---|---|---|
| Crises économiques | **Existante mais sous-exploitée** | Cycle `ECO` réel, mais trop nerveux et invisible ; il ne change presque pas les opportunités. |
| Élections | **À améliorer** | Seulement celles du joueur (municipales, présidentielle). Personne ne gouverne le pays quand le joueur ne fait pas de politique. |
| Compétitions | **Nouvelle** | Seules celles de la carrière du joueur existent ; aucune Coupe du monde ni JO après 2024. |
| Scandales publics | **Nouvelle** | Les scandales ne touchent que le joueur (V1.7). |
| Tendances, nouveaux secteurs, technologies | **Nouvelle** | `DEPUIS` ouvre des métiers et des apps dans le passé ; rien n'apparaît après 2026. Le style « tendance » des boutiques (`sectors.js`) tire au hasard, sans lien avec une mode réelle du monde. |
| Actualité visible | **Existante mais sous-exploitée** | App Actus, mais seulement les pays étrangers. |
| Vie quotidienne : famille, amis, amour, santé, argent | **Déjà existante** | 3 scènes par an, catégories variées. |
| Dépendances | **Déjà existante** | `addic`, sevrage, cures ; non mesuré ici (le joueur simulé ne consomme pas). |
| Réseaux sociaux | **Déjà existante** | Instapic (depuis 2010) ; non mesuré ici (le joueur simulé ne poste pas). |
| Les activités produisent des histoires | **À améliorer** | 6 % d'activités suivies d'une scène. |
| Répétition | **À améliorer** | Quatre scènes vues 5 fois ou plus dans plus de 40 % des vies actives. |
| Album de vie par thèmes | **À améliorer** | Portraits et 7 moments, sans thèmes. |
| Ville et monde partagés | **Vision V2** | Hors V1.9. |

## 2. Plan

Une étape à la fois, chacune testée, mesurée puis commitée. Pas de nouveau menu : tout passe par le journal, l'app Actus, les scènes existantes et l'écran de fin.

1. **Une actualité qui continue après 2026.** Un fil du monde (`s.actu`, moteur `src/engine/actu.js`, données `src/data/actu.js`) tiré chaque année, une ou deux nouvelles au plus : présidentielle tous les cinq ans (candidats fictifs, résultat), Coupe du monde et JO tous les quatre ans, technologies (une par décennie environ), tendances, scandales publics fictifs. Visible dans l'app Actus (rubrique « En France ») et dans le journal avec 📰.
2. **Une économie lisible.** Des cycles qui durent (deux à six ans) au lieu d'un tirage chaque année, annoncés dans les Actus. La conjoncture change les offres d'emploi, les licenciements, les prix de l'immobilier et l'humeur des scènes d'argent.
3. **L'actualité change les opportunités.** Une technologie ouvre un métier ou un secteur et en menace un autre ; une tendance favorise certaines boutiques ; une Coupe du monde gagnée relance le sport amateur ; un nouveau président change le contexte de la carrière politique. Chaque nouvelle a un effet de jeu, sinon elle ne sort pas (contrainte 13).
4. **Des activités qui racontent.** Les activités les plus faites (sport, footing, études, sorties, voyages, lecture, musique) peuvent, de temps en temps, ouvrir une petite histoire suivie : un partenaire de salle, un club, un examen, un coup de cœur en voyage. Réutilise les graines (`planter`) et les PNJ existants.
5. **Moins de répétition.** Délais et variantes pour `rencontre`, `fin_contrat`, `deuil_ami` et `municipales`.
6. **Un album par chapitres.** L'écran de fin range les grands moments par thèmes (réussites, échecs, amours, scandales, entreprises, pouvoir, héritage) et garde l'actualité du monde vécue (« Tu avais 12 ans quand… »). Doit tenir dans 1366 × 768.
7. **Validation.** Anti-triche, simulation, scénarios, audits crime et carrières, nouvelle mesure `audit-monde`, puis la vraie interface.

## 3. Critères d'acceptation

- Chaque année après 2026 porte au moins une nouvelle du monde dans une vie sur deux, et jamais plus de deux.
- La conjoncture change au plus une fois tous les deux ans en moyenne, et chaque changement se voit (Actus ou journal).
- Au moins 15 % des activités de loisir suivies d'une scène sur une vie active, sans qu'une même suite revienne plus de trois fois.
- Aucune scène vue 5 fois ou plus dans plus de 25 % des vies actives (hors choix d'ambition).
- Simulation : 0 avertissement ; scénarios : 0 problème ; anti-triche : 67 sur 67 ; anciennes sauvegardes chargées sans erreur.

## 4. Risques

- **Sauvegardes** : `s.actu` doit se créer pour une partie ancienne sans réécrire son passé (migration dans `life2.js`, contrôle dans `save.js`).
- **Époque** : une vie commencée en 1950 doit garder les vrais repères avant 2026 ; le fil fictif ne démarre qu'après.
- **Réalité** : candidats, partis et scandales sont fictifs ; ton neutre, aucun vrai nom après 2026.
- **Rythme** : une actu qui sort chaque année devient du bruit ; plafond strict et effets de jeu obligatoires.
- **Performances** : le tirage annuel reste en temps constant (quelques entrées par an).

## 5. Fait (16 décembre 2026)

| Étape | Ce qui a changé | Mesure |
|---|---|---|
| 1. Actualité après 2026 | `src/data/actu.js`, `src/engine/actu.js` (`s.actu`) : présidentielle tous les cinq ans (partis et candidats fictifs), Coupe du monde et JO tous les quatre ans, dix technologies, douze tendances, scandales fictifs ; deux nouvelles par an au plus. App Actus : rubrique « En France » (économie, présidence, mode du moment, fil). | Années après 2026 avec au moins une nouvelle : 77 % (aucune avant). |
| 2. Économie lisible | Chaque conjoncture dure plusieurs années (`DUREES`, `economy.js`) et s'annonce dans les Actus ; le cap du pouvoir en place l'infléchit. | Changements : 43 → 24 par vie. |
| 3. Opportunités | Embauche selon la conjoncture (`ecoEmbauche`) et les technologies (`bonusTech`) ; métier menacé (`actu_menace` : se former, partir, ignorer puis perdre son poste) ; pari sur une technologie (`actu_invest`, dénoué trois à six ans plus tard) ; tendance : +20 % de demande pour les entreprises concernées, loisir à la mode plus heureux et plus sociable ; victoire sportive : ferveur deux ans (clubs, salles, sportifs) ; scandale : le milieu du joueur est fouillé. | — |
| 4. Activités qui racontent | `src/data/events13.js` : 15 scènes et 4 suites (salle, course, concours, roman, scène ouverte, exposition, ami ivre, road-trip, voyage, bénévolat, skate, tournoi, sauvetage, retraite, heures sup). | Activités suivies d'une scène : 6 % → 19 %. |
| 5. Répétition | Deuils (après trois, seuls les très proches), rencontre (attente de trois ans), prêt à un proche (tous les cinq ans, quatre au plus), contrat prolongé sans scène après trois renégociations, municipales tous les six ans, symptôme seulement quand il s'aggrave. | Joueur passif : plus aucune scène 5 fois dans plus de 25 % des vies (hors choix d'ambition). Joueur actif : seule `rencontre` dépasse (63 %), demandée par l'activité « Faire des rencontres ». |
| 6. Album par chapitres | Écran de fin : L'essentiel, Amours et famille, Réussites, Épreuves, Argent et entreprises, Scandales, Pouvoir, Le monde de ta vie (`s.actu.marquants`). Onglets en CSS pur. | Tient dans 1366 × 768 et sur mobile (captures sans fenêtre). |
| 7. Validation | Anti-triche 67/67 ; simulation 0 avertissement ; scénarios 566, 0 problème ; entreprises OK ; build OK ; audits crime et carrières stables ; 30 sauvegardes d'avant la V1.9 reprises et validées. | — |

Corrigé après la sortie (v1.9.1) :
- **Présidentielle** : chaque cap a un programme (`POLITIQUES` dans `src/data/actu.js`). Relance : impôt sur le revenu +12 % au-delà de 60 000 €/an, sociétés +12 %, fortune +50 %, aide de 1 800 €/an aux petits revenus, enfant 600 € moins cher. Rigueur : impôts −5 à −10 %, sociétés −12 %, fortune −50 %, plus d'aide, enfant 400 € plus cher. Centre : impôts inchangés, aide de 800 €. Visible au journal le jour de l'élection, dans l'app Actus (« Impôts et aides ») et dans le bilan annuel.
- **Coupe du monde** : un footballeur appelé en équipe de France (Ligue 1 ou mieux, forme ≥ 70) vit la vraie Coupe du monde des années 2026, 2030, 2034… : demi-finale (`coupe_du_monde`), puis finale aux tirs au but (`finale_mondial`). Après 2030, la nouvelle du pays suit son match (victoire, finale perdue ou demi-finale). La convocation (`selection_nationale`) n'est plus une scène chaque année : la première seulement, les suivantes s'ajoutent sans bruit.
- **Jeux olympiques** : un basketteur ou un boxeur de haut niveau dispute une finale olympique (`actu_jo`) : or, argent, ou argent avec blessure s'il force.
- Mesure (script de test, 60 vies forcées en sportif de haut niveau jusqu'en 2030) : 15 à 19 footballeurs sur 30 vivent la Coupe du monde, la nouvelle de 2030 suit toujours leur match ; 18 sportifs sur 30 disputent les JO.

Reste : les nouvelles scènes n'ont pas été jouées dans une vraie partie à l'écran, seulement par scripts et sur l'écran de fin.
