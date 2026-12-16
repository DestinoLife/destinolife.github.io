# Audit V1.6 · Dark Side & Life Stories

Audit du 16 décembre 2026 sur `main` (v1.5). Référence : [`ROADMAP_POST_V1.4.md`](ROADMAP_POST_V1.4.md), § 4.

## 0. Constat mesuré

- **Living Stories existe** (`src/engine/stories.js`) : une décision plante une graine (`seme`), qui revient des années plus tard (`suite`).
- **Mais aucun récit ne touchait les grands destins.** Sur 30 graines, toutes concernent la vie ordinaire : travail, école, amitié, voisinage. Il n'y en avait aucune en politique, en sport, en entreprise ou dans le crime.
- **Aucun récit ne dépassait un rebond** : une graine, puis une seule suite.
- Pourtant, rien dans le moteur ne l'empêche. Une `suite` peut planter la graine suivante (`seme`), et le nom du personnage (`nomFil`) se transmet d'étape en étape. **Aucun nouveau système n'est donc nécessaire.**
- Ce qui existait déjà, sous forme de moments isolés sans suite :
  - **pouvoir :** une jauge d'autoritarisme (`s.pouvoir.aut`), la popularité, l'armée, la tension, et la dictature ;
  - **sport :** le dopage et les paris truqués ;
  - **entreprise :** la fraude à la TVA et le redressement fiscal ;
  - **crime :** le braquage, en trois étapes enchaînées par `chain`.

## 1. Fait : quatre intrigues de plusieurs années

Elles sont dans `src/data/scenarios/intrigues.js`. Chacune est menée par le même personnage, et les choix illégaux portent la mention « Illégal ».

| Intrigue | Départ | Étapes |
|---|---|---|
| **Le prix du pouvoir** (élu) | Un industriel veut financer ta campagne | faveur (marché public), journaliste, dérive (état d'urgence ; **dictature possible pour un président**), ou vengeance de l'industriel si tu refuses |
| **La nuit avant le match** (foot, basket) | Carré VIP la veille d'un match | vidéo compromettante et sponsor, entraîneur (« le foot ou ton ami »), chantage si tu as payé pour effacer la vidéo |
| **Le prix de l'ambition** (patron) | L'associé veut maquiller les comptes | la comptable, le journaliste, l'aveu de l'associé (assumer, se défendre, recommencer), ou débauchage si tu refuses |
| **L'ancien ami** (milieu du crime) | Garder un sac pour 10 000 € | la dette envers le réseau, la sortie (aider, dénoncer, prendre sa place), ou le retour de l'ami sorti de prison si tu refuses |

Chaque intrigue a une branche honnête et une branche sombre. Les deux sont jouables, et elles ne se terminent pas pareil.

## 2. Mesure (`scripts/audit-intrigues.mjs`, 60 vies par intrigue, choix au hasard)

| Intrigue | Commencée | 3 étapes ou plus |
|---|---|---|
| Politique | 40 % | 27 % |
| Sport | 45 % | 32 % |
| Entreprise | 70 % | 25 % |
| Crime | 82 % | 8 % |

## 2 ter. Fait : rap, cinéma, police

| Intrigue | Départ | Étapes | Commencée | 3 étapes ou plus |
|---|---|---|---|---|
| **L'argent du quartier** (rap) | Un grand du quartier finance l'album | clash avec un rival (répondre en musique ou « laisser régler »), descente de police au studio, ou album sans label si tu refuses | 40 % | 25 % |
| **Le silence du plateau** (cinéma) | Le rôle de ta vie chez un producteur redouté | accident de cascade et fausse déclaration, procès, cérémonie face au cascadeur ; si tu refuses, les témoins parlent des années plus tard | 43 % | 17 % |
| **L'indic** (police) | Un dealer donne des noms contre ton silence | IGPN, ou vengeance du dealer depuis sa cellule ; si tu l'arrêtes, il t'attend à sa sortie | 47 % | 10 % |

En chemin, le script a trouvé un effet `arrest` mal formé, qui aurait planté pendant une partie. `scenarios-audit.mjs` vérifie maintenant sa forme.

## 2 bis. Fait : proches et dérive autoritaire

- **Face cachée** : un choix illégal d'une intrigue laisse une trace (`pol_dette`, `pol_marche`, `biz_maquille`, `foot_efface`, `ombre_sac`), tout comme un métier criminel ou une stat crime d'au moins 45.
  - Le conjoint peut la découvrir (`proche_double_vie`) : avouer, mentir ou promettre d'arrêter. Une promesse revient 2 à 4 ans plus tard (`proche_promesse`) : as-tu tenu parole ?
  - Un enfant de 16 ans ou plus peut lire l'article (`enfant_double_vie`).
  - Mesure : les proches réagissent dans 52 % des vies concernées.
- **Paliers de dérive** (`palierDe`, `pouvoir.js`) : démocratie (0), démocratie autoritaire (25), pouvoir concentré (50), au bord de la dictature (75), dictature (régime).
  - Le panneau du pouvoir affiche le régime dans le bilan, et le palier à côté de la jauge.
  - Le journal annonce chaque bascule (« Ton pays bascule : pouvoir concentré ») et chaque retour en arrière.
  - Vérifié par un rendu du panneau dans Node. Pas encore vu dans le navigateur : il faudrait une partie arrivée à la présidence.

## 3. Reste pour la V1.6

- Tronc commun remesuré le 16/12 (800 vies) : 29-30 % (passif), 26 % (curieux), contre 31 % avant les intrigues. Baisser le poids des récits courts (0,5 → 0,4) l'aggrave (30 %), baisser celui des 8 événements génériques les plus fréquents ne change rien : le tronc commun est structurel (jeunesse et jalons communs à toutes les vies). Pour passer sous 25 %, il faut du contenu propre à un mode de vie, pas des réglages de poids.
