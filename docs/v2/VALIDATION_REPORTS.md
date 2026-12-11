# Destino 2.0 : rapports de validation

Chaque chantier ajoute un rapport : ce qui a été testé, comment, avec quel résultat, et ce qui reste. Pas de note sans inspection réelle.

---

## V2.1.7 Optimisation (11 décembre 2026)

Objectif : rendre les personnages modélisés assez légers pour les joueurs (appels de dessin, poids, mémoire), sans perte visible.

Méthode :
1. Inventaire (`node scripts/inspecter-glb.mjs`) : 91 fichiers, 53,9 Mo, dont 13 Mo de textures. Chaque corps a 7 à 10 matériaux (un appel de dessin chacun, et autant pour les ombres). La géométrie pèse environ 2,4 Mo par corps, surtout à cause de ses 12 à 13 cibles de forme.
2. Les sources Blender restent dans `assets/personnages/` (non servies). `node tools/optimiser-personnages.mjs` produit les versions du jeu dans `public/3d/personnages/`, et `variantes.sh` le lance à la fin.
3. Peau, bouche et vêtements sont fusionnés en un seul maillage « corps ». Ses textures forment un atlas de 2048 px, et un atlas de normales de 1024 px quand le vêtement en a. Chaque sommet garde son numéro de couche (`uv2.x = k/7`). Le plugin `characters/teintes.js` teint chaque couche dans le shader PBR (peau, haut, bas, chemise, cravate, chaussures) et rend la lumière propre de la peau. Cils et sourcils sont fusionnés en « poils » (alpha test, atlas 1024 × 512). Les yeux restent à part, en texture de 512 px.
4. La géométrie est compressée en meshopt (`EXT_meshopt_compression`) et quantifiée : normales, UV, poids, et cibles de forme en int16. Les positions restent en float32, car quantifiées elles changeraient l'échelle du squelette de chaque fichier, alors que coiffures et barbes s'attachent au squelette du corps. Le décodeur est servi avec le jeu (`public/3d/decodeurs/meshopt_decoder.js`, copié depuis `meshoptimizer`), jamais pris sur le CDN de Babylon.
5. Les yeux, les cils, les sourcils, la bouche et les barbes de 3 jours ne portent plus d'ombre. Au-delà de 18 m, les yeux, les cils et les sourcils sont masqués (avec une marge de 1 m pour éviter le clignotement).

Mesures (`node scripts/mesure-gpu.mjs`, PC portable Intel intégré, 1920 × 1080, Edge avec accélération matérielle, qualité moyenne, 11 personnages modélisés `?perso3d=mpfb`) :

| | Rue, golden hour | Parc, nuit | Intérieur, soir |
|---|---|---|---|
| Personnages procéduraux (référence) | 145 appels · 60 i/s · ×0,85 | 132 · 60 i/s · ×0,80 | 126 · 66 i/s · ×0,76 |
| Modèles **avant** optimisation | 229 appels · 41 i/s · ×0,64 | 205 · 52 i/s · ×0,60 | 196 · 38 i/s · ×0,60 |
| Modèles **après** optimisation | 164 appels · 51 i/s · ×0,71 | 152 · 66 i/s · ×0,71 | 149 · 65 i/s · ×0,64 |

(×… = résolution interne choisie par la qualité adaptative.) Les 11 personnages modélisés coûtaient 64 à 84 appels de plus que les procéduraux ; ils n'en coûtent plus que 19 à 23. En qualité basse (8 personnages) : 145 à 160 appels et 58 à 64 i/s, contre 123 à 142 appels en procédural.

| Contrôle | Résultat |
|---|---|
| Poids des personnages | 53,9 → 26,1 Mo (corps habillé : 1,0 à 1,9 Mo → 0,5 à 0,8 Mo ; coiffures : −30 à −60 %) |
| Matériaux par corps | 7 à 10 → 3 (budget : 6) |
| Galerie des vêtements, 36 tenues, couleurs relues dans le shader | 36/36, 0 échec de chargement, 0 erreur |
| Galerie des âges (contrôle renforcé : clé de vieillesse sur au moins 3 maillages) | 22/22, 0 erreur |
| verifier-3d | 38/38 |
| anticheat / sim (5 fois) / business-audit / build | 58/58 ; 0 avertissement ; OK ; OK (décodeur copié dans `dist/3d/decodeurs`) |
| Triangles | Les personnages comptent pour moins de 2 % des indices dessinés (≈ 75 000 sur 5 millions) : un LOD de triangles ne ferait rien gagner de mesurable, il n'est pas fait |

Captures :
- `captures/2026-12-11-v2.1.7-optimisation/` : `avant-apres.jpg` (en haut V2.1.4, en bas optimisé), `planche-f.jpg`, `planche-h.jpg` et `planche-mouvement.jpg` (36 tenues, marche, assis).
- `captures/2026-12-11-v2.1.7-ages/` : planches des visages de 1 à 85 ans, identiques à celles de la V2.1.6.
- `captures/2026-12-11-v2.1.7-quartier/` : captures standard (matin, golden hour, nuit, pluie, intérieur, gros plans, mobile).

Erreurs commises puis corrigées pendant le chantier, toutes vues sur capture :
1. Tout le corps prenait la couleur de la peau : `prune()` de glTF-Transform supprimait l'attribut de couche, qu'aucune texture n'utilise (`keepAttributes: true`).
2. Les cils apparaissaient blancs : l'atlas était composé sur un fond opaque, ce qui effaçait la transparence.
3. À 85 ans, le visage ne vieillissait plus mais les yeux avançaient : glTF-Transform 4 écrit les noms des cibles depuis chaque cible et non depuis les extras du maillage. Le corps fusionné perdait les noms (vieillesse, expressions, formes du visage). La galerie des âges ne l'avait pas vu ; son contrôle exige désormais la clé de vieillesse sur au moins 3 maillages.

