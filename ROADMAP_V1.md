# Destino : feuille de route v0.9 → v1.0

> Le monde 3D (Destino 2.0) a sa propre feuille de route : [docs/v2/ROADMAP.md](docs/v2/ROADMAP.md).

Backlog issu du blueprint « DestinoLife Dev Blueprint » (25 novembre 2026), après audit du dépôt en v0.9.4. **Toutes les phases sont terminées.**

## Audit par axe

État à jour en **v1.4** (15 décembre 2026). L'audit de départ (v0.9.4, 25 novembre 2026) reste lisible dans l'historique Git de ce fichier.
Légende : **présent** (fonctionne, à préserver), **partiel** (existe mais superficiel), **absent**.

| Axe | État en v1.4 | Ce que fait le jeu |
|---|---|---|
| B · PNJ autonomes | présent | Traits, métier, couple, enfants, fortune et mémoire propres ; sentiments (admiration, rancune, jalousie), liens entre PNJ, initiatives (v0.10). |
| G · Dynasties | présent | Héritage sur plusieurs générations, grands-parents, oncles, cousins, petits-enfants ; reprise de la vie d'un enfant depuis l'écran de fin. |
| H · Ambitions | présent | Une ambition choisie par vie, ambitions accomplies ou abandonnées, 24 défis persistants. |
| A · Banque, immobilier | présent | Livret, crédits avec échéancier, assurances, locataires, fichage ; découvert plafonné et dossier de surendettement (v1.4). |
| E · Compétences | présent | Expérience par compétence avec plafond annuel, gagnée par le travail, les études et les choix. |
| Carrières, études | présent | 32 métiers ; filières, stages, employeurs et collègues ; trois gestes par métier, renom (prime de salaire), nouveaux échelons au sommet et titres au féminin (v1.4). |
| C · Entreprises | présent | 12 types avec un modèle et des décisions par secteur, dont la start-up et le **casino** (v1.4 : offre de jeux, limites de mise, gros joueurs, surveillance, jeu responsable). |
| D · Réputation | présent | Réputations par milieu, notoriété, contrats, agents, compétitions, reconversion. |
| F · Époques | présent | Naissance de 1950 à 2025, catalogues et téléphone selon l'époque. |
| Pouvoir | présent | Maire et président : impôts (jusqu'à zéro), budget, projets, pleins pouvoirs, diplomatie et guerres (v1.4). |
| Téléphone | présent | Messages, Contacts, Instapic, Actus, Banque, Immo, Emploi, Rencontres, Mail, Santé. |
| Living Stories | présent | 836 événements, dont 452 « Vraies vies » (61 pour l'enfance et l'adolescence) ; 22 récits reviennent des années plus tard, dont 4 commencés dans l'enfance. |
| Personnages 2D | présent | Personnages redessinés, éditeur complet, coiffeur, boutique, tatoueur, tenues selon la météo et l'occasion, album de fin de vie (v1.4). |
| Stabilité | présent | Sauvegarde signée, export et import, 67 tests anti-triche, 300 vies simulées sans avertissement, audit des scénarios et des entreprises. |

## Phases

Chaque phase est une version jouable, testée (simulation de 300 vies, anti-triche) et publiée.

| Version | Contenu | Dépendances |
|---|---|---|
| **v0.10** Relations & Dynasties ✅ | PNJ autonomes (traits, métier, couple, enfants, fortune), mémoire bornée, sentiments (admiration, rancune, jalousie), liens entre PNJ, initiatives des proches (offre d'emploi, prêt, mariage, réconciliation) ; famille élargie, arbre familial, archives de dynastie, prestige du nom ; ambitions de vie. | aucune |
| **v0.11** Banque & Immobilier ✅ | Compte et épargne, crédits immobilier, auto et pro avec échéancier, découvert, assurances, locataires et vacance locative, patrimoine net ; export et import de la sauvegarde. | journal financier (v0.9.4) |
| **v0.12** Compétences & Carrières ✅ | Catalogue de compétences (XP, niveaux, plafonds), filières d'études, stages, employeurs et collègues persistants, voies expert, manager ou indépendant. | v0.10 (collègues = PNJ) |
| **v0.13** Business Tycoon ✅ | Décisions propres à chaque secteur, nouveaux secteurs (hôtel, agence, boîte de nuit, club). Gestion d’un casino, reportée, ajoutée en v1.4. | v0.11 (crédit pro) |
| **v0.14** Réputation & Entertainment ✅ | Réputations contextuelles ; contrats, agents, compétitions, reconversion des artistes et sportifs. | v0.12 |
| **v0.15** Digital Life ✅ | Applications Banque, Immo, Emploi, Rencontres, Mail et Santé, branchées sur les services existants. | v0.11, v0.12 |
| **v0.16** Historical Life ✅ | Année de naissance au choix (1950 à 2025), catalogues datés, téléphone selon l'époque. | toutes les données datées |
| **v0.17** Living Stories & Lifestyle ✅ | Événements procéduraux causaux, logements, véhicules, loisirs. | v0.10 |
| **v1.0** ✅ | Polish, équilibrage, stabilité. | — |

## Règles appliquées à chaque phase

- Rien de ce qui existe n'est réécrit : on étend les objets du moteur et l'on migre les sauvegardes de façon idempotente.
- Toute écriture d'état passe par le moteur, donc par le coffre-fort Hitman ; aucun solde ou contrat dupliqué.
- Une fonctionnalité n'est annoncée que si elle est accessible depuis une nouvelle vie.
- La simulation de 300 vies vérifie la cohérence : identifiants uniques, âges, aucun mort qui écrit.
