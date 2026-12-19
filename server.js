// Leghzala Bijoux — serveur (site public + API + panneau d'administration)
const express = require('express');
const session = require('express-session');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
// `npm run demo` : base séparée (data/demo.json) remplie de produits fictifs pour tester.
const DEMO = process.argv.includes('--demo');
const DB_FILE = path.join(DATA_DIR, DEMO ? 'demo.json' : 'db.json');
const UPLOAD_DIR = path.join(ROOT, 'public', 'uploads');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ---------- Base de données ----------
// Par défaut : fichier JSON (data/db.json).
// Avec MONGODB_URI (ex. MongoDB Atlas gratuit) : tout est gardé dans MongoDB. Utile pour les
// hébergeurs gratuits dont le disque est effacé à chaque redémarrage (Render free…).
const MONGO_URI = !DEMO && process.env.MONGODB_URI;
function migrate(data) {
  // ajoute les nouveaux réglages par défaut sans écraser ceux déjà modifiés
  const defaults = require('./seed')();
  data.settings = { ...defaults.settings, ...data.settings };
  if (!Array.isArray(data.materials)) data.materials = defaults.materials; // anciennes bases sans matières
  return data;
}
function loadDb() {
  if (!fs.existsSync(DB_FILE)) {
    const seed = require(DEMO ? './seed-demo' : './seed');
    fs.writeFileSync(DB_FILE, JSON.stringify(seed(), null, 2));
  }
  return migrate(JSON.parse(fs.readFileSync(DB_FILE, 'utf8')));
}
let db = MONGO_URI ? null : loadDb();
let mongoCol = null, saveTimer = null, saving = Promise.resolve();
async function connectMongo() {
  const { MongoClient } = require('mongodb');
  const client = new MongoClient(MONGO_URI, { serverSelectionTimeoutMS: 15000 });
  await client.connect();
  mongoCol = client.db(process.env.MONGODB_DB || 'leghzala').collection('store');
  let doc = await mongoCol.findOne({ _id: 'db' });
  if (!doc) {
    // première mise en ligne : reprend data/db.json s'il existe, sinon base vide
    doc = fs.existsSync(DB_FILE) ? JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) : require('./seed')();
    await mongoCol.replaceOne({ _id: 'db' }, { ...doc, _id: 'db' }, { upsert: true });
  }
  delete doc._id;
  db = migrate(doc);
}
function writeMongo() {
  const snap = JSON.parse(JSON.stringify(db));
  saving = saving.then(() => mongoCol.replaceOne({ _id: 'db' }, { ...snap, _id: 'db' }, { upsert: true }))
    .catch((e) => console.error('  ✗ Sauvegarde MongoDB :', e.message));
  return saving;
}
function save() {
  if (mongoCol) { clearTimeout(saveTimer); saveTimer = setTimeout(writeMongo, 150); return; }
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}
// arrêt propre (redémarrage de l'hébergeur) : on termine la dernière sauvegarde
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, async () => {
  if (mongoCol && saveTimer) { clearTimeout(saveTimer); await writeMongo(); }
  process.exit(0);
});
const uid = () => crypto.randomBytes(6).toString('hex');
const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

// ---------- App ----------
const app = express();
const PROD = process.env.NODE_ENV === 'production';
app.disable('x-powered-by');
app.set('trust proxy', 1); // derrière l'hébergeur (Render, Railway, Nginx…)
// En-têtes de sécurité de base
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  });
  if (PROD) res.set('Strict-Transport-Security', 'max-age=15552000');
  next();
});
app.use(express.json({ limit: '1mb' }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || (db && db.sessionSecret) || crypto.randomBytes(32).toString('hex'),
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', secure: PROD, maxAge: 1000 * 60 * 60 * 8 },
  })
);

// ---------- Photos ----------
// Par défaut : public/uploads. Avec CLOUDINARY_URL (cloudinary://clé:secret@nom) : photos envoyées sur Cloudinary.
const CLD = (() => {
  const m = /^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/.exec(process.env.CLOUDINARY_URL || '');
  return m && { key: m[1], secret: m[2], cloud: m[3], api: process.env.CLOUDINARY_API || 'https://api.cloudinary.com' };
})();
const cldSign = (params) => crypto.createHash('sha1')
  .update(Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join('&') + CLD.secret).digest('hex');
