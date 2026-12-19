# DestinoLife — Plan directeur : des vies qui donnent envie d'être rejouées

> **Document de vision produit et de conception.** Il décrit ce que DestinoLife doit devenir, pourquoi, comment y parvenir à partir des systèmes existants et comment vérifier que le résultat fonctionne réellement. Ce document n'est pas une autorisation de réécrire le jeu en bloc ni de lancer toutes les fonctionnalités à la fois.

- **Dépôt de référence :** `DestinoLife/destinolife.github.io`
- **État de départ observé :** v1.9.4 (19 décembre 2026)
- **Périmètre prioritaire :** enrichir le jeu 2D et la boucle de vie, sans sacrifier les fonctionnalités existantes.
- **Relation avec les autres documents :** compléter `CHANGELOG.md`, `ROADMAP_V1.md` et `docs/v2/ROADMAP.md`. Ce document porte spécifiquement sur la profondeur des destins, la reconnaissance sociale, les histoires persistantes et la rejouabilité.

---

# 1. La vision : une vie doit vraiment devenir une autre vie

## 1.1 Le problème à résoudre

DestinoLife possède déjà de nombreux systèmes : carrières, entreprises, politique, sport, réputation, crime et justice, relations, famille, actualité, économie, activités, ambitions, dynasties, récits persistants et quartier 3D. Le problème n'est donc plus seulement de proposer davantage de possibilités.

Le problème produit central est le suivant :

**Le joueur peut atteindre un destin exceptionnel sans que son quotidien, son entourage, sa place dans le monde et les possibilités qui s'offrent à lui changent assez profondément et durablement.**

Un joueur qui devient footballeur professionnel ne doit pas simplement conserver une vie ordinaire avec une ligne « footballeur » sur sa fiche. Il doit entrer dans un nouvel univers : entraînements, vestiaire, staff, supporters, médias, agents, clubs, sélection, sponsors, déplacements, pression, célébrité, rivalités, choix de carrière, reconversion et héritage.

Un joueur qui devient président ne doit pas simplement avoir un niveau de carrière supérieur et quelques événements politiques. Il doit entrer dans un univers de pouvoir : cabinet, ministres, majorité, opposition, journalistes, diplomates, syndicats, crises, arbitrages, décisions publiques, sondages, manifestations, élections, pression, scandales, sécurité, post-présidence et mémoire historique.

Un entrepreneur qui bâtit un empire ne doit pas seulement gagner plus d'argent. Il doit gérer une organisation, des associés, des salariés, des concurrents, des investisseurs, des médias, des acquisitions, des conflits d'intérêts, des crises, une succession et la question de ce qu'il laisse derrière lui.

**Chaque grand destin doit transformer la vie entière, pas uniquement le métier du personnage.**

## 1.2 Promesse au joueur

> **Une vie. Mille destins. Aucun chemin sans conséquences.**

Le joueur doit pouvoir se dire :
- « Je veux savoir ce qui se passe si je deviens une star du football. »
- « Je veux tenter une carrière politique et voir jusqu'où je peux aller. »
- « Je veux construire une entreprise immense, mais découvrir le prix de cette réussite. »
- « Je veux devenir célèbre, être aimé, être détesté, puis essayer de reconstruire mon image. »
- « Je veux recommencer avec une autre origine, une autre époque, un autre milieu et des choix complètement différents. »

L'addiction recherchée est une **envie positive de rejouer**, nourrie par la curiosité, l'attachement, la découverte, la progression, les surprises et les histoires personnelles. Elle ne doit pas reposer sur des notifications agressives, des récompenses artificiellement limitées, des achats forcés ou des mécaniques manipulatrices.

## 1.3 Le test ultime

À la fin d'une vie, le joueur doit avoir vécu une histoire suffisamment singulière pour vouloir en tenter une autre.

Deux vies ne doivent pas seulement avoir des métiers différents. Elles doivent produire :
- des relations et des personnages différents ;
- des lieux et des habitudes différents ;
- des opportunités différentes ;
- des responsabilités et des contraintes différentes ;
- une reconnaissance sociale différente ;
- des crises et des tentations différentes ;
- des conséquences qui persistent ;
- une fin et un héritage différents.

Le jeu doit donner envie de recommencer parce que le joueur imagine déjà une autre histoire, pas parce qu'il lui manque une récompense artificielle.

---

# 2. Les principes de conception non négociables

1. **Un destin change le quotidien.** Une carrière majeure ouvre un ensemble cohérent de lieux, de relations, d'activités, de responsabilités, d'événements et de conséquences.
2. **La reconnaissance se voit et se ressent.** Les gens réagissent au statut, à la réputation, aux réussites et aux scandales du personnage.
3. **La réussite crée du contenu, pas une fin de contenu.** Plus le personnage monte, plus ses possibilités, ses responsabilités et ses risques évoluent.
4. **La vie continue après la réussite.** Il existe une vie après le sommet, après une défaite, après une blessure, après une démission, après une faillite, après une retraite ou après une condamnation.
5. **Les histoires se souviennent.** Les personnages et les systèmes doivent réutiliser les décisions passées au lieu de repartir de zéro.
6. **Les choix ont des conséquences différées.** Une décision peut être payante aujourd'hui et coûter cher plusieurs années plus tard.
7. **Les parcours légaux et illégaux sont tous deux intéressants.** Le crime peut offrir une tentation et une histoire, mais comporte de vrais risques. La voie honnête ne doit jamais être fade.
8. **La variété vient de la situation, pas seulement du hasard.** Les événements doivent dépendre de l'âge, de l'époque, du métier, du niveau, du milieu, des relations, de la réputation, de la fortune, du lieu et de l'histoire.
9. **La simulation reste la source de vérité.** L'interface raconte et montre les conséquences, elle ne les invente pas.
10. **Réutiliser avant de dupliquer.** Étendre les moteurs existants de réputation, de PNJ, d'ambitions, de récits, d'économie, de carrières, d'actualité et de sauvegarde.
11. **Ne pas supprimer les possibilités existantes.** Les nouveautés doivent enrichir la V1 et rester compatibles avec les anciennes sauvegardes.
12. **Respecter l'âge et l'époque.** Aucun smartphone, réseau social, métier ou comportement anachronique.
13. **Pas de deuxième tutoriel général.** La découverte doit être contextuelle, progressive et intégrée aux écrans déjà présents.
14. **Pas de multiplication des menus.** Faire évoluer les écrans et espaces existants avant de créer de nouvelles couches d'interface.
15. **Ne jamais annoncer une fonctionnalité comme terminée sans preuve.** Chaque chantier doit avoir des critères d'acceptation, des tests et, pour les éléments visuels, des captures du jeu réel.

---

# 3. La boucle de jeu à construire

La boucle actuelle doit progressivement passer de « faire avancer l'année, recevoir un événement, choisir, modifier des statistiques » à une boucle de vie plus riche :

1. **Avoir une situation** : une place dans le monde, un entourage, des objectifs, des contraintes et des problèmes.
2. **Recevoir des occasions** : une rencontre, une proposition, un défi, une invitation, une offre, une crise, une opportunité ou une tentation.
3. **Agir** : prendre une décision, préparer quelque chose, rencontrer quelqu'un, travailler, s'entraîner, négocier, créer, voyager, se retirer.
4. **Être reconnu** : les proches, collègues, rivaux, médias, institutions, supporters, clients ou inconnus réagissent.
5. **Subir ou profiter des conséquences** : argent, réputation, santé, relations, carrière, pouvoir, sécurité, avenir.
6. **Voir l'histoire évoluer** : un personnage revient, un événement ressurgit, une relation change, une opportunité se transforme.
7. **Atteindre une nouvelle étape** : promotion, titre, transfert, élection, nomination, création, scandale, retraite, reconversion.
8. **Avoir de nouveaux objectifs** : le jeu propose des directions possibles, sans imposer une seule manière de réussir.

Cette boucle doit fonctionner à l'échelle d'une année, mais aussi sur plusieurs années. Un joueur doit parfois se rappeler une décision prise dix ans plus tôt.

## 3.1 Une année ne doit pas être une simple liste d'événements

Pour les grandes carrières, une année devrait pouvoir comporter plusieurs dimensions, selon le contexte :
- un objectif ou une échéance ;
- une activité ou une décision de carrière ;
- une relation importante ;
- une occasion ou une crise ;
- une conséquence ou un bilan.

Ne pas forcer cinq événements chaque année. La vie doit aussi avoir des années calmes. L'objectif est que les années importantes aient du relief, pas de remplir chaque passage d'âge.

## 3.2 Les événements doivent changer quelque chose

Éviter les événements génériques qui ne produisent qu'un petit bonus de bonheur ou de charisme.

Un événement important doit au moins faire évoluer un élément durable :
- relation avec un PNJ identifié ;
- statut ou niveau de carrière ;
- réputation dans un milieu ;
- opportunité future ;
- rivalité, dette, promesse ou secret ;
- entreprise, contrat, poste ou mandat ;
- souvenir dans l'album de vie ;
- intrigue en cours ;
- accès ou fermeture d'un parcours.

Un événement peut aussi ne rien changer immédiatement, mais doit alors installer une tension, une information ou une promesse qui pourra être reprise.

---

# 4. Le système de reconnaissance : faire sentir que le personnage compte

C'est l'un des chantiers les plus importants.

## 4.1 La reconnaissance doit être multidimensionnelle

Ne pas réduire la reconnaissance à une seule barre de notoriété.

Distinguer, selon les données et systèmes déjà disponibles :
- **image publique** : ce que le grand public pense du personnage ;
- **réputation professionnelle** : ce que pensent les gens de son métier ou de son secteur ;
- **respect institutionnel** : la confiance des institutions, des pairs et des décideurs ;
- **réputation locale** : ce que pensent les habitants du quartier, de la ville ou du pays ;
- **réputation privée** : la manière dont les proches le perçoivent ;
- **notoriété** : le nombre et l'étendue des personnes qui le connaissent ;
- **crédibilité** : la confiance que l'on accorde à ses paroles et à ses engagements.

Ne pas créer toutes ces variables si les systèmes actuels peuvent déjà représenter ces nuances. Faire un audit préalable de `src/engine/fame.js`, de la réputation existante, des relations et des données de PNJ. Étendre le modèle sans multiplier des jauges redondantes.

## 4.2 Une reconnaissance visible dans le jeu

Quand le personnage devient connu, les réactions doivent changer :
- des inconnus le reconnaissent dans certains lieux ;
- des proches lui parlent de sa réussite ;
- des anciens camarades réapparaissent ;
- des personnes demandent une photo, un conseil, un service ou une rencontre ;
- des médias parlent de lui ;
- des invitations arrivent ;
- des offres professionnelles deviennent accessibles ;
- certains lieux deviennent plus faciles d'accès, d'autres plus exposés ;
- des rivaux le provoquent ou cherchent à le dépasser ;
- les erreurs et scandales sont davantage commentés.

La reconnaissance doit rester crédible. Un joueur peu connu ne doit pas être reconnu partout. La reconnaissance dépend de la notoriété, du lieu, de la carrière, de l'actualité, du contexte et du public concerné.

## 4.3 La célébrité doit avoir un coût

Être connu peut créer :
- perte d'intimité ;
- rumeurs ;
- paparazzis ou journalistes insistants ;
- sollicitations financières ;
- faux amis ;
- pression de l'entourage ;
- attentes du public ;
- jalousie et rivalités ;
- scandales amplifiés ;
- difficulté à séparer vie privée et vie publique.

La célébrité ne doit pas être un simple bonus. Elle apporte des opportunités, mais rend certaines erreurs plus coûteuses.

## 4.4 Des réactions adaptées aux différentes réputations

Exemples :
- aimé du public mais détesté par ses collègues ;
- respecté dans son milieu mais inconnu du grand public ;
- célèbre mais considéré comme peu fiable ;
- populaire localement mais controversé nationalement ;
- ancien grand nom dont la réputation décline ;
- personne discrète mais très influente ;
- personnalité autrefois admirée qui cherche à se racheter.

Le jeu doit pouvoir raconter ces contradictions, pas seulement afficher une moyenne.

---

# 5. Des carrières qui changent entièrement la vie

Les carrières majeures doivent fonctionner comme des **univers de jeu spécifiques**. Il ne s'agit pas de créer un jeu séparé pour chacune, mais de donner à chaque voie des activités, des personnages, des opportunités, des risques et des rythmes qui lui sont propres.

## 5.1 Football : devenir un professionnel, vivre comme un professionnel

### Le changement de vie attendu

Avant le professionnalisme :
- entraînements, détection, petits clubs, école ou études ;
- coach local, coéquipiers, parents, recruteurs ;
- progression, compétition et sacrifices.

Après la signature professionnelle :
- club, centre d'entraînement, vestiaire, staff, préparateur physique, médecin, agent ;
- contrat, salaire, primes, clauses, équipementier ;
- calendrier des matchs, entraînements, déplacements, stages ;
- supporters, médias sportifs, réseaux sociaux ;
- concurrence pour la place de titulaire ;
- transferts, prêts, prolongations, sélection nationale ;
- sponsors, publicités, événements et sollicitations ;
- blessures, méforme, critiques, pression, rivalités ;
- choix entre argent, temps de jeu, prestige, stabilité et ambition.

Le joueur doit sentir qu'il est entré dans un autre monde. Il ne doit pas continuer à recevoir principalement des scènes de salarié ordinaire qui ne correspondent pas à sa carrière.

### Boucle de carrière

1. Préparer la saison et définir un objectif réaliste.
2. S'entraîner et gérer sa forme.
3. Disputer des matchs ou compétitions.
4. Recevoir une évaluation du coach, du club, des supporters et des médias.
5. Voir sa place, son contrat, ses sponsors et ses possibilités évoluer.
6. Gérer les relations du vestiaire et les événements privés.
7. Faire le bilan de saison : progression, titres, blessures, réputation, finances et avenir.

### Exemples d'histoires

