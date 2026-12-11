# Destino 2.0 : registre des assets

Le dépôt est **public** : chaque asset doit pouvoir y être redistribué. Avant tout ajout : vérifier la licence, noter la source, ne jamais publier de clé d'API.

## Règles

- Licences acceptées sans discussion : **CC0**, création originale de l'équipe.
- À examiner au cas par cas : CC-BY (attribution obligatoire, ici et dans le jeu), conditions propres à un service (Mixamo, Meshy, Tripo, Sketchfab).
- Refusées : licences « usage personnel », « éditoriales », sans redistribution, extractions de jeux commerciaux, assets imitant des personnages ou lieux protégés.
- Les planches d'inspiration de l'équipe ne sont pas des assets : rien n'en est extrait.
- Un asset n'entre dans le jeu qu'après inspection dans Blender et dans Destino (voir le processus de la [feuille de route](ROADMAP.md#6-pipeline-blender)).

## État au 1er décembre 2026

**Aucun asset externe.** Tout le contenu 3D de la v0.13.1 est généré par le code au chargement :

| Identifiant | Catégorie | Source | Licence | Fichier | Détails |
|---|---|---|---|---|---|
| tex-procedurales | Textures | Code (`src/3d/textures.js`) | Original | aucun fichier | Parquet, dalles, herbe, enduit, tuiles, asphalte, gravier, brique, tissu, tapis, bois, rayures, 3 tableaux ; 512 px (256 px sur mobile) + cartes de relief |
| mat-pbr | Matériaux | Code (`src/3d/materiaux.js`) | Original | aucun fichier | ≈ 60 matériaux PBR, dont 3 « déco » à couleurs par sommet |
| geo-decor | Bâtiments, mobilier, végétation | Code (`monde.js`, `maison.js`) | Original | aucun fichier | Formes paramétriques fusionnées par matériau |
| perso-procedural | Personnages | Code (`perso.js`) | Original | aucun fichier | Squelette 25 os, corps en sections, visage en formes simples |
| ciel | Ciel | Babylon `SkyMaterial` | Apache 2.0 (Babylon.js) | dépendance npm | Ciel physique |
| meshopt-decoder | Décodeur de géométrie compressée | `meshoptimizer` 1.3 (npm), copié dans `public/3d/decodeurs/` par `tools/optimiser-personnages.mjs` | MIT (Arseny Kapoulkine) | `public/3d/decodeurs/meshopt_decoder.js` | V2.1.7 : servi avec le jeu au lieu du CDN de Babylon |
| ktx2-decoders | Décodeur et transcodeurs de textures KTX2 | CDN officiel de Babylon.js, version 9.36.0 (`zstddec.wasm` : racine du CDN), copiés par `tools/telecharger-decodeurs-ktx2.mjs` le 11 déc. 2026 | Apache 2.0 (Babylon.js) ; transcodeurs Basis Universal : Apache 2.0 (Binomial) ; zstd : BSD (Meta) | `public/3d/decodeurs/ktx2/` (10 fichiers, 669 Ko) | V2.1.7 : servis avec le jeu, aucun appel au CDN pendant la partie |
| chr-base-mpfb-f / -h | Personnages (corps de base, **non publiés**) | MPFB 2.0.18 (MakeHuman pour Blender), généré par `tools/blender/creer_base_mpfb.py` | Maillage de base, cibles et poids MakeHuman : CC0 (mention dans `base.obj` de MPFB). MPFB lui-même : GPL-3.0, qui ne couvre pas ce qu'il produit | `public/3d/personnages/adulte_f.glb`, `adulte_h.glb` (non versionnés) | 18 714 triangles, squelette Mixamo 52 os, 8 expressions ARKit, matériaux peau, yeux, bouche |
| chr-mpfb-{f,h}-{tshirt,short,manches,chemise,veste,costume,salopette} | Personnages habillés (V2.1.4 : 14 coupes, couleurs données par le jeu ; test `?perso3d=mpfb`, pas encore activés pour les joueurs) | Générés par `tools/blender/variantes.sh` : corps MPFB + paquet « MakeHuman system assets », couches et textures neutralisées par `tools/blender/vetements.py` | **CC0** : licence vérifiée dans le manifeste du paquet (`packs/makehuman_system_assets.json`, chaque élément « CC0 »). Téléchargé le 10 déc. 2026 depuis files.makehumancommunity.org | `public/3d/personnages/adulte_{f,h}_{coupe}.glb` (1,3 à 1,6 Mo) | Tenues female_casualsuit01, female_elegantsuit01, male_casualsuit01/02/04/05, male_elegantsuit01, male_worksuit01 (bermuda : jean coupé) ; chaussures shoes01 à 06 ; sourcils eyebrow002/004 ; cils eyelashes01 ; yeux low-poly. 24 600 à 36 000 triangles, textures WebP ≤ 1024 px, logos effacés ; expressions et formes du visage (V2.1.5 : cibles MakeHuman nose, chin, mouth, cheek, CC0) |
| chr-peau-detail-{f,h}, chr-yeux-brun | Textures (peau jeune neutralisée, iris) | Paquet « MakeHuman system assets » : skins/young_caucasian_*, eyes/materials/brown* | CC0 (manifeste du paquet) | intégrées aux `.glb` des personnages (WebP 1024 px) | Logo MakeHuman effacé des textures de 4 tenues (female_casualsuit01/02, male_casualsuit02/04) ; male_casualsuit06 écartée (logo impossible à effacer) |
| chr-coif-{f,h}-{court,fade,long,queue,tresses} | Coiffures (V2.1.3) | Paquet « MakeHuman system assets » : hair/bob01, short01–03, long01, ponytail01, braid01, ajustées par MPFB (`creer_base_mpfb.py --coiffures`) | CC0 (manifeste du paquet) | `public/3d/personnages/coiffures/*.glb` (140 à 440 Ko) | Rattachées au squelette du corps par le jeu ; textures éclaircies (teinte du joueur) |
| chr-mpfb-{bebe,enfant,ado}-* | Personnages par classe d'âge (V2.1.6) : bébé (0–2 ans, 2 fichiers), enfant (3–10 ans) et ado (11–15 ans), 3 coupes × 2 genres chacun, et leurs coiffures (`coiffures/{enfant,ado,bebe}_*.glb`) ; adultes : clé de forme « vieillesse » | Mêmes sources que les adultes : corps MPFB au curseur d'âge MakeHuman (1, 7, 14 ans ; 78 ans pour la clé « vieillesse »), vêtements et coiffures du paquet « MakeHuman system assets », coiffures originales de `accessoires_tete.py`, générés par `tools/blender/variantes.sh` | **CC0** (cibles d'âge MakeHuman et paquet d'assets, voir ci-dessus) ; créations originales du projet | `public/3d/personnages/{bebe,enfant,ado}_*.glb` (1,3 à 1,5 Mo), `coiffures/*_*.glb` ; dossier total 55 Mo (24 Mo avant) | Un squelette par classe d'âge, donc des coiffures propres à chaque classe ; pas de barbe avant 16 ans ; bébés pieds nus avec un duvet |
| chr-coif-{f,h}-{rase,afro,boucles,chignon}, chr-coif-f-foulard, chr-barbe-h-{trois,barbe,moustache,bouc} | Coiffures et barbes (V2.1.3) | Créations originales de l'équipe Destino, générées par `tools/blender/accessoires_tete.py` (coques et enveloppes construites sur le corps CC0, textures générées par le script) | Original, CC0 | `public/3d/personnages/coiffures/`, `barbes/` (70 à 260 Ko) | Barbes avec expressions du visage ; aucun motif ni logo |
| test-mannequin | Personnage de **test** (jamais montré aux joueurs) | Code (`scripts/mannequin-test.mjs`) | Original, CC0 | `public/3d/test/mannequin.glb` (69 Ko) | Boîtes rigides, 27 os aux noms Mixamo en pose T, 10 morph targets ARKit, 7 matériaux nommés selon la convention ; sert à tester le chargeur (`?perso3d=mannequin`) |

## Modèle de fiche (à remplir pour chaque nouvel asset)

| Champ | Valeur |
|---|---|
| Identifiant | `chr-base-adulte-f-01` |
| Nom | |
| Catégorie | personnage / vêtement / coiffure / bâtiment / mobilier / végétation / véhicule / animation / texture / HDRI / matériau |
| Auteur | |
| Source (URL) | |
| Licence | |
| Fichier Blender source | `art/blender/…` (hors build) |
| Fichier exporté | `public/assets/3d/…/*.glb` |
| Triangles (LOD0 / LOD1 / LOD2) | |
| Textures (taille, format) | |
| Matériaux | |
| Animations / morph targets | |
| Date de modification | |
| Validé dans Destino | oui / non (lien vers le rapport) |

## Assets

_Aucun pour l'instant. Les premiers arriveront avec le chantier [V2.1](V2.1_CHARACTER_STUDIO.md)._

V2.1.7 : les fichiers `chr-*` publiés dans `public/3d/personnages/` sont des versions optimisées (atlas, meshopt, textures KTX2 encodées par KTX-Software, outil Apache 2.0 non publié) des sources Blender gardées dans `assets/personnages/`, avec les mêmes licences.
