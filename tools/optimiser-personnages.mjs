// Optimisation des personnages pour le jeu (V2.1.7) : sources Blender (assets/personnages) → public/3d/personnages.
//   node tools/optimiser-personnages.mjs [fichier.glb…]   (sans argument : tous les fichiers)
//
// 1. Corps : peau, bouche et vêtements fusionnés en un seul maillage et un seul matériau « corps » (atlas de
//    textures). Chaque sommet garde le numéro de sa couche (TEXCOORD_1.x) : le jeu teinte chaque couche (peau,
//    haut, bas…) dans le shader (characters/teintes.js). 7 à 10 appels de dessin → 3 par corps (corps, poils, yeux).
// 2. Cils et sourcils fusionnés en un matériau « poils » (alpha test, atlas 1024 × 512).
// 3. Textures réduites là où l'écran n'en montre pas plus (yeux, chaussures : 512 px), toujours en WebP.
// 4. Géométrie compressée (EXT_meshopt_compression) et quantifiée (KHR_mesh_quantization), sauf les positions :
//    quantifiées, elles changeraient l'échelle du squelette propre à chaque fichier, alors que coiffures et barbes
//    sont rattachées au squelette du corps.
// Les noms de matériaux portent la liste des couches : « corps~peau~bouche~haut~bas~chaussures ».
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression, KHRTextureBasisu } from '@gltf-transform/extensions';
import { dedup, prune, quantize, reorder } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';

const SOURCE = 'assets/personnages';
const CIBLE = 'public/3d/personnages';
const CORPS = ['peau', 'bouche', 'haut', 'bas', 'chemise', 'cravate', 'chaussures'];
const POILS = ['cils', 'sourcils'];
const TAILLE = { chaussures: 512 }; // côté maximal d'une texture dans l'atlas (1024 sinon)
const BLANC = 64; // carré uni pour les couches sans texture (bouche)

await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });

const couche = (mat) => (mat?.getName() || '').toLowerCase().replace(/\.\d+$/, '');
const lin2srgb = (c) => Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055));

// Allocation de carrés dans un atlas (quadtree) : chaque demande prend le plus petit carré libre qui convient
function allouer(cote, demandes) {
  const libres = [{ x: 0, y: 0, s: cote }];
  return demandes.map((s) => {
    libres.sort((a, b) => a.s - b.s || a.y - b.y || a.x - b.x);
    const i = libres.findIndex((l) => l.s >= s);
    if (i < 0) throw new Error(`atlas ${cote} px trop petit`);
    let l = libres.splice(i, 1)[0];
    while (l.s > s) {
      const h = l.s / 2;
      libres.push({ x: l.x + h, y: l.y, s: h }, { x: l.x, y: l.y + h, s: h }, { x: l.x + h, y: l.y + h, s: h });
      l = { x: l.x, y: l.y, s: h };
    }
    return l;
  });
}

async function image(tex, s) {
  return sharp(Buffer.from(tex.getImage())).resize(s, s, { fit: 'fill' }).png().toBuffer();
}

