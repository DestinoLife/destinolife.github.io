// Inventaire des modèles glTF : poids, triangles, matériaux, morph targets, textures.
// node scripts/inspecter-glb.mjs [dossier=public/3d/personnages] [--detail]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const args = process.argv.slice(2);
const racine = args.find((a) => !a.startsWith('--')) || 'public/3d/personnages';
const detail = args.includes('--detail');

function fichiers(d) {
  if (d.endsWith(".glb")) return [d];
  return readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    return statSync(p).isDirectory() ? fichiers(p) : p.endsWith('.glb') ? [p] : [];
  });
}

await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const ko = (n) => Math.round(n / 1024);
let total = 0, totalTex = 0;
const lignes = [];
for (const f of fichiers(racine)) {
  const doc = await io.read(f);
  const root = doc.getRoot();
  let tris = 0, sommets = 0, prims = 0, morphs = 0, octetsGeo = 0;
  for (const m of root.listMeshes()) for (const p of m.listPrimitives()) {
    prims++;
    const idx = p.getIndices();
    const pos = p.getAttribute('POSITION');
    tris += (idx ? idx.getCount() : pos.getCount()) / 3;
    sommets += pos.getCount();
    morphs = Math.max(morphs, p.listTargets().length);
    for (const a of p.listAttributes()) octetsGeo += a.getByteLength();
    for (const t of p.listTargets()) for (const a of t.listAttributes()) octetsGeo += a.getByteLength();
    if (idx) octetsGeo += idx.getByteLength();
  }
  const tex = root.listTextures().map((t) => {
    const s = t.getSize() || [0, 0];
    return { nom: t.getName(), mime: t.getMimeType(), px: `${s[0]}x${s[1]}`, ko: ko(t.getImage()?.byteLength || 0) };
  });
  const octetsTex = tex.reduce((a, t) => a + t.ko, 0);
  const taille = statSync(f).size;
  total += taille; totalTex += octetsTex;
  lignes.push({ f: relative(racine, f), ko: ko(taille), tris, sommets, prims, mat: root.listMaterials().length, morphs, geoKo: ko(octetsGeo), texKo: octetsTex, tex });
}
for (const l of lignes) {
  console.log(`${l.f.padEnd(34)} ${String(l.ko).padStart(6)} Ko  tri ${String(l.tris).padStart(6)}  sommets ${String(l.sommets).padStart(6)}  prim ${l.prims}  mat ${l.mat}  morph ${l.morphs}  géo ${l.geoKo} Ko  tex ${l.texKo} Ko`);
  if (detail) for (const t of l.tex) console.log(`    ${t.nom.padEnd(28)} ${t.mime} ${t.px} ${t.ko} Ko`);
}
console.log(`\n${lignes.length} fichiers, ${(total / 1048576).toFixed(1)} Mo dont textures ${(totalTex / 1024).toFixed(1)} Mo`);
