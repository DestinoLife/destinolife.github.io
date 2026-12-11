# Destino 2.0 : architecture

État réel au 1er décembre 2026 (v0.13.1), et trajectoire vers l'architecture cible de la [feuille de route](ROADMAP.md).

## 1. Principes (en place)

1. **Le moteur Destino reste la seule source de vérité.** `src/engine` n'a pas de dépendance vers la 3D. La 3D est une vue de l'état, comme l'interface 2D.
2. **La 3D ne coûte rien à qui ne l'ouvre pas.** `src/3d` et Babylon.js sont chargés par `import()` dynamique dans un fichier séparé. Le fichier principal du jeu ne contient pas Babylon (vérifié sur le build).
3. **Aucune écriture directe dans l'état.** La 3D lit `S` et agit uniquement par `handle()`, donc sous le contrôle du coffre anti-triche (`begin`/`end` de Hitman), exactement comme un clic 2D. Ouvrir la 3D est une action d'interface (`quartier3d` dans `UI_ONLY`).
4. **Désactivable.** Le mode 3D n'est qu'un bouton ; la 2D fonctionne sans aucun asset 3D. La sauvegarde est commune et n'a reçu aucun nouveau champ (aucune migration nécessaire pour l'instant).

## 2. Vue d'ensemble

```text
DESTINO CORE ENGINE (src/engine)          ← source de vérité, sauvegarde unique
   │  état S (Proxy du coffre)            ← lecture seule pour la 3D
   │  handle(action) → begin/end Hitman   ← seul chemin d'écriture
   │
   ├── Interface 2D (src/main.js, src/ui, src/render)
   │
   └── Monde 3D (src/3d, chargé à la demande)
         index.js      montage, boucle, qualité adaptative, fermeture
         ambiance.js   soleil, ciel, jour/nuit, météo, ombres, reflets, post-traitement
         textures.js   textures procédurales + cartes de relief
         materiaux.js  bibliothèque PBR, matériaux « déco » à couleurs par sommet
         geo.js        formes, transformations exactes, fusion par matériau, instancing
         monde.js      rue, voisins, parc, végétation, collisions, graphe de promenade
         maison.js     maison détaillée, intérieur, porte, coupe « maison de poupée »
         perso.js      Corps (état et pose procédurale) + Perso (personnage procédural, squelette 25 os)
         characters/   personnages modélisés (V2.1) : catalogue, bibliotheque (chargement glTF, cache),
                       correspondance (os du modèle ← pose procédurale), persoGltf, visage (morph targets),
                       conventions (noms d'os, d'expressions, de matériaux, budgets), fabrique (repli procédural)
         collisions.js collisions au sol, communes au joueur et aux PNJ
         navigation.js grille de passage, chemins A* lissés (PNJ, clic au sol, carte)
         ciel.js       ciel stylisé (dégradé par heure, halo du soleil)
         nuages.js     nuages moelleux instanciés, teintés par l'heure
         reglages.js   touches configurables, accessibilité, qualité (préférences de l'appareil)
         panneaux.js   pause, commandes, réglages, carte du quartier
         pnj.js        distribution des habitants et comportements
         controle.js   clavier, clic, joystick, caméra
         social.js     discussions, réactions, liaison avec les actions Destino
         hud.js        interface 3D, bulles, panneau de discussion
```

## 3. Pont avec Destino (contrat)

Défini dans `src/main.js` (`ouvrir3D`) :

```text
ouvrirQuartier(pont) → { fermer }
pont = {
  etat()          → S si une vie est en cours, sinon null (mode découverte)
  actionsRel(rid) → relActions(S, r), vide si un événement attend une réponse
  agir(a, v, x)   → handle(a, v, { dataset: { x } }) : même chemin qu'un clic
  occupe()        → true si un événement bloque les actions
  fermer()        → retour à la 2D, rafraîchissement de l'interface
  dev             → mesures affichées (images/s, appels de dessin)
}
```

