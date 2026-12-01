# Destino 2.0 : rapports de validation

Chaque chantier ajoute un rapport : ce qui a été testé, comment, avec quel résultat, et ce qui reste. Pas de note sans inspection réelle.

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
