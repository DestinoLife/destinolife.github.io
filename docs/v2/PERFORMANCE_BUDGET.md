# Destino 2.0 : budget de performance

On n'annonce que ce qui est mesuré. Chaque mesure précise l'appareil et la méthode.

## 1. Mesures de la v0.13.1 (30 novembre 2026)

Méthode : navigateur intégré à l'application Claude (Chromium, WebGL2) sur le PC de développement Windows 11, page de 1280 × 760, compteur interne du jeu (`?dev`, instrumentation Babylon).

| Scène | Profil | Images/s | Appels de dessin | Résolution adaptative |
|---|---|---|---|---|
| Rue devant la maison, golden hour | Haut | 56 à 58 | 140 à 149 | ×1,0 à ×1,1 |
| Parc, nuit (halos, guirlandes, lucioles) | Haut | 52 | 145 | ×1,05 |
| Intérieur en coupe, soir | Haut | 49 | 109 | ×1,25 |
| Gros plan de discussion (profondeur de champ) | Haut | 50 à 56 | ≈ 140 | ×1,0 |
| Écran 375 × 812 (émulation mobile) | Bas | 120 | 93 | ×1,25 |

Limites de ces mesures :
- Le navigateur intégré n'est pas un navigateur de joueur ; les chiffres peuvent différer dans Chrome ou Firefox.
- La ligne « mobile » est une **émulation** sur la carte graphique du PC : elle valide la mise en page et le profil bas, **pas** les performances d'un vrai téléphone. Aucun téléphone réel n'a été mesuré.
- Aucun PC portable modeste n'a été mesuré.

Poids (build de production) :

| Fichier | Taille | Compressé (gzip) | Chargé quand |
|---|---|---|---|
| Jeu principal (`index-*.js`, sans Babylon) | 611 Ko | 220 Ko | Toujours |
| Quartier 3D + Babylon | 2 086 Ko | 529 Ko | Au clic sur « Quartier 3D » |
| Shaders Babylon (fichiers séparés) | quelques dizaines de Ko chacun | | À la demande |

## 2. Budgets cibles

| | Faible | Équilibré | Élevé | Ultra |
|---|---|---|---|---|
| Correspondance actuelle | Bas | Moyen | Haut | (à créer) |
| Ombres | 1024, PCF basse | 2048, PCF moyenne | 2048, PCF haute | Cascades, contact |
| SSAO | non | non | oui | oui, plus d'échantillons |
| Profondeur de champ (discussions) | non | non | oui | oui |
| Lumières ponctuelles intérieures | 1 | 2 | 3 | 4+ |
| Personnages visibles (détaillés) | 6 | 8 | 10 | 14 |
| Herbe et fleurs | réduites | complètes | complètes | denses |
| Résolution maximale | ×1,25 | ×1,5 | ×2 | ×2 |
| Appels de dessin (par image) | ≤ 100 | ≤ 130 | ≤ 160 | ≤ 220 |
| Cible | ≈ 30 i/s (téléphone récent) | 30 à 60 i/s (portable) | 60 i/s (PC de jeu) | 60 i/s (PC haut de gamme) |

## 3. Budgets par asset (à partir de V2.1)

| Asset | LOD0 | LOD1 | LOD2 | Textures |
|---|---|---|---|---|
| Personnage (corps + tête) | ≤ 20 000 triangles | ≤ 7 000 | ≤ 2 000 | 2048 px (visage/corps), KTX2 |
| Vêtement | ≤ 6 000 | ≤ 2 000 | fusionné | 1024 px |
| Coiffure | ≤ 8 000 | ≤ 3 000 | volume simple | 1024 px, alpha testé |
| Bâtiment modulaire | ≤ 15 000 | ≤ 4 000 | silhouette | atlas partagé |
| Meuble | ≤ 3 000 | ≤ 800 | | atlas partagé |

Règles :
- Matériaux partagés et atlas dès que possible ; instancing pour tout ce qui se répète.
- Aucune allocation dans la boucle de rendu ; pause quand l'onglet est caché.
- Chaque nouvel effet est mesuré avant/après et peut être désactivé séparément.

## 4. Mesures

Outil : `node scripts/mesure-gpu.mjs [--qualite=…]` (Edge sans fenêtre avec accélération matérielle ; affiche la carte graphique utilisée).

| Appareil | Date | Qualité | Images/s | Remarque |
|---|---|---|---|---|
| PC portable, Intel intégré, 1080p | 10 déc. 2026 | Moyenne | 58 à 65 | Résolution interne ×0,64 à 0,71 |
| PC portable, Intel intégré, 1080p | 10 déc. 2026 | Haute | 36 à 52 | Trop lourd : la qualité automatique ne la choisit plus sur carte intégrée |
| PC portable, Intel intégré, 1080p | 11 déc. 2026 | Moyenne, 11 personnages modélisés non optimisés | 38 à 52 | 196 à 229 appels, résolution ×0,60 à 0,64 |
| PC portable, Intel intégré, 1080p | 11 déc. 2026 | Moyenne, 11 personnages modélisés optimisés (V2.1.7) | 51 à 66 | 149 à 164 appels (procéduraux : 126 à 145), résolution ×0,64 à 0,71 |
| PC portable, Intel intégré, 1080p | 11 déc. 2026 | Moyenne, 11 personnages modélisés, textures KTX2 (BC7) | 55,6 à 64,6 | 149 à 164 appels ; procéduraux dans la même session : 58,9 à 68,3 |
| PC portable, Intel intégré, 1080p | 11 déc. 2026 | Basse, 8 personnages modélisés optimisés | 58 à 64 | 145 à 160 appels (procéduraux : 123 à 142) : au-dessus du budget de 100, à cause du décor |

Mémoire : cinq ouvertures et fermetures de la 3D, 63 à 113 Mo de mémoire JS sans croissance (`npm run verifier-3d`).

Reste à mesurer : un vrai téléphone Android récent et un iPhone (profil bas), et 30 minutes de jeu continu.