// Fusionne des primitives (même squelette) en une seule, avec un atlas de leurs textures de couleur (et normales)
async function fusionner(doc, prims, { nom, ordre, cote, alpha }) {
  const root = doc.getRoot();
  prims = prims.slice().sort((a, b) => ordre.indexOf(couche(a.getMaterial())) - ordre.indexOf(couche(b.getMaterial())));
  const couches = [...new Set(prims.map((p) => couche(p.getMaterial())))];

  // Atlas : une place par texture de couleur distincte, un carré uni par couche sans texture
  const places = [];
  for (const p of prims) {
    const m = p.getMaterial(), t = m.getBaseColorTexture();
    const cle = t || 'uni:' + couche(m);
    if (places.some((pl) => pl.cle === cle)) continue;
    const s = t ? Math.min(TAILLE[couche(m)] || 1024, (t.getSize() || [1024])[0]) : BLANC;
    places.push({ cle, t, s, m });
  }
  let haut = cote;
  const pos = allouer(cote, places.map((p) => p.s));
  places.forEach((p, i) => Object.assign(p, pos[i]));
  if (places.every((p) => p.y + p.s <= cote / 2)) haut = cote / 2;
  const avecNormales = prims.some((p) => p.getMaterial().getNormalTexture() && p.getMaterial().getNormalTexture() !== p.getMaterial().getBaseColorTexture());

  const fond = (w, h, c) => sharp({ create: { width: w, height: h, channels: 4, background: c } });
  const couleurs = [], normales = [];
  for (const p of places) {
    if (p.t) couleurs.push({ input: await image(p.t, p.s), left: p.x, top: p.y });
    else {
      const f = p.m.getBaseColorFactor();
      couleurs.push({ input: await fond(p.s, p.s, { r: lin2srgb(f[0]), g: lin2srgb(f[1]), b: lin2srgb(f[2]), alpha: 1 }).png().toBuffer(), left: p.x, top: p.y });
    }
    const n = p.m.getNormalTexture();
    if (avecNormales && n && n !== p.t) normales.push({ input: await image(n, p.s / 2), left: p.x / 2, top: p.y / 2 });
  }
  const webp = (img, q) => img.webp({ quality: q, alphaQuality: 90, effort: 6 }).toBuffer();
  const texCouleur = doc.createTexture(nom).setMimeType('image/webp')
    .setImage(new Uint8Array(await webp((alpha ? fond(cote, haut, { r: 30, g: 24, b: 20, alpha: 0 }) : fond(cote, haut, { r: 255, g: 255, b: 255, alpha: 1 })) /* poils : fond transparent et sombre (pas de liseré clair au filtrage) */.composite(couleurs), 88)));
  const mat = doc.createMaterial([nom, ...couches].join('~')).setBaseColorTexture(texCouleur)
    .setRoughnessFactor(alpha ? 0.7 : 0.65).setMetallicFactor(0).setAlphaMode(alpha ? 'MASK' : 'OPAQUE').setDoubleSided(!!alpha);
  if (alpha) mat.setAlphaCutoff(0.4);
  if (avecNormales && normales.length) {
    const texN = doc.createTexture(nom + '_normales').setMimeType('image/webp')
      .setImage(new Uint8Array(await webp(fond(cote / 2, haut / 2, { r: 128, g: 128, b: 255, alpha: 1 }).composite(normales), 90)));
    mat.setNormalTexture(texN);
  }

  // Cibles de forme : union des noms ; une primitive qui n'en a pas reçoit des écarts nuls
  const nomsDe = (p) => p.listParents().find((x) => x.propertyType === 'Mesh')?.getExtras()?.targetNames || [];
  const noms = [];
  for (const p of prims) for (const n of nomsDe(p)) if (!noms.includes(n)) noms.push(n);
  const attrsCibles = [...new Set(prims.flatMap((p) => p.listTargets().flatMap((t) => t.listSemantics())))];
  const attrs = ['POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0'];
  for (const p of prims) for (const a of attrs) if (!p.getAttribute(a)) throw new Error(`${nom} : ${couche(p.getMaterial())} sans ${a}`);

  const total = prims.reduce((s, p) => s + p.getAttribute('POSITION').getCount(), 0);
  const tailles = { POSITION: 3, NORMAL: 3, TEXCOORD_0: 2, JOINTS_0: 4, WEIGHTS_0: 4 };
  const sortie = Object.fromEntries(attrs.map((a) => [a, a === 'JOINTS_0' ? new Uint16Array(total * 4) : new Float32Array(total * tailles[a])]));
  const uv2 = new Float32Array(total * 2);
  const cibles = noms.map(() => Object.fromEntries(attrsCibles.map((a) => [a, new Float32Array(total * 3)])));
  const indices = [];
  let base = 0;
  const e = [];
  for (const p of prims) {
    const m = p.getMaterial(), pl = places.find((x) => x.cle === (m.getBaseColorTexture() || 'uni:' + couche(m)));
    const n = p.getAttribute('POSITION').getCount(), k = couches.indexOf(couche(m));
    for (const a of attrs) {
      const acc = p.getAttribute(a), t = tailles[a];
      for (let i = 0; i < n; i++) {
        acc.getElement(i, e);
        if (a === 'TEXCOORD_0') {
          // UV de la texture d'origine (0..1) → sa place dans l'atlas ; couche sans texture : centre du carré uni
          const u = pl.t ? e[0] : 0.5, v = pl.t ? e[1] : 0.5;
          sortie[a][(base + i) * 2] = (pl.x + Math.min(Math.max(u, 0), 1) * pl.s) / cote;
          sortie[a][(base + i) * 2 + 1] = (pl.y + Math.min(Math.max(v, 0), 1) * pl.s) / haut;
        } else for (let c = 0; c < t; c++) sortie[a][(base + i) * t + c] = e[c];
      }
    }
    for (let i = 0; i < n; i++) uv2[(base + i) * 2] = k / 7; // couche k sur 0..1 (quantifiable), le shader multiplie par 7
    const sesNoms = nomsDe(p);
    p.listTargets().forEach((tg, j) => {
      const ci = noms.indexOf(sesNoms[j]);
      for (const a of tg.listSemantics()) {
        const acc = tg.getAttribute(a);
        for (let i = 0; i < n; i++) { acc.getElement(i, e); cibles[ci][a].set(e.slice(0, 3), (base + i) * 3); }
      }
    });
    const idx = p.getIndices();
    for (let i = 0; i < idx.getCount(); i++) indices.push(idx.getScalar(i) + base);
    base += n;
  }

  const buf = root.listBuffers()[0];
  const acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buf);
  const prim = doc.createPrimitive().setMaterial(mat)
    .setIndices(acc('SCALAR', total > 65535 ? new Uint32Array(indices) : new Uint16Array(indices)))
    .setAttribute('TEXCOORD_1', acc('VEC2', uv2));
  for (const a of attrs) prim.setAttribute(a, acc(a === 'POSITION' || a === 'NORMAL' ? 'VEC3' : a === 'TEXCOORD_0' ? 'VEC2' : 'VEC4', sortie[a]));
  for (const [i, c] of cibles.entries()) {
    // glTF-Transform 4 écrit extras.targetNames depuis le nom de chaque cible : le nommer, sinon le jeu ne trouve plus
    // les expressions, les formes du visage ni la vieillesse
    const t = doc.createPrimitiveTarget(noms[i]);
    for (const a of attrsCibles) t.setAttribute(a, acc('VEC3', c[a]));
    prim.addTarget(t);
  }
  const mesh = doc.createMesh(nom).addPrimitive(prim).setWeights(noms.map(() => 0)).setExtras({ targetNames: noms });

  // Le nœud du premier maillage (même squelette pour tous) reçoit le maillage fusionné ; les autres disparaissent
  const noeuds = prims.map((p) => p.listParents().find((x) => x.propertyType === 'Mesh'))
    .flatMap((m) => m.listParents().filter((x) => x.propertyType === 'Node'));
  const [garde] = noeuds;
  const peaux = new Set(noeuds.map((n) => n.getSkin()));
  if (peaux.size !== 1) throw new Error(`${nom} : maillages sur plusieurs squelettes`);
  for (const p of prims) {
    const m = p.listParents().find((x) => x.propertyType === 'Mesh');
    m.removePrimitive(p);
    p.dispose();
    if (!m.listPrimitives().length) {
      for (const n of m.listParents().filter((x) => x.propertyType === 'Node')) if (n !== garde) n.dispose();
      m.dispose();
    }
  }
  garde.setMesh(mesh).setName(nom);
  return { couches, atlas: `${cote}x${haut}`, sommets: total };
}