Défauts et limites :
- **Budget d'appels de la scène dépassé, même sans personnages modélisés** : 126 à 145 en qualité moyenne (budget 130) et 123 à 142 en qualité basse (budget 100). Le décor est en cause, pas les personnages. À traiter dans le chantier du décor (fusion, instances).
- **Mémoire JS : 200 Mo avec les modèles, contre 90 à 100 Mo en procédural.** Babylon garde en mémoire les cibles de forme de chaque fichier distinct, environ 12 Mo par corps. Elles sont partagées entre les copies d'un même modèle. Piste : retirer les normales des cibles ou limiter le nombre de modèles différents chargés.
- ~~Pas de KTX2~~ : fait le même jour, voir « Suite : KTX2 et activation » ci-dessous.
- Pas de LOD de triangles (inutile, mesuré ci-dessus) ; le seul niveau de détail est le masquage des petits détails au loin.
- Aucun téléphone réel mesuré ; « qualité basse » tourne sur la carte du PC.
- ~~Personnages modélisés non activés pour les joueurs~~ : activés le même jour, voir ci-dessous.
- Une discussion de la capture standard ne s'est pas ouverte (`discussion.jpg` montre la rue) : capture à refaire, non liée à l'optimisation.

**Verdict : objectifs d'optimisation atteints pour les personnages (3 matériaux, −52 % de poids, +20 appels au lieu de +75), sans différence visible. Budgets de la scène et mesure sur téléphone encore à faire.**

### Suite : KTX2 et activation pour les joueurs (11 décembre 2026)

Méthode :
- **Encodeur** : KTX-Software 4.4.2 (Khronos), installateur officiel du dépôt GitHub KhronosGroup/KTX-Software, signature Authenticode « The Khronos Group Inc » vérifiée, installé dans `C:/Program Files/KTX-Software` (variable `KTX` pour un autre chemin). Outil de développement seulement : rien n'est publié.
- **Conversion** dans `tools/optimiser-personnages.mjs` (`ktx create`) : couleurs (atlas du corps, cils et sourcils, yeux) en ETC1S/BasisLZ sRGB, normales en UASTC linéaire + zstd, mipmaps générées. Extension `KHR_texture_basisu` requise. Sans encodeur, l'optimiseur garde le WebP et le signale.
- **Décodeurs** : `babylon.ktx2Decoder.js` et transcodeurs Basis/UASTC/zstd de Babylon 9.36.0 (669 Ko), copiés dans `public/3d/decodeurs/ktx2/` par `tools/telecharger-decodeurs-ktx2.mjs`. `KhronosTextureContainer2.URLConfig` pointe dessus (`characters/bibliotheque.js`) : aucun appel au CDN de Babylon pendant la partie.
- **Activation** : `MODELES = TESTS.mpfb` (`characters/catalogue.js`). Les joueurs voient les corps MPFB par défaut. Nouveau réglage « Personnages : Détaillés / Simples (plus léger) » dans les réglages du quartier (appliqué à la prochaine ouverture) ; « Simples » ne télécharge aucun `.glb`. `?perso3d=off` reste disponible.

Mesures (même PC, Intel intégré, 1080p, Edge sans fenêtre, qualité moyenne, 11 personnages modélisés) :

| | Poids des 91 fichiers | Images/s | Appels de dessin | Mémoire JS |
|---|---|---|---|---|
| WebP (V2.1.7) | 26,1 Mo | 51 à 66 | 149 à 164 | ≈ 200 Mo |
| KTX2 | 33,3 Mo (textures 18 Mo) | 55,6 à 64,6 (1re mesure 48 à 57, machine occupée) | 149 à 164 | 201 à 217 Mo |
| Procéduraux, même session | aucun | 58,9 à 68,3 | 126 à 145 | — |

- Format reçu par la carte graphique, relevé dans Babylon (`scripts/verifier-reseau-3d.mjs`) : **BC7 pour les 64 textures KTX2**, soit 1 octet par pixel au lieu de 4. Calcul à partir de ce format : ≈ 32 Mo de mémoire graphique par modèle distinct en RGBA (atlas 2048², normales 1024², poils, yeux, mipmaps comprises) → ≈ 8 Mo en BC7. Non mesuré directement : le navigateur n'expose pas la mémoire graphique.
- Le téléchargement grossit de 7 Mo sur l'ensemble (ETC1S/UASTC compressent moins que WebP) ; un joueur ne charge que les modèles présents, environ 10 à 12 fichiers.