- Un jeune joueur devient titulaire, mais un nouveau talent arrive et menace sa place.
- Un agent propose un transfert très lucratif dans un club où le joueur risque de peu jouer.
- Un sponsor veut l'utiliser dans une campagne après une grande performance.
- Une vidéo de soirée devient virale avant un match important.
- Un coéquipier lui reproche de prendre toute la lumière.
- Un ancien entraîneur lui demande de revenir aider son club formateur.
- Une blessure longue le force à choisir entre opération, reprise prudente et retour prématuré.
- Une sélection nationale lui offre une reconnaissance immense, mais augmente la pression.
- Un ancien rival devient son coéquipier.
- En fin de carrière, il peut devenir entraîneur, consultant, dirigeant, agent, entrepreneur ou investir dans son ancien club.

### Reconnaissance

- Les supporters connaissent son nom et son numéro.
- Les jeunes joueurs le prennent en modèle.
- Les journalistes demandent des interviews.
- Les clubs et sponsors réagissent à ses performances.
- Une mauvaise saison peut faire chuter sa valeur et son image.
- Un scandale peut faire perdre un contrat.
- Une légende du club reçoit un hommage, un jubilé ou une proposition de poste.

### Après le sommet

La retraite sportive ne doit pas ramener le personnage dans une vie sans contenu. Proposer des transitions crédibles : entraîneur, sélectionneur, consultant, dirigeant, agent, investisseur, entrepreneur, association, vie familiale ou retrait volontaire.

## 5.2 Politique : du militant à la figure nationale

### Le changement de vie attendu

Après une entrée réelle dans la vie politique, le personnage accède progressivement à :
- parti, militants, élus, collaborateurs et conseillers ;
- mairie, assemblée, gouvernement ou présidence ;
- cabinet, agenda, réunions, arbitrages, déplacements ;
- journalistes, opposants, syndicats, associations, diplomates ;
- sondages, élections, crises, débats, lois et réformes ;
- pression des électeurs et des institutions ;
- sécurité et protocole selon le poste.

Le personnage ne doit plus recevoir des événements ordinaires incompatibles avec son niveau de responsabilité, sauf s'ils concernent explicitement sa vie privée.

### Boucle politique

1. Définir un projet ou un programme.
2. Construire une coalition et obtenir des soutiens.
3. Faire campagne ou défendre son mandat.
4. Prendre des décisions et arbitrer des conflits.
5. Mesurer les effets réels sur la population et les finances publiques.
6. Répondre aux oppositions, médias, crises et scandales.
7. Voir sa popularité, sa crédibilité, son influence et ses alliances évoluer.
8. Préparer une élection, une succession, une démission ou une reconversion.

### Exemples d'histoires

- Un maire populaire est poussé par son parti à se présenter à une élection nationale.
- Une réforme utile à long terme devient très impopulaire à court terme.
- Un ministre veut imposer une décision et menace de démissionner.
- Un allié politique est impliqué dans une affaire.
- Un journaliste retrouve une ancienne déclaration contradictoire.
- Un industriel propose son soutien en échange d'un accès privilégié.
- Une crise nationale oblige à choisir entre dialogue, compromis et fermeté.
- Un président doit gérer une cohabitation.
- Une réforme réussie devient la signature de son mandat.
- Un ancien adversaire propose une alliance pour éviter une crise institutionnelle.
- À la fin du mandat, le personnage peut se représenter, transmettre son influence, écrire ses mémoires, créer une fondation, conseiller des entreprises ou quitter la vie publique.

### Reconnaissance

- Les habitants le reconnaissent dans sa ville ou son pays selon son niveau.
- Les journalistes le sollicitent.
- Les élus et responsables institutionnels réagissent à sa crédibilité.
- Les militants le soutiennent ou le contestent.
- Les sondages changent selon les décisions et les crises.
- Une popularité élevée peut faciliter une réélection, sans la garantir.
- Une réputation professionnelle ou institutionnelle forte peut ouvrir des postes et alliances.
- Un scandale peut détruire une carrière même si le personnage reste célèbre.

### Après le pouvoir

La vie après la présidence doit être jouable : influence, critiques, mémoire historique, conférences, fondations, conseil, retour politique, procès éventuel, retrait ou transmission à la génération suivante.

## 5.3 Entrepreneuriat : bâtir un empire et en porter le poids

Le succès doit créer une organisation réelle à gérer :
- associés et investisseurs ;
- salariés, responsables, clients et fournisseurs ;
- concurrents et partenaires ;
- plusieurs établissements ou filiales ;
- contrats, dette, trésorerie et fiscalité ;
- réputation de l'entreprise et réputation personnelle ;
- acquisitions, expansion, succession et transmission.

Exemples :
- Un associé historique veut vendre ses parts.
- Un salarié lance une alerte sur une pratique dangereuse.
- Un concurrent propose une fusion ou une guerre commerciale.
- Un investisseur exige une croissance incompatible avec les valeurs du fondateur.
- Une entreprise devient connue et attire des talents, mais aussi des critiques.
- Une crise de trésorerie oblige à licencier, vendre ou trouver un financement.
- Une entreprise familiale crée une rivalité entre héritiers.
- Le fondateur peut transmettre, vendre, introduire en bourse, quitter la direction ou recommencer.

La réussite financière doit entraîner de nouvelles responsabilités et de nouveaux choix, pas simplement des montants plus élevés.

## 5.4 Musique et divertissement

Pour les artistes, acteurs et personnalités :
- agent, manager, producteur, label, studio, réalisateur, équipe ;
- auditions, albums, tournées, concerts, festivals, casting, contrats ;
- fans, critiques, médias, récompenses et collaborations ;
- rivalités, plagiat allégué, conflit contractuel, pression médiatique ;
- gestion de l'image, du calendrier, de la santé et de l'entourage ;
- possibilité de produire, réaliser, diriger un label, créer un studio, transmettre ou se retirer.

Une célébrité doit recevoir des occasions spécifiques à son univers, mais également faire face à l'exposition et aux conséquences de ses choix.

## 5.5 Autres carrières

Ne pas limiter cette ambition aux quatre voies ci-dessus. Auditer les carrières existantes et identifier les familles qui méritent un univers plus profond :
- police et justice ;
- armée ;
- médecine et santé ;
- enseignement et recherche ;
- artisanat et métiers techniques ;
- sport hors football ;
- médias et création ;
- administration et fonction publique ;
- crime organisé et reconversion ;
- métiers ordinaires et parcours de vie sans célébrité.

Toutes les carrières ne nécessitent pas la même complexité. Une carrière ordinaire doit rester intéressante et crédible. Les grandes carrières doivent avoir une profondeur proportionnée à leur importance.

---

# 6. Les personnages persistants : créer de l'attachement

## 6.1 Les PNJ importants doivent devenir des personnages

Réutiliser le moteur de PNJ, les relations, la confiance, les sentiments, les ambitions et les souvenirs existants.

Un PNJ important doit pouvoir avoir :
- un nom, une identité et une place claire dans la vie du joueur ;
- une personnalité et des ambitions ;
- une relation qui évolue ;
- des intérêts propres ;
- des souvenirs de décisions précises ;
- des succès, échecs et changements personnels ;
- une capacité à revenir dans une intrigue.

Exemples : entraîneur, agent, coéquipier, rival, ministre, conseiller, associé, journaliste, producteur, ami d'enfance, conjoint, enfant.

Éviter de créer un nouveau personnage anonyme à chaque événement si un personnage existant peut revenir.

## 6.2 La mémoire doit être concrète

Un personnage doit pouvoir rappeler :
- une promesse tenue ou rompue ;
- une aide reçue ;
- une trahison ;
- un secret gardé ;
- une humiliation ;
- une réussite partagée ;
- une dette ;
- un scandale ;
- une décision qui a changé sa propre vie.

Les rappels doivent être sélectifs. Ne pas surcharger chaque dialogue de références au passé. Un souvenir revient quand il est pertinent.

## 6.3 Les relations doivent avoir leur propre évolution

Les relations ne doivent pas être uniquement des valeurs numériques. Elles peuvent connaître des phases :
- rencontre ;
- rapprochement ;
- confiance ;
- collaboration ;
- rivalité ;
- conflit ;
- rupture ;
- réconciliation ;
- respect à distance ;
- transmission.

Un ancien rival peut devenir un allié. Un proche peut être fier de la réussite du personnage, puis se sentir abandonné. Un associé peut devenir un adversaire. Une relation doit pouvoir évoluer sans être figée par un seul événement.

---

# 7. Les intrigues longues : des histoires qui marquent

## 7.1 Étendre le système existant

Le moteur `src/engine/stories.js` et les récits existants doivent être audités avant toute nouvelle architecture.

Une intrigue longue peut comporter :
- un déclencheur ;
- des personnages récurrents ;
- un secret, une promesse, un conflit, une dette ou un objectif ;
- plusieurs étapes conditionnelles ;
- des choix contradictoires ;
- des périodes de silence ;
- des conséquences différées ;
- plusieurs conclusions possibles.

Elle ne doit pas forcément apparaître chaque année. Certaines histoires peuvent ressurgir après 5, 10 ou 20 ans.

## 7.2 Exemples d'arcs narratifs

### Le joueur de football et son agent
1. Un agent repère le joueur.
2. Il l'aide à signer son premier contrat.
3. Il propose un transfert risqué.
4. Une divergence apparaît sur l'argent ou le temps de jeu.
5. L'agent peut rester loyal, le trahir ou devenir un rival.
6. Plusieurs années plus tard, le joueur peut lui pardonner, le poursuivre ou créer sa propre agence.

### Le président et son conseiller
1. Un conseiller devient indispensable pendant la campagne.
2. Il obtient des soutiens et des financements.
3. Il demande une faveur en échange de son aide.
4. Une enquête journalistique révèle une partie de l'histoire.
5. Le président doit choisir entre protéger son allié, coopérer ou le sacrifier.
6. Après le mandat, la relation et les conséquences persistent.

### Le fondateur et son associé
1. Deux amis créent une entreprise.
2. Ils traversent ensemble une première crise.
3. L'un veut vendre, l'autre veut continuer.
4. Une décision financière crée une fracture.
5. Un rachat, une faillite ou une réconciliation change leur avenir.
6. Leurs enfants ou héritiers peuvent être concernés.

### Le scandale et la rédemption
1. Une décision ou une erreur devient publique.
2. Le personnage choisit de nier, reconnaître, expliquer ou se retirer.
3. Des proches réagissent différemment.
4. Des opportunités disparaissent ou changent.
5. Une action concrète peut commencer à reconstruire la confiance.
6. Le retour n'est jamais garanti et dépend de la gravité, du temps et des actes.

## 7.3 Des conséquences qui traversent plusieurs systèmes

Une intrigue ne doit pas rester enfermée dans un seul module. Exemple : une affaire de corruption politique peut toucher la réputation, les relations, le poste, l'économie, la justice, les médias, les élections et l'héritage familial.

Ne pas créer une intrigue longue qui n'est qu'une succession de textes. Les étapes doivent modifier l'état réel du jeu.

---

# 8. Un quotidien qui évolue avec le statut

Le joueur doit sentir que son quotidien change avec sa situation.

| Situation | Quotidien et possibilités attendus |
|---|---|
| Enfant | école, parents, amis, clubs, loisirs, événements familiaux |
| Étudiant | cours, examens, stages, amis, logement, projets, premières responsabilités |
| Salarié | collègues, manager, travail, évolution, conflits, équilibre de vie |
| Sportif professionnel | club, entraînement, staff, matchs, supporters, sponsors, médias |
| Personnalité publique | invitations, interviews, événements, sollicitations, image publique |
| Élu ou président | cabinet, institutions, agenda, crises, décisions, opposition, diplomatie |
| Entrepreneur | salariés, associés, clients, fournisseurs, investisseurs, concurrents |
| Retraité | famille, transmission, souvenirs, santé, engagements, projets personnels |
| Personne condamnée ou en cavale | contraintes réelles, restrictions, risques, isolement, relations transformées |

Le moteur de sélection des événements doit empêcher les scènes incohérentes, mais aussi donner suffisamment de place aux nouvelles situations. Les contrôles de cohérence existants doivent être étendus à la carrière, au statut, au niveau de célébrité et au lieu.

**Important :** ne pas supprimer la vie privée quand le personnage devient célèbre ou puissant. Elle doit évoluer avec le statut. Une star peut encore vivre une rupture, une naissance ou un deuil, mais ces événements doivent tenir compte de son contexte.

---

# 9. Opportunités, invitations et objectifs : donner envie d'agir

## 9.1 Des opportunités adaptées à la vie actuelle

Le jeu doit proposer des opportunités pertinentes, pas un catalogue générique :
- un club propose un essai à un jeune sportif ;
- un agent demande un rendez-vous à un professionnel ;
- un sponsor contacte un joueur populaire ;
- un parti propose une investiture à un élu crédible ;
- un investisseur veut rencontrer un entrepreneur ;
- un producteur propose un projet à un artiste ;
- un ancien proche revient après une réussite ;
- un média veut réaliser un portrait ;
- un rival propose une collaboration inattendue.

Les opportunités doivent avoir des conditions lisibles et des conséquences. Certaines doivent être refusables, certaines rares, certaines dangereuses.

## 9.2 Objectifs personnels, pas seulement des succès génériques

Étendre les ambitions existantes pour proposer des objectifs liés à l'histoire :
- gagner un premier titre ;
- devenir capitaine ;
- obtenir une réélection ;
- faire adopter une réforme ;
- sauver une entreprise ;
- réconcilier deux proches ;
- retrouver un enfant éloigné ;
- transmettre son entreprise ;
- réhabiliter son image ;
- aider son club formateur ;
- sortir d'un milieu criminel ;
- créer une fondation.

Les objectifs ne doivent pas tous être des objectifs de richesse ou de puissance. La vie familiale, l'amitié, la santé, la création, la stabilité et la rédemption doivent compter.

## 9.3 Laisser le joueur choisir sa direction

