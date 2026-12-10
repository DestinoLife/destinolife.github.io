# Destino : consignes du projet

Simulateur de vie web en français (PEGI 18), jouable sur PC et mobile. Vite + JavaScript (modules ES), moteur sans DOM dans `src/engine`, interface 2D en SVG, mode 3D Babylon.js dans `src/3d` chargé à la demande. Site : https://destinolife.github.io/.

## Documents de référence

- `ROADMAP_V1.md` : feuille de route du jeu 2D jusqu'à la v1.0.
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
npm run anticheat        # 58 tests du coffre et de l'économie (CI en Node 22)
npm run sim              # 300 vies simulées, 0 avertissement attendu
npm run business-audit   # équilibrage des entreprises
npm run build
npm run verifier-3d      # 3D : chargeur glTF, os, expressions, repli, collisions, caméra (serveur de dev lancé)
node scripts/captures-3d.mjs [--perso3d=mannequin] [--nom=…]   # captures standard dans docs/v2/captures/
node scripts/mesure-gpu.mjs [--qualite=moyen]                  # images/s sur la vraie carte graphique
```

Le coffre (`src/engine/hitman.js`) : toute action passe par `begin`/`end` ; les actions purement visuelles vont dans `UI_ONLY` ; le rendu n'écrit jamais l'état.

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
