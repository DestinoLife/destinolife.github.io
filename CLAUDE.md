# Destino : consignes du projet

Simulateur de vie web en français (PEGI 18), jouable sur PC et mobile. Vite + JavaScript (modules ES), moteur sans DOM dans `src/engine`, interface 2D en SVG, mode 3D Babylon.js dans `src/3d` chargé à la demande. Site : https://destinolife.github.io/.

## Documents de référence

- `ROADMAP_V1.md` : feuille de route du jeu 2D jusqu'à la v1.0.
- `docs/ROADMAP_POST_V1.4.md` : feuille de route **V1.5 à V1.9** (découverte des destins, intrigues, réputation, carrières, monde vivant). Chaque phase commence par un audit ; celui de la V1.5 : `docs/AUDIT_V1.5.md`.
- `docs/ROADMAP_REJOUABILITE_ET_DESTINS.md` : plan directeur actuel (destins qui changent la vie, reconnaissance, cohérence biographique, police à accès progressif). Audit de départ et premier lot proposé : `docs/AUDIT_REJOUABILITE.md` ; mesure : `node scripts/audit-destins.mjs [vies] [--detail]`. Police : `src/engine/police.js` (concours, école, affectation, équipe) et `src/engine/enquete.js` (affaires de `src/data/affaires.js`, scènes `enq_*`) ; hiérarchie et spécialités : `src/engine/hierarchie.js`, `src/data/specialites.js` ; corruption et inspection (soupçon, enquête, preuves, décision) : `src/engine/integrite.js`, scènes `int_*` ; vie du service (collègues qui ont leur parcours, rituel, mémoire) : `src/engine/service.js`, scènes `svc_*` ; parcours dirigés : `node scripts/parcours.mjs [police|enquetes|hierarchie|integrite|service]`.
- `marketing/MARKETING.md` : plan marketing (TikTok, étude de Destiny Eleven, formats, calendrier). Logo : `marketing/logo/marques.js` (carrefour retenu) ; visuels : `node marketing/visuels.mjs` ; vies racontables : `node scripts/histoires.mjs` (graines rejouables) ; captures du vrai jeu à un moment donné : `node marketing/captures-jeu.mjs`.
- `docs/v2/ROADMAP.md` : feuille de route **Destino 2.0** (monde 3D), document directeur permanent.
- `docs/v2/ART_DIRECTION.md`, `ARCHITECTURE.md`, `ASSET_REGISTRY.md`, `PERFORMANCE_BUDGET.md`, `VALIDATION_REPORTS.md`, `V2.1_CHARACTER_STUDIO.md`.

Lire la feuille de route V2 et le rapport de validation du chantier concerné avant tout travail 3D.

## Directives permanentes Destino 2.0

- Préserver toute la V1 ; une seule sauvegarde pour la 2D et la 3D ; anciennes sauvegardes toujours compatibles (migrations versionnées).
- Le moteur `src/engine` est la seule source de vérité. La 3D lit l'état et agit **uniquement** par `handle()` (contrôles du coffre Hitman). Jamais d'argent ni de stats modifiés directement par la 3D.
- La 3D reste chargée à la demande et désactivable ; la 2D n'a besoin d'aucun asset 3D.
- Direction artistique « Cozy Premium » : semi-réaliste stylisé, chaleureux, coloré. Pas de primitives visibles, pas de visages génériques, pas de photoréalisme froid.
- Qualité avant quantité ; un prototype n'est pas un produit fini ; rien n'est annoncé terminé sans preuve.
- Validation visuelle obligatoire : lancer le jeu, captures réelles (jour, nuit, intérieur, gros plan, mobile), comparaison avec la bible, corrections, nouvelle inspection.
- Performances mesurées, jamais supposées ; chaque effet coûteux peut être désactivé.
- Licences : dépôt public, chaque asset inscrit au registre avec sa licence ; CC0 ou création originale en priorité ; aucune clé d'API publiée ; aucun service payant sans accord.
- Ne jamais prétendre avoir utilisé Blender ou un MCP s'ils n'étaient pas disponibles.
- Défauts techniques et artistiques toujours signalés.