L'interface peut suggérer « Et si tu essayais… », mais ne doit pas imposer une trajectoire. Les suggestions doivent tenir compte de ce que le joueur a déjà tenté, de ses ambitions, de son âge, de son époque, de ses ressources et de ses relations.

Ne pas afficher constamment des alertes ou des tâches rouges. Laisser de l'espace au joueur pour décider.

---

# 10. Les fins de carrière et les vies après le sommet

Une carrière ne doit pas se terminer par un simple changement de métier.

Chaque grande voie doit proposer plusieurs sorties :
- retraite choisie ;
- retraite forcée ;
- reconversion ;
- transmission ;
- retour après une pause ;
- chute publique ;
- faillite ou perte de pouvoir ;
- nouveau départ ;
- vie privée privilégiée ;
- engagement associatif ou public ;
- héritage transmis à un enfant ou à un proche.

Le jeu doit proposer des transitions crédibles, pas forcer une seule fin. La fin d'une carrière doit devenir le début d'un nouveau chapitre de vie.

## 10.1 Le bilan de carrière

Pour une grande carrière, créer un bilan lisible qui résume :
- les étapes majeures ;
- les réussites ;
- les échecs ;
- les personnes importantes ;
- les titres, mandats, créations ou entreprises ;
- la réputation ;
- les controverses ;
- les décisions marquantes ;
- ce qui reste possible.

Ce bilan doit enrichir l'album de vie existant plutôt que créer un second historique isolé.

---

# 11. Rejouabilité et différences entre les vies

## 11.1 Des trajectoires réellement différentes

La variété doit venir de combinaisons cohérentes :
- origine, milieu et ville ;
- époque et contexte historique ;
- traits et talents ;
- situation familiale ;
- relations et rencontres ;
- opportunités accessibles ;
- événements du monde ;
- décisions passées ;
- réputation et statut ;
- chance, contraintes et ressources.

Ne pas rendre toutes les vies artificiellement exceptionnelles. Une vie ordinaire, heureuse, difficile ou discrète doit rester intéressante.

## 11.2 Un monde qui réagit différemment selon le personnage

Un même événement mondial peut produire des effets différents :
- une crise économique touche un salarié, un entrepreneur et un président de façon différente ;
- une victoire sportive affecte un joueur, un supporter, un sponsor et un journaliste ;
- une réforme fiscale affecte un ménage, un propriétaire, une entreprise et un élu ;
- un scandale touche différemment une personne inconnue et une personnalité nationale.

## 11.3 Le défi hebdomadaire comme porte d'entrée

Conserver le principe des défis avec des conditions communes, mais proposer des défis variés :
- carrière ;
- famille ;
- fortune ;
- réputation ;
- survie ;
- rédemption ;
- époque ;
- choix moraux ;
- objectifs sans crime ;
- objectifs sans célébrité.

Le défi doit valoriser plusieurs styles de jeu et ne pas imposer la richesse comme mesure universelle de réussite.

---

# 12. Interface et mise en scène

## 12.1 Faire sentir le changement de statut

Quand le personnage franchit une étape majeure, l'interface doit le faire ressentir :
- signature d'un premier contrat professionnel ;
- première sélection nationale ;
- premier titre majeur ;
- première élection ;
- nomination ministérielle ;
- victoire présidentielle ;
- entrée dans une grande entreprise ;
- premier million ;
- première grande récompense artistique.

Une scène marquante, un bilan et quelques changements visibles suffisent. Ne pas multiplier les animations à chaque action.

## 12.2 Un espace de vie adapté

Avant de créer de nouveaux menus, vérifier si les onglets existants peuvent s'adapter au statut :
- Vie : bilan, objectifs, suggestions, actualité ;
- Relations : entourage, collègues, proches, rivaux ;
- Carrière : progression, opportunités, contrats, calendrier ;
- Téléphone : messages, invitations, médias, contacts ;
- Biens et entreprises : patrimoine, responsabilités et décisions.

Les sections doivent apparaître quand elles deviennent pertinentes, et rester compréhensibles.

## 12.3 L'album de vie doit devenir une vraie mémoire

Étendre l'album existant pour raconter :
- les grandes étapes ;
- les personnes importantes ;
- les moments de reconnaissance ;
- les crises et scandales ;
- les réussites et les échecs ;
- les décisions qui ont changé la trajectoire ;
- les transitions de carrière ;
- la vie après le sommet.

L'album doit être partageable sans exposer de données personnelles du joueur. Le joueur doit pouvoir choisir ce qu'il partage.

---

# 13. Plan de réalisation proposé

Ne pas tout développer en même temps. Chaque phase doit être précédée d'un audit de l'existant et livrée progressivement.

## Phase A — Audit et fondations de la profondeur

**Objectif :** comprendre ce qui existe déjà et éviter de dupliquer les systèmes.

Travaux :
1. Auditer les systèmes de réputation, notoriété, carrière, PNJ, relations, ambitions, récits, économie, actualité et album de vie.
2. Cartographier les carrières et leurs événements actuels.
3. Pour chaque carrière, lister : ce qui existe, ce qui fonctionne, ce qui manque, ce qui est incohérent.
4. Identifier les événements ordinaires qui continuent à apparaître après une promotion ou un changement de statut.
5. Vérifier la structure de sauvegarde et les migrations.
6. Définir les données minimales à ajouter, uniquement si les données actuelles ne suffisent pas.

Livrables :
- audit de l'existant ;
- matrice carrière / systèmes / événements / profondeur ;
- liste des doublons et des systèmes à réutiliser ;
- critères d'acceptation des phases suivantes.

## Phase B — Reconnaissance sociale et quotidienne

**Objectif :** rendre la réussite visible et modifier les réactions du monde.

Travaux :
1. Étendre les réactions liées à la réputation et à la notoriété.
2. Ajouter des réactions contextuelles des PNJ et des médias.
3. Adapter les opportunités à la carrière et au statut.
4. Faire évoluer les sollicitations, invitations, rivalités et contraintes.
5. Rendre les conséquences des scandales plus visibles.
6. Ajouter des rappels de réussite et de réputation dans les interactions pertinentes.

Validation :
- un personnage peu connu n'est pas reconnu partout ;
- une célébrité est reconnue dans des contextes crédibles ;
- une bonne réputation ouvre des opportunités pertinentes ;
- une mauvaise réputation a des conséquences ;
- les réactions changent selon le métier et le lieu ;
- le statut ne remplace pas la vie privée.

## Phase C — Premier univers de carrière : football

**Objectif :** créer un exemple de carrière qui change réellement le quotidien.

Travaux :
1. Auditer le système de football actuel et les événements existants.
2. Cartographier le parcours : détection, formation, contrat, professionnel, titulaire, star, sélection, transfert, blessure, fin de carrière.
3. Développer l'entourage récurrent : entraîneur, agent, coéquipiers, rival, staff.
4. Créer une boucle de saison cohérente.
5. Connecter performances, réputation, sponsors, contrats, médias, relations et finances.
6. Développer des arcs narratifs sur plusieurs années.
7. Prévoir les sorties et reconversions.

Validation :
- une carrière professionnelle change réellement les événements et les possibilités ;
- les personnages reviennent et se souviennent ;
- les performances influencent les opportunités ;
- les blessures et scandales ont des conséquences ;
- la carrière continue à proposer des décisions après le premier succès ;
- la retraite ne laisse pas le joueur sans contenu.

## Phase D — Univers politique

**Objectif :** donner une profondeur équivalente aux carrières politiques majeures.

Travaux :
1. Auditer le système politique actuel, les élections, les lois, le pouvoir et la réputation.
2. Développer entourage, cabinet, parti, majorité, opposition, médias et institutions.
3. Relier les décisions publiques à l'économie et à la vie des habitants.
4. Développer les crises et les intrigues politiques longues.
5. Faire évoluer la popularité, la crédibilité, les alliances et les chances électorales.
6. Créer une vraie vie après le mandat.

Validation :
- les décisions ont des effets réels ;
- la popularité influence les élections sans garantir la victoire ;
- les opposants et alliés réagissent ;
- les scandales et promesses persistent ;
- le joueur peut perdre le pouvoir et continuer à jouer une histoire intéressante.

## Phase E — Univers entrepreneur et artistique

**Objectif :** approfondir les voies qui créent une organisation ou une célébrité.

Travaux :
1. Entrepreneur : associés, salariés, investisseurs, concurrents, crise, expansion, transmission.
2. Musique : équipe, label, projets, concerts, fans, contrats, rivalités.
3. Cinéma : auditions, rôles, agents, productions, tournages, récompenses, image.
4. Relier ces systèmes à la réputation, aux relations, à l'économie et aux récits.

Validation :
- chaque univers possède des décisions qui lui sont propres ;
- les succès ouvrent de nouveaux défis ;
- les relations professionnelles évoluent ;
- les conséquences traversent plusieurs systèmes.

## Phase F — Histoires persistantes et mémoire

**Objectif :** rendre les vies mémorables.

Travaux :
1. Étendre le moteur d'histoires existant.
2. Créer des arcs multi-années avec personnages identifiés.
3. Ajouter des souvenirs et rappels contextuels.
4. Connecter les intrigues à plusieurs systèmes.
5. Éviter les répétitions et les résolutions automatiques.
6. Ajouter les histoires importantes à l'album de vie.

Validation :
- une intrigue peut ressurgir plusieurs années plus tard ;
- les choix passés modifient les étapes suivantes ;
- les personnages se souviennent de faits précis ;
- les histoires ont plusieurs issues ;
- une intrigue ne bloque pas les autres ;
- les anciennes sauvegardes fonctionnent.

## Phase G — Finitions, équilibre et rejouabilité

**Objectif :** transformer la profondeur technique en expérience agréable.

Travaux :
1. Tester des vies longues et variées.
2. Vérifier que les carrières majeures ne deviennent pas répétitives.
3. Équilibrer la fréquence des opportunités et des crises.
4. Vérifier les parcours ordinaires et les parcours exceptionnels.
5. Améliorer les bilans et l'album de vie.
6. Faire tester le jeu à des personnes qui ne connaissent pas DestinoLife.
7. Observer où elles s'ennuient, ce qu'elles comprennent, ce qu'elles ignorent et ce qui leur donne envie de recommencer.

Validation :
- le joueur comprend les possibilités ;
- les carrières ont une identité ;
- les années importantes sont mémorables ;
- les histoires ont des conséquences ;
- plusieurs styles de vie sont viables ;
- le joueur a envie de commencer une nouvelle vie.

---

# 14. Tests et qualité : prouver la profondeur

Les tests aléatoires sont indispensables, mais ils ne suffisent pas à prouver qu'une carrière est amusante ou qu'une histoire est mémorable.

## 14.1 Tests techniques à conserver

Conserver les contrôles existants :
- `npm run sim`
- `npm run anticheat`
- `npm run coherence`
- `npm run build`
- audits de scénarios, entreprises, réputation, histoires et 3D selon les changements.

Ne pas affaiblir les contrôles existants pour faire passer une nouvelle fonctionnalité.

## 14.2 Tests de parcours dirigés

Créer des scénarios déterministes pour tester des trajectoires précises :
- jeune joueur → centre de formation → professionnel → star → blessure → reconversion ;
- militant → élu local → député → ministre → président → fin de mandat ;
- fondateur → croissance → associé en conflit → crise → transmission ;
- artiste inconnu → premier succès → célébrité → scandale → rédemption ;
- personne ordinaire → vie familiale → difficulté financière → reconstruction.

Ces parcours doivent vérifier les conditions, les transitions, les conséquences, les personnages et les sauvegardes.

## 14.3 Tests de cohérence

Vérifier notamment :
- pas de scènes de salarié pour un personnage dont la carrière ne correspond pas ;
- pas de sollicitations de star pour une personne inconnue ;
- pas de reconnaissance nationale pour un statut local sans raison ;
- pas d'événement politique inaccessible à l'âge ou au poste ;
- pas de sponsor sans conditions plausibles ;
- pas de scène de carrière après une retraite si elle n'est pas justifiée ;
- pas d'anachronisme ;
- pas de personnage mort qui continue à intervenir ;
- pas de répétition abusive d'une même intrigue ;
- pas de situation de prison, cavale ou rue incompatible avec le texte affiché.

## 14.4 Tests de qualité narrative

Pour chaque intrigue importante :
- le déclencheur est compréhensible ;
- les choix sont réellement différents ;
- les conséquences sont visibles ;
- les personnages sont identifiables ;
- le récit peut évoluer ;
- les étapes ne se répètent pas mécaniquement ;
- le joueur peut échouer sans perdre toute possibilité de jeu ;
- le récit ne force pas une seule morale.

## 14.5 Indicateurs de réussite

Mesurer, de manière respectueuse de la vie privée et avec une collecte transparente :
- proportion de joueurs qui terminent une première vie ;
- proportion qui commencent une deuxième vie ;
- diversité des carrières tentées ;
- diversité des destins et des défis ;
- fréquence de retour à une carrière après une première expérience ;
- durée des parties, interprétée avec prudence ;
- taux de désactivation des statistiques et retours qualitatifs.

Ne pas optimiser uniquement le temps passé. Une expérience réussie peut être une partie courte mais marquante. Les statistiques ne remplacent jamais les retours humains.

---

# 15. Risques à éviter

- Ajouter des centaines d'événements sans logique de progression.
- Créer une jauge pour chaque nuance de réputation.
- Dupliquer les moteurs de PNJ ou de récits.
- Faire des carrières majeures des menus statiques.
- Donner de l'argent ou de la notoriété sans contrepartie.
- Rendre les personnages célèbres automatiquement reconnus partout.
- Transformer toutes les carrières en parcours de célébrité.
- Faire disparaître la vie familiale dès que le personnage réussit.
- Rendre les échecs synonymes de fin de partie.
- Faire revenir une intrigue sans respecter les décisions antérieures.
- Ajouter des notifications incessantes pour forcer le retour.
- Créer un deuxième tutoriel général.
- Accumuler les menus, panneaux et cartes.
- Réécrire le moteur ou casser les anciennes sauvegardes.
- Présenter des prototypes comme des fonctionnalités terminées.
- Laisser la 3D prendre la priorité sur la profondeur de la simulation 2D.

