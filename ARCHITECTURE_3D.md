# Destino 3D : architecture

Direction : semi-réaliste stylisé, chaleureux et premium. Lumière de fin de journée, intérieurs lumineux, personnages expressifs, interface crème et terracotta.

## Principes

1. **Le jeu reste le jeu.** Le moteur de Destino (`src/engine`) ne change pas. La 3D est une **vue** de l'état, comme l'est l'interface 2D.
2. **La 3D ne coûte rien à qui ne l'ouvre pas.** Tout le dossier `src/3d` et Babylon.js sont chargés à la demande (`import()` dynamique), dans un fichier séparé. Le jeu 2D garde son poids actuel.
3. **Aucune écriture directe dans l'état.** La 3D lit `S` (lecture seule) et passe ses actions par `handle()` comme un clic 2D : le coffre anti-triche (Hitman) contrôle tout de la même façon. Ouvrir la 3D est une action d'interface (`UI_ONLY`).
4. **Qualité adaptative.** Trois niveaux (haut, moyen, bas), choisis selon l'appareil, et une résolution qui s'ajuste toute seule pour tenir 60 images par seconde.

## Pont avec Destino

```
main.js ── import('./3d/index.js') ──► ouvrirQuartier(pont)
pont = {
  etat()            → S en lecture seule (null en mode démo)
  agir(a, v, x)     → handle(a, v) : même chemin qu'un clic, contrôlé par le coffre
  fermer()          → retour à l'interface 2D
  dev               → affiche images/s et appels de dessin
}
```

| Système Destino | Dans la 3D |
|---|---|
| Apparence (`look` : peau, coiffure, yeux, barbe, corpulence, style) | Construction du personnage 3D, joueur et proches |
| Relations (`relations`, `lien`, `rel`) | Les proches vivent dans le quartier : famille à la maison, amis au parc |
| Actions de relation (`relAction` : passer du temps, se confier) | Les discussions 3D comptent dans la vie, une fois par an comme en 2D |
| Âge | Taille et proportions (enfant, adulte, âgé) |

## Modules (`src/3d`)

| Fichier | Rôle |
|---|---|
| `index.js` | Montage : canevas, chargement, boucle, qualité adaptative, fermeture propre |
| `ambiance.js` | Soleil, ciel physique, cycle jour/nuit, météo douce, ombres, reflets, post-traitement |
| `textures.js` | Textures procédurales (bois, pavés, herbe, tuiles, tissu) et leurs cartes de relief |
| `materiaux.js` | Bibliothèque de matériaux PBR |
| `geo.js` | Formes, fusion des maillages statiques par matériau (peu d'appels de dessin) |
| `monde.js` | Rue, maisons voisines, parc, végétation, collisions |
| `maison.js` | Maison détaillée : murs, fenêtres, porte, intérieur meublé, cheminée, coupe quand on entre |
| `perso.js` | Personnage : squelette, géométrie depuis le `look`, animation procédurale (marche, respiration, regard, clignements, gestes, émotions) |
| `pnj.js` | Vie des PNJ : flâner, s'asseoir, discuter entre eux, réagir au joueur |
| `controle.js` | Clavier ZQSD/flèches, clic pour aller, joystick mobile, caméra fluide |
| `social.js` | Discussions avec le joueur : choix, réactions selon l'affinité, lien avec Destino |
| `hud.js` + `style-3d.css` | Interface premium : cartes, bulles, panneau de discussion, chargement |

## Rendu

- PBR, lumière directionnelle chaude, hémisphère pour l'ambiant, ciel physique (Rayleigh/Mie) piloté par l'heure.
- Ombres douces (PCF) cadrées autour du joueur pour rester nettes.
- Reflets : sonde du ciel rafraîchie quand l'heure change (vitres, eau, sol mouillé).
- Post-traitement : tone mapping ACES, bloom léger, étalonnage (ombres froides, hautes lumières dorées), vignette, grain fin, occlusion ambiante (SSAO, niveau haut), profondeur de champ pendant les discussions (niveau haut).
- Jour/nuit : clés d'ambiance (aube, matin, midi, golden hour, crépuscule, nuit) interpolées. La nuit, fenêtres, lampadaires et cheminée s'allument.
- Météo : clair, nuageux, pluie douce (particules, sol mouillé plus brillant).

## Performance (budget)

| | Haut (PC) | Moyen | Bas (mobile) |
|---|---|---|---|
| Ombres | 2048, PCF haute | 1024 | 1024, PCF basse |
| SSAO, profondeur de champ | oui | non | non |
| Lumières intérieures | 3 | 2 | 1 |
| Herbe, fleurs | complètes | complètes | réduites |
| Résolution | jusqu'à ×2 | jusqu'à ×1,5 | ×1 |

- Objectif : moins de 150 appels de dessin. Les décors fixes sont fusionnés par matériau, la végétation est instanciée, chaque personnage est **un seul maillage** (couleurs par sommet, squelette).
- Pas d'allocation dans la boucle de rendu (vecteurs réutilisés).
- Pause automatique quand l'onglet est caché.

## Suite prévue

1. **Personnages artistes.** `perso.js` expose une interface (`marcher`, `regarder`, `geste`, `emotion`, `assis`). Des personnages glTF modélisés et riggés dans Blender (Draco + KTX2) pourront la remplacer sans toucher au reste.
2. **Bâtiments accessibles par zones.** Chaque intérieur devient un `AssetContainer` chargé à l'approche (appartement, bureau, bar, salle de sport).
3. **Le temps de Destino dans la 3D.** Le bouton « Vieillir d'un an » et les événements s'ouvrent depuis le quartier ; le logement, le métier et l'argent changent le décor.
4. **Plus de quartiers.** Cité, centre-ville, villa, selon le logement du joueur.
