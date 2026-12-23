// Génère la carte de visite : node carte-visite/generer.js
// Modifiez les textes dans carte.html (zones « à compléter ») puis relancez.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const D = __dirname, LOGO = path.join(D, '..', 'logo', 'svg');
const load = (f, cls) => fs.readFileSync(path.join(LOGO, f), 'utf8').replace(/ width="\d+" height="\d+"/, ` class="${cls}"`);
const vert = load('laluna-vertical-sur-fonce.svg', 'lv');
const hor = load('laluna-horizontal.svg', 'lh');
const html = fs.readFileSync(path.join(D, 'carte.html'), 'utf8').replace('<!--LOGO_VERTICAL-->', vert).replace('<!--LOGO_HORIZONTAL-->', hor);
(async () => {
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 4 });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1200);
  await p.pdf({ path: path.join(D, 'carte-visite-impression.pdf'), width: '91mm', height: '61mm', printBackground: true, pageRanges: '1-2' });
  await p.emulateMedia({ media: 'screen' });
  await p.locator('#recto').screenshot({ path: path.join(D, 'recto.png') });
  await p.locator('#verso').screenshot({ path: path.join(D, 'verso.png') });
  await br.close(); console.log('OK : carte-visite-impression.pdf, recto.png, verso.png');
})();