---

# 16. Consignes précises pour Claude Code

Ce document doit être traité comme une **direction produit approfondie**, pas comme une demande de tout coder immédiatement.

Avant chaque phase :

1. Lire ce document et les feuilles de route liées.
2. Inspecter la branche et le code actuels ; ne pas se fier à un ancien audit.
3. Identifier précisément ce qui existe déjà, ce qui est partiel, ce qui est sous-utilisé et ce qui manque.
4. Citer les fichiers, fonctions, structures de données et tests concernés.
5. Proposer une architecture minimale qui réutilise les systèmes actuels.
6. Identifier les risques pour les sauvegardes, les performances, l'équilibre et la cohérence.
7. Définir des critères d'acceptation vérifiables.
8. Implémenter par petits lots cohérents.
9. Ajouter ou adapter les tests déterministes et aléatoires.
10. Mettre à jour la documentation et le changelog uniquement après livraison vérifiée.

## Ordre de priorité recommandé

1. Audit de l'existant et matrice des carrières.
2. Reconnaissance sociale visible et réactions adaptées.
3. Football comme première carrière de référence à approfondir.
4. Politique comme deuxième univers de référence.
5. Histoires persistantes et mémoire des personnages.
6. Entrepreneuriat, musique et cinéma.
7. Vie après le sommet et transitions de carrière.
8. Finitions, équilibre, onboarding contextuel et rejouabilité.

Cet ordre peut être ajusté si l'audit révèle qu'un système est déjà plus avancé qu'attendu. Ne pas reconstruire ce qui fonctionne.

## Pour chaque fonctionnalité, documenter

- **État actuel :** déjà fait, partiel, absent ou à vérifier.
- **Problème joueur :** ce qui manque dans l'expérience.
- **Comportement attendu :** ce que le joueur doit pouvoir vivre.
- **Systèmes réutilisés :** fichiers et moteurs existants.
- **Données nécessaires :** uniquement les données réellement manquantes.
- **Règles :** conditions, effets, limites et conséquences.
- **Interface :** où et comment le joueur découvre la fonctionnalité.
- **Tests :** cas normaux, limites, échecs, anciennes sauvegardes.
- **Critères d'acceptation :** preuve concrète que le travail est terminé.

## Première mission demandée à Claude Code

Ne pas commencer par coder. Faire d'abord un **audit approfondi de la v1.9.4 actuelle** selon les sections de ce document, puis produire une proposition d'implémentation réaliste et priorisée.

L'audit doit répondre explicitement à ces questions :

1. Qu'est-ce qui change réellement dans la vie du joueur après être devenu footballeur professionnel ?
2. Qu'est-ce qui change réellement après être devenu président ?
3. Quelles réactions de reconnaissance sont déjà implémentées et lesquelles sont seulement affichées ?
4. Quelles carrières continuent de recevoir des événements ordinaires incohérents avec leur statut ?
5. Quels personnages récurrents ont une vraie mémoire des décisions ?
6. Quelles intrigues peuvent déjà durer plusieurs années et quelles sont leurs limites ?
7. Quelles fins de carrière proposent une vraie nouvelle vie ?
8. Quels systèmes existants peuvent être réutilisés pour obtenir ces résultats sans duplication ?
9. Quels parcours déterministes faut-il ajouter pour vérifier la profondeur ?
10. Quel est le plus petit premier lot de modifications qui produira une amélioration visible et mesurable pour le joueur ?

Le rapport doit séparer clairement :
- **Déjà présent et fonctionnel**
- **Présent mais superficiel ou insuffisamment relié**
- **Présent dans la documentation mais non vérifié dans le jeu**
- **À améliorer**
- **À créer**
- **À repousser à la V2**

Ne pas confondre présence de code, présence d'un événement et expérience réellement complète. Une carrière n'est pas « profonde » simplement parce qu'elle possède des événements dédiés.

---

# 17. Définition finale de la réussite

DestinoLife aura atteint l'objectif lorsque :

- devenir footballeur professionnel transforme réellement le quotidien, les relations, les opportunités, la reconnaissance et les risques ;
- devenir président transforme réellement le quotidien, le pouvoir, les institutions, les relations et les conséquences ;
- bâtir une entreprise ou devenir célèbre ouvre de nouveaux chapitres au lieu de terminer le jeu ;
- les personnages importants se souviennent des choix et évoluent ;
- les intrigues peuvent revenir des années plus tard ;
- la réputation influence concrètement les réactions du monde ;
- les carrières ont plusieurs chemins, plusieurs échecs possibles et plusieurs sorties ;
- une vie ordinaire reste intéressante ;
- une deuxième partie peut raconter une histoire très différente de la première ;
- le jeu ne force pas le joueur à jouer longtemps : il lui donne naturellement envie de découvrir une autre vie.

**La bonne question n'est plus « combien de fonctionnalités DestinoLife possède ? » mais « combien d'histoires différentes un joueur peut-il réellement vivre, et à quel point ces histoires peuvent-elles le marquer ? »**


---

# 18. Élargissement majeur : faire de DestinoLife un véritable monde de vie et de rôle

Cette section complète la vision précédente. Elle élargit explicitement le périmètre au-delà du football, de la présidence et de l'entrepreneuriat. Ces trois voies ne doivent jamais absorber toute l'attention au détriment des vies ordinaires, des parcours difficiles, des métiers moins prestigieux, des destins illégaux ou des trajectoires imprévisibles.

L'ambition est de réunir la profondeur d'un simulateur de vie, la liberté d'un RPG, la richesse sociale d'un jeu de rôle, la sensation d'un monde habité et la rejouabilité d'une grande simulation. Les inspirations citées sont des références de conception, pas des modèles à copier : la vie quotidienne et les routines d'**Animal Crossing**, la variété des destins de **BitLife**, la liberté d'action et les systèmes émergents de **GTA**, les interactions sociales et les histoires de communautés de **GTA RP / FiveM**, la progression et les relations des RPG, ainsi que la construction d'un foyer, d'une identité et d'une histoire à long terme que l'on retrouve dans les simulations de vie.

Le but n'est pas d'empiler des fonctionnalités ou de transformer chaque activité en mini-jeu. Le but est que les systèmes se répondent, que les personnages aient une vie propre et que le monde produise des histoires cohérentes à partir des choix du joueur.

## 18.1 Les inspirations à traduire en principes de design

### Animal Crossing : l'attachement au quotidien

À retenir :
- un lieu auquel on s'attache et que l'on voit évoluer ;
- des habitudes et des petites activités qui ont une valeur en elles-mêmes ;
- des personnages reconnaissables, avec leur tempérament, leurs relations et leurs petites histoires ;
- des changements visibles dans le logement, le quartier et l'environnement ;
- une progression douce qui ne dépend pas uniquement de l'argent ou du prestige ;
- le plaisir de revenir voir ce qui a changé, sans obligation ni pression artificielle.

Application à DestinoLife :
- rendre le quartier et le logement plus vivants au fil des années ;
- donner aux PNJ des routines, des préférences, des projets et des nouvelles ;
- permettre au joueur de décorer, aménager et personnaliser son espace selon ses moyens ;
- faire évoluer les commerces, les voisins et les lieux en fonction du temps et des événements ;
- valoriser les moments simples : repas, visites, promenades, fêtes, entraide, loisirs et traditions familiales.

### BitLife : la variété des trajectoires

À retenir :
- une création de personnage simple à comprendre ;
- des événements qui peuvent orienter toute une existence ;
- des choix accessibles et des conséquences lisibles ;
- une grande variété de métiers, de relations, de situations et de fins de vie ;
- des vies qui peuvent être heureuses, chaotiques, ordinaires, extraordinaires ou tragiques.

Application :
- garder la rapidité de prise en main de DestinoLife ;
- enrichir la profondeur derrière les choix sans rendre chaque action compliquée ;
- s'assurer que les carrières modestes et les vies sans célébrité disposent d'autant de matière narrative que les carrières prestigieuses ;
- faire en sorte que les origines, les rencontres, l'époque et les décisions modifient réellement le parcours.

### GTA et GTA RP / FiveM : la sensation d'un monde social

À retenir :
- des lieux qui ont une fonction et une identité ;
- des personnages et groupes qui poursuivent leurs propres intérêts ;
- des activités légales et illégales qui coexistent ;
- des relations, alliances, rivalités, dettes, réputations et conflits ;
- des institutions qui réagissent aux actes : police, justice, entreprises, médias, services publics ;
- des histoires qui émergent de la rencontre entre les ambitions du joueur et celles des autres personnages.

Application adaptée à un jeu de simulation de vie :
- développer les interactions contextuelles dans les lieux existants ;
- rendre les réseaux sociaux du personnage persistants : famille, amis, collègues, voisins, contacts, rivaux et institutions ;
- permettre des activités qui mobilisent plusieurs systèmes, sans simuler une ville entière en temps réel ;
- donner aux actes une visibilité locale ou publique selon leur nature ;
- faire réagir les institutions de façon crédible et progressive ;
- éviter de transformer le jeu en simulateur de violence : la liberté doit inclure les conséquences, les limites, la responsabilité et les alternatives.

### RPG et simulations de vie : progression, identité et conséquences

À retenir :
- un personnage défini par ses compétences, ses valeurs, ses relations et son histoire ;
- des objectifs personnels et des choix de spécialisation ;
- des lieux, factions, communautés et institutions avec leurs propres intérêts ;
- des quêtes personnelles qui évoluent selon les décisions ;
- une progression qui ne se réduit pas à gagner des niveaux ;
- des conséquences persistantes et des personnages qui se souviennent.

Application :
- préférer une progression par compétences, expérience, confiance, réputation et opportunités à une accumulation de niveaux artificiels ;
- donner des objectifs personnels évolutifs aux personnages ;
- faire exister des arcs de vie parallèles à la carrière ;
- permettre au joueur de changer d'identité sociale, de milieu, de métier ou de priorités au cours de sa vie ;
- faire de l'album de vie la mémoire de cette progression.

## 18.2 Les vies ordinaires : le cœur du jeu, pas du contenu secondaire

Une personne qui travaille dans un supermarché, livre des colis, entretient des espaces verts, conduit un bus, est aide-soignante, technicien, serveur, artisan, enseignant, agent d'entretien, employé administratif ou ouvrier doit pouvoir vivre une histoire complète et attachante.

Ne jamais considérer une vie ordinaire comme une période vide avant de devenir riche ou célèbre. Certains joueurs voudront justement vivre une vie stable, construire une famille, devenir propriétaire, entretenir des amitiés, progresser dans un métier, voyager modestement, aider leurs proches ou simplement trouver un équilibre.

### Une boucle quotidienne crédible

Selon l'âge, le métier, les moyens, la santé et les responsabilités, proposer des activités cohérentes :
- aller travailler, demander une évolution, changer d'équipe ou chercher un autre emploi ;
- gérer les horaires, les trajets, la fatigue, les collègues et les conflits ;
- préparer un repas, faire les courses, entretenir le logement ;
- passer du temps avec son partenaire, ses enfants, ses parents ou ses amis ;
- participer à un anniversaire, une fête locale, un mariage ou un événement familial ;
- pratiquer un loisir, faire du sport, apprendre quelque chose ou rejoindre une association ;
- économiser, rembourser un crédit, réparer un objet, déménager ou aménager son logement ;
- aider un voisin, demander de l'aide ou rendre un service ;
- prendre des vacances selon les moyens et les contraintes ;
- gérer une période de fatigue, de doute ou de changement de priorités.

Ces actions doivent être proposées avec discernement. Ne pas demander au joueur de cliquer sur quinze tâches répétitives chaque année. Une sélection courte, contextuelle et renouvelée suffit.

### Des carrières modestes avec une vraie progression

Exemples de trajectoires :
- employé polyvalent → responsable d'équipe → manager → responsable de magasin ;
- apprenti → ouvrier qualifié → chef d'équipe → artisan indépendant ;
- livreur → coordinateur logistique → responsable d'exploitation ;
- aide-soignant → infirmier après formation → cadre de santé ;
- serveur → chef de rang → responsable de salle → gérant ;
- agent d'entretien → responsable de secteur → entrepreneur de services ;
- technicien → spécialiste → chef de projet → consultant ;
- enseignant → coordinateur pédagogique → direction d'établissement ;
- salarié stable qui choisit de ne jamais devenir manager ;
- personne qui change plusieurs fois de métier pour privilégier sa famille ou sa santé.

La progression doit pouvoir être horizontale : devenir plus compétent, apprécié, autonome ou spécialisé sans nécessairement obtenir un poste hiérarchique.

### Le quotidien doit créer des histoires

Exemples :
- un collègue devient un ami proche, puis un rival pour une promotion ;
- un voisin âgé demande régulièrement de l'aide et devient un personnage important ;
- un enfant rencontre des difficultés à l'école et le parent doit choisir comment l'accompagner ;
- un couple doit arbitrer entre déménagement, emploi et proximité familiale ;
- une personne perd son emploi après une restructuration et doit rebondir ;
- une opportunité de formation arrive au mauvais moment ;
- un ami propose de monter un petit projet le week-end ;
- une fête de quartier permet de renouer avec une ancienne connaissance ;
- une personne qui a toujours travaillé décide tardivement de reprendre des études ;
- un parent doit aider un enfant adulte qui traverse une mauvaise période.

### Critères d'acceptation des vies ordinaires

- Un personnage peut vivre une vie complète sans devenir riche, célèbre ou puissant.
- Les activités quotidiennes ne deviennent pas une liste répétitive obligatoire.
- Les relations et les événements ordinaires peuvent devenir des moments majeurs de l'album de vie.
- Les carrières modestes ont des étapes, des difficultés, des satisfactions et plusieurs issues.
- Le joueur peut choisir la stabilité plutôt que l'ambition et ne pas être pénalisé par le système de progression.
- Les systèmes de famille, de logement, de finances, de santé et de travail interagissent réellement.