async function cldCall(action, params, file) {
  const p = { ...params, timestamp: Math.floor(Date.now() / 1000) };
  const fd = new FormData();
  for (const [k, v] of Object.entries(p)) fd.append(k, String(v));
  fd.append('api_key', CLD.key); fd.append('signature', cldSign(p));
  if (file) fd.append('file', new Blob([file.buffer], { type: file.mimetype }), file.originalname || 'photo');
  const r = await fetch(`${CLD.api}/v1_1/${CLD.cloud}/image/${action}`, { method: 'POST', body: fd });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j.error && j.error.message) || 'Cloudinary ' + r.status);
  return j;
}
// URL optimisée (format auto, qualité auto, 1600 px max)
const cldUrl = (u) => u.replace('/image/upload/', '/image/upload/f_auto,q_auto,c_limit,w_1600/');
const cldId = (u) => u.split('/image/upload/')[1].split('/').filter((x) => !/^v\d+$/.test(x) && !/^[a-z]{1,2}_/.test(x)).join('/').replace(/\.[a-z0-9]+$/i, '');

const upload = multer({
  storage: CLD ? multer.memoryStorage() : multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
      cb(null, Date.now() + '-' + uid() + ext);
    },
  }),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /^image\//.test(file.mimetype)),
});

function requireAuth(req, res, next) {
  if (req.session && req.session.admin) return next();
  res.status(401).json({ error: 'Non autorisé' });
}

function removeUpload(url) {
  if (url && url.startsWith('/uploads/')) {
    fs.promises.unlink(path.join(UPLOAD_DIR, path.basename(url))).catch(() => {});
  } else if (CLD && url && url.includes(`/${CLD.cloud}/image/upload/`)) {
    cldCall('destroy', { public_id: cldId(url) }).catch(() => {});
  }
}

const publicProduct = (p) => {
  const cat = db.categories.find((c) => c.id === p.categoryId);
  const mats = (p.materials || []).map((id) => db.materials.find((m) => m.id === id)).filter(Boolean).map(({ id, name, nameAr }) => ({ id, name, nameAr }));
  return { ...p, materialsInfo: mats, category: cat ? { id: cat.id, name: cat.name, nameAr: cat.nameAr || '', slug: cat.slug } : null };
};
const sortedMaterials = () => db.materials.slice().sort((a, b) => a.order - b.order);

// ================= API PUBLIQUE =================
app.get('/api/site', (req, res) => {
  const active = db.products.filter((p) => p.active);
  res.json({
    settings: db.settings,
    categories: db.categories.slice().sort((a, b) => a.order - b.order),
    materials: sortedMaterials().filter((m) => active.some((p) => (p.materials || []).includes(m.id))),
    stores: db.stores,
    news: active.filter((p) => p.isNew).slice(0, 6).map(publicProduct),
    productCount: active.length,
  });
});

app.get('/api/products', (req, res) => {
  let list = db.products.filter((p) => p.active);
  if (req.query.category) {
    const cat = db.categories.find((c) => c.slug === req.query.category);
    list = cat ? list.filter((p) => p.categoryId === cat.id) : [];
  }
  if (req.query.material) list = list.filter((p) => (p.materials || []).includes(String(req.query.material)));
  if (req.query.q) {
    const q = String(req.query.q).toLowerCase();
    list = list.filter((p) => {
      const mats = (p.materials || []).map((id) => db.materials.find((m) => m.id === id)).filter(Boolean).map((m) => m.name + ' ' + m.nameAr);
      return [p.name, p.nameAr, p.material, p.description, ...mats].join(' ').toLowerCase().includes(q);
    });
  }
  res.json(list.map(publicProduct));
});

app.get('/api/products/:id', (req, res) => {
  const p = db.products.find((x) => (x.id === req.params.id || x.slug === req.params.id) && x.active);
  if (!p) return res.status(404).json({ error: 'Produit introuvable' });
  const related = db.products
    .filter((x) => x.active && x.categoryId === p.categoryId && x.id !== p.id)
    .slice(0, 4)
    .map(publicProduct);
  res.json({ product: publicProduct(p), related });
});

