# DESTINOLIFE — Roadmap globale post-v1.4

Vision produit, expérience joueur, gameplay, intrigues et développement.

**Statut :** document de vision et de planification (fourni par l'équipe le 16 décembre 2026). Ce n'est pas une autorisation de tout implémenter d'un coup : chaque phase commence par un audit. L'audit de la V1.5 est dans [`AUDIT_V1.5.md`](AUDIT_V1.5.md).
**Version de référence :** v1.4.
**Priorité :** repenser la découverte, renforcer l'immersion, créer des destins mémorables.

---

## 1. Vision globale

### 1.1. La promesse

**Une vie. Mille destins. Aucun chemin sans conséquences.**

DestinoLife ne doit pas être perçu seulement comme un simulateur avec beaucoup de métiers et d'événements : chaque partie doit pouvoir construire une existence totalement différente (président, footballeur, entrepreneur milliardaire, rappeur ou superstar, acteur, investisseur, personnalité influente, criminel, parent et héritier d'une dynastie, personne ordinaire heureuse).

Chaque ambition a deux faces : **le rêve** (ce qu'on peut accomplir) et **la pression** (difficultés, tentations, responsabilités, risques).

- Devenez président, mais ne laissez pas le pouvoir vous transformer en dictateur.
- Devenez une légende du football, mais contrôlez-vous en dehors du terrain.
- Bâtissez un empire, mais attention aux affaires qui peuvent vous détruire.
- Devenez une superstar, mais votre entourage peut devenir votre pire ennemi.
- Devenez riche, mais ne perdez pas tout en voulant toujours plus.
- Construisez une famille, mais attention à l'héritage que vous laisserez.

### 1.2. Le problème central

Le jeu a déjà beaucoup de possibilités, mais un nouveau joueur ne les voit pas. Les vrais enjeux : découverte des systèmes, présentation des possibilités avant la création, différenciation des trajectoires, variété ressentie au fil des années, interactions entre systèmes, mémorabilité des histoires, envie de recommencer.

**Ne pas résoudre un problème de découverte en ajoutant des menus, des tutoriels, des popups ou des événements.** Le tutoriel actuel est conservé ; le travail porte sur la présentation des possibilités et leur découverte en contexte.

## 2. État initial et principes techniques

Toujours vérifier le dépôt réel avant de se fier à ce document. Éléments connus de la v1.4 : 32 métiers, actions par métier, entreprises et économie, réputation publique et professionnelle, politique et pouvoir, PNJ autonomes, relations et dynasties, événements et scénarios, histoires qui se prolongent, célébrité et sponsors, époques, téléphone, création et personnalisation du personnage. 836 événements annoncés (à revérifier).

### 2.1. Fondations à réutiliser

| Module | Rôle |
|---|---|
| `src/ui/guide.js` | Tutoriel existant |
| `src/data/unlocks.js` | Déblocage progressif |
| `src/engine/epoque.js`, `src/data/epoques.js` | Époques et disponibilité |
| `src/data/careers.js` | Carrières |
| `src/engine/fame.js` | Célébrité et réputation |
| `src/engine/stories.js` | Histoires persistantes |
| `src/engine/npc.js` | PNJ et relations |
| `src/engine/skills.js` | Compétences |
| `src/engine/economy.js` | Économie |
| `src/engine/flow.js` | Déroulement des années |
| `src/engine/random.js` | Génération |
| `src/data/events.js` et associés | Événements |
| `src/ui/apps.js` | Téléphone |

### 2.2. Règles d'architecture

Pas de second système de réputation ni de second moteur d'histoires ; pas de conditions d'âge et d'époque dupliquées ; réutiliser les déblocages ; centraliser les conditions de disponibilité ; pas de modifications dispersées sans architecture ; sauvegardes préservées et anciennes parties compatibles ; audits automatisés conservés ; ne jamais annoncer comme jouable ce qui n'existe pas.

## 3. V1.5 — Destiny Experience (priorité absolue)

**Objectif :** faire comprendre immédiatement la richesse du jeu et donner envie de commencer une vie (menu principal, présentation des destins, création, découverte progressive).

### 3.1. Menu principal : une vitrine des destins

Concept : **DESTINOLIFE — Jusqu'où irez-vous ?** Chaque réussite cache des sacrifices ; chaque décision peut changer votre histoire.

Cartes de destin (rêve + pression + mots-clés) :

- **Devenez président** — mais ne laissez pas le pouvoir vous transformer en dictateur. Élections, institutions, popularité, alliances, corruption, scandales.
- **Devenez une légende du football** — mais contrôlez-vous en dehors du terrain. Entraînement, clubs, transferts, sponsors, soirées, réputation.
- **Bâtissez votre empire** — mais attention aux affaires qui peuvent vous détruire. Entreprises, investissements, associés, dettes, fraude, justice.
- **Devenez une superstar** — mais votre entourage peut devenir votre pire ennemi. Musique, célébrité, rivalités, sponsors, scandales.
- **Devenez intouchable** — mais personne ne reste au sommet éternellement. Influence, pouvoir, argent, secrets, rivalités.

Attendu : cartes visuellement fortes, textes courts, illustrations dans la DA, opportunités **et** risques, transitions fluides, « Nouvelle vie » toujours accessible, découvrir un destin sans le choisir. Pas de catalogue interminable.

Époques : un personnage né en 1950 ne voit pas les possibilités de 2025 (1950 : politique traditionnelle, presse, radio, industrie ; 1980 : football pro, télévision, grandes entreprises ; 2000 : Internet, médias numériques ; aujourd'hui : réseaux sociaux, influence, technologies). Les possibilités futures peuvent être évoquées sans être présentées comme accessibles.

### 3.2. Création : identité avant apparence

Ordre : 1. identité, 2. personnalité, 3. époque et contexte de naissance, 4. apparence.

### 3.3. Découverte contextuelle

Tutoriel conservé. En complément : suggestions et opportunités adaptées à la situation, événements qui introduisent naturellement un système, mise en avant de ce qui n'a jamais été essayé, possibilités professionnelles au bon moment, conseils discrets dans les écrans existants.

Exemple (adolescent doué au football) : tournoi scolaire → recruteur → essai → agent → club → contrat professionnel.

Toute suggestion tient compte de l'âge, l'époque, les déblocages, la carrière, l'argent, les compétences, les relations et les événements passés. Jamais de possibilité impossible dans la situation actuelle.

### 3.4. Années contemporaines plus riches

Études et orientation, premiers emplois, réseaux sociaux, sorties, vie amoureuse, projets d'entreprise, premières opportunités sportives, premiers contacts professionnels, pressions financières, réputation numérique, amis et collègues. Pas une multiplication d'événements indépendants : chaque année doit offrir plus de progression, de changement et de conséquences.

### Critères de validation V1.5

Variété des destins comprise dès le menu ; création centrée sur l'identité ; tutoriel intact ; découverte non intrusive ; tout proposé au bon âge et à la bonne époque ; années contemporaines plus variées ; interface pas plus lourde.

## 4. V1.6 — Dark Side & Life Stories

**Objectif :** dimension dramatique des trajectoires. On peut réussir honnêtement, prendre des risques, accepter des compromis ou basculer. Le crime n'est pas un menu isolé : il touche la politique, les entreprises, la célébrité, le sport et les relations.

- **Politique** (président sans devenir dictateur) : financement d'un industriel, faveur d'un allié, journaliste, opposant, crise nationale, proche qui pousse à garder le pouvoir, réforme contre les alliés, manifestations, conseiller qui contourne les institutions. Dérive autoritaire graduée (démocratique → autoritaire → concentration → dictature) selon soutien populaire, confiance institutionnelle, influence, opposition, libertés, pression des alliés, soupçons de corruption. Conséquences sur plusieurs années : réélection, perte du parlement, manifestations, départ d'alliés, enquêtes, crise institutionnelle, sanctions, héritage.
- **Football** (gloire et excès) : soirée avant un match, coéquipier excessif, vidéo compromettante, sponsor qui menace, agent, blessure aggravée, conflit avec l'entraîneur, rivalité, supporters, discipline. Choix : refuser, participer, protéger son image, changer d'entourage, s'excuser, se concentrer, faire une pause. Deux joueurs de même talent doivent vivre des carrières radicalement différentes.
- **Entreprise** (empire ou ruine) : opération douteuse d'un associé, débauchage, audit, investisseur exigeant, surendettement, fonds douteux, enquête financière, lanceur d'alerte, prise de contrôle. Blanchiment et fraude = intrigues à conséquences, pas des boutons à argent.
- **Monde souterrain** (réseau, loyauté, trahison) : ancien ami influent, affaire risquée, vieille rivalité, trahison, affaire qui ressurgit, proche qui découvre une double vie, envie d'en sortir, ancien allié qui refuse.
- **Système central : intrigues persistantes** — approfondir Living Stories : personnages concernés, décisions, relations, secrets, promesses, dettes morales, conséquences, état de l'histoire. Exemple « Le prix de l'ambition » : 32 ans accepte une opération douteuse → 35 ans un proche remarque → 38 ans un journaliste enquête → 40 ans l'ancien associé parle → 42 ans assumer, se défendre, coopérer ou reconstruire.

Validation : une décision peut lancer une intrigue de plusieurs années ; les personnages se souviennent ; plusieurs systèmes touchés ; trajectoires honnêtes et sombres jouables ; âge et époque respectés ; pas de répétition mécanique.

## 5. V1.7 — Réputation, influence et image publique

Étendre la réputation existante : aimé du public mais détesté des collègues, respecté au travail mais controversé en privé, populaire mais soupçonné, inconnu du public mais influent dans son milieu, célèbre puis scandaleux. Effets par carrière (président : popularité, réélection ; footballeur : transferts, sponsors ; entrepreneur : investisseurs, financement ; rappeur : labels, concerts ; acteur : castings, récompenses ; criminel : respect, méfiance). Le scandale devient une intrigue (sponsor perdu, rupture, enquête, élection perdue, alliance brisée, rivalité, rédemption) avec des réponses (reconnaître, s'excuser, se défendre, se retirer, coopérer, reconstruire). Mémoire du monde : les PNJ se souviennent des grandes décisions.

## 6. V1.8 — Profondeur des carrières

Chaque grande carrière (politique, sport, entreprise, musique, cinéma) a ses événements exclusifs, choix, personnages récurrents, réussites et échecs propres, niveaux, consécration et plusieurs fins. Reconversions (footballeur → entraîneur, entrepreneur → politique, rappeur → producteur, acteur → réalisateur, sportif → investisseur) : la retraite n'est pas une fin de jeu.

## 7. V1.9 — Monde vivant et vie moderne

Actualité qui évolue sans le joueur (élections, compétitions, crises, tendances, scandales, nouveaux secteurs, technologies) et change les opportunités, sans rendre chaque année artificiellement spectaculaire. Vie quotidienne : famille, amis, collègues, loisirs, études, travail, argent, train de vie, réseaux sociaux, amour, santé et dépendances ; les activités produisent des histoires. Album de vie : réussites, échecs, relations, scandales, récompenses, entreprises, décisions politiques, héritage.

## 8. Marketing (en parallèle dès V1.5)

Communiquer par des histoires réellement jouables (« Il est devenu président à 42 ans… »). Formats courts à tester : destin impossible, descente aux enfers, vie parfaite, côté sombre, défi communautaire, histoire imprévisible, avant/après, une décision plusieurs conséquences. Étude documentée de Destiny Eleven (formats, créateurs, accroches, réactions, rythme, canaux), en séparant faits et hypothèses. Partage : défis hebdomadaires, album partageable, classements facultatifs, dans le respect de la vie privée.

## 9. V2 — Shared World (long terme, ne ralentit pas la V1)

Ville interactive 2D/3D ; multijoueur asynchrone (amis, rivaux, entreprises communes, investissements) ; mode famille ; économie partagée ; IA narrative facultative, jamais source de vérité (le moteur reste la vérité pour l'économie, les sanctions et les règles).

## 10. Ordre de développement

| Phase | Nom | Priorité |
|---|---|---|
| V1.5 | Destiny Experience | Critique |
| V1.6 | Dark Side & Life Stories | Haute |
| V1.7 | Reputation & Influence | Haute |
| V1.8 | Career Depth | Haute |
| V1.9 | Living World & Modern Life | Moyenne |
| V2 | Shared World | Long terme |

Ordre V1.5 : 1. audit du nouveau joueur ; 2. audit du menu ; 3. cartographie des systèmes et de leurs points d'entrée ; 4. cartes de destins ; 5. adaptation à l'époque ; 6. réorganisation de la création ; 7. découverte contextuelle ; 8. années contemporaines ; 9. tests utilisateurs ; 10. validation et régression. Ne pas tout coder en même temps.

## 11. Métriques de réussite

Découverte (destins consultés), engagement (systèmes essayés), diversité (parcours différents), rejouabilité, mémorabilité (histoires partagées), systèmes accessibles mais ignorés, répétition. Suivi local ou anonymisé.

## 12. Contraintes non négociables

1. Préserver la diversité des métiers et systèmes. 2. Ne rien supprimer pour simplifier. 3. Pas de deuxième tutoriel. 4. Pas de menus en plus. 5. Réutiliser les moteurs. 6. Respecter les âges. 7. Respecter les époques. 8. Respecter les déblocages. 9. Préserver les sauvegardes. 10. Préserver les performances. 11. Préserver les audits. 12. Tester les conséquences sur plusieurs années. 13. Pas d'événements génériques sans effet. 14. Pas de crime sans risque. 15. Les trajectoires honnêtes aussi intéressantes que les sombres.

## 13. Consignes de travail

Avant chaque phase : lire roadmap et changelog, inspecter le code, identifier l'existant et les lacunes, proposer une architecture minimale, lister les fichiers, les risques de régression, les critères d'acceptation, implémenter par petites étapes, lancer les audits, mettre à jour la doc. Classer chaque fonctionnalité : **déjà existante**, **existante mais sous-exploitée**, **à améliorer**, **nouvelle**, **vision V2**.

**DESTINOLIFE — Jusqu'où irez-vous ?**