## 18.3 Le logement, le foyer et le quartier : un endroit où l'on vit

Le logement ne doit pas être uniquement une ligne dans le patrimoine. Il peut devenir un repère émotionnel et un reflet du parcours.

Pistes :
- location, colocation, logement familial, résidence étudiante, achat, maison, appartement, logement temporaire ;
- déménagements liés au travail, aux études, au couple, aux enfants ou aux difficultés financières ;
- décoration et aménagement proportionnés aux moyens ;
- entretien, réparations, charges, voisinage, bruit, travaux et imprévus ;
- animaux de compagnie si le système peut les intégrer de manière cohérente ;
- souvenirs, photos, objets reçus, trophées et éléments liés à l'histoire du personnage ;
- visites de proches, fêtes, repas, disputes, réconciliations et moments familiaux ;
- évolution du quartier : nouveaux commerces, fermeture d'un lieu, travaux, nouveaux voisins, changement de population.

Le logement doit produire des choix et des souvenirs, pas devenir un simulateur de décoration lourd. Une interface simple et quelques éléments visuels persistants peuvent suffire au départ.

### Lieux avec une identité

Réutiliser les lieux et interfaces existants avant d'ajouter une carte trop vaste. Chaque lieu devrait avoir une fonction lisible :
- domicile ;
- travail ou établissement scolaire ;
- commerces et services ;
- lieux de loisirs et de sport ;
- espaces de rencontre ;
- lieux administratifs et institutionnels ;
- lieux culturels ;
- lieux liés à des carrières spécifiques.

Un lieu devient intéressant quand il permet de rencontrer des personnes, d'effectuer une action, de recevoir une information ou de faire progresser une histoire. Ne pas créer des lieux purement décoratifs qui n'apportent rien au gameplay.

## 18.4 La vie sociale : créer un réseau, pas une collection de jauges

Les relations doivent devenir un réseau vivant. Un PNJ ne doit pas exister uniquement pour afficher un niveau d'amitié.

Chaque personnage important peut disposer, selon les capacités du moteur existant, de :
- identité, âge, métier, situation familiale et contexte ;
- personnalité et préférences ;
- objectifs et préoccupations ;
- relations avec le joueur et avec d'autres PNJ ;
- souvenirs de quelques événements marquants ;
- confiance, affection, respect, ressentiment ou rivalité, sans multiplier les jauges redondantes ;
- disponibilité et contexte de vie ;
- évolution autonome raisonnable.

### Relations possibles

- famille proche et éloignée ;
- amis d'enfance, amis récents et connaissances ;
- voisins ;
- camarades d'école et anciens élèves ;
- collègues, supérieurs et employés ;
- partenaires amoureux, ex-partenaires et relations ambiguës ;
- mentors, professeurs et entraîneurs ;
- associés, clients et concurrents ;
- contacts politiques, institutionnels ou médiatiques ;
- contacts de réseaux illégaux et adversaires ;
- personnes rencontrées lors d'une activité ou d'un événement.

### Interactions à enrichir

- discuter d'un sujet lié à l'histoire commune ;
- proposer une sortie, un repas ou une activité ;
- inviter à un événement ;
- demander ou offrir un service ;
- présenter deux personnes ;
- féliciter, remercier, s'excuser ou confronter ;
- aider financièrement ou matériellement selon les moyens ;
- collaborer sur un projet ;
- prendre de la distance ou couper les liens ;
- renouer après une longue période ;
- demander conseil ou devenir mentor.

Les interactions doivent être limitées par le contexte et la relation. Une personne ne doit pas accepter automatiquement toutes les invitations. Les PNJ peuvent refuser, être occupés, avoir d'autres priorités ou prendre l'initiative.

### Histoires entre PNJ

Le monde ne doit pas tourner uniquement autour du joueur. Des PNJ peuvent :
- se mettre en couple ou se séparer ;
- changer de travail ;
- déménager ;
- réussir ou échouer dans un projet ;
- devenir parents ;
- se disputer ;
- se réconcilier ;
- vieillir et mourir ;
- changer de cercle social ;
- traverser une difficulté ;
- revenir dans la vie du joueur après plusieurs années.

L'autonomie doit rester maîtrisée pour éviter une simulation coûteuse ou incohérente. Prioriser les PNJ proches et les personnages qui ont un rôle narratif actif.

## 18.5 La vie illégale : un parcours durable, risqué et humain

La voie illégale doit être une vraie trajectoire jouable, et non une suite de boutons « commettre un crime » donnant de l'argent. Elle doit pouvoir raconter l'entrée dans un milieu, les relations, la montée en influence, les conflits, les conséquences judiciaires et la possibilité de sortir de cette vie.

Le jeu doit traiter cette voie comme une fiction de simulation. Il ne doit pas fournir de détails opérationnels permettant de reproduire des crimes réels. La profondeur doit venir des personnages, des choix, des risques, des conséquences et des dilemmes.

### Plusieurs niveaux de trajectoire

1. **Incident ou dérapage isolé** : une mauvaise décision, une pression financière, une influence ou une opportunité risquée.
2. **Petite délinquance** : répétition, fréquentations, réputation locale, premières conséquences.
3. **Réseau local** : contacts, confiance, dettes, rivalités, services rendus, loyautés.
4. **Organisation plus structurée** : responsabilités, influence, conflits internes, exposition accrue.
5. **Ascension ou sortie** : pouvoir, richesse, trahison, arrestation, rupture avec le milieu, coopération judiciaire ou reconstruction.
6. **Conséquences à long terme** : casier, réputation, relations brisées, difficultés professionnelles, peur, remords, vengeance ou réinsertion.

Ces niveaux ne doivent pas être une progression obligatoire. Un joueur peut rester dans une petite délinquance, commettre un acte isolé, être arrêté tôt, quitter le milieu ou être entraîné dans une affaire sans l'avoir recherché.

### Un réseau de personnages crédible

Créer ou approfondir des personnages persistants :
- ami qui introduit le joueur dans un milieu ;
- personne qui cherche à le recruter ou à le manipuler ;
- partenaire fiable ou opportuniste ;
- rival local ;
- membre de la famille inquiet ;
- personne qui veut quitter le réseau ;
- enquêteur ou policier récurrent ;
- avocat ;
- victime ou témoin dont l'histoire peut revenir ;
- ancien contact qui réapparaît après la prison.

Les liens doivent être mémorisés. Une trahison, une dette, une promesse ou un service rendu doit pouvoir ressurgir plusieurs années plus tard.

### Les conséquences ne doivent pas être uniquement financières

- stress et peur d'être découvert ;
- conflits familiaux ;
- exposition des proches ;
- perte de confiance ;
- rivalités et représailles narratives ;
- surveillance ou enquête ;
- arrestation et procédure ;
- procès et condamnation ;
- prison, conditions de détention et relations en détention ;
- casier judiciaire et obstacles après la peine ;
- difficulté à retrouver un logement ou un emploi ;
- possibilité de couper les liens et de reconstruire une vie.

Ne pas glorifier automatiquement la criminalité. Les gains potentiels ne doivent pas effacer les coûts humains et sociaux. Ne pas punir automatiquement chaque choix non plus : les issues doivent dépendre de la simulation et des décisions.

### Prison : une vie à part entière, sans glorification

La prison doit être davantage qu'un écran qui bloque le joueur :
- relations avec les autres détenus ;
- liens avec l'extérieur ;
- visites, appels et lettres selon les règles de l'époque et de l'établissement ;
- relations avec le personnel ;
- routines, activités, formation et travail disponibles ;
- conflits, intimidations et possibilités d'apaisement ;
- santé physique et mentale représentée avec tact ;
- audiences, recours, évolution de peine et préparation de sortie ;
- maintien ou rupture des liens familiaux.

Le système doit rester non graphique et ne pas proposer de guide de violence ou d'évasion. Les intrigues de cavale déjà existantes doivent être vérifiées et rester fictives, abstraites et centrées sur leurs conséquences.

### Après la prison : ne pas arrêter l'histoire

La sortie doit ouvrir un nouveau chapitre :
- retrouver un logement ;
- reprendre contact avec les proches ;
- accepter le rejet de certaines personnes ;
- chercher une formation ou un emploi ;
- respecter des obligations judiciaires ;
- rompre avec les anciens contacts ;
- être tenté de revenir dans le milieu ;
- demander de l'aide ;
- reconstruire sa réputation ;
- créer une activité légale ;
- devenir mentor ou aider d'autres personnes à éviter les mêmes erreurs.

Le joueur peut réussir sa réinsertion, échouer, rechuter ou trouver un équilibre. Aucune issue ne doit être automatique.

### Critères d'acceptation

- Un parcours illégal peut durer plusieurs années et évoluer de plusieurs façons.
- Les PNJ et institutions se souviennent des actes importants.
- Les conséquences concernent argent, relations, réputation, famille, carrière et justice.
- La prison et l'après-prison offrent du contenu cohérent.
- Le joueur peut quitter le milieu et reconstruire sa vie.
- Les événements ne donnent pas de détails opérationnels facilitant un crime réel.
- Les anciens systèmes de crime et justice sont réutilisés, pas remplacés.

## 18.6 Les vies difficiles : précarité, échec et reconstruction

DestinoLife doit permettre des vies difficiles sans les réduire à une punition permanente ou à une succession de malheurs.

Situations possibles :
- perte d'emploi ;
- faibles revenus et dettes ;
- séparation et garde des enfants ;
- logement précaire ou perte de logement ;
- isolement social ;
- échec scolaire ou professionnel ;
- faillite ;
- dépendance ou comportements problématiques traités sans détails dangereux ;
- maladie ou accident, selon les systèmes de santé existants ;
- discrimination ou injustice représentées avec nuance ;
- deuil et rupture familiale ;
- retour dans sa ville après un échec ;
- difficulté à reprendre des études ou à retrouver un emploi.

### La reconstruction comme vraie trajectoire

Proposer des chemins crédibles :
- demander de l'aide à un proche ;
- accéder à des services ou dispositifs adaptés à l'époque ;
- se former ;
- retrouver un emploi ;
- négocier une dette ;
- déménager ;
- accepter un travail temporaire ;
- reprendre contact avec un proche ;
- rejoindre une association ;
- reconstruire une routine ;
- demander un accompagnement ;
- créer un petit projet ;
- apprendre à vivre avec une situation qui ne se résout pas immédiatement.

Ne pas transformer les difficultés en simple jauge négative. Une reconstruction peut être lente, partielle, fragile et pourtant constituer une réussite importante.

### Éviter les caricatures

- La pauvreté ne signifie pas automatiquement malheur ou absence de relations.
- La richesse ne signifie pas automatiquement bonheur.
- Une personne en difficulté garde une personnalité, des talents, des liens et des ambitions.
- Les personnes qui aident ne doivent pas être systématiquement récompensées ou exploitées.
- Les situations de santé doivent rester respectueuses, non sensationnalistes et adaptées à l'âge du personnage.
- Le jeu doit laisser place à l'espoir sans garantir une solution magique.

## 18.7 Police, justice, armée et services publics

Ces voies doivent avoir des univers professionnels distincts et ne pas être de simples variantes de la carrière de salarié.

### Police et enquête

Possibilités :
- formation et affectation ;
- collègues, hiérarchie et mentor ;
- patrouilles et missions abstraites adaptées au gameplay ;
- enquêtes à étapes avec témoignages, indices narratifs et décisions ;
- relations avec la population ;
- pression, erreurs, conflits éthiques et procédures ;
- évolution de grade ou spécialisation ;
- reconnaissance locale ou controverses ;
- conséquences d'une faute professionnelle ;
- reconversion ou retraite.

Le système doit éviter les instructions tactiques réelles. La profondeur doit être narrative et institutionnelle.

### Justice

Possibilités :
- études et formation ;
- stages et premières affaires ;
- collègues, mentors et réputation professionnelle ;
- dossiers et audiences simulés à un niveau abstrait ;
- décisions qui affectent des personnes et des familles ;
- conflits d'intérêts, pression médiatique et déontologie ;
- progression vers des responsabilités ;
- conséquences des erreurs et des décisions controversées.

### Armée et défense

Possibilités :
- formation, spécialisation et affectation ;
- vie en unité, camaraderie et hiérarchie ;
- entraînement et missions représentées sans détail opérationnel ;
- éloignement familial et retours ;
- évolution de carrière, décorations et blessures ;
- reconversion et retour à la vie civile ;
- impact psychologique traité avec respect.

### Services publics et métiers essentiels

Inclure également :
- pompiers ;
- secours et santé ;
- enseignement ;
- administration ;
- transport public ;
- recherche ;
- maintenance et infrastructures ;
- services sociaux ;
- protection de l'environnement.

Ces métiers doivent être valorisés par leur utilité, leurs relations et leurs responsabilités, pas seulement par le salaire ou la célébrité.

## 18.8 Les destins imprévisibles : les grandes bifurcations de vie

Les événements marquants ne doivent pas tous être provoqués par une carrière. Une vie peut changer à la suite d'une rencontre, d'un héritage, d'un déménagement, d'une opportunité ou d'un événement du monde.

Exemples :
- un salarié découvre un talent et reçoit une proposition inattendue ;
- un ami propose de lancer une activité ;
- un héritage révèle une histoire familiale ou un conflit ;
- une rencontre ouvre une voie artistique, sportive ou politique ;
- une personne devient connue après avoir aidé quelqu'un ou créé quelque chose ;
- une crise économique force un changement de métier ;
- une mutation conduit à une nouvelle ville et à un nouveau cercle social ;
- un ancien camarade propose une association ;
- un parent révèle un secret qui change les relations familiales ;
- une personne gagne une opportunité importante, mais doit choisir ce qu'elle abandonne ;
- un projet amateur devient une activité professionnelle ;
- un échec ouvre une voie inattendue.

### Règles de génération

