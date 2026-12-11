// Décodeurs KTX2 de Babylon servis avec le jeu (V2.1.7), au lieu du CDN de Babylon pendant la partie.
//   node tools/telecharger-decodeurs-ktx2.mjs
// Version alignée sur @babylonjs/core (package.json) ; à relancer après chaque mise à jour de Babylon.
// Source : CDN officiel de Babylon.js (Apache 2.0) ; transcodeurs Basis Universal (Apache 2.0), zstd (BSD).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const version = JSON.parse(readFileSync('node_modules/@babylonjs/core/package.json', 'utf8')).version;
const FICHIERS = [
  'babylon.ktx2Decoder.js',
  'ktx2Transcoders/1/msc_basis_transcoder.js',
  'ktx2Transcoders/1/msc_basis_transcoder.wasm',
  'ktx2Transcoders/1/uastc_astc.wasm',
  'ktx2Transcoders/1/uastc_bc7.wasm',
  'ktx2Transcoders/1/uastc_r8_unorm.wasm',
  'ktx2Transcoders/1/uastc_rg8_unorm.wasm',
  'ktx2Transcoders/1/uastc_rgba8_srgb_v2.wasm',
  'ktx2Transcoders/1/uastc_rgba8_unorm_v2.wasm',
  'zstddec.wasm',
];
const CIBLE = 'public/3d/decodeurs/ktx2';
let total = 0;
for (const f of FICHIERS) {
  // zstddec.wasm n'existe qu'à la racine du CDN (non versionné)
  const url = f === 'zstddec.wasm' ? `https://cdn.babylonjs.com/${f}` : `https://cdn.babylonjs.com/v${version}/${f}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} : ${r.status}`);
  const octets = Buffer.from(await r.arrayBuffer());
  mkdirSync(dirname(join(CIBLE, f)), { recursive: true });
  writeFileSync(join(CIBLE, f), octets);
  total += octets.length;
  console.log(`${f} ${Math.round(octets.length / 1024)} Ko`);
}
console.log(`Babylon ${version} : ${FICHIERS.length} fichiers, ${Math.round(total / 1024)} Ko dans ${CIBLE}`);
