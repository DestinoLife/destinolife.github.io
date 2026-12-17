// Rend une page HTML en PNG aux dimensions exactes (Edge sans fenêtre, via playwright-core).
// rendre(html, 'marketing/sortie/x.png', 1080, 1920) ; les polices Google du jeu sont chargées par la page.
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export const POLICES = '<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,500..900&family=Instrument+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">';

let nav = null;
export async function rendre(html, sortie, w, h, scale = 1) {
  nav ??= await chromium.launch({ headless: true, channel: 'msedge' });
  const page = await nav.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  mkdirSync(dirname(sortie), { recursive: true });
  await page.screenshot({ path: sortie });
  await page.close();
}
export const fermer = async () => { if (nav) await nav.close(); nav = null; };
