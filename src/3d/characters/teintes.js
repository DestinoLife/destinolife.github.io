// Teinte par couche (V2.1.7) : un personnage optimisé n'a qu'un matériau « corps » pour la peau, la bouche et
// tous ses vêtements (atlas de textures, tools/optimiser-personnages.mjs). Chaque sommet porte le numéro de sa
// couche (uv2.x) ; ce plugin multiplie la couleur de la texture par la teinte de la couche (peau, haut, bas…) et
// ajoute une légère lumière propre (lisibilité des visages) là où la couche le demande. Un seul appel de dessin
// au lieu d'un par couche.
import { MaterialPluginBase } from '@babylonjs/core/Materials/materialPluginBase';

export const MAX_COUCHES = 8; // couche k codée k / 7 dans uv2.x (tools/optimiser-personnages.mjs)

export class TeintesCouches extends MaterialPluginBase {
  constructor(material) {
    super(material, 'TeintesCouches', 200, { TEINTES_COUCHES: false });
    // rgb = teinte (espace linéaire), a = part de lumière propre
    this.teintes = new Float32Array(MAX_COUCHES * 4).fill(1);
    for (let i = 3; i < this.teintes.length; i += 4) this.teintes[i] = 0;
    this._enable(true);
  }

  // Couche i : couleur (Color3 linéaire) et lumière propre (0 à 1)
  regler(i, c, lumiere = 0) {
    this.teintes.set([c.r, c.g, c.b, lumiere], i * 4);
  }

  getClassName() { return 'TeintesCouches'; }

  prepareDefines(defines) { defines.TEINTES_COUCHES = true; defines.UV2 = true; }

  getAttributes(attributes) { if (!attributes.includes('uv2')) attributes.push('uv2'); }

  getUniforms() {
    return {
      ubo: [{ name: 'teintesCouches', size: 4, type: 'vec4', arraySize: MAX_COUCHES }],
      fragment: `#ifdef TEINTES_COUCHES\nuniform vec4 teintesCouches[${MAX_COUCHES}];\n#endif`,
    };
  }

  bindForSubMesh(ubo) { ubo.updateArray('teintesCouches', this.teintes); }

  getCustomCode(type) {
    if (type === 'vertex') {
      return {
        CUSTOM_VERTEX_DEFINITIONS: 'varying float vCoucheTeinte;',
        CUSTOM_VERTEX_MAIN_END: 'vCoucheTeinte = uv2.x;',
      };
    }
    return {
      CUSTOM_FRAGMENT_DEFINITIONS: 'varying float vCoucheTeinte;',
      CUSTOM_FRAGMENT_UPDATE_ALBEDO: `
        vec4 teinteCouche = teintesCouches[int(clamp(vCoucheTeinte * 7. + 0.5, 0., 7.))];
        surfaceAlbedo *= teinteCouche.rgb;`,
      CUSTOM_FRAGMENT_BEFORE_FINALCOLORCOMPOSITION: `
        vec4 teinteLum = teintesCouches[int(clamp(vCoucheTeinte * 7. + 0.5, 0., 7.))];
        finalEmissive += teinteLum.rgb * teinteLum.a * vLightingIntensity.y;`,
    };
  }
}
