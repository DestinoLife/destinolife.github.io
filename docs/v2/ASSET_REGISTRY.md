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
| chr-base-mpfb-f / -h | Personnages (corps de base, **non publiés**) | MPFB 2.0.18 (MakeHuman pour Blender), généré par `tools/blender/creer_base_mpfb.py` | Maillage de base, cibles et poids MakeHuman : CC0 (mention dans `base.obj` de MPFB). MPFB lui-même : GPL-3.0, qui ne couvre pas ce qu'il produit | `public/3d/personnages/adulte_f.glb`, `adulte_h.glb` (non versionnés) | 18 714 triangles, squelette Mixamo 52 os, 8 expressions ARKit, matériaux peau, yeux, bouche |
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
