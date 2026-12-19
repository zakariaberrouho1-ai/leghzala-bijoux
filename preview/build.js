// Construit une version de démonstration sans serveur dans preview/dist (site + admin reliés).
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(__dirname, 'dist');
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'public'), OUT, { recursive: true, filter: (s) => !s.includes('uploads') });
fs.renameSync(path.join(OUT, 'admin', 'index.html'), path.join(OUT, 'admin.html'));

const seed = require(path.join(ROOT, 'seed-demo.js'))(); // produits fictifs pour tester
delete seed.admin.passwordHash;
delete seed.sessionSecret;
seed.admin.password = 'leghzala2026';
fs.writeFileSync(path.join(OUT, 'seed.js'), 'window.LGZ_SEED = ' + JSON.stringify(seed).replace(/"\/img\//g, '"img/') + ';');
fs.copyFileSync(path.join(__dirname, 'mock.js'), path.join(OUT, 'mock.js'));

const fixLinks = (s) => s
  .replace(/(["'`(])\/admin(?=["'`])/g, '$1admin.html')
  .replace(/(["'`(])\/(index|boutique|montres|produit|commande|404)\.html/g, '$1$2.html')
  .replace(/(["'`(])\/(css|js|admin|img)\//g, '$1$2/')
  .replace(/(["'`(])\/favicon\./g, '$1favicon.')
  .replace(/href="\/"/g, 'href="index.html"')
  .replace(/<a href="\/\$\{h\}"/g, '<a href="${h}"');

const bar = `<a href="admin.html" style="position:fixed;left:16px;bottom:16px;z-index:300;background:#4A1626;color:#F6EAE6;font:500 12px Inter,sans-serif;padding:11px 16px;border-radius:30px;text-decoration:none;box-shadow:0 8px 24px rgba(74,22,38,.3)">Aperçu · Ouvrir l'admin →</a>`;
const scripts = '<script src="seed.js"></script><script src="mock.js"></script>';
for (const f of fs.readdirSync(OUT)) {
  if (!f.endsWith('.html')) continue;
  const p = path.join(OUT, f);
  let s = fixLinks(fs.readFileSync(p, 'utf8'));
  s = s.replace('<script src="js/app.js"></script>', scripts + '<script src="js/app.js"></script>')
       .replace('<script src="admin/admin.js"></script>', scripts + '<script src="admin/admin.js"></script>');
  if (f === 'index.html') s = s.replace('<head>', `<head>\n<script>if (location.hash === '#admin') location.replace('admin.html');</script>`);
  if (f === 'admin.html') {
    s = s.replace('<button class="btn primary">Se connecter</button>', '<p style="font-size:12px;color:#9A7F84">Aperçu : admin / leghzala2026</p><button class="btn primary">Se connecter</button>')
         .replace('<button id="logout">Déconnexion</button>', '<button id="logout">Déconnexion</button><button onclick="LGZ_DEMO_RESET()" style="text-align:left;color:#D8BFC4">Réinitialiser la démo</button>');
  } else s = s.replace('</body>', bar + '\n</body>');
  fs.writeFileSync(p, s);
}
for (const f of ['js/app.js', 'admin/admin.js']) {
  const p = path.join(OUT, f);
  let s = fixLinks(fs.readFileSync(p, 'utf8'));
  if (f === 'admin/admin.js') {
    s = s.replace('location.hash = view;', "try { history.replaceState(null, '', '#v-' + view); } catch {}")
         .replace(/location\.hash\.slice\(1\)/g, "location.hash.replace('#v-', '')")
         .replace("await send('/api/admin/logout', 'POST', {}); location.reload();", "await send('/api/admin/logout', 'POST', {}); showLogin();");
  }
  fs.writeFileSync(p, s);
}
console.log('Aperçu construit dans', OUT);

// ---- Deux aperçus séparés : preview/site (boutique seule) et preview/admin (admin seul) ----
const SITE_URL = process.env.PREVIEW_SITE_URL || 'https://claude.ai/artifact/71VuwJ3Y4ZceJLkzxB5TJy';
const SITE = path.join(__dirname, 'site'), ADM = path.join(__dirname, 'admin');
for (const d of [SITE, ADM]) fs.rmSync(d, { recursive: true, force: true });
fs.cpSync(OUT, SITE, { recursive: true, filter: (s) => !/[\\/]admin(\.html)?$/.test(s) });
for (const f of fs.readdirSync(SITE).filter((f) => f.endsWith('.html'))) {
  const p = path.join(SITE, f);
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(bar + '\n', '')
    .replace(`<script>if (location.hash === '#admin') location.replace('admin.html');</script>`, ''));
}
fs.mkdirSync(path.join(ADM, 'admin'), { recursive: true });
for (const f of ['admin/admin.css', 'admin/admin.js', 'mock.js', 'seed.js', 'favicon.svg', 'favicon.png']) fs.copyFileSync(path.join(OUT, f), path.join(ADM, f));
fs.cpSync(path.join(OUT, 'img', 'demo'), path.join(ADM, 'img', 'demo'), { recursive: true });
fs.writeFileSync(path.join(ADM, 'index.html'), fs.readFileSync(path.join(OUT, 'admin.html'), 'utf8')
  .replace(/href="index\.html"( target="_blank")?/g, `href="${SITE_URL}" target="_blank" rel="noopener"`));
console.log('Aperçus séparés :', SITE, '+', ADM);
