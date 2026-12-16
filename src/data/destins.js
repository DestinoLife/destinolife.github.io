// V1.5 · Les destins du menu : le rêve, la pression et le vrai chemin dans le jeu.
// Accroche en deux temps : le rêve, puis l'intrigue (côté légal ou illégal) qui peut tout faire basculer.
// Le menu ne promet que ce qui existe : chaque intrigue renvoie à des événements réels (`ev`, vérifiés par
// scripts/nouveau-joueur.mjs) et chaque « chemin » à une porte d'entrée réelle (portes.js).
// « Vivre ce destin » ouvre la création avec ces réglages (tous modifiables) et retient le rêve : les portes
// qui y mènent passent alors devant les autres (porteDeLAnnee, flow.js).
export const DESTINS = {
  rap: { reve: 'Remplis des salles avec tes textes…', pression: 'mais gare aux soirées en boîte et aux labels payés par le trafic.', ev: ['bagarre_boite', 'label_louche', 'rap_label'], chemin: 'Un freestyle filmé à l’adolescence peut tout lancer.', cfg: { talent: 'musique' }, portes: ['freestyle'] },
  medical: { reve: 'Sauve des vies aux urgences…', pression: 'jusqu’à la nuit où tu donnes la mauvaise dose. Personne n’a rien vu.', ev: ['nuit_garde', 'mt_sante_erreur'], chemin: 'Bac, puis médecine : tout se joue à l’école.', cfg: { traits: ['ambitieux'], milieu: 'aisee' }, portes: [] },
  prison: { reve: 'Un fourgon blindé, ta part : 120 000 €…', pression: 'puis les bagarres en cellule et l’envie de t’évader.', ev: ['braquage_propose', 'prison_bagarre', 'evasion_j1'], chemin: 'Le réseau du quartier recrute dès l’adolescence.', cfg: { milieu: 'precaire', traits: ['impulsif'] }, portes: [] },
  foot: { reve: 'Joue dans les grands stades…', pression: 'mais un parieur t’offre 200 000 € pour rater un match.', ev: ['paris_truques', 'blessure'], chemin: 'Un club vers 10 ans, une détection vers 15.', cfg: { talent: 'football' }, portes: ['porte_club', 'detection_foot'] },
  luxe: { reve: 'Bâtis un empire…', pression: 'ou triche : sociétés écrans, fausses factures, et le fisc à ta porte.', ev: ['fraude_tva', 'redressement'], chemin: 'Une idée, une start-up, des investisseurs.', cfg: { talent: 'business', traits: ['ambitieux'] }, portes: ['startup'] },
  enfant: { reve: 'Tout est encore possible…', pression: 'chaque année, une porte s’ouvre ou se ferme.', ev: [], chemin: 'Tes choix d’enfant comptent déjà : club, école, copains.' },
  president: { reve: 'Fais-toi élire…', pression: 'puis ne rends jamais le pouvoir. La démocratie, ou la dictature ?', ev: ['scandale_politique', 'dictature', 'pouvoir_putsch', 'pol_industriel'], chemin: 'Une liste municipale, la mairie, puis l’Élysée.', cfg: { traits: ['charismatique', 'ambitieux'] }, portes: ['porte_municipales'] },
  sdf: { reve: 'Juste un toit…', pression: 'et dans la rue, ce sont d’autres lois.', ev: [], chemin: 'Quelques mauvaises années suffisent pour tomber.', cfg: { milieu: 'precaire' }, portes: [] },
  police: { reve: 'Protège la ville…', pression: 'ou prends l’enveloppe du caïd : 5 000 € par mois pour fermer les yeux.', ev: ['corruption_flic', 'police_pot_de_vin', 'police_bavure', 'flic_indic'], chemin: 'Après le bac, le concours de police.', cfg: { traits: ['courageux'] }, portes: [] },
  boxe: { reve: 'Vise la ceinture de champion…', pression: 'mais le produit « indétectable » circule dans les vestiaires.', ev: ['combat_titre', 'dopage'], chemin: 'Une salle de boxe vers 10 ans, un premier gala vers 16.', cfg: { talent: 'boxe' }, portes: ['porte_club', 'boxe_gala'] },
  militaire: { reve: 'Une nouvelle vie à la Légion…', pression: 'ou mercenaire à 25 000 € par mois, dans une guerre qui n’est pas la tienne.', ev: ['mercenaire'], chemin: 'La Légion recrute ceux qui veulent tout recommencer.', cfg: { traits: ['courageux', 'loyal'] }, portes: ['porte_legion'] },
  retraite: { reve: 'Souffle cent bougies…', pression: 'si ton corps te pardonne tes excès.', ev: [], chemin: 'Du sport, du sommeil, et des gens qu’on aime autour.' },
};

/** Portes qui mènent au rêve choisi au menu (vide si aucun rêve). */
export const portesDuReve = (s) => DESTINS[s.reve]?.portes || [];
