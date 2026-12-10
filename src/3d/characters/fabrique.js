// Fabrique de personnages : un modèle glTF quand le catalogue en propose un pour ce personnage et qu'il
// se charge, sinon (ou au moindre échec) le personnage procédural de toujours.
import { Perso } from '../perso.js';
import { Bibliotheque } from './bibliotheque.js';
import { PersoGltf } from './persoGltf.js';
import { modelePour } from './catalogue.js';

export function creerFabrique(scene, { base = '/' } = {}) {
  const biblio = new Bibliotheque(scene);
  const bilan = { gltf: 0, procedural: 0, echecs: biblio.echecs };
  return {
    bilan,
    async creer(mat, def, ombres) {
      const m = modelePour(def);
      if (m) {
        const style = ['casual', 'chic', 'sport', 'street'].includes(def.look?.style) ? def.look.style : 'casual';
        const modele = await biblio.charger(base + m.url.replace('{genre}', def.genre).replace('{style}', style));
        if (modele) {
          try {
            const p = new PersoGltf(scene, modele, def, ombres);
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
