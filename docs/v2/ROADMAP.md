# Destino 2.0 : feuille de route directrice

> **Chantiers 3D en pause depuis le 14 décembre 2026** (décision de l'équipe : priorité au jeu 2D). Dernière étape livrée : V2.1.7. À la reprise : mesure sur un vrai téléphone, puis réduction des appels de dessin du décor. Le quartier 3D déjà publié reste accessible.

Document de référence permanent pour tous les chantiers 3D de Destino. Il reprend le « Master Development Blueprint » fourni le 1er décembre 2026, adapté à ce qui existe réellement dans le dépôt.

Documents liés :

| Document | Contenu |
|---|---|
| [ART_DIRECTION.md](ART_DIRECTION.md) | Bible artistique : palette, références, règles visuelles |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Architecture réelle du moteur 3D et du pont avec Destino |
| [ASSET_REGISTRY.md](ASSET_REGISTRY.md) | Registre des assets, sources et licences |
| [PERFORMANCE_BUDGET.md](PERFORMANCE_BUDGET.md) | Budgets et mesures de performance |
| [VALIDATION_REPORTS.md](VALIDATION_REPORTS.md) | Rapports de validation par chantier |
| [V2.1_CHARACTER_STUDIO.md](V2.1_CHARACTER_STUDIO.md) | Plan détaillé du premier chantier artistique |

## 1. Mission

Faire évoluer Destino, simulateur de vie 2D, vers un simulateur hybride 2D/3D de qualité commerciale, sans recommencer le projet et sans perdre une seule fonctionnalité de la V1.

- Le joueur doit pouvoir **vivre** sa vie, pas seulement la lire.
- La 3D **enrichit** la simulation, elle ne la remplace pas.
- Chaque décision prise en 2D est cohérente avec le monde 3D, et inversement.
- On avance chantier par chantier : audit, conception, développement, inspection, correction, validation, livraison.

Références de qualité (inspiration, jamais copie) : la profondeur de BitLife, la vie quotidienne des Sims, l'ambition visuelle d'inZOI, la chaleur d'Animal Crossing, la persistance des dynasties de Crusader Kings III.

## 2. Direction artistique

**Cozy Premium : Stylized Cinematic Life Simulation.** Semi-réaliste stylisé, chaleureux, coloré, élégant, rassurant. Détails dans [ART_DIRECTION.md](ART_DIRECTION.md).

À éviter absolument : personnages en primitives, visages génériques ou inquiétants, bâtiments cubiques, textures plates, environnements vides, animations robotiques, proportions caricaturales, interfaces génériques, photoréalisme froid, saturation excessive, effets agressifs, rendu de « démo technique ».

## 3. Architecture (résumé)

Le moteur Destino (`src/engine`) reste **la seule source de vérité**. Le monde 3D est une vue de l'état : il lit, et il agit uniquement par les actions validées du jeu (coffre anti-triche compris). Détails dans [ARCHITECTURE.md](ARCHITECTURE.md).

Règles :
- Pas de deuxième moteur de simulation, pas de données financières dupliquées.
- La 3D ne contourne jamais une règle métier (exemple : une demande de crédit en banque 3D passe par le moteur, qui décide).
- Les PNJ visibles correspondent aux vrais personnages de la sauvegarde quand c'est pertinent.
- La 3D est chargée seulement quand elle sert, et peut être désactivée complètement.
- Les anciennes sauvegardes restent compatibles ; toute nouvelle donnée passe par une migration versionnée.

## 4. Numérotation

Les chantiers portent les noms V2.0 à V2.10 et peuvent être subdivisés (V2.1.1, V2.1.2…). Les tags Git restent au format `v0.x` jusqu'à la v1.0 (fin de la feuille de route V1, voir `ROADMAP_V1.md`) ; ensuite les chantiers 3D pourront être tagués `v2.x`. À confirmer avec l'équipe.

## 5. Tableau des chantiers

| Chantier | Nom | Objet | État au 1er déc. 2026 |
|---|---|---|---|
| V2.0 | Foundations | Fondations hybrides 2D/3D | **Validé** le 10 déc. 2026 (v1.3), voir rapport |
| V2.1 | Character Studio | Personnages premium | **En cours** : chargeur glTF, premiers corps MPFB (non publiés) |
| V2.2 | Living Motion | Animations naturelles | Base procédurale existante |
| V2.3 | Living City | Ville et quartiers | 1 petit quartier procédural |
| V2.4 | Atmosphere | Éclairage et ambiance | Base solide (ciel, jour/nuit, météo) |
| V2.5 | Social Life | Interactions humaines | 6 interactions, 2 reliées au moteur |
| V2.6 | Home & Lifestyle | Logements et quotidien | 1 intérieur décoratif |
| V2.7 | Living People | PNJ autonomes | Routines simples, graphe de promenade |
| V2.8 | Destino Experience | Interface et audio | HUD 3D de base, pas d'audio |
| V2.9 | Living World | Monde et simulation avancée | Non commencé |
| V2.10 | Performance & Polish | Optimisation et finition | Qualité adaptative de base |

---

## V2.0 · Foundations

**Objectifs** : moteur graphique stable, synchronisation 2D/3D, caméra, personnage contrôlable, navigation et collisions, import d'assets, premier quartier, interactions reliées au moteur.

**Contrôles clavier et souris** (configurables, profils AZERTY et QWERTY) :

| Commande | Action |
|---|---|
| ZQSD / WASD, flèches | Déplacement |
| Shift | Course |
| E | Interagir |
| Clic gauche au sol | Se déplacer |
| Clic sur un personnage | Ouvrir les interactions |
| Clic droit maintenu | Rotation de la caméra |
| Molette | Zoom |
| Q / E en mode caméra dédié | Rotation alternative |
| F | Recentrer |
| M | Carte |
| P | Téléphone |
| Tab | Sélection / navigation contextuelle |
| Échap | Pause / fermer un menu |

Aucune touche ne doit avoir deux effets dans le même contexte (E ne fait pas à la fois interaction et rotation).

**Mobile** : joystick ou toucher au sol, glissement pour tourner, pincement pour zoomer, bouton d'interaction contextuel, HUD adapté, pas d'interaction involontaire à travers les menus.

**Caméra** : modes isométrique, orbitale, suivi, rapprochée en interaction, libre (développement). Mouvements doux, recentrage fluide, angles limités, gestion des obstacles, murs gênants masqués ou transparents.

**Critères de validation**
- Le personnage se déplace naturellement ; la caméra ne tremble pas.
- Les collisions empêchent de traverser les bâtiments.
- Contrôles utilisables en AZERTY et QWERTY.
- Une interaction 3D produit une conséquence réelle dans Destino.
- Changer de mode ne réinitialise pas la partie ; une sauvegarde V1 se charge.
- Aucun asset 3D n'est nécessaire pour jouer en 2D.

## V2.1 · Character Studio

Système de personnages premium, modulaire, expressif et personnalisable : une **bibliothèque de composants compatibles**, pas un modèle par PNJ. Plan détaillé : [V2.1_CHARACTER_STUDIO.md](V2.1_CHARACTER_STUDIO.md).

- **Modélisation (Blender)** : bases humaines cohérentes, visages détaillés, proportions légèrement stylisées, anatomie crédible, morphologies et carnations variées, nez/sourcils/yeux personnalisables, coiffures modernes, barbes, accessoires, vêtements modulaires.
- **Âges** : bébé, enfant, adolescent, jeune adulte, adulte, personne âgée, avec morphologies et squelettes adaptés (jamais un adulte simplement réduit).
- **Apparence liée aux données** : âge, style, métier, préférences, état physique, humeur, finances, époque, sans stéréotypes.
- **Rigging** : squelette humanoïde standard réutilisable (corps, tête, cou, bras, mains et doigts, jambes, pieds, regard) et morph targets (sourire, tristesse, colère, surprise, clignement, bouche, sourcils, intermédiaires).
- **Éditeur** : aperçu 3D temps réel (visage, morphologie, coiffure, peau, vêtements, accessoires, rotation, zoom, préréglages, aléatoire cohérent).

Subdivision : V2.1.1 base humaine · V2.1.2 visages · V2.1.3 coiffures · V2.1.4 vêtements · V2.1.5 personnalisation · V2.1.6 vieillissement · V2.1.7 optimisation.

**Validation** : pas de mannequins génériques ; visages agréables et expressifs sous plusieurs éclairages ; animations partagées entre personnages ; peu de vêtements qui traversent le corps ; coiffures bien attachées ; vieillissement crédible ; personnalisation sauvegardée ; personnages reconnaissables de loin ; performances correctes avec une dizaine de personnages visibles.

## V2.2 · Living Motion

Faire disparaître l'impression de figurine rigide.

- **Animations fondamentales** : repos, respiration, marche, course, accélération, décélération, rotation, s'asseoir, se lever, attente, téléphone, lecture, repas, sommeil, ouvrir une porte, ramasser, discussion.
- **Secondaires** : clignements, regard, ajustements de posture, mains, inclinaison de la tête, variations d'attente, réactions au passage.
- **Système** : machine à états (Idle → Walk, Run, Sit, Talk, UsePhone, Interact, EmotionalReaction), mélange, transitions, couches, additifs, vitesse synchronisée au déplacement, orientation du corps, IK si utile, correction du glissement des pieds, interruptions propres.
- **Variations** : fatigue, joie, âge, sans caricature.

**Validation** : jamais de pose en T ; pas de transition cassée ; pieds qui glissent le moins possible ; pas de téléportation ; vitesse d'animation = vitesse réelle ; objets bien placés ; crédible sous tous les angles ; compatible avec toutes les morphologies.

## V2.3 · Living City

Une ville chaleureuse où l'on a envie de se promener. Petit quartier très détaillé d'abord.

- **Méthode** : bibliothèque architecturale modulaire dans Blender (façades, portes, fenêtres, toitures, balcons, terrasses, escaliers, murs, trottoirs, routes, lampadaires, bancs, panneaux, jardinières, clôtures), collisions, points d'interaction, export optimisé.
- **Quartiers, un par un** : résidentiel, centre-ville, étudiant, professionnel, sportif, culturel, nature, services publics, nocturne (casino fictif), premium.
- **Détails** : arbres variés, fleurs, végétation animée, terrasses habitées, vitrines, rideaux, enseignes, mobilier urbain, décorations saisonnières, arrêts, passages piétons, objets qui racontent la vie du quartier.
- **Bâtiments interactifs** : identifiant, type, quartier, horaires, propriétaire, capacité, services, entrées, points d'interaction, navigation, conditions d'accès, actions Destino associées.
- **Optimisation dès le départ** : chargement par zones, instancing, LOD, frustum culling, collisions simplifiées, textures et matériaux partagés.

**Validation** : identité cohérente ; ville vivante ; tailles crédibles ; portes et chemins fonctionnels ; circulation correcte ; lieux reconnaissables ; bâtiments interactifs quand c'est pertinent ; changement de quartier sans corruption ; ajouter un quartier ne demande pas de réécrire le moteur.

## V2.4 · Atmosphere

Un éclairage premium du matin à la nuit, sous toutes les météos.

- **Éclairage** : soleil directionnel, IBL/HDRI, PBR, ombres douces, AO, lightmaps pour certains lieux, étalonnage, tone mapping ACES, bloom discret, reflets contrôlés, éclairages intérieurs et nocturnes. Mesurer l'impact de chaque effet.
- **Cycle** : matin pastel et frais ; midi riche et lisible ; golden hour chaude aux longues ombres ; crépuscule violet et rosé ; nuit lisible aux fenêtres et lampadaires chaleureux.
- **Météo** : soleil, nuages, pluie, brouillard léger, neige, vent, surfaces humides, particules ; cohérente avec le lieu et la saison.
- **Saisons** : printemps fleuri, été dense, automne coloré, hiver adapté.

**Validation** : ombres qui donnent de la profondeur ; personnages lisibles ; pas de surfaces artificiellement brillantes ; bloom qui ne masque rien ; couleurs naturelles ; nuit pas trop sombre ; transitions progressives ; intérieur et extérieur cohérents ; mode faible agréable ; effets premium désactivables séparément.

## V2.5 · Social Life

Les relations humaines comme argument principal.

- **Ordinaires** : saluer, discuter, questionner, anecdote, rire, complimenter, conseiller, remercier, partager un repas.
- **Amicales** : poignée de main, accolade, discussion détendue, sortie, activité commune, réconfort.
- **Familiales** : parent-enfant, moments en famille, repas, jeux, encouragement, réconciliation.
- **Amoureuses** : flirt, discussion romantique, rendez-vous, affection adaptée, demande en mariage, vie de couple.
- **Conflictuelles** : désaccord, dispute, gêne, refus, excuses, réconciliation, éloignement.
- **Synchronisation** : se placer, s'orienter, démarrer ensemble, regards et gestes cohérents, résultat appliqué par le moteur, retour à l'activité ; annulation propre.
- **Émotions** reliées à l'amitié, la confiance, l'affection, la personnalité, l'humeur, l'historique, les conflits, la réputation, le contexte.
- **Groupes** : placement naturel, tours de parole, regards, réactions, arrivées et départs, interruptions.
- **Dialogues** : moteur narratif existant enrichi. Une IA générative éventuelle ne serait jamais indispensable, ne modifierait jamais les données officielles, n'inventerait rien d'incompatible avec la sauvegarde et n'engagerait aucune dépense non autorisée.

**Validation** : regards naturels ; pas de superpositions ; gestes adaptés ; expressions visibles ; interruptions propres ; relations qui évoluent réellement dans le moteur ; refus respectés ; plusieurs variations par interaction.

## V2.6 · Home & Lifestyle

Habiter réellement son logement : chambre chez les parents, résidence étudiante, studio, appartement, maison familiale ou moderne, villa, résidence de luxe, logement de retraite, selon les biens réellement possédés ou loués.

- **Pièces** : salon, chambre, cuisine, salle de bain, bureau, jardin, terrasse, garage.
- **Mobilier interactif** : lit, canapé, table, chaise, frigo, télévision, ordinateur, bureau, douche, bibliothèque, sport, décoration.
- **Quotidien** : dormir, se reposer, manger, cuisiner, lire, travailler, étudier, jouer, téléphone, télévision, inviter, organiser des repas, avec les besoins, l'économie, le temps et les stats existants.
- **Personnalisation** : achat, déplacement, rotation, couleurs, revêtements, décoration, jardin ; règles de placement qui ne bloquent ni portes ni chemins.

**Validation** : meubles bien proportionnés ; assise et sommeil alignés ; objets atteignables ; achats par l'économie existante ; décoration sauvegardée ; logements qui évoluent ; intérieurs chaleureux et détaillés.

## V2.7 · Living People

Un monde qui vit sans le joueur.

- **PNJ importants** : domicile, travail ou école, personnalité, relations, ambitions, activités, horaires, contraintes, mémoire sociale, en réutilisant les systèmes autonomes de la V1 (`src/engine/npc.js`).
- **Journée type** : partir de chez soi, travailler, déjeuner, voir un ami, faire des courses, aller au parc, rentrer, se reposer.
- **Navigation** : navmesh, chemins, évitement local, portes, files d'attente, destinations, recalcul, lieux indisponibles.
- **Niveaux de simulation** : détaillé de près, simplifié de loin, abstrait hors zone, persistant pour les PNJ importants.

**Validation** : destinations cohérentes ; pas de blocages répétés ; pas de traversée d'obstacles ; interactions entre PNJ ; horaires crédibles ; simulation sans le joueur ; zones restaurées correctement ; performances maîtrisées.

## V2.8 · Destino Experience

Une interface aussi travaillée que le monde.

- **UI** : moderne, panneaux élégants, espacements généreux, typographie lisible, icônes cohérentes, ombres fines, transparences légères, animations douces, accent vermillon Destino et fond sombre comme la 2D (ni rose, ni lavande, ni violet), couleurs chaudes. Pas d'accumulation de cartes, badges, dégradés et effets de verre.
- **HUD** : portrait, nom, âge, métier, argent, humeur, besoins, heure, saison, lieu, téléphone, carte, actions contextuelles. Le monde reste l'élément principal.
- **Contextuel** : personnage sélectionné (portrait, relation, humeur, actions, infos) ; bâtiment sélectionné (nom, horaires, services, actions, accès).
- **Téléphone** : celui de la V1, intégré sans être refait.
- **Accessibilité** : taille de texte, contrastes, clavier, réduction des animations et des mouvements de caméra, audio, tactile, écrans variés.
- **Audio** : oiseaux, vent, pluie, pas, portes, ville, intérieurs, interface, musiques originales ou sous licence, transitions selon les lieux, jamais omniprésentes.

**Validation** : lisible sur ordinateur et mobile ; aucun panneau ne masque inutilement le personnage ; menus propres ; données conformes au moteur ; identité reconnaissable ; animations discrètes ; volumes réglables séparément.

## V2.9 · Living World

Relier toute la simulation à un monde physique qui évolue.

- **Monde dynamique** : quartiers qui évoluent, commerces qui ouvrent et ferment, constructions, concurrence, actualités locales, économie, technologie, démographie, opportunités.
- **Empire entrepreneurial** : entreprises physiques, employés PNJ, succursales, holdings, filiales, acquisitions, franchises, bourse, international, transmission ; mécaniques par secteur conservées (`src/engine/sectors.js`).
- **Musique** : studios, labels, artistes PNJ, contrats, royalties, albums, clips, concerts, festivals, classements, droits, catalogue, récompenses.
- **Sport** : clubs, formation, entraînements, agents, contrats, transferts, championnats, sélections, récompenses, blessures, reconversion (football, basket, boxe, tennis, MMA, cyclisme, sport automobile).
- **Cinéma** : acteurs, réalisateurs, producteurs, auditions, castings, studios, tournages, festivals, récompenses, sociétés de production.
- **Narration persistante** : des conséquences qui reviennent des années plus tard, émergentes et non scénarisées (l'ami d'enfance devenu associé).
- **Multijoueur (étude séparée)** : visites asynchrones, partage de personnages, quartiers communautaires, défis, classements vérifiés. Aucune dépendance serveur prématurée ; sécurité et architecture serveur à concevoir à part.

**Validation** : conséquences économiques visibles ; entreprises autonomes ; événements issus des vrais systèmes ; générations cohérentes ; industries qui ne sont pas de simples menus ; rejouabilité accrue ; aucune IA externe obligatoire.

## V2.10 · Performance & Polish

- **Assets** : moins de polygones inutiles, LOD, textures compressées, matériaux partagés, instancing, atlas, animations compressées, nettoyage.
- **Moteur** : chargement asynchrone et progressif, streaming, culling, mémoire, pooling, moins d'appels de dessin, PNJ à fréquence variable, cache, libération des ressources.
- **Profils graphiques** : Faible, Équilibré, Élevé, Ultra (voir [PERFORMANCE_BUDGET.md](PERFORMANCE_BUDGET.md)).
- **Cibles indicatives, à mesurer** : PC gaming 60 i/s et plus ; PC portable 30 à 60 ; smartphone récent environ 30 ; appareil faible en 2D ou profil réduit. Ne jamais annoncer une performance non mesurée.

**Validation** : pas de fuite mémoire majeure ; pas de crash en test prolongé ; changements de quartier fiables ; assets chargés ; anciennes sauvegardes utilisables ; profils mesurables ; fonctions essentielles accessibles ; rendu conforme à la direction artistique.

---

## 6. Pipeline Blender

Blender est l'atelier principal. Quand Blender MCP est disponible, il sert à inspecter, créer, assembler, régler matériaux et lumières, préparer les animations, optimiser, capturer et exporter. **On ne prétend jamais avoir utilisé Blender s'il n'était pas disponible.**

Processus pour chaque asset important : rôle et référence → création ou sélection → **licence** → inspection dans Blender → proportions → géométrie → matériaux → UV → textures → collisions → rig et animations → optimisation → export GLB/glTF → import Babylon.js → examen dans Destino → corrections → inscription au [registre](ASSET_REGISTRY.md).

Le dépôt est public : vérifier les droits de redistribution de chaque asset, ne jamais publier de clé d'API.

Sources possibles (licences à vérifier une par une) : Blender, MCP for Blender, Poly Haven (CC0), Mixamo, Meshy, Tripo, Sketchfab, Poly Pizza. Les services payants restent facultatifs et ne sont jamais utilisés sans autorisation.

## 7. Qualité et tests

**Validation visuelle obligatoire** après chaque chantier graphique : lancer le jeu, captures réelles (vue générale, personnage de près, en mouvement, interaction, jour, nuit, intérieur, mobile, avant/après), comparaison aux références, corrections, nouvelle inspection.

Grille indicative : cohérence artistique 15 %, personnages 15 %, animations 15 %, éclairage et matériaux 15 %, environnements 10 %, interface 10 %, immersion et interactions 10 %, performances 10 %. Pas de note sans inspection réelle ; une note ne remplace jamais les critères fonctionnels.

**Tests techniques** : déplacement, caméra, collisions, navigation, import de modèles, scènes, interactions, animations, sauvegardes, transitions de mode, personnalisation, éclairage, mémoire, mobile, régression V1. Les simulations existantes (`npm run sim`, `npm run anticheat`, `npm run business-audit`) restent obligatoires.

**Scénarios** : nouvelle vie, ancienne sauvegarde, 2D vers 3D et retour, aller à l'école, parler à un proche, entrer dans un bâtiment, acheter un bien, déménager, changer de tenue, vieillir, mourir, transmettre, fermer et rouvrir le navigateur, échec de chargement d'un asset, absence de WebGPU, perte réseau, changements de quartier successifs.

**Sécurité** : le coffre anti-triche (Hitman) est préservé ; la 3D respecte les mêmes validations que la 2D ; le moteur graphique n'ajoute jamais d'argent et ne modifie jamais de stats directement. Le jeu reste côté client : on ne présente pas Hitman comme inviolable, et l'architecture reste compatible avec une future validation serveur.

## 8. Organisation

Rôles spécialisés possibles (sous-agents quand l'environnement le permet) : architecte, direction artistique, personnages, animation, environnements, rendu, gameplay, PNJ, UI/UX, QA, performance. Pas deux agents sur les mêmes fichiers critiques sans coordination ; contrats d'interface, branches dédiées, revue avant fusion.

Méthode par chantier : **audit → conception → développement → inspection → correction → validation → livraison** (documentation, changelog, commits, bilan, prérequis du chantier suivant). Pas de publication automatique d'une mise à jour majeure sans validation.

## 9. Directives permanentes

Préserver toute la V1 · une seule sauvegarde pour la 2D et la 3D · jamais la simulation sacrifiée au graphisme · un prototype n'est pas un produit fini · qualité avant quantité · Blender pour améliorer réellement les assets · pas de modèles génériques · personnages expressifs et attachants · interactions naturelles · univers chaleureux, coloré, rassurant · interface premium cohérente · optimisation progressive · tests systématiques · inspection visuelle du vrai rendu · licences et sécurité respectées · décisions documentées · défauts jamais masqués · rien d'annoncé comme terminé sans preuve · initiatives bienvenues sans trahir la philosophie.

> Destino 2.0 ne doit pas être simplement Destino avec une carte 3D, mais un monde où chaque personnage, chaque relation et chaque décision font naître une histoire unique.