- Une opportunité doit avoir une cause plausible : compétence, relation, lieu, réputation, événement mondial ou hasard rare.
- Le joueur doit pouvoir refuser sans être puni artificiellement.
- Une opportunité importante doit avoir des coûts, des risques et des compromis.
- Les mêmes opportunités ne doivent pas être proposées à tout le monde.
- Une rencontre doit pouvoir revenir et évoluer.
- Les conséquences peuvent être positives, négatives, mixtes ou différées.
- Les événements rares doivent rester rares pour conserver leur impact.
- Le système doit éviter de transformer chaque vie ordinaire en célébrité.

## 18.9 Un monde vivant qui évolue sans le joueur

Le monde doit continuer à évoluer, mais à une échelle compatible avec les performances et la lisibilité.

Éléments possibles :
- entreprises qui ouvrent, grandissent, fusionnent ou ferment ;
- commerces qui changent de propriétaire ;
- événements sportifs, culturels et politiques ;
- élections et changements de responsables ;
- évolution des prix, du marché du travail et de l'économie ;
- nouvelles technologies selon l'époque ;
- tendances culturelles et médiatiques ;
- projets urbains, travaux et changements de quartier ;
- trajectoires des PNJ importants ;
- naissance, vieillissement, départ et décès de personnages ;
- changements dans les institutions et les organisations.

Le joueur doit pouvoir découvrir ces évolutions par les actualités, les conversations, les lieux, les relations et le téléphone. Éviter de simuler chaque habitant en permanence : simuler en priorité les acteurs et événements qui ont une chance de devenir pertinents.

### Cohérence temporelle et historique

- Les possibilités doivent respecter l'époque.
- Les technologies, médias, transports, lois et métiers doivent évoluer avec le temps.
- Les événements historiques ne doivent pas être de simples décorations : ils peuvent modifier les opportunités et les contraintes.
- Les PNJ doivent vieillir et les relations intergénérationnelles doivent rester cohérentes.
- Les données historiques et les règles de jeu doivent être séparées pour éviter les effets contradictoires.

## 18.10 Les activités et loisirs : exister en dehors du travail

Le joueur doit pouvoir développer une identité qui ne dépend pas de son métier :
- sport amateur et clubs ;
- musique, chant, instruments et création ;
- jeux, lecture, cinéma et culture ;
- cuisine et activités créatives ;
- voyages et découvertes ;
- bénévolat et associations ;
- collection, jardinage et bricolage ;
- sorties, fêtes et vie nocturne selon l'âge et l'époque ;
- apprentissage et formation personnelle.

Les loisirs peuvent créer des rencontres, des compétences, des souvenirs et des opportunités, mais ne doivent pas tous devenir des carrières. Il doit être possible de pratiquer une activité simplement parce qu'elle plaît au personnage.

## 18.11 Famille, enfants et générations : une histoire qui dépasse le personnage

Approfondir la famille et les dynasties existantes :
- relations parent-enfant qui évoluent avec l'âge ;
- choix éducatifs et soutien scolaire ;
- activités et souvenirs partagés ;
- conflits, éloignement et réconciliation ;
- événements importants de la vie des enfants ;
- aide aux parents vieillissants ;
- héritage matériel et immatériel ;
- transmission d'une entreprise, d'une réputation ou d'une histoire ;
- relations entre frères et sœurs ;
- liens avec la famille élargie ;
- choix de préserver ou non les traditions familiales.

Les enfants doivent être des personnages et non des accessoires statistiques. Le joueur ne doit pas contrôler tous leurs choix : ils développent leurs propres intérêts et peuvent suivre une voie différente de celle attendue.

La transmission intergénérationnelle doit rester facultative et cohérente avec les systèmes existants. Une nouvelle génération doit pouvoir hériter de certaines conséquences, mais pas de toutes les statistiques ou de toute la réussite du parent.

## 18.12 Un système de quêtes personnelles et d'objectifs émergents

Sans ajouter un journal de quêtes envahissant, proposer des objectifs issus de la vie du personnage :
- réparer une relation ;
- économiser pour un logement ;
- terminer une formation ;
- aider un proche ;
- obtenir une promotion ;
- quitter une mauvaise influence ;
- réaliser un projet personnel ;
- retrouver quelqu'un ;
- régler une dette ;
- créer une entreprise ;
- gagner une compétition ;
- changer de ville ;
- préparer sa retraite ;
- transmettre quelque chose à ses enfants.

Ces objectifs doivent être facultatifs, contextuels et renouvelables. Certains viennent du personnage, d'autres des PNJ ou des événements. Le jeu peut suggérer une direction, mais ne doit pas imposer une liste de tâches.

## 18.13 Les choix moraux et les conséquences : éviter le bien/mal simpliste

Ne pas réduire les décisions à un choix « gentil » ou « méchant ». Les situations intéressantes impliquent souvent des intérêts contradictoires :
- aider un proche au détriment de ses finances ;
- protéger un collègue au risque de sa carrière ;
- dire la vérité et perdre une relation ;
- accepter une promotion qui éloigne de sa famille ;
- rester fidèle à un groupe qui prend une mauvaise direction ;
- dénoncer une faute et subir des représailles ;
- choisir une stabilité financière au détriment d'un rêve ;
- privilégier un intérêt collectif contre un avantage personnel.

Les conséquences doivent dépendre des personnes concernées, de leurs valeurs, de leur mémoire et du contexte. Une même décision peut être comprise différemment par plusieurs personnages.

## 18.14 Les événements sociaux et communautaires

Les événements doivent créer des occasions de rencontre et des souvenirs :
- anniversaires, mariages, naissances et fêtes ;
- fêtes de quartier et événements associatifs ;
- compétitions locales ;
- réunions de famille ;
- départs, retours et retrouvailles ;
- cérémonies, hommages et funérailles ;
- événements culturels ;
- fêtes d'entreprise ;
- réunions de copropriété ou de voisinage ;
- événements politiques et manifestations ;
- événements sportifs et célébrations collectives.

Le joueur peut être invité, participer, aider à organiser, refuser ou être absent. Les PNJ peuvent commenter ensuite ce qui s'est passé. L'absence peut avoir une conséquence relationnelle sans devenir une sanction systématique.

## 18.15 Téléphone, médias et communications : un portail vers le monde

Le téléphone existant doit être un moyen de faire vivre les relations et l'actualité, pas un menu qui duplique tous les autres.

Pistes :
- messages de proches et collègues ;
- invitations et propositions ;
- nouvelles de personnages absents ;
- appels liés à une urgence ou à une opportunité ;
- annonces professionnelles ;
- actualités pertinentes pour le personnage ;
- messages de groupe ou communautés ;
- réactions publiques selon le statut ;
- souvenirs ou photos liés à un événement ;
- contacts à rappeler ;
- notifications rares et justifiées.

Respecter les époques : courrier, téléphone fixe, téléphones mobiles, messageries et réseaux sociaux doivent apparaître progressivement. Les réseaux sociaux ne doivent pas exister avant leur période historique.

Le joueur doit garder le contrôle du rythme. Pas de notifications artificielles destinées à le faire revenir hors du jeu.

## 18.16 La liberté d'action doit rester lisible

La sensation de liberté inspirée des RPG et du roleplay ne signifie pas qu'il faut simuler chaque action possible. Elle signifie que plusieurs systèmes peuvent être combinés et que les choix ont des conséquences.

Exemple : un joueur peut être employé, avoir un enfant, être ami avec un policier, devoir de l'argent à un proche, pratiquer le football amateur et envisager de créer une entreprise. Un événement peut toucher plusieurs de ces dimensions. Le jeu doit pouvoir réagir à cette situation combinée.

Principes :
- actions disponibles selon le contexte, l'âge, les moyens et les relations ;
- plusieurs manières de résoudre une situation ;
- possibilité de refuser ou de différer ;
- conséquences croisées entre les systèmes ;
- mémoire des promesses et engagements ;
- pas de solution unique obligatoire ;
- pas de liberté factice où toutes les options donnent le même résultat.

## 18.17 Une architecture de simulation cohérente plutôt qu'une accumulation de mini-jeux

Avant d'ajouter un nouveau sous-système, vérifier si l'expérience peut être produite par les moteurs existants :
- moteur d'événements et de scénarios ;
- PNJ, relations et mémoire ;
- carrières et activités ;
- réputation et notoriété ;
- économie, logement et entreprises ;
- histoires persistantes ;
- ambitions et objectifs ;
- actualité et époque ;
- téléphone et interfaces ;
- album de vie et sauvegardes.

Pour chaque nouveauté, documenter :
1. le besoin joueur ;
2. les systèmes existants concernés ;
3. les données réellement manquantes ;
4. les interactions avec les autres systèmes ;
5. les risques de répétition et d'incohérence ;
6. les effets sur les sauvegardes ;
7. les coûts de performance ;
8. les tests nécessaires.

Éviter de créer un moteur séparé pour chaque carrière. Préférer des briques communes configurables, complétées par des règles et contenus propres à chaque univers.

## 18.18 La narration doit être émergente et personnalisée

Un événement important doit pouvoir prendre une signification différente selon la vie :
- une promotion est une libération pour une personne endettée, mais une contrainte pour un parent qui veut passer plus de temps avec ses enfants ;
- une rencontre est une opportunité professionnelle pour l'un, une amitié pour l'autre ;
- une arrestation touche aussi les proches et peut déclencher une rupture ou un soutien ;
- une victoire sportive peut rapprocher une famille ou créer des tensions ;
- un héritage peut résoudre une difficulté ou déclencher un conflit ;
- une réussite politique peut être vécue comme une trahison par un ancien allié.

Utiliser les données de contexte pour produire des textes et des choix spécifiques. Éviter les événements génériques qui changent seulement le nom du métier.

## 18.19 Le rythme : du contenu dense, mais pas du bruit

La profondeur ne doit pas se traduire par un flux permanent de pop-ups.

Prévoir plusieurs intensités :
- années calmes où le joueur construit sa vie ;
- périodes chargées lors d'une transition ou d'une crise ;
- moments de célébration ;
- périodes de récupération ;
- intrigues longues avec des étapes espacées ;
- événements rares qui ont un véritable impact.

Le joueur doit pouvoir choisir son rythme dans les limites du système de temps existant. Les actions importantes doivent être mises en avant, les événements mineurs regroupés ou résumés.

## 18.20 Accessibilité, clarté et confort de jeu

- expliquer les conséquences sans révéler systématiquement tout l'avenir ;
- utiliser des termes compréhensibles ;
- éviter les écrans surchargés ;
- conserver des temps de réponse rapides ;
- permettre de retrouver les informations importantes ;
- distinguer clairement les choix, les résultats et les événements passés ;
- éviter de reposer uniquement sur la couleur pour communiquer une information ;
- proposer des textes adaptés à l'âge et à l'époque ;
- permettre de jouer sans connaître les inspirations ou les systèmes complexes.

## 18.21 Priorisation élargie : construire un jeu complet sans tout développer simultanément

La priorité ne doit pas être déterminée par le prestige d'une carrière. Elle doit tenir compte de la fréquence d'utilisation, de l'impact sur la vie du joueur, de la réutilisation possible et du coût technique.

### Lot 0 — Audit transversal

- cartographier toutes les carrières et tous les systèmes déjà présents ;
- identifier les parcours ordinaires, difficiles, illégaux et exceptionnels ;
- mesurer les interactions entre famille, logement, travail, relations, économie, justice et histoires ;
- repérer les événements génériques et incohérents ;
- identifier les fonctionnalités existantes mais peu visibles ;
- établir une matrice de couverture et une liste de lacunes.

### Lot 1 — Donner de la profondeur à la vie quotidienne

- renforcer les relations et les activités de vie ;
- rendre logement, quartier, travail et famille plus interactifs ;
- ajouter des objectifs personnels contextuels ;
- rendre les PNJ proches plus autonomes ;
- enrichir l'album de vie avec les moments ordinaires.

### Lot 2 — Relier les systèmes entre eux

- événements qui touchent plusieurs dimensions ;
- mémoire des promesses, conflits et services ;
- réactions du quartier et des proches ;
- opportunités issues des relations et des compétences ;
- actualité et événements du monde qui influencent la vie.

### Lot 3 — Parcours difficiles et reconstruction

- chômage, dettes, séparation, précarité et retour à l'emploi ;
- soutien familial et social ;
- parcours de reconstruction ;
- tests de vies ordinaires et difficiles sur plusieurs décennies.

### Lot 4 — Parcours illégaux et justice

- audit du système criminel actuel ;
- arcs persistants et personnages récurrents ;
- conséquences sur proches, réputation, carrière et finances ;
- prison et après-prison ;
- sorties du milieu et réinsertion ;
- tests déterministes et cohérence juridique fictive.

### Lot 5 — Services publics et carrières de terrain

- police, justice, secours, armée, santé, enseignement et administration ;
- identités professionnelles et dilemmes propres ;
- relations de travail et progression ;
- reconversion et retraite.

### Lot 6 — Univers de carrière approfondis

- football ;
- politique ;
- entrepreneuriat ;
- musique et cinéma ;
- autres carrières identifiées par l'audit comme ayant le plus grand potentiel joueur.

Les univers ne doivent pas être développés en vase clos. Chacun doit s'appuyer sur les fondations sociales et quotidiennes.

### Lot 7 — Monde vivant, lieux et activités

- évolution du quartier ;
- activités de loisirs ;
- événements communautaires ;
- médias et communications ;
- autonomie mesurée des PNJ ;
- changements historiques cohérents.

### Lot 8 — Rejouabilité, équilibrage et finition

- comparer des vies très différentes ;
- éliminer les répétitions ;
- équilibrer les opportunités ;
- vérifier les anciennes sauvegardes ;
- tester l'expérience auprès de nouveaux joueurs ;
- améliorer les bilans et la présentation des histoires.

L'ordre est une proposition. L'audit technique doit pouvoir le modifier en fonction de ce qui existe déjà et de la valeur réelle pour le joueur.

## 18.22 Matrice obligatoire de couverture des vies

Claude Code doit produire une matrice couvrant au minimum les familles suivantes, puis ajouter les carrières réellement présentes dans le dépôt :

