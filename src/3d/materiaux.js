// Bibliothèque de matériaux PBR : palette chaude et cohérente (crème, terracotta, sauge, bois miel, laiton).
import { PBRMaterial } from '@babylonjs/core/Materials/PBR/pbrMaterial';
import { Color3 } from '@babylonjs/core/Maths/math.color';

export const lin = (h) => Color3.FromHexString(h).toLinearSpace();

export function creerMateriaux(scene, T, q) {
  const M = {};
  const pbr = (nom, couleur, rough, o = {}) => {
    const m = new PBRMaterial(nom, scene);
    m.albedoColor = lin(couleur);
    m.metallic = o.metal ?? 0;
    m.roughness = rough;
    m.maxSimultaneousLights = q.lumieres + 2;
    m.environmentIntensity = o.env ?? 0.7;
    m.directIntensity = 1;
    if (o.tex) {
      m.albedoTexture = o.tex.c;
      if (o.tex.n && q.relief) { m.bumpTexture = o.tex.n; m.bumpTexture.level = o.relief ?? 1; }
    }
    if (o.emissive) { m.emissiveColor = lin(o.emissive); m.emissiveIntensity = o.ei ?? 1; }
    if (o.alpha != null) { m.alpha = o.alpha; m.transparencyMode = PBRMaterial.PBRMATERIAL_ALPHABLEND; }
    if (o.vc) m.albedoColor = new Color3(1, 1, 1);
    if (o.double) m.backFaceCulling = false;
    M[nom] = m;
    return m;
  };

  // Sols extérieurs (mouillables par la pluie)
  pbr('asphalte', '#ffffff', 0.85, { tex: T.asphalte, relief: 0.6 });
  pbr('trottoir', '#ffffff', 0.8, { tex: T.pave });
  pbr('bordure', '#d7d0c4', 0.75);
  pbr('herbe', '#ffffff', 0.95, { tex: T.herbe, env: 0.3 });
  pbr('gravier', '#ffffff', 0.9, { tex: T.gravier });
  pbr('peinture', '#f4efe4', 0.6);
  pbr('terre', '#6e4f37', 1);

  // Façades
  pbr('enduitCreme', '#f3e6cf', 0.88, { tex: T.enduit, relief: 0.6 });
  pbr('enduitPeche', '#efc7a8', 0.88, { tex: T.enduit, relief: 0.6 });
  pbr('enduitRose', '#e3a990', 0.88, { tex: T.enduit, relief: 0.6 });
  pbr('enduitInt', '#f7eedd', 0.9, { tex: T.enduit, relief: 0.3 });
  pbr('murSauge', '#b9c6ad', 0.9, { tex: T.enduit, relief: 0.3 });
  pbr('tuile', '#c4673f', 0.75, { tex: T.tuiles });
  pbr('ardoise', '#5f6675', 0.6, { tex: T.tuiles });
  pbr('brique', '#ffffff', 0.85, { tex: T.brique });
  pbr('boisBlanc', '#f5f1ea', 0.5);
  pbr('volet', '#7f9fb4', 0.6);
  pbr('porte', '#6f8f7a', 0.45);
  pbr('pierre', '#cfc6b6', 0.85, { tex: T.enduit, relief: 1.2 });

  // Verre : reflète le ciel, s'illumine la nuit (lumière chaude derrière les vitres)
  pbr('verre', '#9fb5bd', 0.05, { alpha: 0.38, env: 1.2, emissive: '#ffb36b', ei: 0 });
  pbr('verreVoisin', '#8ea3ab', 0.06, { env: 1.1, emissive: '#ffb064', ei: 0 });
  pbr('eau', '#2f5d63', 0.03, { alpha: 0.82, env: 1.4 });

  // Intérieur
  pbr('parquet', '#ffffff', 0.55, { tex: T.planches, env: 0.5 });
  pbr('bois', '#ffffff', 0.5, { tex: T.bois });
  pbr('boisSombre', '#6b4a33', 0.5, { tex: T.bois });
  pbr('canape', '#8ea68b', 0.95, { tex: T.tissu, env: 0.2 });
  pbr('coussin', '#e6b45c', 0.95, { tex: T.tissu, env: 0.2 });
  pbr('coussin2', '#d88466', 0.95, { tex: T.tissu, env: 0.2 });
  pbr('fauteuil', '#c77d5b', 0.9, { tex: T.tissu, env: 0.2 });
  pbr('tapis', '#ffffff', 1, { tex: T.tapis, env: 0.1 });
  pbr('plan', '#ece6dc', 0.25, { env: 0.8 });
  pbr('meuble', '#e9e1d3', 0.55);
  pbr('ceramique', '#fbf7f0', 0.2);
  pbr('metal', '#26282b', 0.4, { metal: 0.8 });
  pbr('laiton', '#c9a15b', 0.3, { metal: 1 });
  pbr('inox', '#c8ccd0', 0.25, { metal: 1 });
  pbr('noir', '#1d1d20', 0.3);
  pbr('pot', '#c9805c', 0.7);
  pbr('livres', '#ffffff', 0.8, { vc: true });
  pbr('tableau1', '#ffffff', 0.7, { tex: T.tableau1 });
  pbr('tableau2', '#ffffff', 0.7, { tex: T.tableau2 });
  pbr('tableau3', '#ffffff', 0.7, { tex: T.tableau3 });
  pbr('rideau', '#f2e4cf', 0.95, { tex: T.tissu, double: true });

  // Lumières visibles (s'allument le soir, le bloom fait le halo)
  pbr('ampoule', '#fff1d6', 0.4, { emissive: '#ffcf8a', ei: 0.2 });
  pbr('abatjour', '#f6e7cc', 0.8, { emissive: '#ffbf75', ei: 0 });
  pbr('feu', '#ff9a3c', 1, { emissive: '#ff8a2a', ei: 2.5 });
  pbr('braise', '#2a1a12', 1, { emissive: '#ff5a1f', ei: 0.8 });

  // Végétation et parc
  pbr('ecorce', '#6a4c39', 0.95);
  pbr('feuille1', '#5e8f45', 0.8, { env: 0.4 });
  pbr('feuille2', '#7da34c', 0.8, { env: 0.4 });
  pbr('feuille3', '#a7a644', 0.8, { env: 0.4 });
  pbr('haie', '#4f7a3c', 0.85, { env: 0.3 });
  pbr('brin', '#8fb558', 0.9, { env: 0.3 });
  pbr('fleur', '#ffffff', 0.7, { vc: true });
  pbr('fer', '#2c3530', 0.45, { metal: 0.6 });
  pbr('auvent', '#ffffff', 0.85, { tex: { c: T.rayures.c }, double: true });
  pbr('carrosserie', '#8fb8c9', 0.25, { env: 1 });
  pbr('pneu', '#1e1e20', 0.8);
  pbr('chrome', '#dfe3e6', 0.1, { metal: 1 });
  pbr('plaid', '#d96f53', 0.95, { tex: T.tissu });
  pbr('osier', '#c49a5e', 0.9, { tex: T.bois });

  // Personnages : un seul matériau, les couleurs sont dans les sommets
  const perso = pbr('perso', '#ffffff', 0.62, { vc: true, env: 0.45 });
  perso.albedoColor = new Color3(1, 1, 1);

  // Ciel nocturne : étoiles
  pbr('etoile', '#ffffff', 1, { emissive: '#fff6e8', ei: 0 });
  M.etoile.disableLighting = true;

  // Petits objets non texturés : regroupés dans trois matériaux à couleurs par sommet (mat, lisse, métal)
  const deco = pbr('deco', '#ffffff', 0.72, { vc: true });
  const decoLisse = pbr('decoLisse', '#ffffff', 0.24, { vc: true, env: 0.9 });
  const decoMetal = pbr('decoMetal', '#ffffff', 0.3, { vc: true, metal: 1, env: 1 });
  pbr('colline', '#7d9a6a', 1, { env: 0.2 });
  for (const [liste, cible] of [[['bordure', 'peinture', 'terre', 'boisBlanc', 'volet', 'porte', 'meuble', 'pot', 'fer', 'pneu', 'haie', 'feuille1', 'feuille2', 'feuille3'], deco], [['noir', 'ceramique', 'plan', 'carrosserie'], decoLisse], [['metal', 'laiton', 'inox', 'chrome'], decoMetal]]) {
    for (const k of liste) M[k].__deco = { m: cible, c: M[k].albedoColor.clone() };
  }
  M.mouillables = ['asphalte', 'trottoir', 'gravier'].map((k) => ({ m: M[k], r: M[k].roughness, c: M[k].albedoColor.clone() }));
  return M;
}
