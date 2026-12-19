// « Vraies vies » : scénarios inspirés de situations réelles, rangés par thème.
// Vérification : npm run scenarios (textes, effets, choix toujours possibles, doublons, répétition par âge).
import { COUPLE } from './couple.js';
import { ENFANTS } from './enfants.js';
import { FAMILLE } from './famille.js';
import { MAISON } from './maison.js';
import { ARGENT } from './argent.js';
import { TRAVAIL } from './travail.js';
import { SOCIETE } from './societe.js';
import { VIEILLESSE } from './vieillesse.js';
import { JEUNESSE } from './jeunesse.js';
import { GRANDIR } from './grandir.js';
import { RECITS } from './recits.js';
import { INTRIGUES } from './intrigues.js';
import { DEUILS } from './deuils.js';
import { MILIEUX_VIE } from './milieux.js';
import { IMAGE } from './image.js';
import { CARRIERES } from './carrieres.js';
import { POLICE } from './police.js';
import { ENQUETES } from './enquetes.js';
import { HIERARCHIE } from './hierarchie.js';
import { INTEGRITE } from './integrite.js';
import { SERVICE } from './service.js';

export const SCENARIOS = [...GRANDIR, ...JEUNESSE, ...COUPLE, ...ENFANTS, ...FAMILLE, ...MAISON, ...ARGENT, ...TRAVAIL, ...SOCIETE, ...VIEILLESSE, ...RECITS, ...INTRIGUES, ...DEUILS, ...MILIEUX_VIE, ...IMAGE, ...CARRIERES, ...POLICE, ...ENQUETES, ...HIERARCHIE, ...INTEGRITE, ...SERVICE];