app.post('/api/orders', (req, res) => {
  const { customer = {}, items = [] } = req.body || {};
  const name = String(customer.name || '').trim();
  const phone = String(customer.phone || '').trim();
  const city = String(customer.city || '').trim();
  const address = String(customer.address || '').trim();
  if (!name || !phone || !city || !address)
    return res.status(400).json({ error: 'Merci de remplir tous les champs obligatoires.' });
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: 'Votre panier est vide.' });

  const lines = [];
  for (const it of items) {
    const p = db.products.find((x) => x.id === it.id && x.active);
    const qty = Math.max(1, Math.min(20, parseInt(it.qty, 10) || 1));
    if (!p) return res.status(400).json({ error: 'Un produit de votre panier n’est plus disponible.' });
    if (p.stock < qty) return res.status(400).json({ error: `Stock insuffisant pour « ${p.name} ».` });
    lines.push({ productId: p.id, name: p.name, nameAr: p.nameAr || '', price: p.price, qty, image: p.images[0] || '' });
  }
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const shipping = subtotal >= db.settings.freeShippingFrom ? 0 : db.settings.shippingFee;
  lines.forEach((l) => {
    const p = db.products.find((x) => x.id === l.productId);
    p.stock -= l.qty;
  });
  db.orderSeq = (db.orderSeq || 1000) + 1;
  const order = {
    id: uid(),
    number: 'LG-' + db.orderSeq,
    customer: { name, phone, city, address, email: String(customer.email || '').trim(), note: String(customer.note || '').trim() },
    items: lines,
    subtotal,
    shipping,
    total: subtotal + shipping,
    payment: 'Paiement à la livraison',
    lang: req.body.lang === 'ar' ? 'ar' : 'fr',
    status: 'nouvelle',
    createdAt: new Date().toISOString(),
  };
  db.orders.unshift(order);
  save();
  res.json({ ok: true, number: order.number, total: order.total });
});

app.post('/api/messages', (req, res) => {
  const { name, phone, message } = req.body || {};
  if (!name || !message) return res.status(400).json({ error: 'Nom et message requis.' });
  db.messages.unshift({
    id: uid(),
    name: String(name).slice(0, 100),
    phone: String(phone || '').slice(0, 40),
    message: String(message).slice(0, 2000),
    read: false,
    createdAt: new Date().toISOString(),
  });
  save();
  res.json({ ok: true });
});

// ================= API ADMIN =================
// Limite les essais de connexion : 8 échecs par adresse IP → blocage 15 minutes
const loginFails = new Map();
app.post('/api/admin/login', (req, res) => {
  const ip = req.ip, now = Date.now();
  const f = loginFails.get(ip);
  if (f && f.until > now) return res.status(429).json({ error: 'Trop de tentatives. Réessayez dans 15 minutes.' });
  const { username, password } = req.body || {};
  if (username === db.admin.username && bcrypt.compareSync(String(password || ''), db.admin.passwordHash)) {
    loginFails.delete(ip);
    return req.session.regenerate(() => { req.session.admin = true; res.json({ ok: true }); });
  }
  const n = (f && f.until <= now && f.count >= 8 ? 0 : (f ? f.count : 0)) + 1;
  loginFails.set(ip, { count: n, until: n >= 8 ? now + 15 * 60 * 1000 : 0 });
  setTimeout(() => res.status(401).json({ error: 'Identifiants incorrects' }), 600);
});
app.post('/api/admin/logout', (req, res) => req.session.destroy(() => res.json({ ok: true })));
app.get('/api/admin/me', (req, res) => {
  const admin = !!(req.session && req.session.admin);
  // prévient l'admin tant que le mot de passe d'origine n'a pas été changé
  res.json({ admin, username: db.admin.username, defaultPassword: admin && bcrypt.compareSync('leghzala2026', db.admin.passwordHash) });
});

