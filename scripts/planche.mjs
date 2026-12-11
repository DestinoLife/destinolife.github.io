// Planche-contact de captures (comparaisons avant/après) :
//   node scripts/planche.mjs sortie.jpg [--colonnes=6] [--largeur=320] image1.jpg image2.jpg …
import sharp from 'sharp';

const args = process.argv.slice(2);
const opt = (k, d) => +(args.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d);
const [sortie, ...images] = args.filter((a) => !a.startsWith('--'));
const col = opt('colonnes', 6), w = opt('largeur', 320);
const metas = await Promise.all(images.map((f) => sharp(f).metadata()));
const h = Math.round(w * metas[0].height / metas[0].width);
const lignes = Math.ceil(images.length / col);
const tuiles = await Promise.all(images.map(async (f, i) => ({
  input: await sharp(f).resize(w, h, { fit: 'cover' }).toBuffer(), left: (i % col) * w, top: Math.floor(i / col) * h,
})));
await sharp({ create: { width: col * w, height: lignes * h, channels: 3, background: '#1d1a17' } })
  .composite(tuiles).jpeg({ quality: 84 }).toFile(sortie);
console.log(`${sortie} : ${images.length} images, ${col * w} × ${lignes * h}`);
