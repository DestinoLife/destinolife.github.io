// V1.5 · Les destins du menu : le rêve, la pression et le vrai chemin dans le jeu.
// Le menu ne promet que ce qui existe : chaque « chemin » décrit une porte d'entrée réelle (portes.js, événements).
// « Vivre ce destin » ouvre la création avec ces réglages (tous modifiables) et retient le rêve : les portes
// qui y mènent passent alors devant les autres (porteDeLAnnee, flow.js).
export const DESTINS = {
  rap: { reve: 'Remplir une salle avec tes textes.', pression: 'Les labels, les clashs et ton quartier te jugent.', chemin: 'Un freestyle filmé à l’adolescence peut tout lancer.', cfg: { talent: 'musique' }, portes: ['freestyle'] },
  medical: { reve: 'Sauver des vies.', pression: 'Dix ans d’études et des gardes de nuit.', chemin: 'Bac, puis médecine : tout se joue à l’école.', cfg: { traits: ['ambitieux'], milieu: 'aisee' }, portes: [] },
  prison: { reve: 'L’argent facile.', pression: 'Chaque coup peut être le dernier.', chemin: 'Le réseau du quartier recrute dès l’adolescence.', cfg: { milieu: 'precaire', traits: ['impulsif'] }, portes: [] },
  foot: { reve: 'Jouer dans un grand stade.', pression: 'Une blessure, et tout s’arrête.', chemin: 'Un club vers 10 ans, une détection vers 15.', cfg: { talent: 'football' }, portes: ['porte_club', 'detection_foot'] },
  luxe: { reve: 'Bâtir un empire.', pression: 'Tout perdre en une mauvaise année.', chemin: 'Une idée, une start-up, des investisseurs.', cfg: { talent: 'business', traits: ['ambitieux'] }, portes: ['startup'] },
  enfant: { reve: 'Tout est encore possible.', pression: 'Grandir, c’est choisir.', chemin: 'Chaque année, une nouvelle porte peut s’ouvrir.' },
  president: { reve: 'Diriger le pays.', pression: 'Les sondages, les affaires et la rue.', chemin: 'Une liste municipale, la mairie, puis l’Élysée.', cfg: { traits: ['charismatique', 'ambitieux'] }, portes: ['porte_municipales'] },
  sdf: { reve: 'Juste un toit.', pression: 'Le froid, la faim, le regard des autres.', chemin: 'Quelques mauvaises années suffisent pour tomber.', cfg: { milieu: 'precaire' }, portes: [] },
  police: { reve: 'Protéger les gens.', pression: 'La rue ne fait pas de cadeau.', chemin: 'Après le bac, le concours de police.', cfg: { traits: ['courageux'] }, portes: [] },
  boxe: { reve: 'Une ceinture de champion.', pression: 'Chaque combat laisse des traces.', chemin: 'Une salle de boxe vers 10 ans, un premier gala vers 16.', cfg: { talent: 'boxe' }, portes: ['porte_club', 'boxe_gala'] },
  militaire: { reve: 'Une nouvelle vie, une nouvelle famille.', pression: 'Les missions, l’éloignement, le danger.', chemin: 'La Légion recrute ceux qui veulent tout recommencer.', cfg: { traits: ['courageux', 'loyal'] }, portes: ['porte_legion'] },
  retraite: { reve: 'Souffler cent bougies.', pression: 'Le corps n’oublie rien.', chemin: 'Du sport, du sommeil et peu d’excès.' },
};

/** Portes qui mènent au rêve choisi au menu (vide si aucun rêve). */
export const portesDuReve = (s) => DESTINS[s.reve]?.portes || [];