app.get('/api/admin/stats', requireAuth, (req, res) => {
  const valid = db.orders.filter((o) => o.status !== 'annulée');
  const revenue = valid.filter((o) => o.status === 'livrée').reduce((s, o) => s + o.total, 0);
  const pending = valid.filter((o) => o.status !== 'livrée').reduce((s, o) => s + o.total, 0);
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const dayOrders = valid.filter((o) => o.createdAt.slice(0, 10) === key);
    days.push({ date: key, orders: dayOrders.length, total: dayOrders.reduce((s, o) => s + o.total, 0) });
  }
  const sold = {};
  valid.forEach((o) => o.items.forEach((i) => (sold[i.name] = (sold[i.name] || 0) + i.qty)));
  res.json({
    orders: db.orders.length,
    newOrders: db.orders.filter((o) => o.status === 'nouvelle').length,
    revenue,
    pending,
    products: db.products.length,
    lowStock: db.products.filter((p) => p.stock <= 3).map((p) => ({ id: p.id, name: p.name, stock: p.stock })),
    unreadMessages: db.messages.filter((m) => !m.read).length,
    days,
    top: Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5),
    recent: db.orders.slice(0, 6),
  });
});

// ---- Upload d'images ----
app.post('/api/admin/upload', requireAuth, upload.array('images', 8), async (req, res) => {
  if (!CLD) return res.json({ urls: (req.files || []).map((f) => '/uploads/' + f.filename) });
  try {
    const urls = [];
    for (const f of req.files || []) urls.push(cldUrl((await cldCall('upload', { folder: 'leghzala' }, f)).secure_url));
    res.json({ urls });
  } catch (e) {
    console.error('  ✗ Cloudinary :', e.message);
    res.status(502).json({ error: 'Envoi de la photo impossible. Réessayez.' });
  }
});

// ---- Produits ----
function productFromBody(b, prev = {}) {
  return {
    ...prev,
    name: String(b.name ?? prev.name ?? '').trim(),
    nameAr: String(b.nameAr ?? prev.nameAr ?? '').trim(),
    descriptionAr: String(b.descriptionAr ?? prev.descriptionAr ?? '').trim(),
    isNew: !!(b.isNew ?? prev.isNew),
    slug: slugify(b.name ?? prev.name),
    categoryId: b.categoryId ?? prev.categoryId ?? '',
    price: Math.max(0, Number(b.price ?? prev.price ?? 0)),
    comparePrice: b.comparePrice ? Math.max(0, Number(b.comparePrice)) : null,
    material: String(b.material ?? prev.material ?? '').trim(),
    materials: Array.isArray(b.materials) ? b.materials.filter((id) => db.materials.some((m) => m.id === id)) : prev.materials || [],
    description: String(b.description ?? prev.description ?? '').trim(),
    images: Array.isArray(b.images) ? b.images.filter(Boolean) : prev.images || [],
    stock: Math.max(0, parseInt(b.stock ?? prev.stock ?? 0, 10) || 0),
    bestseller: !!(b.bestseller ?? prev.bestseller),
    active: b.active === undefined ? prev.active !== false : !!b.active,
  };
}
app.get('/api/admin/products', requireAuth, (req, res) => res.json(db.products.map(publicProduct)));
app.post('/api/admin/products', requireAuth, (req, res) => {
  const p = productFromBody(req.body);
  if (!p.name) return res.status(400).json({ error: 'Le nom est obligatoire' });
  p.id = uid();
  p.createdAt = new Date().toISOString();
  db.products.unshift(p);
  save();
  res.json(p);
});
app.put('/api/admin/products/:id', requireAuth, (req, res) => {
  const i = db.products.findIndex((p) => p.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: 'Introuvable' });
  const prev = db.products[i];
  const next = productFromBody(req.body, prev);
  prev.images.filter((u) => !next.images.includes(u)).forEach(removeUpload);
  db.products[i] = next;
  save();
  res.json(next);
});
app.delete('/api/admin/products/:id', requireAuth, (req, res) => {
  const p = db.products.find((x) => x.id === req.params.id);
  if (p) p.images.forEach(removeUpload);
  db.products = db.products.filter((x) => x.id !== req.params.id);
  save();
  res.json({ ok: true });
});