// Réduit une texture de couleur (et sa normale) à s pixels de côté au plus
// Textures en KTX2 (KHR_texture_basisu) : compressées aussi en mémoire graphique (≈ 4 à 8 fois moins que du RGBA).
// Couleurs en ETC1S (BasisLZ), normales en UASTC + zstd (ETC1S abîme les normales). Encodeur : KTX-Software
// (ktx.exe, Khronos) ; s'il manque, les textures restent en WebP avec un avertissement.
const KTX = process.env.KTX || 'C:/Program Files/KTX-Software/bin/ktx.exe';
const ktxOk = spawnSync(KTX, ['--version']).status === 0;
if (!ktxOk) console.warn(`⚠ KTX-Software introuvable (${KTX}) : textures laissées en WebP`);
const tmp = mkdtempSync(join(tmpdir(), 'destino-ktx-'));
process.on('exit', () => rmSync(tmp, { recursive: true, force: true }));
let nKtx = 0;
async function enKtx2(doc) {
  if (!ktxOk) return;
  const root = doc.getRoot();
  const normales = new Set(root.listMaterials().map((m) => m.getNormalTexture()).filter(Boolean));
  for (const t of root.listTextures()) {
    if (t.getMimeType() === 'image/ktx2') continue;
    const img = sharp(Buffer.from(t.getImage()));
    const { channels } = await img.stats().then((st) => ({ channels: st.isOpaque ? 3 : 4 }));
    const entree = join(tmp, `t${nKtx}.png`), sortie = join(tmp, `t${nKtx++}.ktx2`);
    await img.toColourspace('srgb')[channels === 3 ? 'removeAlpha' : 'ensureAlpha']().png().toFile(entree);
    const normale = normales.has(t);
    const fmt = `R8G8B8${channels === 4 ? 'A8' : ''}_${normale ? 'UNORM' : 'SRGB'}`;
    const args = ['create', '--format', fmt, '--generate-mipmap', '--assign-tf', normale ? 'linear' : 'srgb',
      ...(normale ? ['--encode', 'uastc', '--uastc-quality', '2', '--zstd', '18'] : ['--encode', 'basis-lz', '--clevel', '2', '--qlevel', '160']),
      entree, sortie];
    const r = spawnSync(KTX, args, { encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`ktx create ${t.getName()} : ${r.stderr || r.stdout}`);
    t.setImage(new Uint8Array(readFileSync(sortie))).setMimeType('image/ktx2');
  }
  doc.createExtension(KHRTextureBasisu).setRequired(true);
  doc.getRoot().listExtensionsUsed().find((e) => e.extensionName === 'EXT_texture_webp')?.dispose();
}

async function reduire(mat, s) {
  for (const t of [mat.getBaseColorTexture(), mat.getNormalTexture()]) {
    if (!t || (t.getSize() || [0])[0] <= s) continue;
    t.setImage(new Uint8Array(await sharp(Buffer.from(t.getImage())).resize(s, s).webp({ quality: 88, effort: 6 }).toBuffer())).setMimeType('image/webp');
  }
}

function fichiers(d) {
  return readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    return statSync(p).isDirectory() ? fichiers(p) : p.endsWith('.glb') ? [p] : [];
  });
}

