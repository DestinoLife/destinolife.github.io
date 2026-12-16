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

## 3. Reste pour la V1.6

- **Suivi entre systèmes** : la feuille de route demande qu'une intrigue touche plusieurs systèmes. Aujourd'hui, ses effets passent par la popularité, les sponsors, le casier, l'avis de recherche et l'argent. Il reste à faire réagir les proches, par exemple un conjoint qui découvre la double vie.
- **Dérive autoritaire graduée** : la jauge `aut` existe déjà. Il reste à afficher ses paliers (démocratique, autoritaire, concentration du pouvoir, dictature) dans le panneau du pouvoir.
- Des intrigues de plus par destin (rap, cinéma, police), pour baisser le tronc commun, encore à 31 %.