// ---- Catégories ----
app.get('/api/admin/categories', requireAuth, (req, res) => res.json(db.categories));
app.post('/api/admin/categories', requireAuth, (req, res) => {
  const b = req.body || {};
  if (!b.name) return res.status(400).json({ error: 'Le nom est obligatoire' });
  const c = { id: uid(), name: b.name.trim(), nameAr: b.nameAr || '', slug: slugify(b.name), subtitle: b.subtitle || '', subtitleAr: b.subtitleAr || '', image: b.image || '', order: Number(b.order) || db.categories.length + 1 };
  db.categories.push(c);
  save();
  res.json(c);
});
app.put('/api/admin/categories/:id', requireAuth, (req, res) => {
  const c = db.categories.find((x) => x.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Introuvable' });
  const b = req.body || {};
  if (b.image !== undefined && b.image !== c.image) removeUpload(c.image);
  Object.assign(c, {
    name: b.name ?? c.name,
    nameAr: b.nameAr ?? c.nameAr ?? '',
    slug: slugify(b.name ?? c.name),
    subtitle: b.subtitle ?? c.subtitle,
    subtitleAr: b.subtitleAr ?? c.subtitleAr ?? '',
    image: b.image ?? c.image,
    order: Number(b.order ?? c.order),
  });
  save();
  res.json(c);
});
app.delete('/api/admin/categories/:id', requireAuth, (req, res) => {
  if (db.products.some((p) => p.categoryId === req.params.id))
    return res.status(400).json({ error: 'Cette catégorie contient des produits. Déplacez-les d’abord.' });
  db.categories = db.categories.filter((c) => c.id !== req.params.id);
  save();
  res.json({ ok: true });
});

// ---- Matières ----
app.get('/api/admin/materials', requireAuth, (req, res) => res.json(sortedMaterials()));
app.post('/api/admin/materials', requireAuth, (req, res) => {
  const b = req.body || {};
  const name = String(b.name || '').trim();
  if (!name) return res.status(400).json({ error: 'Le nom est obligatoire' });
  if (db.materials.some((m) => m.name.toLowerCase() === name.toLowerCase())) return res.status(400).json({ error: 'Cette matière existe déjà' });
  const m = { id: 'm-' + uid(), name, nameAr: String(b.nameAr || '').trim(), order: Number(b.order) || db.materials.length + 1 };
  db.materials.push(m);
  save();
  res.json(m);
});
app.put('/api/admin/materials/:id', requireAuth, (req, res) => {
  const m = db.materials.find((x) => x.id === req.params.id);
  if (!m) return res.status(404).json({ error: 'Introuvable' });
  const b = req.body || {};
  if (b.name !== undefined && !String(b.name).trim()) return res.status(400).json({ error: 'Le nom est obligatoire' });
  Object.assign(m, { name: String(b.name ?? m.name).trim(), nameAr: String(b.nameAr ?? m.nameAr ?? '').trim(), order: Number(b.order ?? m.order) || m.order });
  save();
  res.json(m);
});
app.delete('/api/admin/materials/:id', requireAuth, (req, res) => {
  // la matière est simplement retirée des produits qui l'utilisaient
  db.products.forEach((p) => { if (p.materials) p.materials = p.materials.filter((id) => id !== req.params.id); });
  db.materials = db.materials.filter((m) => m.id !== req.params.id);
  save();
  res.json({ ok: true });
});

// ---- Commandes ----
const STATUSES = ['nouvelle', 'confirmée', 'expédiée', 'livrée', 'annulée'];
app.get('/api/admin/orders', requireAuth, (req, res) => res.json(db.orders));
app.put('/api/admin/orders/:id', requireAuth, (req, res) => {
  const o = db.orders.find((x) => x.id === req.params.id);
  if (!o) return res.status(404).json({ error: 'Introuvable' });
  const { status, adminNote } = req.body || {};
  if (status && STATUSES.includes(status) && status !== o.status) {
    // remettre le stock si annulation / ré-activation
    const sign = status === 'annulée' ? 1 : o.status === 'annulée' ? -1 : 0;
    if (sign) o.items.forEach((it) => { const p = db.products.find((x) => x.id === it.productId); if (p) p.stock = Math.max(0, p.stock + sign * it.qty); });
    o.status = status;
  }
  if (adminNote !== undefined) o.adminNote = String(adminNote);
  save();
  res.json(o);
});
app.delete('/api/admin/orders/:id', requireAuth, (req, res) => {
  db.orders = db.orders.filter((o) => o.id !== req.params.id);
  save();
  res.json({ ok: true });
});

// ---- Boutiques ----
app.get('/api/admin/stores', requireAuth, (req, res) => res.json(db.stores));
app.post('/api/admin/stores', requireAuth, (req, res) => {
  const b = req.body || {};
  if (!b.city) return res.status(400).json({ error: 'La ville est obligatoire' });
  const s = { id: uid(), city: b.city, label: b.label || '', address: b.address || '', hours: b.hours || '', phone: b.phone || '', mapUrl: b.mapUrl || '', featured: !!b.featured };
  db.stores.push(s);
  save();
  res.json(s);
});
app.put('/api/admin/stores/:id', requireAuth, (req, res) => {
  const s = db.stores.find((x) => x.id === req.params.id);
  if (!s) return res.status(404).json({ error: 'Introuvable' });
  const b = req.body || {};
  ['city', 'label', 'address', 'hours', 'phone', 'mapUrl'].forEach((k) => b[k] !== undefined && (s[k] = String(b[k])));
  if (b.featured !== undefined) s.featured = !!b.featured;
  save();
  res.json(s);
});
app.delete('/api/admin/stores/:id', requireAuth, (req, res) => {
  db.stores = db.stores.filter((s) => s.id !== req.params.id);
  save();
  res.json({ ok: true });
});

// ---- Messages ----
app.get('/api/admin/messages', requireAuth, (req, res) => res.json(db.messages));
app.put('/api/admin/messages/:id', requireAuth, (req, res) => {
  const m = db.messages.find((x) => x.id === req.params.id);
  if (m) { m.read = !!req.body.read; save(); }
  res.json({ ok: true });
});
app.delete('/api/admin/messages/:id', requireAuth, (req, res) => {
  db.messages = db.messages.filter((m) => m.id !== req.params.id);
  save();
  res.json({ ok: true });
});

// ---- Paramètres ----
app.get('/api/admin/settings', requireAuth, (req, res) => res.json(db.settings));
app.put('/api/admin/settings', requireAuth, (req, res) => {
  const b = req.body || {};
  const s = db.settings;
  ['aboutImage'].forEach((k) => {
    if (b[k] !== undefined && b[k] !== s[k]) removeUpload(s[k]);
  });
  if (Array.isArray(b.gallery)) (s.gallery || []).filter((u) => !b.gallery.includes(u)).forEach(removeUpload);
  if (b.shippingFee !== undefined) s.shippingSet = String(b.shippingFee).trim() !== '';
  for (const k of Object.keys(s)) {
    if (b[k] === undefined) continue;
    s[k] = typeof s[k] === 'number' ? Number(b[k]) || 0 : b[k];
  }
  save();
  res.json(s);
});
app.put('/api/admin/account', requireAuth, (req, res) => {
  const { currentPassword, username, newPassword } = req.body || {};
  if (!bcrypt.compareSync(String(currentPassword || ''), db.admin.passwordHash))
    return res.status(400).json({ error: 'Mot de passe actuel incorrect' });
  if (username) db.admin.username = String(username).trim();
  if (newPassword) {
    if (String(newPassword).length < 6) return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères' });
    db.admin.passwordHash = bcrypt.hashSync(String(newPassword), 10);
  }
  save();
  res.json({ ok: true });
});

// ---------- Fichiers statiques ----------
// robots.txt et sitemap.xml (adresse du site détectée automatiquement)
const origin = (req) => process.env.SITE_URL || `${req.protocol}://${req.get('host')}`;
// L'adresse de l'admin n'est jamais écrite ici (elle resterait visible) : la page admin envoie « noindex ».
app.get('/robots.txt', (req, res) => res.type('text/plain').send(`User-agent: *\nDisallow: /api/\nSitemap: ${origin(req)}/sitemap.xml\n`));
app.get('/sitemap.xml', (req, res) => {
  const o = origin(req);
  const urls = ['/', '/boutique.html', '/montres.html', ...db.categories.map((c) => '/boutique.html?cat=' + encodeURIComponent(c.slug)),
    ...db.products.filter((p) => p.active).map((p) => '/produit.html?id=' + encodeURIComponent(p.slug || p.id))];
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${(o + u).replace(/&/g, '&amp;')}</loc></url>`).join('\n')}\n</urlset>\n`);
});
// ---------- Espace admin (adresse privée) ----------
// En ligne, choisissez une adresse secrète avec la variable ADMIN_PATH (ex. ADMIN_PATH=gestion-lg-7k2p).
// Le site public ne contient aucun lien vers l'admin. Sans ADMIN_PATH, l'adresse reste /admin.
const ADMIN = '/' + String(process.env.ADMIN_PATH || 'admin').replace(/^\/+|\/+$/g, '').replace(/[^\w\-]/g, '');
const ADMIN_DIR = path.join(ROOT, 'public', 'admin');
const adminHtml = () => fs.readFileSync(path.join(ADMIN_DIR, 'index.html'), 'utf8')
  .replace(/\/admin\/admin\.(css|js)/g, `${ADMIN}/admin.$1`)
  .replace('<head>', '<head>\n  <meta name="robots" content="noindex, nofollow">');
