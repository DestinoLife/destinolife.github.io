# Destino 2.0 : bible artistique

**Cozy Premium : Stylized Cinematic Life Simulation.** Semi-réaliste stylisé, chaleureux, coloré, élégant et rassurant. On doit avoir envie d'habiter ce monde et de s'attacher à ses habitants.

L'univers transmet : confort, chaleur humaine, modernité, attachement, envie d'explorer, sérénité, qualité, impression de vie réelle dans un monde agréable.

## 1. Planches d'inspiration (1er décembre 2026)

Six planches fournies par l'équipe. Ce sont des **inspirations**, pas des assets : on n'en récupère rien, on n'en reproduit ni personnage, ni lieu, ni logo, ni marque. Ce qu'on en retient :

| Planche | Ce qu'on retient |
|---|---|
| Personnages | Film d'animation : peau douce et lumineuse, yeux grands mais crédibles, sourcils très expressifs, gestes du quotidien (main sur la joue, clin d'œil). Semi-réaliste : vraie matière des vêtements (cuir, maille), cheveux en mèches. Éditeur cozy : avatar lisible, menus clairs sur fond de décor. |
| Ville et architecture | Villages européens : colombages, fontaine centrale, pots de fleurs partout, pavés, lanternes. Coin de rue français : café-brasserie, stores rayés, terrasses, vitrines, verdure aux balcons. Quartier ensoleillé : maisons colorées, parc avec fontaine, habitants qui se promènent, soleil bas. |
| Ambiances | Village « pâte à modeler » : formes rondes, nuages moelleux, collines douces, fenêtres éclairées. Rue sous la pluie la nuit : reflets chauds sur pavés mouillés. Rue enneigée : guirlandes, vitrines dorées, foule emmitouflée. |
| Relations | Discussion en terrasse : postures ouvertes, mains qui parlent, tasses, bulles d'intention. Câlin parent-enfant : yeux fermés, joues collées, émotion pure. Couple sur un banc : proximité, tête penchée. |
| Intérieurs | Pièce isométrique en coupe : bois clair, canapés arrondis orange, plantes, lumière de fenêtre. Chambre moderne : vert sauge et bois, textiles. Salon de luxe : lumières indirectes, matières nobles. |
| Interface et création | Éditeur de visage précis avec curseurs et aperçu grand format. Vue isométrique de rue avec contrôle du temps. Fiche personnage : portraits, ambitions, arbre familial, préférences. |

**Synthèse de la cible** : la lisibilité émotionnelle du film d'animation (yeux, sourcils, sourires, câlins) + les proportions crédibles d'un simulateur de vie moderne + des décors européens fleuris et habités + une lumière toujours chaude.

## 2. Palette

| Couleur | Hex | Usage |
|---|---|---|
| Crème | `#F4E6D4` | Surfaces douces du décor |
| Sable chaud | `#E7B590` | Architecture, bois |
| Terracotta | `#CD826C` | Façades |
| Vert sauge | `#A5BD9A` | Végétation, mobilier |
| Bleu ciel | `#9FBFD5` | Atmosphère |
| Ambre | `#F0B649` | Lumières, avertissements |

Interface et identité Destino, **communes à la 2D et à la 3D** (`:root` de `src/style.css`, variables `--q-*` de `src/3d/style-3d.css`) :

| Couleur | Hex | Usage |
|---|---|---|
| Fond | `#101A1C` | Fond, panneaux (`#17262A`) |
| Texte | `#F6ECDA` | Texte principal |
| Vermillon Destino | `#C8452A` | Identité de marque, boutons principaux, sélection |
| Corail | `#EE6C4D` | Accents, texte d'accent sur fond sombre |
| Sarcelle | `#5FA39B` | Accent secondaire, relations |

Règles (décision de Samy, 15 décembre 2026) : **pas de rose, de lavande ni de violet de marque, pas de mélange rose/orange/violet, pas de dégradé dans l'interface.** Les panneaux sont sombres et translucides, pas crème. Dans le monde, couleurs riches mais naturelles, jamais « jouet en plastique » ; chaque quartier garde sa teinte dominante. Un ciel de crépuscule peut rester rosé : c'est la lumière, pas la marque.

## 3. Personnages

- Proportions humaines légèrement stylisées : tête un peu plus grande que réelle (1/6,5 à 1/7 de la hauteur chez l'adulte), mains et pieds crédibles.
- Visages : yeux expressifs avec reflets, paupières, cils ; sourcils qui portent l'émotion ; nez et lèvres dessinés ; peau avec léger diffusé sous la surface (pas de plastique).
- Silhouettes distinctes de loin : coiffure, couleur dominante de la tenue, morphologie.
- Variété réelle : carnations, morphologies, âges, styles, sans stéréotype lié à l'argent ou au métier.
- Vêtements en vraies matières (maille, jean, cuir, coton), plis principaux modélisés.
- À bannir : primitives visibles, visages vides ou inquiétants (vallée de l'étrange), regards fixes, peau grise.

## 4. Environnements

- Échelle humaine, rues étroites et habitées, beaucoup de végétation (jardinières, glycines, arbres d'alignement).
- Matières : pavés, enduits teintés, bois, tuiles, ferronnerie, stores rayés, verre qui reflète.
- Chaque lieu raconte une vie : vélos, tasses en terrasse, linge, ardoises de menu, jouets dans un jardin.
- Formes légèrement arrondies et adoucies, jamais d'arêtes de cube parfaites.
- À bannir : bâtiments cubiques, sols plats sans texture, rues vides, répétitions visibles.

## 5. Lumière

| Moment | Intention |
|---|---|
| Matin | Lumière claire, ciel pastel, fraîcheur |
| Midi | Couleurs riches, ombres lisibles |
| Golden hour (moment signature) | Soleil bas et chaud, longues ombres, ombres légèrement bleutées |
| Crépuscule | Ciel violet et rosé, premières lumières |
| Nuit | Fenêtres dorées, halos de lanternes, scène lisible, jamais noire |

Règles : bloom discret, reflets maîtrisés, tone mapping ACES, étalonnage chaud dans les hautes lumières et froid dans les ombres.

## 6. Animation et émotion

- Toujours en mouvement léger : respiration, regard, transferts de poids.
- Les émotions se lisent d'abord sur le visage (sourcils, bouche, paupières), ensuite sur la posture.
- Interactions sociales synchronisées : regards croisés, distance juste, contact crédible.

## 7. Interface

- Panneaux sombres légèrement translucides (comme la 2D), coins arrondis généreux, ombres fines, accent vermillon, aucun dégradé ; typographies Sora (titres) et Inter (texte).
- Le monde 3D reste au premier plan ; l'interface est contextuelle.
- Animations courtes et douces (transform et opacity uniquement), réduites si l'utilisateur le demande.
- À bannir : empilement de cartes, badges et effets de verre, interfaces génériques.

## 8. État actuel face à la cible (v0.13.1)

| Domaine | Niveau actuel | Écart principal |
|---|---|---|
| Lumière et ciel | Bon | Pas d'IBL/HDRI ; nuages absents |
| Environnement | Correct | Formes simples, peu de détails de vie, un seul petit quartier |
| Personnages | **Insuffisant** | Corps générés par le code : silhouettes propres mais visages simples, pas de matière, pas de doigts, cheveux en volumes pleins |
| Animation | Correct pour une base | Procédurale ; pas de vraies animations capturées, glissement des pieds possible |
| Interface | Bonne base | Couleurs de la 2D appliquées (15 décembre 2026) ; manque accessibilité réglable, audio |

Le premier chantier artistique est donc logiquement **V2.1 Character Studio**.