Contrôles :
- `galerie-vetements` 36/36, `galerie-ages` sans échec ; planche `captures/2026-12-11-v2.1.7-ktx2/comparaison.jpg` : couleurs, visages, cils et cheveux identiques au WebP à l'œil.
- `scripts/verifier-reseau-3d.mjs` (nouveau) : en développement et sur le build de production (`vite preview`), 11 à 12 `.glb`, décodeurs meshopt et KTX2 servis par le site, **aucune requête hors du site** (hors polices Google de l'interface 2D), aucune erreur, aucun repli.
- `npm run verifier-3d` 40/40 : le test « catalogue vide » devient « par défaut : personnages modélisés chargés, aucun repli » et « personnages simples : aucun .glb téléchargé ».
- anticheat 58/58, sim ×3 sans avertissement, build OK (`dist/3d/decodeurs/ktx2/` présent).

Défauts et limites :
- Toujours aucun téléphone réel mesuré : sur mobile, Babylon transcodera en ASTC ou ETC2 selon la puce, non vérifié.
- Mémoire JS inchangée (≈ 200 Mo, cibles de forme) : KTX2 ne joue que sur la mémoire graphique.
- Budget d'appels de la scène toujours dépassé à cause du décor.

**Verdict : KTX2 installé et actif (BC7 sur PC), décodeurs hébergés, personnages modélisés activés avec un repli « Simples ». Mesure sur téléphone toujours à faire.**

---

## V2.1.2 Visages (10 décembre 2026)

Bible : tête un peu plus grande, yeux grands mais crédibles avec reflets, sourcils expressifs, nez et lèvres dessinés, peau douce et non plastique ; visages agréables le matin, à la golden hour, la nuit et en intérieur.

Méthode : studio portrait Blender (`tools/blender/studio_portrait.py`, rendus Eevee sous 4 lumières) pour régler la stylisation, puis captures dans le jeu (`captures/2026-12-10-v2.1.2-visages/`, gros plans `visage-matin`, `visage-golden`, `visage-nuit`, `visage-interieur`).

| Point de la bible | Fait | État |
|---|---|---|
| Tête un peu plus grande | Cibles MakeHuman d'échelle de la tête | ✔ |
| Yeux grands, ouverts, crédibles, avec reflet | Taille et ouverture des yeux augmentées, iris brun du paquet, cornée brillante dans le jeu | ✔ |
| Lèvres dessinées, sourire au repos | Arc de Cupidon, volume des lèvres, coins de la bouche relevés ; lèvres rosées de la texture de peau | ✔ |
| Nez plus fin, joues douces | Cibles nez et joues | ✔ |
| Peau non plastique | Texture de peau jeune (CC0) neutralisée : grain, lèvres, joues ; le jeu garde la carnation du personnage | ✔ |
| Visage lisible à la nuit et sur peau foncée | Léger éclairage propre de la peau dans le jeu | ✔ (captures nuit et intérieur) |
| Expressions branchées sur `emotion()` et la parole | Déjà fait en V2.1.1 ; sourcils et cils suivent | ✔ |
| Logos et marques interdits | Logo MakeHuman effacé de 4 tenues ; une tenue écartée | ✔ |

**Passe poussée en direct dans Blender (MCP, même jour)** : atelier « Atelier visages » avec chaque réglage en curseur et rendus portrait à chaque essai.
- Version A (yeux très grands et ronds, nez retroussé) : regard fixe et enfantin → **rejetée** (bible : « yeux grands mais crédibles », pas de regard fixe ; préférence de Samy : visages adultes).
- Version B retenue : yeux plus grands en amande, lèvres pleines, nez affiné, joues douces ; version masculine plus anguleuse.
- Sourcils : trois essais comparés, **eyebrow004** retenu (arcade marquée, porte l'émotion).
- Yeux : iris brun clair, **cornée brillante (vernis) avec reflets**, gardée dans le jeu.

Défauts restants (signalés, non masqués) :
1. **On reste sur une base MakeHuman semi-réaliste, stylisée modérément** : on n'atteint pas encore la lisibilité « film d'animation » des planches (yeux encore petits de loin, peu de traits caractéristiques). Une passe plus poussée demanderait de la sculpture à la main dans Blender ou des têtes créées par l'équipe.
2. Sourcils peu marqués de loin.
3. Intérieur sombre et violacé à 20 h : éclairage intérieur, chantier V2.4.
4. Personnages encore non activés pour les joueurs (≈ 220 appels de dessin, V2.1.7).
5. MCP Blender non utilisé : l'add-on n'est pas installé dans Blender (rendus faits en ligne de commande).

---

## V2.1.6 Vieillissement (11 décembre 2026)

**Verdict : critère atteint, changements crédibles d'un âge à l'autre.** Galerie d'une même personne (femme, puis homme) à 1, 4, 8, 12, 15, 20, 35, 50, 62, 72 et 85 ans, dans le vrai quartier à la golden hour, et visage à neuf âges.

Ce qui est livré :

- **Un corps par classe d'âge**
  - Bébé (0–2 ans), enfant (3–10), ado (11–15) et adulte (16 ans et plus), générés dans Blender avec le curseur d'âge de MakeHuman.
  - Les proportions changent vraiment : tête et yeux grands, joues rondes, membres courts chez le bébé et l'enfant ; silhouette qui s'allonge chez l'ado.
  - Chaque classe a ses coiffures, car le squelette d'un enfant n'a pas les mêmes longueurs d'os.
  - Les bébés ont un duvet et sont pieds nus.
  - Pas de barbe avant 16 ans.
- **Vieillesse des adultes**
  - Clé de forme « vieillesse » : le même humain à 78 ans dans MakeHuman (joues et bajoues affaissées, nez et oreilles plus longs, cou et silhouette relâchés).
  - Elle monte progressivement de 50 à 84 ans. Vêtements, coiffures, barbes, sourcils et yeux la suivent.
  - Léger tassement : −3 % de taille.
- **Cheveux qui grisonnent**
  - Premiers cheveux gris vers 45 ans, cheveux blancs vers 80 ans (avant : de 55 à 77 ans).
  - Même courbe pour les personnages procéduraux.
- **Passage à l'anniversaire**
  - Le corps est choisi selon l'âge à chaque ouverture du quartier.
  - L'âge ne change que dans la 2D (bouton « Vieillir », masqué sous la 3D) : le nouveau corps apparaît à la première visite après l'anniversaire.

| Vérification | Résultat |
|---|---|
| `node scripts/galerie-ages.mjs` (2 × 11 âges) | 22/22 : bon corps pour chaque classe, coiffure attachée, vieillesse croissante (0 jusqu'à 50 ans ; 0,29 à 62 ; 0,71 à 72 ; 1 à 85), taille croissante puis léger tassement (yeux à 0,70 m à 1 an, 1,15 m à 8 ans, 1,59 m adulte, 1,54 m à 85 ans) ; 0 échec, 0 erreur |
| Rendus Blender (`studio_portrait.py --cles vieillesse=…`) | visage à 0, 0,5 et 1 : yeux à leur place après correction |
| `node scripts/galerie-vetements.mjs` (contrôle, corps adultes régénérés) | 36/36 personnages habillés et teints, 0 erreur |
| `node scripts/galerie-editeur.mjs` | 10/10, 0 erreur |
| anticheat / sim / build / verifier-3d | 58/58 ; 5 × 300 vies, 0 avertissement ; OK ; 38/38 |

Captures : `docs/v2/captures/2026-12-11-v2.1.6-ages/` (f-ages, h-ages, planche-visages-f, planche-visages-h).

Défauts constatés et corrigés pendant le chantier :

- **Yeux qui flottaient** : les globes oculaires ne suivaient pas la clé de vieillesse et restaient au-dessus des paupières affaissées. Ils se déplacent maintenant comme les paupières qui les entourent.
- **Tête trop basse** : le corps de 78 ans de MakeHuman est plus petit de 2,4 cm, ce qui faisait descendre toute la tête (29 mm à l'œil). Il est ramené à la taille adulte ; seul l'affaissement est gardé (8,8 mm à l'œil).
- **Coiffures non exportées** : une variable du script (`GARDER`) portait le nom d'une table existante. Elle est renommée.

Défauts connus :

- **Pas de rides.** La texture de peau reste celle d'un adulte jeune ; seules la forme et les cheveux vieillissent. Une texture de peau âgée (MakeHuman `old_*`, CC0) doublerait le poids de la peau. À voir en V2.1.7.
- **Taille des fichiers** : 55 Mo de personnages (24 Mo avant). Un joueur ne télécharge que les corps des personnes présentes, mais V2.1.7 doit compresser (Draco, KTX2).
- **Un seul âge par classe** : un enfant de 3 ans a le corps d'un enfant de 7 ans à plus petite échelle. Même chose pour un ado de 11 ans, qui a le corps de 14 ans.
- **Pas de transition animée** : le quartier ne reste pas ouvert pendant un anniversaire, donc le corps change à l'ouverture suivante.
- **9 matériaux par corps** (budget : 6), comme les adultes : à réduire en V2.1.7.
- **Bébés debout** : ils marchent comme des enfants. Bébé porté ou à quatre pattes : animation à faire (V2.2).

---

## V2.1.5 Personnalisation (11 décembre 2026)

**Verdict : critères atteints.** La personnalisation survit au lancement de la partie, à la sauvegarde et au rechargement. Les anciennes sauvegardes reçoivent une forme moyenne (`migrate3`).

Ce qui est livré dans l'éditeur de personnage :

- **Aperçu 3D**
  - Bouton « Aperçu 3D », chargé à la demande (`src/3d/apercu.js`, 3,4 ko ; Babylon n'est téléchargé qu'au clic).
  - Le personnage modélisé est posé sur le décor 2D de l'éditeur (canevas transparent), en lumière de studio chaude.
  - Il tourne au glisser, à la souris comme au doigt, et se cadre « En pied » ou « Visage ».
  - Il suit chaque réglage en direct.
  - Il s'arrête quand il n'est pas visible et se libère au lancement de la partie.
- **Curseurs « Visage et silhouette »**
  - Taille (±4,5 %), nez, mâchoire, lèvres et joues, de −1 à 1, enregistrés dans `look.forme`.
  - Dans Blender, les quatre formes du visage sont des clés construites à partir des cibles MakeHuman (CC0). Elles sont reportées sur les sourcils, les cils et les barbes, en accessoires clairsemés : +30 ko par fichier.
  - La corpulence (mince, normale, costaude) élargit maintenant aussi le personnage 3D.
- **Préréglages et aléatoire**
  - Préréglages : Naturel, Sportif, Élégant, Street et Bohème.
  - Un « Au hasard » limité à l'apparence et cohérent avec les origines.
  - Les formes aléatoires sont centrées sur la moyenne. Les enfants héritent de la moyenne des parents, avec un peu de hasard.
- **Corrections au passage**
  - Tige des baskets qui traversait les jeans serrés : retirée dans Blender.
  - Clairs des textures plafonnés à la neutralisation.
  - Éditeur sur téléphone plus large que l'écran de 36 px à cause des onglets : défaut de la V1, corrigé.

| Vérification | Résultat |
|---|---|
| `node scripts/galerie-editeur.mjs` (PC 1280 px et téléphone 375 px) | 10/10 : aperçu glTF, aucun débordement, curseurs appliqués (4 clés : corps, sourcils, cils, barbe), rotation, libération, sauvegarde relue (`taille 0,6`, `mâchoire 1`) ; 0 erreur |
| Navigateur intégré (contrôle manuel) | aperçu, cadrages, préréglage « Élégant », changement d'onglet sans recharger la 3D, lancement de la partie |
| anticheat / sim / business-audit / build / verifier-3d | 58/58 ; 300 vies, 0 avertissement ; OK ; OK ; 38/38 |

Captures : `docs/v2/captures/2026-12-11-v2.1.5-editeur/` (planche-editeur.jpg).

Défauts connus :

- Le 2D ignore les formes du visage et la taille. Il garde son propre dessin.
- Dans le quartier, le joueur reste procédural tant que les personnages modélisés ne sont pas activés (V2.1.7). Il faut `?perso3d=mpfb` pour y voir les formes.
- Les extrêmes des curseurs restent volontairement modérés. Il n'y a ni curseur des yeux ni curseur de la forme du crâne, qui feraient bouger les yeux et les coiffures.
- Pas de zoom libre dans l'aperçu (deux cadrages fixes), par cohérence avec le choix « pas de zoom » du quartier.

## V2.1.4 Vêtements (11 décembre 2026)

**Verdict : critères atteints pour les personnages de test (`?perso3d=mpfb`), pas encore activés pour les joueurs (V2.1.7).**

Chaque tenue du jeu (`OUTFITS`, 18) est portée en 3D avec ses propres couleurs. Les tenues sont regroupées en 7 coupes : tee-shirt, bermuda, manches longues, chemise, veste, costume et salopette (`coupe3d` dans `catalogue.js`). Il y a un corps habillé par coupe et par genre (14 fichiers). Dans Blender, `tools/blender/vetements.py` découpe chaque tenue MakeHuman en couches nommées : haut, bas, chemise (sous la veste) et cravate. Leurs textures sont neutralisées en niveaux de gris, région par région, avec le contraste adouci. Le jeu les teint ensuite avec la couleur de la tenue, chaussures comprises. Plis, coutures, grain du jean et de la laine restent visibles. Le bermuda est un jean coupé au-dessus du genou, le long d'une ligne de niveau. La peau des mollets est gardée, et sa limite passe sous l'ourlet.

| Vérification | Résultat |
|---|---|
| Galerie en jeu (`node scripts/galerie-vetements.mjs`) : 18 tenues × 2 genres, golden hour | 36/36 corps glTF chargés, couleurs haut, bas et chaussures conformes à `OUTFITS` ; 0 échec de chargement, 0 erreur |
| Marche et assis (7 coupes) | aucune traversée visible (peau sous les vêtements supprimée, bermuda sans jour au genou) |
| Fichiers (`scripts/verifier-glb.mjs`) | 52 os, 7 expressions, 24 600 à 36 000 triangles, 1,3 à 1,6 Mo |
| anticheat / sim / business-audit / build / verifier-3d | 58/58 ; 300 vies, 0 avertissement ; OK ; OK ; 38/38 |

Captures : `docs/v2/captures/2026-12-11-v2.1.4-vetements/` (planche-f.jpg, planche-h.jpg, planche-mouvement.jpg).

Défauts connus :

- **7 à 9 matériaux par corps** (budget : 6). Chaque couche coûte un appel de dessin. En V2.1.7, ce sera un seul matériau de tenue : un code de couche par sommet et les couleurs passées en paramètres.
- Pas de manteau ni de sweat à capuche : les tenues `hoodie` passent en manches longues, `manteau` et `blouse` en veste.
- La couche « gilet » (fluo de l'ouvrier) n'existe pas encore.
- Il manque des accessoires : casquette, béret, chaîne en or, numéro de maillot.
- Pas de jogging : le jean est teint de la couleur du bas.
- La chemise de costume et le chemisier féminin gardent un léger motif rayé (texture d'origine).
- Les chaussures sont teintes en entier, semelles comprises.
- Vêtements MakeHuman d'homme portés par le corps féminin : l'ajustement est correct, mais la coupe reste masculine.

## V2.1.3 Coiffures et barbes (11 décembre 2026)

**Verdict : critères techniques remplis, passe artistique partielle.** Les 10 coiffures du jeu (`HAIRSTYLES`, plus « chauve ») et les 4 barbes (`BEARDS`) existent en 3D et suivent le personnage : `look.coiffure` et `look.barbe` choisissent les fichiers, qui ne dépendent plus du style vestimentaire.

**Architecture**
- Chaque coiffure et chaque barbe est un petit `.glb` séparé (`public/3d/personnages/coiffures/`, `barbes/`), exporté avec le squelette complet du corps.
- Le jeu rattache ses maillages au squelette du personnage (`PersoGltf.attacher`, mêmes os dans le même ordre, sinon accessoire ignoré) : aucune variante à multiplier.
- Les corps (8 variantes) sont maintenant exportés sans cheveux.

**Sources**
- Court, dégradé, long, queue-de-cheval et tresses : coiffures MakeHuman (CC0), ajustées par MPFB.
- Rasé, foulard, chignon, afro, bouclé et les 4 barbes : créations originales (`tools/blender/accessoires_tete.py`). Ce sont des coques construites sur le corps, coupées le long d'une courbe lisse. Le foulard, l'afro, le bouclé et la calotte du chignon sont des enveloppes régulières, sans repli possible. Les textures sont générées par le script : points, mèches, boucles avec relief, plis du tissu.
- Les barbes reçoivent les expressions du visage (`jawOpen`, `mouthSmile`…) : elles suivent la bouche quand le personnage parle.

| Vérification | Résultat |
|---|---|
| 25 personnages de la galerie (`node scripts/galerie-coiffures.mjs`), chaque coiffure F et H, chaque barbe | ✔ 25/25 en glTF, accessoires rattachés, 0 échec, 0 erreur |
| Rien ne flotte ni ne traverse : marche, assis en parlant, tête tournée (cheveux longs, foulard, tresses, chignon, barbe, bouc) | ✔ captures `captures/2026-12-11-v2.1.3-coiffures/*-marche.jpg`, `*-assis.jpg` |
| Lisibles de loin, teintées par `look.cheveuxC` (et `foulardC`) | ✔ silhouettes distinctes ; cheveux ras et barbe de 3 jours en voile fondu (pas de scintillement) |
| Poids | 70 à 440 Ko par coiffure, 70 à 105 Ko par barbe (squelette compris) |

Défauts connus :
- Coiffures MakeHuman semi-réalistes (cartes de mèches) : à côté des créations originales, le rendu reste hétérogène.
- L'afro et le bouclé ont une silhouette en champignon, trop régulière.
- La calotte du chignon est un peu « bonnet » à l'arrière.
- La moustache est très nette sur cheveux noirs.
- Les personnages glTF ne sont toujours pas activés pour les joueurs (V2.1.7, appels de dessin).
- Une vraie passe de mèches sculptées à la main reste à faire, si l'équipe veut aller plus loin.

---

## V2.1.3 et V2.1.4 : personnages habillés (10 décembre 2026)

| Vérification | Résultat |
|---|---|
| Licence des assets | ✔ CC0, vérifiée dans le manifeste du paquet |
| Vérificateurs Blender et jeu, 8 variantes | ✔ corps 16 100 à 18 700 triangles (budget 20 000), total 28 200 à 35 900 (budget 40 000) |
| Dans le quartier (`?perso3d=mpfb`) : rue, discussion de groupe, intérieur (assis, cuisine), marche, mobile | ✔ captures inspectées (`captures/2026-12-10-v2.1-habilles/`) : tenues et coiffures variées selon le style |
| Appels de dessin avec 11 personnages habillés | ✘ ≈ 225 (budget 130) : 8 matériaux par personnage |

À faire avant de les montrer aux joueurs : V2.1.7 (atlas des matériaux, LOD), puis mesure sur la carte intégrée. Passe artistique toujours à faire (visages MakeHuman génériques, peau sans texture).

---

## V2.0 Foundations : validation finale (10 décembre 2026)

**Verdict : fondations validées.** Les manques de l'audit du 1er décembre sont comblés. Le principal écart restant est artistique (personnages procéduraux, chantier V2.1).

Méthode : `npm run verifier-3d` (Edge sans fenêtre, 36 vérifications), `node scripts/mesure-gpu.mjs` (vraie carte graphique), captures standard inspectées (`captures/2026-12-01-v2.0-avant/` et `captures/2026-12-10-v2.0-apres/`).

### Critères fonctionnels

| Critère | Résultat | Preuve |
|---|---|---|
| Collisions : bâtiments, meubles, personnes | **Validé** | Joueur et PNJ ; un passant contourne le joueur (0,60 m), deux passants se croisent (0,59 m) |
| Navigation | **Validé** | Grille construite depuis les collisions, A* et lissage (`navigation.js`) ; de la rue au salon par la porte en 5 étapes ; clic au sol et carte suivent le chemin |
| Caméra : suivi, isométrique, libre (dév.), rapprochée en discussion | **Validé** | Touche C ; F recentre ; Q et R (A et R en AZERTY) tournent, par quarts de tour en isométrique |
| Clic droit = rotation, clic gauche = déplacement, un doigt = rotation | **Validé** | Testé souris et tactile |
| Touches M (carte), P (téléphone), Tab (personne suivante), Échap (pause) | **Validé** | Carte cliquable ; le téléphone de Destino s'ouvre au premier plan, mêmes actions contrôlées |
| Touches configurables, AZERTY et QWERTY | **Validé** | Panneau Commandes ; touche « Avancer » déplacée sur I et enregistrée ; libellés selon le clavier détecté |
| Accessibilité | **Validé (base)** | Taille du texte, réduire les mouvements (suit `prefers-reduced-motion`), sensibilité et inversion de la caméra |
| Import d'assets glTF | **Validé** | Chargeur, repli procédural (V2.1) |
| Une interaction 3D a une conséquence réelle ; sauvegarde unique | **Validé** (audit du 1er déc.) | Inchangé |

### Scénarios

| Scénario | Résultat |
|---|---|
| Réseau coupé pendant le chargement de la 3D | Message, retour au jeu. **Bug trouvé et corrigé** : l'écran titre n'avait pas de zone de messages, l'échec passait inaperçu |
| Cinq ouvertures et fermetures | 0 canevas restant, mémoire JS entre 63 et 113 Mo sans croissance |
| Vie de 25 ans, téléphone depuis la 3D | Téléphone au premier plan, Échap le referme |
| Écran mobile 390 × 844 | Capture inspectée |
| Non testés | Vrai téléphone ; achat ou déménagement depuis la 3D (chantier V2.6) |

### Mesures sur vraie carte graphique

PC portable du développement, **Intel intégré** (Direct3D 11), 1920 × 1080, `node scripts/mesure-gpu.mjs` :

| Qualité | Rue, golden hour | Parc, nuit | Intérieur, soir | Résolution interne |
|---|---|---|---|---|
| Haute (avant correctifs) | 36 i/s | 52 i/s | 39 i/s | ×0,6 |
| Moyenne (après correctifs) | 58 i/s | 63 i/s | 65 i/s | ×0,64 à 0,71 |
| Basse | 55 à 61 i/s | | | ×0,8 à 0,85 |

Correctifs : la qualité automatique choisissait « haute » d'après le nombre de cœurs (12 ici) ; elle tient maintenant compte de la carte graphique (intégrée ou logicielle = moyenne au plus). Qualité moyenne : FXAA au lieu du MSAA, pas de grain, ombres 1024, flou de bloom plus court. Qualité adaptative visant 60 i/s (baisse sous 56, remonte au-dessus de 59). Profil mesuré : le post-traitement coûtait le plus, puis les ombres, puis l'herbe et les fleurs.

Autre défaut corrigé : **image noire** lors des changements de résolution (présent depuis la v0.13.1).

### Passe visuelle

Comparaison avant / après aux mêmes heures et cadrages :
- **Ciel stylisé** (`ciel.js`) à la place du ciel physique, bleu nuit à la golden hour et presque noir au crépuscule : pastel le matin, doré à la golden hour, violet et rosé au crépuscule, nuit bleue lisible.
- **Nuages moelleux** (`nuages.js`) bas sur l'horizon, au-dessus des toits, teintés par l'heure ; un seul appel de dessin.
- **Jardinières fleuries** sous les fenêtres sur rue, **suspensions** aux réverbères, **fanions** colorés au-dessus de la rue.
- Lumière d'ambiance plus chaude, contraste et vignette adoucis, couleurs plus riches ; nuit moins bleue.

### Grille visuelle

| Critère | Poids | Avant | Après | Justification |
|---|---:|---:|---:|---|
| Cohérence artistique | 15 % | 6 | 7 | Ciel et palette cohérents avec la bible à toutes les heures |
| Personnages | 15 % | 3 | 3 | Toujours procéduraux pour les joueurs (V2.1 en cours) |
| Naturel des animations | 15 % | 4 | 4 | Inchangé (V2.2) |
| Éclairage et matériaux | 15 % | 7 | 8 | Golden hour, crépuscule et nuit chauds et lisibles |
| Environnements | 10 % | 5 | 6 | Fleurs partout, fanions, nuages ; architecture encore simple |
| Interface | 10 % | 6 | 7 | Pause, réglages, commandes, carte ; accents violet et rose de la marque sur la carte |
| Immersion et interactions | 10 % | 5 | 6 | Carte, téléphone, Tab ; interactions toujours limitées (V2.5) |
| Performances | 10 % | 7 | 7 | 58 à 65 i/s mesurés sur carte intégrée en qualité moyenne ; aucun téléphone mesuré |
| **Total pondéré** | | **5,3** | **5,9** | Fondations solides ; l'écart principal est celui des personnages |

### Limites restantes

1. Personnages procéduraux pour les joueurs (V2.1).
2. Aucun vrai téléphone mesuré : à faire par l'équipe (ouvrir le site avec `?dev` : le compteur d'images s'affiche).
3. Le recalcul de chemin peut coûter jusqu'à ≈ 20 ms en rendu logiciel ; rare (destinations des PNJ), non mesuré comme gênant sur la carte intégrée.
4. Pas d'audio (V2.8).

---

## V2.1.1 Base humaine : premiers corps MPFB (1er décembre 2026)

Outils : Blender 5.3, MPFB 2.0.18 (installés par l'équipe), `tools/blender/creer_base_mpfb.py`.

| Vérification | Résultat |
|---|---|
| Vérificateur Blender (`verifier_personnage.py`) : os, orientation, taille, triangles, matériaux, expressions | ✔ femme et homme |
| Vérificateur du jeu (`verifier-glb.mjs`) | ✔ (avertissement attendu : pas de LOD1) |
| Triangles | 18 714 (femme), 18 712 (homme) pour un budget de 20 000 |
| Expressions après allègement (amplitude mesurée avant → après) | ✔ paupières 10,2 → 10,1 mm, mâchoire 38,9 → 38,9 mm, sourire 12,8 → 12,6 mm |
| Dans le quartier (`?perso3d=mpfb`) : debout, marche, assis, cuisine, discussion de groupe, gestes | ✔ captures inspectées (hors dépôt) |
| Bras en pose de repos du jeu (le modèle MPFB est en pose A) | ✔ réalignement automatique |

Défaut trouvé et corrigé au passage : **image noire** quand la qualité adaptative changeait la résolution. Le changement était appliqué après le rendu, or redimensionner le canevas l'efface. Présent depuis la v0.13.1 ; il est maintenant appliqué avant le rendu.

Limites : corps nus, sans cheveux, sourcils ni texture de peau ; aucune passe artistique ; appels de dessin à surveiller (3 matériaux par personnage) ; images par seconde toujours non mesurées sur un vrai GPU.

---

## V2.1 Character Studio : fondations sans Blender (1er décembre 2026)

Périmètre : section 6 du [plan V2.1](V2.1_CHARACTER_STUDIO.md). **Aucun personnage modélisé n'est livré** (Blender absent) : les joueurs voient toujours les personnages procéduraux. Les tests utilisent un mannequin de test généré par code.

Méthode : `npm run verifier-3d` (Edge sans fenêtre, rendu logiciel SwiftShader, 22 vérifications) et `node scripts/captures-3d.mjs --perso3d=mannequin` (captures inspectées une à une).

| Vérification | Résultat |
|---|---|
| Catalogue vide : personnages procéduraux, 0 fichier `.glb` téléchargé, aucune erreur | ✔ |
| Modèle introuvable : repli procédural, la 3D démarre | ✔ |
| Mannequin chargé pour tous les adultes | ✔ |
| Correspondance des os, 8 poses : écart max entre mannequin et procédural | ✔ 0 cm (mêmes proportions ; un modèle aux proportions différentes s'en écarte d'autant) |
| Expressions (joie, colère, parole, clignement) | ✔ |
| Passant face au joueur immobile : distance min 0,60 m, arrive à destination | ✔ |
| Deux passants face à face : distance min 0,59 m, arrivent tous deux | ✔ |
| Caméra : clic gauche glissé sans rotation, clic droit et un doigt avec rotation | ✔ |
| Captures : rue (matin, golden hour, nuit, pluie), gros plan, marche, discussion de groupe, intérieur (personnage assis), mobile | ✔ inspectées |

Défauts relevés :
1. **Appels de dessin** : un personnage glTF coûte un appel par matériau (7 pour le mannequin), contre 1 pour le procédural. Mesuré en qualité moyenne : 169 à 244 appels avec 11 mannequins selon la vue (budget : 130). À traiter en V2.1.7 (atlas de matériaux, fusion corps et vêtements, LOD, personnages lointains en procédural). En attendant, aucun modèle n'est activé.
2. Images par seconde **non mesurées** : le rendu logiciel des tests (≈ 20 i/s) ne dit rien d'un vrai GPU. Mesure à faire sur PC, portable et téléphone dès le premier vrai modèle.
3. Les scripts Blender n'ont jamais tourné.
4. Le mannequin est une boîte articulée : il valide la technique, pas la direction artistique.

---

## V2.0 Foundations : audit de la v0.13.1 (1er décembre 2026)

**Verdict : fondations partiellement validées.** Le pont avec le moteur, la sécurité, le chargement à la demande et l'ambiance sont solides. Il manque l'import d'assets, la navigation par navmesh, plusieurs modes de caméra, les touches configurables et un registre de lieux. Les personnages sont le principal écart artistique.

### Critères fonctionnels

| Critère | Résultat | Preuve |
|---|---|---|
| Le personnage se déplace naturellement | **Validé (base)** | Marche, course, arrêt, rotations lissées ; animation procédurale, glissement des pieds possible |
| La caméra ne tremble pas | **Validé** | Suivi lissé, raccourcissement du bras devant les bâtiments, plan de discussion lissé |
| Les collisions empêchent de traverser les bâtiments | **Validé pour le joueur** | Boîtes et cercles ; **les PNJ ignorent les collisions** (ils suivent un graphe de points) |
| Contrôles AZERTY et QWERTY | **Validé** | Codes physiques des touches (`KeyW` = Z en AZERTY) ; **pas de réglage des touches** |
| Une interaction 3D produit une conséquence réelle | **Validé** | « Discuter » avec la mère : relation 84 → 91 dans la sauvegarde, `relUsed` marqué, aucune sanction du coffre |
| Changer de mode ne réinitialise pas la partie | **Validé** | Aller-retour 2D → 3D → 2D, interface 2D rafraîchie |
| Une sauvegarde V1 se charge | **Validé** | « Continuer » une vie existante puis ouvrir la 3D ; aucun nouveau champ, aucune migration nécessaire |
| La 2D n'a besoin d'aucun asset 3D | **Validé** | Babylon absent du fichier principal du build |
| Import d'assets (glTF) | **Absent** | `@babylonjs/loaders` non installé ; aucun asset externe |
| Navigation | **Partiel** | Graphe de promenade, pas de navmesh, pas de portes ni d'évitement entre PNJ |
| Modes de caméra (isométrique, libre, recentrage F) | **Absent** | Seulement orbitale et discussion |
| Touches M (carte), P (téléphone), Tab, F | **Absent** | |

### Scénarios testés

| Scénario | Résultat |
|---|---|
| Nouvelle vie aléatoire, vieillir jusqu'à 17 ans, ouvrir la 3D | OK : mère en cuisine, père au canapé, sœur au fauteuil, amis et cousine au parc |
| Événement en attente puis discussion 3D | OK après correction : l'action ne compte pas, un message l'explique dans le panneau |
| Mode découverte depuis l'écran titre | OK : distribution de démonstration |
| Fermer la 3D (bouton ×) | OK : canevas détruit, retour à l'écran d'origine |
| Cinq ouvertures et fermetures successives (site en ligne) | Pas de canevas résiduel ; mémoire JS entre 53 et 118 Mo sans croissance continue. **À confirmer** avec un vrai profil mémoire |
| Écran mobile 375 × 812 (émulation) | OK : joystick, panneau en feuille, joystick masqué pendant les discussions, barre du haut ajustée |
| Build de production obfusqué et site en ligne | OK : démarrage sans erreur |
| Anti-triche (49 tests) et simulation (300 vies) | OK : 49/49, 0 avertissement |
| Non testés | Entrer dans un autre bâtiment, achat ou déménagement depuis la 3D, vieillir ou mourir en 3D, échec de chargement d'asset, perte réseau pendant le chargement, vrai téléphone, PC portable modeste |

### Grille visuelle

Captures : [`captures/`](captures/).

| Critère | Poids | Note /10 | Justification |
|---|---:|---:|---|
| Cohérence artistique | 15 % | 6 | Palette chaude cohérente, golden hour réussie ; mélange encore inégal entre décors détaillés et formes simples |
| Personnages | 15 % | 3 | Silhouettes propres depuis le passage aux corps lissés, mais visages simples, pas de doigts, cheveux en volumes pleins, pas de matière textile. Loin de la cible |
| Naturel des animations | 15 % | 4 | Respiration, regard, clignements, gestes lisibles ; marche procédurale un peu mécanique, pas de mélange d'animations capturées |
| Éclairage et matériaux | 15 % | 7 | Ciel physique, ombres longues, nuit chaude et lisible, intérieur au feu de cheminée ; pas d'IBL ni de nuages |
| Environnements | 10 % | 5 | Maison et parc agréables ; architecture simple, peu de détails de vie, horizon encore pauvre |
| Interface | 10 % | 6 | Panneaux propres et lisibles, bulles dans le monde ; pas d'accents Destino, pas de réglages d'accessibilité |
| Immersion et interactions | 10 % | 5 | Habitants qui papotent, saluent, suivent ; six interactions, dont deux reliées au moteur |
| Performances | 10 % | 7 | 50 à 58 i/s et ≤ 150 appels de dessin en profil haut sur le PC de développement ; aucun appareil réel modeste mesuré |
| **Total pondéré** | | **5,3** | Prototype solide, pas encore un rendu commercial |

### Limitations à traiter

1. Personnages générés par le code : à remplacer par des personnages modélisés (chantier V2.1).
2. Pas d'import glTF, pas de registre d'assets peuplé.
3. Navigation : PNJ sans collisions, pas de navmesh.
4. Caméra : modes manquants, rotation au clic gauche (la feuille de route demande le clic droit).
5. Aucun réglage des touches ni d'accessibilité.
6. Pas d'audio.
7. Mesures de performance limitées au PC de développement.
8. Blender et Blender MCP indisponibles dans l'environnement de développement actuel.