| Famille | Exemples de vies | Ce qui doit rendre la vie distincte |
|---|---|---|
| Vie quotidienne | employé, ouvrier, livreur, serveur, artisan | horaires, collègues, logement, famille, budget, évolution |
| Études et formation | étudiant, apprenti, adulte en reconversion | examens, orientation, amitiés, stages, choix d'avenir |
| Santé et aide | aide-soignant, infirmier, médecin, travail social | patients, équipe, responsabilités, fatigue, vocation |
| Éducation | enseignant, éducateur, direction | élèves, familles, collègues, projets et responsabilités |
| Services publics | agent, pompier, secours, administration | service, équipe, hiérarchie, missions et vie privée |
| Police et justice | policier, enquêteur, avocat, magistrat | procédures, dilemmes, institutions et conséquences |
| Armée | militaire, spécialiste, officier | unité, formation, éloignement, responsabilités et reconversion |
| Sport | amateur, entraîneur, professionnel, dirigeant | progression, équipe, compétition, blessures et retraite |
| Arts et médias | musicien, acteur, créateur, journaliste | création, équipe, public, contrats, image et projets |
| Entreprise | salarié, indépendant, fondateur, dirigeant | clients, équipe, trésorerie, concurrence et transmission |
| Politique | militant, élu, ministre, président | parti, institutions, décisions, opposition et mandat |
| Illégal | délinquant occasionnel, réseau, personne en cavale, détenu | contacts, risques, justice, prison, sortie et reconstruction |
| Précarité | chômage, dettes, logement instable | survie quotidienne, aide, opportunités et reconstruction |
| Vie familiale | parent, aidant, conjoint, personne seule | liens, responsabilités, étapes et souvenirs |
| Vie discrète | retraité, passionné, bénévole, personne sans ambition de carrière | routines, communauté, loisirs et héritage personnel |
| Destin imprévisible | héritage, rencontre, révélation, opportunité rare | bifurcation plausible, compromis et conséquences |

Pour chaque famille et carrière, indiquer :
- présence actuelle dans le code ;
- profondeur réellement jouable ;
- activités et décisions disponibles ;
- PNJ récurrents ;
- arcs narratifs ;
- conséquences à long terme ;
- sorties et reconversions ;
- incohérences constatées ;
- tests existants et tests manquants ;
- priorité recommandée.

Ne pas noter une carrière comme complète uniquement parce qu'un nom ou quelques événements existent.

## 18.23 Tests de parcours supplémentaires obligatoires

Ajouter des parcours déterministes couvrant les cas suivants :

1. Vie ordinaire stable : études ou formation, emploi, couple, logement, famille, loisirs et retraite.
2. Vie ordinaire avec changement : emploi perdu, formation, nouvel emploi, déménagement et nouvelle relation.
3. Vie modeste heureuse : peu d'argent, relations solides, activités, entraide et souvenirs.
4. Vie précaire : chômage, dettes, logement menacé, aide, reconstruction progressive.
5. Parcours illégal court : mauvaise décision, arrestation, jugement, conséquences et retour à la vie civile.
6. Parcours illégal long : réseau, rivalité, enquête, rupture, prison, sortie et réinsertion.
7. Parcours de police : formation, affectation, enquête, dilemme professionnel, évolution et retraite.
8. Parcours de justice : formation, premières affaires, décision difficile, réputation et progression.
9. Parcours militaire : formation, affectation, éloignement, retour et reconversion.
10. Parcours familial : naissance, éducation, conflits, réconciliation et transmission.
11. Destin imprévisible : opportunité inattendue, hésitation, acceptation ou refus, conséquences différées.
12. Vie de retraité : perte du rôle professionnel, nouveaux liens, loisirs, famille et héritage.
13. Vie sans carrière prestigieuse : le personnage refuse plusieurs opportunités de célébrité et construit une vie satisfaisante.
14. Vie multi-transition : salarié, indépendant, parent, élu local ou bénévole selon les choix.
15. Vie intergénérationnelle : décisions du parent, évolution autonome de l'enfant et transmission sélective.

Pour chaque parcours, vérifier les sauvegardes, l'âge, l'époque, les relations, les ressources, la cohérence des textes, les conséquences et la possibilité de poursuivre la vie.

## 18.24 Critères de réussite de l'ambition élargie

L'ambition sera réellement atteinte lorsque :
- les vies ordinaires sont aussi intéressantes à jouer que les vies prestigieuses, mais pour des raisons différentes ;
- les vies difficiles permettent de vivre une histoire nuancée et des reconstructions crédibles ;
- les parcours illégaux ont des relations, des arcs et des conséquences persistantes ;
- la justice et les services publics possèdent une identité propre ;
- le logement, le quartier et les activités quotidiennes créent de l'attachement ;
- les PNJ ont une existence qui ne se limite pas à réagir au joueur ;
- les opportunités rares peuvent changer une vie sans être distribuées à tous ;
- les carrières et les vies privées se croisent de façon cohérente ;
- les choix ont des conséquences visibles, parfois différées ;
- les joueurs peuvent construire une vie heureuse sans richesse ni célébrité ;
- une nouvelle partie permet de découvrir un autre ensemble de relations, de lieux, de problèmes et d'opportunités ;
- le jeu reste fluide, compréhensible, compatible avec les sauvegardes et techniquement maintenable.

---

# 19. Instruction finale de vision produit

Ne pas interpréter l'ambition « plus complet que les jeux disponibles » comme une course au nombre de fonctionnalités. DestinoLife ne gagnera pas en ajoutant simplement plus de boutons, de métiers, de textes ou de jauges.

Sa force doit venir de la **combinaison** de systèmes qui se répondent :
- un métier influence les horaires et les relations ;
- les relations influencent les opportunités ;
- les opportunités influencent la carrière ;
- la carrière influence le logement et les finances ;
- les finances influencent les choix familiaux ;
- les choix familiaux influencent les objectifs ;
- les actes influencent la réputation et les institutions ;
- les événements du monde modifient les possibilités ;
- les personnages se souviennent ;
- l'album de vie raconte ce qui a réellement changé.

C'est cette combinaison qui doit donner une sensation de liberté et de profondeur proche d'un RPG et d'un jeu de rôle social, tout en conservant la lisibilité et la rapidité d'un simulateur de vie.

**Le joueur doit pouvoir commencer comme presque n'importe qui, vivre une existence ordinaire ou exceptionnelle, changer de voie, échouer, recommencer, aimer, perdre, réussir, se reconstruire et laisser une trace.**

La question directrice de chaque décision produit doit devenir :

> « Est-ce que cette nouveauté permet au joueur de vivre une histoire plus personnelle, plus cohérente, plus libre ou plus mémorable — et est-ce qu'elle enrichit les systèmes existants plutôt que de les encombrer ? »

Si la réponse est non, la fonctionnalité ne doit pas être prioritaire, même si elle semble spectaculaire.


---

# 20. Cohérence biographique, transitions de vie et carrières à accès progressif

Cette section est une règle de conception prioritaire. La richesse de DestinoLife ne doit jamais se faire au détriment de la cohérence. Le joueur doit avoir une grande liberté, mais le jeu doit respecter le temps, l'âge, les compétences, les responsabilités, les engagements et les conséquences de son personnage.

**Le joueur ne doit pas pouvoir devenir mère ou père, puis footballeur professionnel du jour au lendemain, changer de métier sans explication, ou accéder à une profession réglementée sans formation ni recrutement.** Une vie peut changer radicalement, mais elle doit raconter comment et pourquoi ce changement s'est produit.

## 20.1 Un personnage possède une biographie continue

La simulation doit conserver une chronologie fiable des étapes majeures :
- naissance, enfance, adolescence et âge adulte ;
- études, formations, diplômes et apprentissages ;
- expériences professionnelles et périodes de chômage ;
- relations, unions, séparations et parentalité ;
- déménagements et changements de milieu ;
- engagements, responsabilités et obligations ;
- événements marquants, blessures, condamnations et autres conséquences ;
- changements de carrière, reconversions et retraites.

Les événements doivent se référer à cette biographie. Un personnage ne peut pas avoir deux situations incompatibles au même moment sans explication explicite.

### Données de cohérence à vérifier

Avant de proposer une action, une carrière ou un événement, vérifier selon le besoin :
- âge et période historique ;
- situation familiale et responsabilités parentales ;
- emploi actuel, statut professionnel et disponibilité ;
- études, diplômes, formations et expérience ;
- compétences et aptitude requises ;
- lieu de résidence et mobilité possible ;
- santé, forme et contraintes pertinentes ;
- casier, obligations judiciaires ou administratives ;
- relations, engagements et promesses en cours ;
- ressources financières et contraintes matérielles ;
- événements et décisions antérieurs.

Ne pas créer une énorme quantité de variables redondantes. Réutiliser les données existantes et ne compléter que les informations réellement absentes.

## 20.2 Les transitions de carrière doivent être crédibles

Une carrière ne doit pas apparaître comme un simple choix instantané dans une liste. Les changements doivent être expliqués par un chemin plausible.

Exemples :
- un employé peut devenir policier après avoir candidaté, satisfait les critères, suivi la formation et été recruté ;
- un joueur amateur peut tenter des détections, intégrer un club, progresser et éventuellement signer professionnel ;
- un parent salarié peut reprendre des études, mais doit gérer le temps, les frais et la garde des enfants ;
- un militaire peut se reconvertir dans la sécurité, l'administration ou un autre secteur après sa formation et son expérience ;
- un délinquant peut quitter son milieu, mais les contacts, le casier et la réputation peuvent compliquer sa réinsertion ;
- un entrepreneur peut redevenir salarié après une faillite, une vente ou un choix personnel ;
- un sportif retraité peut devenir entraîneur après une formation ou une expérience pertinente.

### États de transition

Utiliser des étapes explicites quand elles sont utiles :
1. intérêt ou découverte d'une voie ;
2. recherche d'information et conditions d'accès ;
3. candidature, sélection ou préparation ;
4. formation, stage, apprentissage ou période probatoire ;
5. admission, recrutement ou prise de poste ;
6. progression, spécialisation ou responsabilités ;
7. sortie, démission, licenciement, retraite ou reconversion.

Toutes les carrières ne nécessitent pas les sept étapes. L'objectif est de respecter les étapes qui ont un sens réel pour la profession.

## 20.3 La parentalité est une responsabilité persistante

Devenir parent ne doit pas être un événement isolé qui disparaît au prochain passage d'âge. La parentalité change durablement la disponibilité, les priorités, les finances, les relations et les décisions du personnage.

À prendre en compte :
- grossesse et naissance selon le contexte et les personnages concernés ;
- âge et besoins des enfants ;
- garde, résidence et organisation familiale ;
- temps consacré aux enfants ;
- école, santé, activités et événements importants ;
- soutien du partenaire, de la famille ou d'autres proches ;
- séparation, coparentalité et éventuels conflits ;
- obligations financières et responsabilités légales selon l'époque ;
- évolution de l'autonomie des enfants en grandissant.

Le jeu ne doit pas supposer que la mère assume automatiquement toute la charge parentale, ni que le père est absent. Les responsabilités doivent dépendre de la situation, des choix, des relations et des circonstances.

### Compatibilité avec la carrière

Être parent n'interdit pas de devenir sportif, policier, entrepreneur, artiste ou responsable politique. En revanche, la vie familiale doit être prise en compte :
- entraînements, déplacements, gardes et temps familial peuvent entrer en conflit ;
- une formation peut nécessiter un arrangement familial ;
- une mutation ou une tournée peut affecter le couple et les enfants ;
- une promotion peut améliorer les finances mais réduire le temps disponible ;
- une séparation peut modifier le logement et les obligations ;
- le soutien d'un proche peut rendre une opportunité possible.

La parentalité doit créer des arbitrages et des histoires, pas une interdiction générale de carrière.

## 20.4 Disponibilité, calendrier et charge de vie

Éviter qu'un personnage puisse tout faire pendant la même période. Les actions importantes doivent tenir compte du temps disponible.

Exemples :
- une formation à temps plein limite les possibilités d'emploi à temps plein ;
- un footballeur professionnel a des entraînements, matchs, soins et déplacements ;
- un policier a des horaires, services et repos ;
- un parent avec de jeunes enfants doit organiser leur garde ;
- un entrepreneur doit arbitrer entre entreprise, famille et santé ;
- un étudiant salarié doit gérer études, travail et repos.

Ne pas simuler chaque heure si le jeu fonctionne par année ou par périodes. Utiliser des contraintes simples : disponibilité, charge, obligations et arbitrages. Le joueur doit comprendre pourquoi une action est indisponible et quelles alternatives existent.

## 20.5 Des métiers qui se découvrent et se débloquent en cours de vie

Certaines carrières ne doivent pas être visibles comme des choix immédiats à la création. Elles doivent être découvertes naturellement au fil de la vie, par les études, les rencontres, les expériences, les candidatures, les concours, les formations ou les événements.

C'est particulièrement important pour la police, l'enquête, la justice, les secours et les métiers spécialisés. Le joueur doit pouvoir commencer une vie ordinaire, puis découvrir qu'il peut candidater à ces professions.

Le déblocage doit représenter une possibilité crédible, jamais une récompense arbitraire. Une offre peut être proposée par un PNJ, une annonce, une institution, une formation ou un événement, mais le joueur doit toujours comprendre les conditions d'accès.

### Découverte et accès

Exemples de portes d'entrée :
- annonce de recrutement ou concours ;
- conseiller d'orientation ou enseignant ;
- ami ou membre de la famille qui travaille dans le secteur ;
- stage ou formation découverte ;
- expérience bénévole ou associative ;
- candidature spontanée ;
- recommandation professionnelle ;
- réussite dans une activité pertinente ;
- événement qui révèle un intérêt ou une aptitude.

Ne pas verrouiller artificiellement une carrière derrière un événement aléatoire unique. Le joueur doit pouvoir rechercher lui-même les possibilités lorsqu'il remplit les conditions.

## 20.6 Univers police et enquête : une carrière réellement jouable

