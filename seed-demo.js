// Données de DÉMONSTRATION pour tester le site (produits, prix, commandes fictifs).
// Utilisées seulement avec `npm run demo`. À ne pas garder en production.
const base = require('./seed');

const I = (n) => '/img/demo/' + n + '.jpg';

module.exports = function seedDemo() {
  const db = base();

  // ---- Catégories : photos + une nouvelle collection « Parures » ----
  const photos = { 'c-bagues': 'cat-bagues', 'c-colliers': 'cat-colliers', 'c-bracelets': 'cat-bracelets', 'c-boucles': 'cat-boucles', 'c-montres': 'cat-montres' };
  const subs = {
    'c-bagues': ['Dômes, torsades & fines', 'قبب، مفتولة ورقيقة'],
    'c-colliers': ['Pendentifs & superpositions', 'قلائد ومعلّقات'],
    'c-bracelets': ['Joncs & chaînes fines', 'أساور صلبة وسلاسل رقيقة'],
    'c-boucles': ['Créoles & puces', 'حلقات وأقراط صغيرة'],
    'c-montres': ['Classiques & bijoux', 'كلاسيكية ومجوهرة'],
  };
  db.categories.forEach((c) => { if (photos[c.id]) c.image = I(photos[c.id]); if (subs[c.id]) [c.subtitle, c.subtitleAr] = subs[c.id]; });
  db.categories.push({ id: 'c-parures', name: 'Parures', nameAr: 'أطقم', slug: 'parures', subtitle: 'Ensembles assortis', subtitleAr: 'مجموعات متناسقة', image: I('cat-parures'), icon: '', order: 5 });
  db.categories.find((c) => c.id === 'c-montres').order = 6;

  // ---- Produits ----
  const P = (id, name, nameAr, categoryId, price, imgs, material, description, descriptionAr, extra = {}) => ({
    id, name, nameAr, slug: id, categoryId, price, comparePrice: null, material, description, descriptionAr,
    images: imgs.map(I), stock: 8, isNew: false, active: true, createdAt: new Date().toISOString(), ...extra,
  });
  db.products = [
    P('bague-dome', 'Bague Dôme', 'خاتم القبّة', 'c-bagues', 390, ['bague-dome', 'bague-dome-2'], 'Laiton doré à l’or fin',
      'Un dôme généreux et poli miroir, à porter seul ou superposé.', 'قبّة لامعة وسخية، تُلبس وحدها أو مع خواتم أخرى.', { isNew: true }),
    P('bague-torsade', 'Bague Torsade', 'خاتم مفتول', 'c-bagues', 420, ['bague-dome-2', 'bague-dome'], 'Laiton doré à l’or fin',
      'Une torsade sculptée qui accroche la lumière.', 'خاتم مفتول منحوت يلتقط الضوء.'),
    P('bague-trio', 'Bagues Fines Trio', 'ثلاثي الخواتم الرقيقة', 'c-bagues', 280, ['bague-trio', 'bague-trio-2'], 'Argent 925 doré',
      'Trois anneaux fins à empiler selon l’humeur.', 'ثلاث حلقات رقيقة تُرتَّب حسب المزاج.', { isNew: true }),
    P('bague-solitaire', 'Bague Solitaire', 'خاتم سوليتير', 'c-bagues', 350, ['bague-solitaire'], 'Argent 925 doré',
      'Une ligne pure, un éclat unique.', 'خط بسيط وبريق واحد.', { stock: 2 }),
    P('collier-goutte', 'Collier Goutte', 'قلادة القطرة', 'c-colliers', 450, ['collier-goutte', 'collier-goutte-2'], 'Laiton doré à l’or fin',
      'Une goutte d’or sur une chaîne fine, pour tous les jours.', 'قطرة ذهبية على سلسلة رقيقة، لكل يوم.', { isNew: true }),
    P('collier-superpose', 'Collier Superposé', 'قلادة متعددة الطبقات', 'c-colliers', 520, ['collier-superpose', 'collier-superpose-2'], 'Argent 925 doré',
      'Trois rangs de chaînes et de médailles, déjà assortis.', 'ثلاث طبقات من السلاسل والميداليات، متناسقة مسبقًا.'),
    P('bracelet-jonc', 'Jonc Manchette', 'سوار عريض', 'c-bracelets', 480, ['bracelet-jonc', 'bracelet-jonc-2'], 'Laiton doré brossé',
      'Une manchette large au fini brossé, ouverte et ajustable.', 'سوار عريض بلمسة مصقولة، مفتوح وقابل للتعديل.', { isNew: true }),
    P('bracelet-perle', 'Bracelet Perle', 'سوار اللؤلؤة', 'c-bracelets', 320, ['bracelet-perle', 'bracelet-perle-2'], 'Argent 925 doré, perle d’eau douce',
      'Une perle d’eau douce sur une chaîne délicate.', 'لؤلؤة مياه عذبة على سلسلة رقيقة.', { comparePrice: 380 }),
    P('bracelet-fin', 'Jonc Fin', 'سوار رقيق', 'c-bracelets', 260, ['bracelet-fin'], 'Argent 925 doré',
      'Un jonc fin qui se porte seul ou en accumulation.', 'سوار رقيق يُلبس وحده أو مع غيره.', { stock: 0 }),
    P('creoles-dome', 'Créoles Dôme', 'أقراط حلقية', 'c-boucles', 360, ['creoles-dome', 'creoles-dome-2'], 'Laiton doré à l’or fin',
      'Des créoles bombées, légères malgré leur volume.', 'أقراط حلقية منتفخة وخفيفة رغم حجمها.', { isNew: true }),
    P('puces-perles', 'Puces Perles', 'أقراط اللؤلؤ', 'c-boucles', 220, ['puces-perles'], 'Argent 925, perles d’eau douce',
      'Deux perles rondes, l’élégance discrète.', 'لؤلؤتان مستديرتان، أناقة هادئة.'),
    P('parure-gazelle', 'Parure Gazelle', 'طقم الغزالة', 'c-parures', 890, ['parure-gazelle', 'collier-superpose'], 'Argent 925 doré',
      'Colliers superposés et créoles assortis : la parure signature.', 'قلائد متعددة وأقراط متناسقة: الطقم المميز.', { isNew: true, comparePrice: 980 }),
    P('parure-perles', 'Parure Perles', 'طقم اللؤلؤ', 'c-parures', 490, ['parure-perles', 'bracelet-perle-2'], 'Argent 925 doré, perles d’eau douce',
      'Bracelet et puces en perles d’eau douce, coffret inclus.', 'سوار وأقراط من لؤلؤ المياه العذبة، مع علبة.'),
    P('montre-classique', 'Montre Classique', 'ساعة كلاسيكية', 'c-montres', 690, ['montre-classique-nuit', 'montre-classique', 'cat-montres'], 'Acier, bracelet cuir',
      'Un cadran épuré et un bracelet en cuir, pour tous les jours.', 'ميناء بسيط وسوار جلدي، لكل يوم.'),
    P('montre-milanaise', 'Montre Milanaise', 'ساعة بسوار شبكي', 'c-montres', 790, ['montre-milanaise-nuit', 'montre-milanaise'], 'Acier doré',
      'Bracelet maille milanaise réglable, boîtier fin.', 'سوار شبكي قابل للتعديل وعلبة رقيقة.', { isNew: true }),
    P('montre-bijou', 'Montre Bijou', 'ساعة مجوهرة', 'c-montres', 950, ['montre-bijou-nuit', 'montre-bijou'], 'Plaqué or, zircons',
      'Un petit cadran serti, entre montre et bracelet.', 'ميناء صغير مرصع، بين الساعة والسوار.', { stock: 3, comparePrice: 1090 }),
  ];

  // Matières de chaque produit (+ précision libre)
  const M = {
    'bague-dome': [['m-laiton'], 'Finition polie miroir'], 'bague-torsade': [['m-laiton'], 'Finition polie'],
    'bague-trio': [['m-vermeil'], 'Lot de 3 anneaux'], 'bague-solitaire': [['m-vermeil', 'm-zircon'], ''],
    'collier-goutte': [['m-laiton'], 'Chaîne 45 cm'], 'collier-superpose': [['m-vermeil'], '3 rangs'],
    'bracelet-jonc': [['m-laiton'], 'Finition brossée'], 'bracelet-perle': [['m-vermeil', 'm-perle'], ''],
    'bracelet-fin': [['m-argent925'], ''], 'creoles-dome': [['m-laiton'], 'Fermoir à charnière'],
    'puces-perles': [['m-argent925', 'm-perle'], ''], 'parure-gazelle': [['m-vermeil'], 'Colliers + créoles'],
    'parure-perles': [['m-vermeil', 'm-perle'], 'Bracelet + puces'],
    'montre-classique': [['m-acier', 'm-cuir'], 'Cadran 36 mm'], 'montre-milanaise': [['m-acier'], 'Maille milanaise'],
    'montre-bijou': [['m-plaque-or', 'm-zircon'], 'Cadran 22 mm'],
  };
  db.products.forEach((p) => { [p.materials, p.material] = M[p.id] || [[], p.material]; });

  // ---- Contenu ----
  Object.assign(db.settings, {
    announcement: 'Démo — produits et prix fictifs pour tester le site',
    announcementAr: 'نسخة تجريبية — منتجات وأثمنة للتجربة فقط',
    aboutImage: I('atelier'),
    gallery: ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'].map(I),
  });

  // ---- Commandes et messages fictifs (pour voir le tableau de bord) ----
  const ago = (d, h = 11) => { const t = new Date(); t.setDate(t.getDate() - d); t.setHours(h, 20, 0, 0); return t.toISOString(); };
  const byId = Object.fromEntries(db.products.map((p) => [p.id, p]));
  const order = (n, name, city, items, status, d) => {
    const lines = items.map(([id, qty]) => ({ productId: id, name: byId[id].name, nameAr: byId[id].nameAr, price: byId[id].price, qty, image: byId[id].images[0] }));
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    return { id: 'o' + n, number: 'LG-' + n, customer: { name, phone: '0600000000', city, address: 'Adresse de démonstration', email: '', note: '' },
      items: lines, subtotal, shipping: 0, total: subtotal, payment: 'Paiement à la livraison', lang: 'fr', status, createdAt: ago(d) };
  };
  db.orders = [
    order(1006, 'Cliente démo 1', 'Ville A', [['collier-goutte', 1], ['puces-perles', 1]], 'nouvelle', 0),
    order(1005, 'Cliente démo 2', 'Ville B', [['bague-dome', 2]], 'nouvelle', 1),
    order(1004, 'Cliente démo 3', 'Ville C', [['parure-gazelle', 1]], 'confirmée', 3),
    order(1003, 'Cliente démo 4', 'Ville D', [['bracelet-jonc', 1]], 'expédiée', 5),
    order(1002, 'Cliente démo 5', 'Ville E', [['creoles-dome', 1], ['bague-trio', 1]], 'livrée', 8),
    order(1001, 'Cliente démo 6', 'Ville F', [['bracelet-perle', 1]], 'livrée', 12),
  ];
  db.orderSeq = 1006;
  db.messages = [
    { id: 'm1', name: 'Visiteuse démo', phone: '', message: 'Bonjour, la Bague Dôme existe-t-elle en plusieurs tailles ?', read: false, createdAt: ago(0, 15) },
    { id: 'm2', name: 'Visiteuse démo 2', phone: '', message: 'Faites-vous des coffrets cadeaux ?', read: true, createdAt: ago(2, 18) },
  ];
  return db;
};
