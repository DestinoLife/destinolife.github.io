// Fabrique de personnages : un modèle glTF quand le catalogue en propose un pour ce personnage et qu'il
// se charge, sinon (ou au moindre échec) le personnage procédural de toujours.
import { Perso } from '../perso.js';
import { Bibliotheque } from './bibliotheque.js';
import { PersoGltf } from './persoGltf.js';
import { accessoiresPour, coupe3d, modelePour, tenueDe } from './catalogue.js';

export function creerFabrique(scene, { base = '/' } = {}) {
  const biblio = new Bibliotheque(scene);
  const bilan = { gltf: 0, procedural: 0, echecs: biblio.echecs };
  return {
    bilan,
    async creer(mat, def, ombres) {
      const m = modelePour(def);
      if (m) {
        const coupe = coupe3d(tenueDe(def));
        const [modele, ...accessoires] = await Promise.all([
          biblio.charger(base + m.url.replace('{genre}', def.genre).replace('{tenue}', coupe)),
          ...accessoiresPour(m, def).map((u) => biblio.charger(base + u, { analyse: false })),
        ]);
        if (modele) {
          try {
            const p = new PersoGltf(scene, modele, def, ombres, accessoires.filter(Boolean));
            bilan.gltf++;
            return p;
          } catch (e) {
            biblio.echecs.push({ url: m.url, raison: e?.message || String(e) });
            console.warn('Personnage 3D inutilisable, repli procédural :', e);
          }
        }
      }
      bilan.procedural++;
      return new Perso(scene, mat, def, ombres);
    },
    dispose: () => biblio.dispose(),
  };
}