La police doit être un univers professionnel complet, accessible par un parcours de recrutement et de formation. Il ne suffit pas d'afficher « policier » dans la liste des métiers.

### Entrer dans la police

Selon le pays et l'époque simulés, le parcours peut comprendre :
- découvrir les métiers de police ;
- consulter les conditions et les voies de recrutement ;
- choisir une voie adaptée au niveau d'études et au profil ;
- préparer et passer une sélection ou un concours fictif adapté ;
- réussir les étapes de recrutement ;
- suivre une formation ;
- effectuer une période probatoire ou une première affectation ;
- être intégré à une équipe avec un supérieur et des collègues récurrents.

Les exigences exactes doivent dépendre du cadre historique et géographique du jeu. Ne pas inventer une règle universelle applicable à toutes les époques ou tous les pays. Si DestinoLife ne modélise pas précisément une juridiction, rester volontairement générique.

### Première affectation et quotidien professionnel

Le joueur doit découvrir progressivement :
- son commissariat ou service ;
- son chef et ses collègues ;
- les horaires et les rotations ;
- les briefings et comptes rendus ;
- les patrouilles et missions de terrain ;
- les interactions avec les habitants ;
- les appels et signalements ;
- les dossiers en cours ;
- les procédures et obligations professionnelles ;
- les formations et évaluations ;
- les possibilités de spécialisation.

Le joueur doit pouvoir connaître ses collègues, développer des relations de confiance, être apprécié ou critiqué par son équipe et construire une réputation professionnelle.

### Enquêter sur le terrain

L'enquête doit être une activité jouable, pas uniquement un événement raconté en deux lignes.

Créer des affaires fictives structurées en étapes narratives :
1. **Signalement ou découverte** : une affaire est portée à l'attention du service.
2. **Briefing** : le supérieur présente le contexte et répartit les rôles.
3. **Terrain** : rencontrer des personnes, recueillir des témoignages et observer des éléments de contexte.
4. **Analyse** : comparer les déclarations, identifier les contradictions et relier les informations.
5. **Pistes** : décider quelle piste mérite d'être approfondie.
6. **Coordination** : travailler avec des collègues ou un autre service.
7. **Décision** : présenter les éléments au supérieur ou à l'autorité compétente.
8. **Résultat** : affaire résolue, non résolue, classée, réorientée ou poursuivie.
9. **Conséquences** : réactions des victimes, témoins, collègues, hiérarchie et public.

Les enquêtes doivent demander de réfléchir : informations incomplètes, témoignages contradictoires, fausses pistes, erreurs possibles, pression du temps et choix éthiques. Le joueur ne doit pas toujours recevoir la bonne réponse immédiatement.

Les affaires peuvent varier : disparition fictive, vol, fraude, violences, corruption, trafic fictif, escroquerie ou affaire interne. Elles doivent être traitées à un niveau narratif et non fournir des instructions pratiques pour commettre un crime, contourner une enquête ou utiliser des techniques policières réelles dangereuses.

### Être reconnu par sa hiérarchie

Le supérieur doit être un PNJ persistant, avec sa personnalité, ses attentes, ses souvenirs et son propre jugement.

Il peut :
- féliciter le joueur après une enquête bien menée ;
- lui confier une affaire plus importante ;
- le recommander pour une formation ;
- lui proposer une spécialisation ;
- lui donner davantage de responsabilités ;
- le défendre lorsqu'une critique est injuste ;
- le recadrer après une erreur ;
- lui demander des explications sur une décision ;
- lui retirer sa confiance après plusieurs manquements ;
- proposer une promotion quand les conditions sont réunies.

Les félicitations doivent être liées à des actions réelles : qualité du travail, rigueur, coopération, respect des procédures, capacité d'analyse, relation avec les citoyens et résultats. Ne pas donner automatiquement une promotion après une seule affaire.

### Progression et spécialisations

Selon les systèmes et le contexte, permettre des évolutions telles que :
- patrouille et service de proximité ;
- enquête judiciaire ;
- investigation financière ;
- police scientifique représentée de manière abstraite ;
- protection et sécurité institutionnelle ;
- commandement et encadrement ;
- formation et mentorat ;
- inspection ou contrôle interne.

Chaque spécialisation doit avoir ses conditions, ses activités, ses personnages et ses dilemmes. Ne pas donner accès à toutes les spécialisations dès le recrutement.

### Vie personnelle d'un policier

La carrière doit interagir avec :
- horaires irréguliers et fatigue ;
- relations avec collègues ;
- exposition à des situations difficiles ;
- famille et enfants ;
- réputation dans le quartier ;
- réactions du public ;
- pression de la hiérarchie ;
- choix éthiques ;
- erreurs et procédures disciplinaires ;
- mobilité et changements d'affectation.

Le joueur doit pouvoir être un policier apprécié localement, un enquêteur respecté, un agent médiocre, un supérieur exigeant ou une personne qui quitte le métier. Aucune trajectoire ne doit être imposée.

## 20.7 Corruption et policier ripou : une branche à conséquences fortes

Le joueur peut être confronté à des tentations et à des actes de corruption. Cette possibilité doit faire partie de la simulation morale et institutionnelle, sans devenir un guide pratique de corruption ou de dissimulation.

Exemples de situations narratives :
- un collègue propose de fermer les yeux sur une faute ;
- un proche impliqué dans une affaire demande un traitement de faveur ;
- un contact tente d'acheter une information ;
- un supérieur exerce une pression contraire à l'éthique ;
- le joueur découvre une pratique douteuse dans son service ;
- un collègue lui demande de mentir dans un compte rendu ;
- une personne tente de le faire chanter ;
- le joueur doit choisir entre signaler une faute ou protéger un collègue.

### Plusieurs trajectoires possibles

- refuser et signaler ;
- refuser sans signaler, avec un dilemme persistant ;
- accepter une faute isolée et tenter de s'en sortir ;
- s'enfoncer dans des pratiques corrompues ;
- être manipulé ou victime d'un chantage ;
- dénoncer un système interne ;
- devenir lanceur d'alerte ;
- faire l'objet d'une enquête interne ;
- être suspendu, révoqué ou poursuivi ;
- reconnaître ses actes et tenter de se reconstruire.

### Conséquences et mémoire

Les actes peuvent affecter :
- confiance du supérieur ;
- confiance des collègues ;
- réputation professionnelle et publique ;
- relation avec les citoyens ;
- intégrité de l'enquête ;
- carrière et possibilités de promotion ;
- risques disciplinaires et judiciaires ;
- relations familiales ;
- culpabilité, peur et stress représentés avec nuance ;
- confiance des institutions.

Les systèmes de corruption doivent distinguer soupçon, preuve, enquête, procédure et décision. Une accusation ne doit pas automatiquement signifier culpabilité. Les conséquences doivent dépendre des faits simulés, des preuves et des décisions institutionnelles.

Un policier corrompu ne doit pas être automatiquement puissant ou riche. Cette voie peut conduire à l'isolement, à la manipulation, à la perte de carrière, à une condamnation ou à une tentative de réparation. La voie intègre doit offrir des opportunités et des histoires aussi intéressantes.

## 20.8 Les collègues, le chef et la vie du service

Créer un petit noyau de PNJ professionnels récurrents plutôt qu'une foule anonyme :
- supérieur direct ;
- collègue expérimenté qui peut devenir mentor ;
- collègue rival ;
- partenaire de terrain ;
- nouveau collègue à former ;
- personnel administratif ;
- responsable d'un autre service ;
- interlocuteur institutionnel.

Ces personnages doivent avoir leurs propres parcours. Un collègue peut être promu, muté, tomber en disgrâce, quitter le service, être blessé dans un événement fictif, prendre sa retraite ou devenir un ami proche.

Des scènes de vie professionnelle doivent exister :
- briefing ;
- pause et discussions ;
- débriefing d'une affaire ;
- évaluation annuelle ;
- formation ;
- désaccord entre collègues ;
- célébration d'une réussite ;
- soutien après une affaire difficile ;
- changement de chef ;
- mutation ou départ d'un collègue.

Le service doit donner l'impression d'être une équipe, avec une culture, des habitudes et une mémoire.

## 20.9 Autres carrières à accès progressif

Appliquer le même principe aux autres professions qui nécessitent une sélection ou une formation :
- pompier et secours ;
- magistrat, avocat et métiers de justice ;
- armée et spécialités ;
- santé et métiers paramédicaux ;
- enseignement ;
- métiers techniques réglementés ;
- recherche et enseignement supérieur ;
- métiers de l'aviation et des transports ;
- sport professionnel ;
- métiers artistiques avec auditions et contrats ;
- politique avec engagement, élection ou nomination.

Le joueur doit découvrir ces voies par des annonces, des rencontres, des formations et des opportunités. Il ne doit pas être obligé de les choisir au début de la vie.

## 20.10 Contrôle de cohérence avant chaque événement et chaque action

Mettre en place ou renforcer un validateur central de cohérence. Il doit vérifier les préconditions d'un événement et éviter les contradictions.

Exemples de contrôles :
- un événement de jeune parent doit vérifier qu'un enfant existe et son âge ;
- une activité scolaire doit vérifier l'âge et le statut d'études ;
- un événement de carrière doit vérifier l'emploi actuel et le niveau professionnel ;
- une enquête doit vérifier que le personnage travaille dans le service concerné et qu'il est affecté à l'affaire ;
- une promotion doit vérifier les conditions et l'ancienneté pertinentes ;
- une reconversion doit expliquer la sortie de l'ancien poste ;
- une activité sportive professionnelle doit vérifier le contrat et le statut sportif ;
- un événement de grossesse ou de naissance doit respecter les personnages et la chronologie ;
- un événement historique doit respecter l'année ;
- une interaction avec un PNJ doit vérifier qu'il est vivant, accessible et que la relation est cohérente.

Le validateur doit aussi gérer les exceptions narratives explicitement définies. Une intrigue peut justifier une situation inhabituelle, mais cette exception doit être déclarée et testée plutôt que laissée comme une contradiction.

## 20.11 Une transition doit être racontée

Lorsqu'un changement majeur survient, ne pas simplement remplacer une valeur dans la fiche.

Montrer les étapes pertinentes :
- pourquoi le personnage envisage ce changement ;
- ce qu'il doit préparer ;
- qui l'encourage ou s'y oppose ;
- ce qu'il risque de perdre ;
- comment il quitte ou adapte son ancienne situation ;
- ce qui change dans son quotidien ;
- comment ses proches réagissent ;
- ce qui se passe après la prise de poste.

Exemple : un parent qui souhaite devenir policier doit pouvoir découvrir le recrutement, préparer sa candidature, organiser la garde de ses enfants, suivre la formation, être affecté à un service, rencontrer son équipe et apprendre progressivement son métier. Sa parentalité reste présente pendant tout ce parcours.

## 20.12 Tests de cohérence et parcours professionnels

Ajouter des tests automatisés et des simulations couvrant au minimum :

1. Parent avec enfant en bas âge qui reprend une formation : contraintes de disponibilité et organisation familiale cohérentes.
2. Parent isolé qui change de métier : garde, budget, logement et emploi cohérents.
3. Employé qui découvre la police : information, candidature, sélection, formation, recrutement et première affectation.
4. Policier débutant : équipe, supérieur, briefing, première mission et évaluation.
5. Policier enquêteur : affaire à étapes, témoignages contradictoires, pistes, rapport et résultat.
6. Policier performant : félicitations du chef, confiance accrue, recommandation et opportunité de spécialisation.
7. Policier qui commet une faute : enquête interne, procédure et conséquences proportionnées.
8. Policier corrompu : tentation, décision, soupçon, preuve éventuelle et conséquences sans raccourci automatique.
9. Policier lanceur d'alerte : signalement, pression, protection éventuelle et conséquences professionnelles.
10. Policier qui quitte le service : transition vers une autre carrière et effets de l'expérience acquise.
11. Sportif amateur devenu professionnel : détection, entraînement, contrat et changement de rythme.
12. Entrepreneur qui redevient salarié : vente ou fermeture de l'activité et retour progressif à l'emploi.
13. Personnage qui devient parent pendant une carrière exigeante : arbitrages et relations persistantes.
14. Personnage qui refuse une opportunité : la vie continue sans événement forcé de remplacement.
15. Personnage âgé qui se reconvertit : formation et possibilités adaptées à l'âge et au contexte.

Pour chaque test, vérifier l'ordre chronologique, l'âge, les statuts, les relations, les obligations, les conditions d'accès, les sauvegardes et les textes affichés.

## 20.13 Règles de réalisation pour Claude Code

Avant toute implémentation :
- auditer les données de carrière, les événements, les préconditions, les PNJ, les relations, les histoires, les sauvegardes et les interfaces existantes ;
- vérifier si une partie des parcours police/enquête/corruption existe déjà ;
- identifier les fonctions réutilisables et les lacunes réelles ;
- ne pas créer un second système de carrière, d'enquête ou de relations si un moteur existant peut être étendu ;
- proposer un plan de modifications limité et testable ;
- préserver la compatibilité des sauvegardes.

Pendant l'implémentation :
- procéder par lots cohérents ;
- utiliser des données explicites pour les préconditions ;
- séparer les règles de simulation des textes et de l'affichage ;
- éviter les événements qui se déclenchent sans vérifier la biographie ;
- créer des PNJ persistants pour les rôles importants ;
- garder les affaires policières fictives et non opérationnelles ;
- faire en sorte que les actions du joueur influencent réellement les résultats.

Avant de déclarer un lot terminé :
- exécuter les tests automatisés et simulations existants ;
- ajouter les tests de cohérence correspondants ;
- tester plusieurs âges, époques et situations familiales ;
- vérifier l'absence de régression dans les carrières existantes ;
- vérifier les anciennes sauvegardes ;
- fournir des exemples de parcours joués et des preuves de fonctionnement dans l'interface.

**Règle finale : la liberté de DestinoLife doit être celle d'une vie crédible. Le joueur peut devenir presque n'importe qui, mais il doit vivre le chemin qui l'y conduit.**