Action ajoutée au jeu : `rel3d` (même logique que `relact`, renvoie le texte à la 3D au lieu d'un toast 2D), soumise au contrôle « réponds d'abord à l'événement en cours ».

| Donnée Destino | Usage 3D |
|---|---|
| `look` (peau, coiffure, yeux, barbe, corpulence, style, accessoires) | Construction du personnage |
| `age`, `genre` | Taille, proportions, posture |
| `relations` (`lien`, `rel`, `vivant`) | Qui habite la maison, qui est au parc ; affinité affichée |
| `relActions` / `relAction` | « Discuter » et « Se confier » comptent dans la vie |

## 4. Rendu et performance (en place)

- PBR, soleil directionnel, hémisphère, ciel physique (Rayleigh/Mie) piloté par l'heure, étoiles instanciées.
- Ombres PCF cadrées autour du joueur ; sonde de reflets du ciel ; brouillard atmosphérique.
- Post-traitement : ACES, bloom, étalonnage par courbes, vignette, grain ; SSAO et profondeur de champ en qualité haute.
- Décors fusionnés par matériau ; petits objets regroupés dans trois matériaux « déco » à couleurs par sommet ; végétation, fleurs, herbe, guirlandes et halos en instances fines.
- Chaque personnage = un seul maillage (couleurs par sommet, squelette, 2 influences d'os).
- Qualité adaptative (haut, moyen, bas) et résolution qui s'ajuste selon les images par seconde ; pause quand l'onglet est caché.

## 5. Points techniques à connaître

- **Vite et Babylon** : Babylon est exclu du pré-bundling (`optimizeDeps.exclude` dans `vite.config.js`). Sinon ses shaders, chargés par `import()` dynamique, s'enregistrent dans une seconde copie du ShaderStore et le rendu échoue en développement. Le build de production n'est pas concerné.
- **Modules à effet de bord** : Babylon 9 sépare ses modules « purs ». Il faut importer explicitement `Meshes/thinInstanceMesh`, `Culling/ray`, `Lights/Shadows/shadowGeneratorSceneComponent`, `Particles/particleSystemComponent` et les shaders du ciel (`@babylonjs/materials/sky/sky.vertex` et `sky.fragment`).
- **Version figée** : `@babylonjs/core` et `@babylonjs/materials` en 9.36.0 exactement.
- **Ordre des triangles** : Babylon attend un produit vectoriel opposé à la normale ; les géométries maison (`F.prisme`, halos) suivent cette convention.

## 6. Évaluation de la modularité (audit V2.0)

| Point | Évaluation |
|---|---|
| Séparation moteur / 3D | **Solide** : aucune écriture directe, contrôles du coffre conservés |
| Chargement à la demande | **Solide** |
| Interface du personnage (`Perso`) | **Bonne** : `placer`, `orienter`, `vitesse`, `assis`, `regard`, `emotion`, `geste`, `parle`. Remplaçable par un personnage glTF |
| Contenu du monde | **Faible** : décors codés en dur dans `monde.js` et `maison.js`, pas de format de scène ni de chargement d'assets |
| Navigation | **Faible** : graphe de points pour les PNJ, collisions boîtes et cercles pour le joueur ; pas de navmesh ; les PNJ ignorent les collisions |
| Caméra | **Partielle** : orbitale et discussion ; pas de modes isométrique, libre, ni de recentrage (F) |
| Entrées | **Partielle** : codes physiques (fonctionne en AZERTY et QWERTY) mais pas de réglage des touches ; la rotation se fait au clic gauche glissé |
| Bâtiments interactifs | **Absent** : pas de registre de lieux (horaires, services, actions) |
| Audio | **Absent** |

## 7. Trajectoire vers l'architecture cible

La feuille de route propose `src/world3d/{core,scenes,characters,…}`. On **garde `src/3d`** et on le restructure au fil des chantiers, quand un module grossit, plutôt que de tout renommer d'un coup :

| Étape | Restructuration |
|---|---|
| V2.1 | `src/3d/characters/` (chargeur glTF, bibliothèque de composants, morphs, éditeur) ; `src/3d/assets/` (chargement, cache, registre) |
| V2.2 | `src/3d/animation/` (machine à états, mélange, couches) |
| V2.3 | `src/3d/scenes/` (description de quartiers en données), `src/3d/navigation/` (navmesh), `src/3d/places/` (lieux interactifs) |
| V2.4 | `src/3d/lighting/` (sortie d'`ambiance.js`) |
| V2.8 | `src/3d/ui/`, `src/3d/audio/`, `src/3d/input/` (touches configurables) |

Assets binaires : `public/assets/3d/{characters,clothing,hair,buildings,furniture,vegetation,vehicles,animations,textures,hdri,materials}`, inscrits au [registre](ASSET_REGISTRY.md).

## 8. Dépendances

| Outil | Rôle | État |
|---|---|---|
| Babylon.js 9.36 (core) | Moteur 3D | **Installé** (le paquet `materials` n'est plus utilisé depuis le ciel stylisé) |
| WebGL2 | Rendu | **Utilisé** |
| WebGPU | Rendu avancé | Non activé ; à évaluer (Babylon le supporte, mais nos shaders et effets doivent être vérifiés) |
| `@babylonjs/loaders` 9.36 | Import glTF/GLB | **Installé** (V2.1) ; seul le chargeur glTF 2.0 est enregistré, téléchargé au premier modèle |
| Blender 4.x | Modélisation, rig, export | **Absent de cette machine** |
| Blender MCP | Pilotage de Blender | **Non disponible dans cette session** ; à installer et autoriser par l'équipe |
| MPFB (MakeHuman pour Blender) | Bases humaines (sorties CC0) | Candidat V2.1, à vérifier |
| glTF-Transform 4 + meshoptimizer + sharp + KTX-Software 4.4.2 | Optimisation des personnages (atlas, meshopt, textures KTX2 : ETC1S couleurs, UASTC normales) | **Installés** (V2.1.7 ; npm en dépendances de développement, KTX-Software sur le poste dans `C:/Program Files/KTX-Software`) ; décodeurs meshopt et KTX2 servis avec le jeu (`public/3d/decodeurs/`) |
| Mixamo | Animations de base | Candidat V2.2 ; conditions d'utilisation à vérifier pour un dépôt public |
| Havok / physique | Physique | Pas nécessaire avant V2.3 |
| Recast (navigation) | Navmesh | Candidat V2.3 / V2.7 |
| `playwright-core` | Captures et tests navigateur (`scripts/captures-3d.mjs`) | **Installé** (V2.1) ; pilote l'Edge ou le Chrome déjà présent, aucun navigateur téléchargé |