const noindex = (res) => res.set({ 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-cache' });
app.get([ADMIN, ADMIN + '/'], (req, res) => { noindex(res); res.type('html').send(adminHtml()); });
app.get([ADMIN + '/admin.css', ADMIN + '/admin.js'], (req, res) => { noindex(res); res.sendFile(path.join(ADMIN_DIR, path.basename(req.path))); });
// Le dossier public/admin n'est jamais servi directement : /admin répond 404 si l'adresse a été changée.
app.use((req, res, next) => (req.path === '/admin' || req.path.startsWith('/admin/') ? res.status(404).sendFile(path.join(ROOT, 'public', '404.html')) : next()));
if (PROD && ADMIN === '/admin') console.warn('  ⚠ ADMIN_PATH non défini : l\'admin est à /admin. Choisissez une adresse privée.');

// Fichiers statiques : HTML toujours frais, le reste mis en cache
app.use(express.static(path.join(ROOT, 'public'), {
  extensions: ['html'],
  setHeaders: (res, file) => {
    if (file.endsWith('.html')) res.set('Cache-Control', 'no-cache');
    else if (file.includes(`${path.sep}uploads${path.sep}`)) res.set('Cache-Control', 'public, max-age=2592000, immutable');
    else res.set('Cache-Control', 'public, max-age=3600');
  },
}));
app.use((req, res) => res.status(404).sendFile(path.join(ROOT, 'public', '404.html')));

(async () => {
  if (MONGO_URI) {
    try { await connectMongo(); } catch (e) {
      console.error('\n  ✗ Connexion MongoDB impossible :', e.message, '\n    Vérifiez MONGODB_URI et « Network Access » (0.0.0.0/0) dans Atlas.\n');
      process.exit(1);
    }
  }
  app.listen(PORT, () => {
    console.log(`\n  Leghzala Bijoux${DEMO ? ' (DÉMO)' : ''} → http://localhost:${PORT}`);
    console.log(`  Admin            → http://localhost:${PORT}${ADMIN}`);
    const lan = Object.values(require('os').networkInterfaces()).flat()
      .filter(n => n && n.family === 'IPv4' && !n.internal).map(n => n.address);
    for (const ip of lan) console.log(`  Même Wi-Fi       → http://${ip}:${PORT}${ADMIN}`);
    console.log(`  Données          → ${MONGO_URI ? 'MongoDB' : path.relative(ROOT, DB_FILE)} · Photos → ${CLD ? 'Cloudinary' : 'public/uploads'}\n`);
  });
})();