## Conventions

- Tous les messages, textes du jeu et commentaires en français.
- Versions `v0.x` (tag Git + notes dans `src/data/changelog.js`, `CHANGELOG.md`, version du `README.md`, cache de `public/sw.js` incrémenté à chaque version). Les chantiers 3D se nomment V2.0 à V2.10.
- Commits au seul nom de samyr13 (`samyr13@users.noreply.github.com`), sans ligne `Co-Authored-By` ni mention d'un assistant.
- Publication : commit, tag, push de `main` et du tag ; GitHub Actions lance simulation, anti-triche, build et déploiement. Ne pas publier une version majeure sans accord.

## Vérifications avant livraison

```
npm run anticheat        # 67 tests du coffre, de l'économie et de l'apparence (CI en Node 22)
npm run sim              # 300 vies simulées, 0 avertissement attendu
npm run scenarios        # scénarios « Vraies vies » : 0 problème attendu
npm run business-audit   # équilibrage des entreprises
npm run build
npm run verifier-3d      # 3D : chargeur glTF, os, expressions, repli, collisions, caméra (serveur de dev lancé)
node scripts/captures-3d.mjs [--perso3d=mannequin] [--nom=…]   # captures standard dans docs/v2/captures/
node scripts/mesure-gpu.mjs [--qualite=moyen]                  # images/s sur la vraie carte graphique
```

Le coffre (`src/engine/hitman.js`) : toute action passe par `begin`/`end` ; les actions purement visuelles vont dans `UI_ONLY` ; le rendu n'écrit jamais l'état.

## Structure 2D (v1.4)