const liste = process.argv.slice(2).length ? process.argv.slice(2) : fichiers(SOURCE);
let avant = 0, apres = 0;
for (const f of liste) {
  const rel = relative(SOURCE, f), dest = join(CIBLE, rel);
  const doc = await io.read(f);
  const root = doc.getRoot();
  const prims = root.listMeshes().flatMap((m) => m.listPrimitives());
  const de = (liste) => prims.filter((p) => liste.includes(couche(p.getMaterial())));
  const notes = [];
  if (de(CORPS).length > 1) notes.push(await fusionner(doc, de(CORPS), { nom: 'corps', ordre: CORPS, cote: 2048 }));
  if (de(POILS).length > 1) notes.push(await fusionner(doc, de(POILS), { nom: 'poils', ordre: POILS, cote: 1024, alpha: true }));
  for (const m of root.listMaterials()) if (/^(yeux|eyes)/.test(couche(m))) await reduire(m, 512);

  await doc.transform(
    prune({ keepAttributes: true }), dedup(), // keepAttributes : TEXCOORD_1 (couches) ne sert à aucune texture
    reorder({ encoder: MeshoptEncoder, target: 'size' }),
    quantize({ pattern: /^(NORMAL|TEXCOORD|JOINTS|WEIGHTS|COLOR)(_\d+)?$/, patternTargets: /^(NORMAL|TANGENT)$/ }),
  );
  // Écarts des cibles de forme (quelques cm) en int16 normalisé : 1 unité = 0,03 mm, sans toucher à l'échelle
  for (const m of root.listMeshes()) for (const p of m.listPrimitives()) for (const t of p.listTargets()) {
    const a = t.getAttribute('POSITION'), v = a?.getArray();
    if (!(v instanceof Float32Array) || v.some((x) => Math.abs(x) > 1)) continue;
    a.setArray(Int16Array.from(v, (x) => Math.round(x * 32767))).setNormalized(true);
  }
  await enKtx2(doc);
  doc.createExtension(EXTMeshoptCompression).setRequired(true)
    .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  mkdirSync(dirname(dest), { recursive: true });
  await io.write(dest, doc);
  const a = statSync(f).size, b = statSync(dest).size;
  avant += a; apres += b;
  const mats = doc.getRoot().listMaterials().length;
  console.log(`${rel.padEnd(30)} ${Math.round(a / 1024)} → ${Math.round(b / 1024)} Ko · ${mats} matériau(x)${notes.map((n) => ` · ${n.couches.join('+')} (${n.atlas})`).join('')}`);
}
console.log(`\n${liste.length} fichiers : ${(avant / 1048576).toFixed(1)} → ${(apres / 1048576).toFixed(1)} Mo`);

// Décodeur meshopt hébergé avec le jeu (même version que l'encodeur ; Babylon le prendrait sinon sur son CDN) :
// script classique qui définit la variable globale MeshoptDecoder attendue par Babylon
const dec = readFileSync('node_modules/meshoptimizer/meshopt_decoder.mjs', 'utf8').replace(/^export \{ MeshoptDecoder \};\s*$/m, '');
mkdirSync('public/3d/decodeurs', { recursive: true });
writeFileSync('public/3d/decodeurs/meshopt_decoder.js', dec);
