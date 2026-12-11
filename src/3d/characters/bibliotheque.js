// Bibliothèque des modèles de personnages : charge chaque fichier glTF une seule fois (AssetContainer),
// l'analyse (correspondance des os) et le garde en cache. Un échec (réseau, fichier absent, squelette
// incompatible, délai dépassé) renvoie null : l'appelant garde alors le personnage procédural.
import { LoadAssetContainerAsync, RegisterSceneLoaderPlugin } from '@babylonjs/core/Loading/sceneLoader';
import { GLTFFileLoaderMetadata } from '@babylonjs/loaders/glTF/glTFFileLoader.metadata';
import { registerBuiltInGLTFExtensions } from '@babylonjs/loaders/glTF/2.0/Extensions/dynamic';
import { MeshoptCompression } from '@babylonjs/core/Meshes/Compression/meshoptCompression';
import { KhronosTextureContainer2 } from '@babylonjs/core/Misc/khronosTextureContainer2';
import { analyser } from './correspondance.js';

// Seul le chargeur glTF 2.0 est enregistré ; son code n'est téléchargé qu'au premier modèle demandé
let enregistre = false;
function enregistrerGltf() {
  if (enregistre) return;
  enregistre = true;
  RegisterSceneLoaderPlugin({
    ...GLTFFileLoaderMetadata,
    createPlugin: async (options) => {
      const [{ GLTFFileLoader, RegisterGLTF2Loader }, { RegisterInstancedMesh }] = await Promise.all([
        import('@babylonjs/loaders/glTF/2.0/glTFLoader.pure'),
        import('@babylonjs/core/Meshes/instancedMesh.pure'),
      ]);
      RegisterInstancedMesh();
      RegisterGLTF2Loader();
      return new GLTFFileLoader(options[GLTFFileLoaderMetadata.name]);
    },
  });
  registerBuiltInGLTFExtensions();
}

export class Bibliotheque {
  // base : adresse du site ; le décodeur de la géométrie compressée (meshopt, V2.1.7) est servi avec le jeu
  // (public/3d/decodeurs, copié par tools/optimiser-personnages.mjs) au lieu du CDN de Babylon
  constructor(scene, { delai = 12000, base = '/' } = {}) {
    const url = (f) => new URL(base + '3d/decodeurs/' + f, location.href).href;
    MeshoptCompression.Configuration = { decoder: { url: url('meshopt_decoder.js') } };
    // Textures KTX2 (KHR_texture_basisu) : décodeur et transcodeurs servis avec le jeu
    // (tools/telecharger-decodeurs-ktx2.mjs), jamais pris sur le CDN de Babylon
    const t = (f) => url('ktx2/ktx2Transcoders/1/' + f);
    Object.assign(KhronosTextureContainer2.URLConfig, {
      jsDecoderModule: url('ktx2/babylon.ktx2Decoder.js'),
      wasmUASTCToASTC: t('uastc_astc.wasm'), wasmUASTCToBC7: t('uastc_bc7.wasm'),
      wasmUASTCToRGBA_UNORM: t('uastc_rgba8_unorm_v2.wasm'), wasmUASTCToRGBA_SRGB: t('uastc_rgba8_srgb_v2.wasm'),
      wasmUASTCToR8_UNORM: t('uastc_r8_unorm.wasm'), wasmUASTCToRG8_UNORM: t('uastc_rg8_unorm.wasm'),
      jsMSCTranscoder: t('msc_basis_transcoder.js'), wasmMSCTranscoder: t('msc_basis_transcoder.wasm'),
      wasmZSTDDecoder: url('ktx2/zstddec.wasm'),
    });
    this.scene = scene;
    this.delai = delai;
    this.cache = new Map();
    this.echecs = [];
  }

  // analyse : false pour un accessoire (coiffure…) qui n'a pas à être animé seul
  charger(url, { analyse = true } = {}) {
    if (!this.cache.has(url)) this.cache.set(url, this._charger(url, analyse));
    return this.cache.get(url);
  }

  async _charger(url, analyse) {
    enregistrerGltf();
    let abandon = false, minuteur;
    const chargement = LoadAssetContainerAsync(url, this.scene, { pluginExtension: '.glb' }).then((c) => {
      if (abandon) { c.dispose(); return null; }
      return c;
    });
    const delai = new Promise((_, non) => { minuteur = setTimeout(() => non(new Error('délai dépassé')), this.delai); });
    try {
      const container = await Promise.race([chargement, delai]);
      const gabarit = analyse ? analyser(container) : null;
      return { url, container, gabarit };
    } catch (e) {
      abandon = true;
      this.echecs.push({ url, raison: e?.message || String(e) });
      console.warn(`Personnage 3D « ${url} » indisponible, repli sur le personnage procédural :`, e?.message || e);
      return null;
    } finally {
      clearTimeout(minuteur);
    }
  }

  async dispose() {
    for (const p of this.cache.values()) (await p)?.container.dispose();
    this.cache.clear();
  }
}