- Écran titre `src/ui/titre.js` + `src/style-titre.css` (carrousel des destins) ; sons synthétisés `src/ui/son.js` (WebAudio, aucun fichier) ; palette dans `:root` de `src/style.css` (fond `#101a1c`, accent vermillon `#c8452a`, pas de dégradé, pas de violet ni de rose).
- Décors : `src/render/decors/{kit,ville,lieux,interieurs}.js` assemblés par `src/render/scene.js` ; lieu de chaque événement dans `src/data/lieux.js` (id, puis catégorie) et tenue d'occasion (`occasion`).
- Pouvoir (maire, président, régime, guerres) : données `src/data/pouvoir.js`, moteur `src/engine/pouvoir.js` (`s.pouvoir`, `pouvoirTick` chaque année, `pouvoirValide` à la sauvegarde), panneau `src/ui/pouvoir.js`. Événements `pouvoir_*`/`guerre_*` tirés seulement par `pouvoirTick` (poids nul).
- Métiers : `src/data/metiers.js` (gestes, but d'une vie, échelons ajoutés **à la fin** des grilles, titres au féminin), `src/data/metiers-evenements.js` (tirés par `metierTick`), moteur `src/engine/metiers.js` (`s.renoms`, prime +5 % par palier), section « Ton métier » `src/ui/metier.js`.
- Tenues du moment (météo, dedans/dehors, mariage, deuil, nuit, sport) : `tenueDuMoment` dans `src/data/look.js`, dessin seulement. Planche : `node scripts/galerie-2d.mjs moments`.
- Jeunesse : `src/data/scenarios/grandir.js` (0-17 ans, récits `gr_*_b/c` qui reviennent adulte), activités d'enfance à la fin de `src/data/activities.js`. Les activités hors de l'âge (plus d'un an avant) sont masquées, onglet Crime à partir de 11 ans.
- Monde vivant (V1.9) : actualité fictive après 2026 dans `src/data/actu.js` + `src/engine/actu.js` (`s.actu`, `actuTick` chaque année, deux nouvelles au plus, chacune avec un effet de jeu), scènes `actu_*` dans `events12.js`, petites histoires d'activités `act_*` dans `events13.js` (`histoireActivite`). Mesure : `node scripts/audit-monde.mjs [N] [--actif]`.
- Écran de fin `src/ui/fin.js` : album (`s.mem.photos`, pris à 6, 16, 25, 40, 60 et 80 ans), grands moments tirés du journal, image souvenir dessinée en local (canvas). Doit tenir dans 1366 × 768.

## Personnages 2D

- `src/render/avatar.js` assemble `perso/visage.js`, `perso/cheveux.js` et `perso/corps.js` (SVG, pieds à y = 0, adulte ≈ 345). Catalogue et règles d'âge : `src/data/look.js` (`lookAge` filtre ce qui est visible à cet âge : jamais de tatouage, piercing, barbe, maquillage ou teinture sur un enfant).
- Style de 2e génération : tout le catalogue y est passé. `coiffures.js` et `cheveux.js` (cheveux), `visage.js` (barbes), `tenues.js` (sweat à capuche, jean, chemise, blazer, outils partagés), `hauts.js`, `vestes.js`, `bas.js` (pantalons et chaussures), `accessoires.js` (bijoux, écharpe, cravate, couvre-chefs, lunettes) ; `corps.js` assemble. Règles : courbes de Bézier seulement, calques arrière et avant, trois tons, plis en `meche`, dégradés cheveux/peau, contour `#231F20` 1,8 dehors et 0,8 dedans (`traitFin`). Les formes rondes (perles, boutons, verres) passent par `galet` ou `bouton`, pas par `<circle>`.
- Éditeur unique `src/ui/apparence.js` (création, coiffeur, boutique, tatoueur) ; achats validés par `src/engine/apparence.js`.
- Après toute retouche : `node scripts/galerie-2d.mjs <coiffures|traits|accessoires|ages|tenues|vetements|metiers|humeurs> sortie.png [--sans-contours]` et regarder l'image.
- Nouvelle coiffure ou barbe : compléter `COIF_3D` / `BARBE_3D` (`look3d`) pour que la 3D garde un modèle proche.

## Pièges connus (3D)

- Babylon est exclu du pré-bundling Vite (`optimizeDeps.exclude`) : sinon les shaders chargés à la demande s'enregistrent dans une seconde copie du ShaderStore.
- Babylon 9 : importer explicitement les modules à effet de bord (`thinInstanceMesh`, `Culling/ray`, composants d'ombres et de particules).
- Ciel : `ciel.js` (ShaderMaterial maison, sommets en `xyww`). La caméra de suivi ne regarde guère au-dessus de 12° : ce qui doit se voir dans le ciel (nuages) reste bas sur l'horizon.
- Ordre des triangles : produit vectoriel opposé à la normale.
- `@babylonjs/loaders` aussi exclu du pré-bundling ; seul le chargeur glTF 2.0 est enregistré (`characters/bibliotheque.js`).
- Caméra Babylon 9 : les boutons passent par `cam.movement.input` (table des commandes), pas seulement par `pointers.buttons`.
- Le glTF est retourné en X sous `__root__` : rotation (x, y, z, w) → (x, −y, −z, w) (`correspondance.js`).
- Blender 5.3 : `C:/Program Files/Blender Foundation/Blender 5.3/blender.exe`. L'extension MPFB est installée mais pas activée dans les préférences : les scripts l'activent le temps de leur exécution (`addon_utils.enable(..., persistent=False)`).
- Captures : ne pas modifier `src/` pendant qu'elles tournent (Vite recharge la page). Panneau du navigateur intégré masqué = requestAnimationFrame figé, la 3D ne finit pas de charger : utiliser `scripts/captures-3d.mjs`.
- Animations CSS/JS : uniquement `transform` et `opacity` ; 60 images/s visées.
