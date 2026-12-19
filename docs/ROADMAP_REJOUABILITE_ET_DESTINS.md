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
