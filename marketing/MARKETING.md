# Destino · plan marketing (TikTok d'abord)

Feuille de route : `docs/ROADMAP_POST_V1.4.md`, § 8. Rédigé le 17/12/2026, après la v1.9.1.
Principe : **raconter des vies réellement jouées**, pas vanter des fonctions.

## 1. Ce qu'on retient de Destiny Eleven

Jeu français sur navigateur (carrière de footballeur, de 16 ans à la retraite), sorti le 20 juillet 2026, juste après la Coupe du monde. C'est le cas le plus proche de Destino.

**Faits (sourcés)**
- Gratuit, sans téléchargement, sans compte, sans publicité. Dons facultatifs, sans avantage en jeu ([byothe](https://byothe.fr/destiny-eleven-jeu-simple-addictif-et-imprevisible/)).
- **Une carrière dure 3 à 5 minutes** en enchaînant les choix (25 à 30 minutes si on lit tout). Le créateur explique le succès ainsi : « vivre différentes carrières en quelques minutes » ([France 3](https://france3-regions.franceinfo.fr/normandie/seine-maritime/rouen/destiny-eleven-le-jeu-en-ligne-d-un-normand-qui-cartonne-vivre-plusieurs-carrieres-de-footballeur-en-quelques-minutes-plait-beaucoup-3392293.html)).
- À la fin, **une carte récapitulative du parcours se télécharge**. S'y ajoutent un défi du jour, un mode duel entre amis, des badges et des quêtes ([byothe](https://byothe.fr/destiny-eleven-jeu-simple-addictif-et-imprevisible/)).
- **Le déclic** : le streamer Kameto y a joué une trentaine de minutes en direct sur Twitch, puis d'autres l'ont suivi (Scipion, Domingo) ([Eurosport](https://www.eurosport.fr/football/il-a-cree-destiny-eleven-le-jeu-de-foot-de-lete-a-la-base-cetait-pour-faire-kiffer-mes-potes_sto23323032/story.shtml), [Ouest-France](https://www.ouest-france.fr/leditiondusoir/2026-08-17/qu-est-ce-que-destiny-eleven-ce-jeu-en-ligne-de-gestion-de-carriere-de-footballeur-qui-cartonne-af23f0fd-db27-4166-8c76-b7a93df63298)). Sur TikTok, ce sont surtout des joueurs qui filment leur carrière et y réagissent (« le jeu de dingue »).
- **Le moment** : la sortie a suivi de près la Coupe du monde, quand tout le monde parlait de foot.

**Chiffres annoncés, non vérifiés** : 150 000 joueurs le premier jour, puis jusqu'à 1,15 million en neuf jours. Ils varient d'un média à l'autre.

**Hypothèses (pas des faits)** : ce qui a fait percer le jeu tient en quatre points.
1. Une partie courte, qui se rejoue tout de suite.
2. Des retournements absurdes dont on veut rire à voix haute.
3. Une carte de fin qui se partage.
4. Un thème déjà au cœur des conversations.

## 2. Ce qui marche sur TikTok pour un jeu indépendant

Sources : [presskit.gg](https://presskit.gg/field-guides/tiktok-indie-game-marketing), [FindClout](https://findclout.com/blog/how-to-market-an-indie-game-on-tiktok), [Bugnet](https://bugnet.io/blog/tiktok-marketing-for-indie-games) et [Game Developer](https://www.gamedeveloper.com/game-platforms/from-400-to-20-000-wishlists-with-1-video-how-tiktok-can-make-your-game-go-viral). Ce sont surtout des agences ou des outils : à prendre comme des tendances.

- **L'image d'abord** : la première seconde décide. On montre une scène du jeu, pas un logo.
- **Peu de texte à l'écran** (environ cinq mots), sous forme de question plutôt que de description.
- **Les vidéos de joueurs et de créateurs font plus de vues que celles du studio.** Le but est de leur donner envie de filmer.
- **La régularité compte plus qu'un coup viral.** On vise trois vidéos par semaine pendant deux mois avant de juger.
- **La publicité payante est rarement rentable pour un jeu indépendant** : on ne la fait pas maintenant (et jamais sans accord).

## 3. Positionnement

- **La promesse** : *« Une vie entière. Chaque choix compte. »*
- **Pourquoi Destino** : tous les destins, pas seulement le foot (président, rappeur, chirurgien, caïd, influenceur…). Les conséquences reviennent des années plus tard, et le monde bouge autour de toi : élections, Coupe du monde, technologies.
- **Le ton** : adulte (PEGI 18), ironique, jamais moralisateur. Le côté sombre (prison, réseau, fraude) est ce qui se raconte le mieux.
- **À dire dans chaque vidéo** : *gratuit, dans le navigateur, sans compte.*
- **Attention à l'âge** : le public de TikTok est jeune. On ne montre ni drogue ni violence explicite à l'écran : prison, tribunal ou élection achetée suffisent. Le compte et les vidéos sont réservés aux 18 ans et plus.

## 4. La matière : des vies vraies

- `node scripts/histoires.mjs 400` simule 400 vies avec les vraies règles et classe les plus racontables dans `marketing/histoires.md`.
- Chaque vie a une **graine** : elle se rejoue à l'identique.
- `node marketing/captures-jeu.mjs` charge le vrai jeu au moment voulu (serveur de dev lancé) et le capture au format téléphone.

Exemples tirés de ces vies :
- **Kadiatou** (graine 70) : condamnée à 20 ans pour menaces envers un journaliste. Puis influenceuse, élue à 25 ans en achetant des voix, maire à 33 ans, cerveau d'un réseau, de nouveau condamnée à 64 ans… et réélue maire à 76 ans.
- **Lily** (graine 61) : détectée au foot à 12 ans, pro en Ligue 2 avec 142 609 € à 16 ans, jet privé à 21 ans, à −975 494 € et au tribunal à 24 ans.
- **Luis** (graine 103) : 23 ans de prison au total, cerveau de réseau à 45 ans, docteur en médecine à 46 ans, élu à 66 ans, de nouveau condamné à 67 ans.

## 5. Formats de vidéos (les 8 de la feuille de route, à tester)

Tournage : enregistrement d'écran sur téléphone, voix off ou texte. Durée de 20 à 45 s. La première seconde est la scène la plus forte, sans intro.

| Format | Accroche (≤ 1 s) | Déroulé | Question de fin (commentaires) |
|---|---|---|---|
| **Destin impossible** | « J'ai essayé de devenir président en partant de rien » | Vie accélérée, les étapes clés à l'écran | « Tu aurais fait quoi à 25 ans ? » |
| **Descente aux enfers** | « 16 ans : 142 609 €. 24 ans : −975 494 €. » | Retour en arrière : chaque mauvais choix | « À quel moment c'est parti en vrille ? » |
| **Vie parfaite** | « Je ne fais QUE des bons choix. Ça donne quoi ? » | Une vie sage du début à la fin, avec un rebondissement | « Ennuyeux ou réussi ? » |
| **Côté sombre** | « Le caïd te propose sa protection. » | On choisit, et on montre les conséquences sur des années | « Accepter ou refuser ? » |
| **Défi communautaire** | « Le commentaire le plus liké choisit ma vie » | Une décision par vidéo, en série | Le choix suivant est en commentaire |
| **Histoire imprévisible** | « Elle a acheté sa première élection à 25 ans » | La vie de Kadiatou en 30 s | « Elle méritait d'être réélue ? » |
| **Avant / après** | Photo d'album à 6 ans, puis à 80 ans | Les 6 photos de l'album, une ligne chacune | « Devine son métier » |
| **Une décision, plusieurs conséquences** | « Même vie, même tribunal : 3 avocats différents » | On recharge et on compare les trois issues | « Lequel tu prends ? » |

Séries récurrentes à installer (un rendez-vous fidélise) :
- **« Une vie par jour »** : une vie au hasard, résumée en 30 s.
- **« Tu acceptes ? »** : un dilemme, la réponse dans la vidéo suivante.
- **Le 1er de chaque mois** : *le destin du mois* (président, star, caïd…).

### Pubs animées « Le gros choix » (sans capture d'écran)

Trois pubs verticales de 13 à 17 s. Elles sont animées avec les vrais dessins du jeu : personnages (`avatarSVG`) et décors (`sceneSVG`), donc dans la même DA que le jeu. Chaque pub suit le même déroulé :

1. **Accroche** : le personnage en gros plan dans son décor, avec la carte d'événement du jeu dès la première image. Son visage s'inquiète.
2. **Le gros choix** : la caméra recule et la feuille de choix monte. Le doigt hésite d'un choix à l'autre, revient sur le bon, puis appuie.
3. **L'issue**, avec le texte exact du jeu. Le visage change.
4. **La suite de sa vie** en accéléré, tirée d'une vie simulée (voix, finale).
5. **Carte de fin** : une question pour les commentaires, le logo qui se dessine et l'adresse du site.

| Pub | Durée | Choix | Suite montrée |
|---|---|---|---|
| `caid` | 12,9 s | Accepter / Refuser / Le défier devant tout le monde | l'autre issue possible (mitard) |
| `voix` | 17 s | Porte-à-porte / Réseaux / Acheter des voix | maire à 33 ans, prison à 64, de nouveau maire à 76 |
| `finale` | 16,5 s | Prendre tes responsabilités / Jouer collectif | star à 19 ans, prison à 24, surendettée à 30 |

- **Sans son** : sur TikTok, on ajoute un son tendance dans l'application, c'est même conseillé pour la portée.
- **Honnêteté** : les mentions disent « simulée par le jeu ». Ce sont des vies jouées au hasard par un script, avec les vraies règles.
- **Refaire ou modifier une pub** : éditer `PUBS` dans `marketing/pubs/generer.mjs`, lancer `node marketing/pubs/generer.mjs`, puis `cd marketing/pubs/<nom>` et `npx hyperframes render -q delivery -o ../../sortie/pubs/destino-<nom>.mp4`. Pour regarder une image précise : `npx hyperframes snapshot --at 4.5`.

## 6. Calendrier

- **Semaines 1 et 2** :
  - créer le compte (avatar `sortie/avatar-tiktok-1080.png`) et poster les 5 couvertures de `sortie/` comme premières vidéos (capture + voix) ;
  - 3 vidéos par semaine (lundi, mercredi, samedi, vers 18 h-20 h) ;
  - noter les vues, le taux de visionnage complet et les commentaires.
- **Semaines 3 et 4** :
  - doubler le format qui a le mieux marché ;
  - lancer la série « Le commentaire choisit ma vie ».
- **Mois 2** : contacter **3 à 5 créateurs** qui jouent à des jeux de navigateur ou à des simulateurs de vie, avec un message personnel, le lien et deux histoires prêtes à jouer. Le déclic de Destiny Eleven est venu d'un streamer, pas d'une publicité.
- **Avril 2027** : la vraie présidentielle française arrive, et le jeu a aussi une présidentielle fictive en 2027. Formats possibles : *« J'ai fait gagner chaque parti dans Destino : voilà ce que ça change pour tes impôts »*, ou *« Devenir président en 2027 en partant de rien »*. Partis fictifs uniquement : aucun vrai candidat.
- **Été 2030** : Coupe du monde. Le footballeur du jeu peut la jouer (v1.9.1).

## 7. Ce qui aiderait dans le jeu (à décider ensemble, rien n'est lancé)

1. **Une vie en 5 minutes** : un mode rapide où une partie entière tient en quelques minutes. C'est la première raison du succès de Destiny Eleven ; une vie de Destino est aujourd'hui bien plus longue.
2. **Mettre en avant l'image souvenir de fin** (elle existe déjà, 1080 × 1350, partage sur téléphone) : un bouton plus visible, avec le logo et l'adresse du site dessus.
3. **Le destin du jour** : la même graine pour tout le monde ce jour-là, pour comparer « ta Kadiatou » à celle des autres.
4. **Partager une graine** : un lien qui fait rejouer la même vie de départ (« essaie de faire mieux que moi »).
5. **Mesurer d'où viennent les joueurs**, dans le respect de la vie privée : il faut un compteur anonyme, donc un service extérieur. À décider avec toi.

## 8. Fichiers

- `marketing/logo/marques.js` : les marques (A carrefour, retenu ; B route ; C dé). `planche.mjs` → `planche-logos.png`.
- `marketing/visuels.mjs` → `marketing/sortie/` : logo 1024 (fond transparent), avatar TikTok, logos horizontaux clair et sombre, bannière YouTube, 5 couvertures TikTok 1080 × 1920.
- `marketing/captures-jeu.mjs` → `marketing/captures/` : vraies captures du jeu au format téléphone.
- `scripts/histoires.mjs` → `marketing/histoires.md` : les vies racontables.
- `marketing/pubs/generer.mjs` → `marketing/pubs/{caid,voix,finale}/` (projets HyperFrames), puis rendus dans `marketing/sortie/pubs/destino-*.mp4`.

Zones sûres TikTok respectées : rien d'important au-dessus de 200 px, sous 1 560 px ou à droite de 940 px. La grille du profil recadre au centre.
