// Mode aperçu : simule l'API du serveur dans le navigateur (données dans localStorage).
// Le site et l'admin partagent ces données : ce qui est ajouté dans l'admin apparaît sur le site.
(function () {
  const KEY = 'lgz_demo_db_v5';
  const seed = window.LGZ_SEED;
  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)) || null; } catch { db = null; }
  if (!db) db = JSON.parse(JSON.stringify(seed));
  db.settings = { ...seed.settings, ...db.settings };
  if (!Array.isArray(db.materials)) db.materials = seed.materials;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.warn('Stockage plein', e); } };
  const uid = () => Math.random().toString(16).slice(2, 14);
  const slugify = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const isAdmin = () => { try { return sessionStorage.getItem('lgz_demo_admin') === '1'; } catch { return window._lgzAdmin; } };
  const setAdmin = (v) => { window._lgzAdmin = v; try { v ? sessionStorage.setItem('lgz_demo_admin', '1') : sessionStorage.removeItem('lgz_demo_admin'); } catch {} };
  const matsOf = (p) => (p.materials || []).map((id) => db.materials.find((m) => m.id === id)).filter(Boolean).map(({ id, name, nameAr }) => ({ id, name, nameAr }));
  const sortedMats = () => db.materials.slice().sort((a, b) => a.order - b.order);
  const pub = (p) => { const c = db.categories.find((x) => x.id === p.categoryId); return { ...p, materialsInfo: matsOf(p), category: c ? { id: c.id, name: c.name, nameAr: c.nameAr || '', slug: c.slug } : null }; };
  const STATUSES = ['nouvelle', 'confirmée', 'expédiée', 'livrée', 'annulée'];
  class E extends Error { constructor(s, m) { super(m); this.status = s; } }
  const readFile = (f) => new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); });
  async function shrink(file) {
    const url = await readFile(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const k = Math.min(1, 900 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.82);
    } catch { return url; }
  }
  const str = (v) => String(v ?? '').trim();
  function productFromBody(b, prev = {}) {
    return { ...prev, name: str(b.name ?? prev.name), nameAr: str(b.nameAr ?? prev.nameAr), descriptionAr: str(b.descriptionAr ?? prev.descriptionAr),
      isNew: !!(b.isNew ?? prev.isNew), slug: slugify(b.name ?? prev.name), categoryId: b.categoryId ?? prev.categoryId ?? '',
      price: Math.max(0, Number(b.price ?? prev.price ?? 0)), comparePrice: b.comparePrice ? Math.max(0, Number(b.comparePrice)) : null,
      material: str(b.material ?? prev.material), materials: Array.isArray(b.materials) ? b.materials.filter((id) => db.materials.some((m) => m.id === id)) : prev.materials || [], description: str(b.description ?? prev.description),
      images: Array.isArray(b.images) ? b.images.filter(Boolean) : prev.images || [], stock: Math.max(0, parseInt(b.stock ?? prev.stock ?? 0, 10) || 0),
      active: b.active === undefined ? prev.active !== false : !!b.active };
  }

  async function route(method, path, q, body) {
    let m;
    // ----- public -----
    if (method === 'GET' && path === '/api/site') {
      const active = db.products.filter((p) => p.active);
      return { settings: db.settings, categories: db.categories.slice().sort((a, b) => a.order - b.order), materials: sortedMats().filter((m) => active.some((p) => (p.materials || []).includes(m.id))), stores: [], news: active.filter((p) => p.isNew).slice(0, 6).map(pub), productCount: active.length };
    }
    if (method === 'GET' && path === '/api/products') {
      let list = db.products.filter((p) => p.active);
      if (q.get('category')) { const c = db.categories.find((x) => x.slug === q.get('category')); list = c ? list.filter((p) => p.categoryId === c.id) : []; }
      if (q.get('material')) list = list.filter((p) => (p.materials || []).includes(q.get('material')));
      if (q.get('q')) { const s = q.get('q').toLowerCase(); list = list.filter((p) => [p.name, p.nameAr, p.material, p.description, ...matsOf(p).map((m) => m.name + ' ' + m.nameAr)].join(' ').toLowerCase().includes(s)); }
      return list.map(pub);
    }
    if (method === 'GET' && (m = path.match(/^\/api\/products\/(.+)$/))) {
      const id = decodeURIComponent(m[1]);
      const p = db.products.find((x) => (x.id === id || x.slug === id) && x.active);
      if (!p) throw new E(404, 'Produit introuvable');
      return { product: pub(p), related: db.products.filter((x) => x.active && x.categoryId === p.categoryId && x.id !== p.id).slice(0, 4).map(pub) };
    }
    if (method === 'POST' && path === '/api/orders') {
      const c = body.customer || {}, items = body.items || [];
      if (!c.name || !c.phone || !c.city || !c.address) throw new E(400, 'Merci de remplir tous les champs obligatoires.');
      if (!items.length) throw new E(400, 'Votre panier est vide.');
      const lines = items.map((it) => {
        const p = db.products.find((x) => x.id === it.id && x.active), qty = Math.max(1, Math.min(20, parseInt(it.qty, 10) || 1));
        if (!p) throw new E(400, 'Un produit de votre panier n’est plus disponible.');
        if (p.stock < qty) throw new E(400, `Stock insuffisant pour « ${p.name} ».`);
        return { productId: p.id, name: p.name, nameAr: p.nameAr || '', price: p.price, qty, image: p.images[0] || '' };
      });
      const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
      const shipping = subtotal >= db.settings.freeShippingFrom ? 0 : db.settings.shippingFee;
      lines.forEach((l) => (db.products.find((x) => x.id === l.productId).stock -= l.qty));
      db.orderSeq = (db.orderSeq || 1000) + 1;
      const o = { id: uid(), number: 'LG-' + db.orderSeq, customer: { name: str(c.name), phone: str(c.phone), city: str(c.city), address: str(c.address), email: str(c.email), note: str(c.note) },
        items: lines, subtotal, shipping, total: subtotal + shipping, payment: 'Paiement à la livraison', lang: body.lang === 'ar' ? 'ar' : 'fr', status: 'nouvelle', createdAt: new Date().toISOString() };
      db.orders.unshift(o); save();
      return { ok: true, number: o.number, total: o.total };
    }
    if (method === 'POST' && path === '/api/messages') {
      if (!body.name || !body.message) throw new E(400, 'Nom et message requis.');
      db.messages.unshift({ id: uid(), name: String(body.name).slice(0, 100), phone: String(body.phone || '').slice(0, 40), message: String(body.message).slice(0, 2000), read: false, createdAt: new Date().toISOString() }); save();
      return { ok: true };
    }
    // ----- admin -----
    if (path === '/api/admin/login') {
      if (body.username === db.admin.username && body.password === db.admin.password) { setAdmin(true); return { ok: true }; }
      throw new E(401, 'Identifiants incorrects');
    }
    if (path === '/api/admin/logout') { setAdmin(false); return { ok: true }; }
    if (path === '/api/admin/me') return { admin: !!isAdmin(), username: db.admin.username, defaultPassword: !!isAdmin() && db.admin.password === 'leghzala2026' };
    if (!path.startsWith('/api/admin/')) throw new E(404, 'Introuvable');
    if (!isAdmin()) throw new E(401, 'Non autorisé');
    const [res, id] = path.slice(11).split('/');

    if (res === 'stats') {
      const valid = db.orders.filter((o) => o.status !== 'annulée');
      const days = [];
      for (let i = 13; i >= 0; i--) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i); const k = d.toISOString().slice(0, 10); const dd = valid.filter((o) => o.createdAt.slice(0, 10) === k); days.push({ date: k, orders: dd.length, total: dd.reduce((s, o) => s + o.total, 0) }); }
      const sold = {}; valid.forEach((o) => o.items.forEach((i) => (sold[i.name] = (sold[i.name] || 0) + i.qty)));
      return { orders: db.orders.length, newOrders: db.orders.filter((o) => o.status === 'nouvelle').length,
        revenue: valid.filter((o) => o.status === 'livrée').reduce((s, o) => s + o.total, 0), pending: valid.filter((o) => o.status !== 'livrée').reduce((s, o) => s + o.total, 0),
        products: db.products.length, lowStock: db.products.filter((p) => p.stock <= 3).map((p) => ({ id: p.id, name: p.name, stock: p.stock })),
        unreadMessages: db.messages.filter((x) => !x.read).length, days, top: Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5), recent: db.orders.slice(0, 6) };
    }
    if (res === 'upload') return { urls: await Promise.all(body.getAll('images').map(shrink)) };
    if (res === 'settings') {
      if (method === 'PUT') {
        const s = db.settings;
        if (body.shippingFee !== undefined) s.shippingSet = String(body.shippingFee).trim() !== '';
        for (const k of Object.keys(s)) { if (body[k] === undefined) continue; s[k] = typeof s[k] === 'number' ? Number(body[k]) || 0 : body[k]; }
        save();
      }
      return db.settings;
    }
    if (res === 'account') {
      if (body.currentPassword !== db.admin.password) throw new E(400, 'Mot de passe actuel incorrect');
      if (body.username) db.admin.username = body.username;
      if (body.newPassword) { if (body.newPassword.length < 6) throw new E(400, 'Au moins 6 caractères'); db.admin.password = body.newPassword; }
      save(); return { ok: true };
    }
    if (res === 'materials') {
      if (method === 'GET') return sortedMats();
      if (method === 'DELETE') { db.products.forEach((p) => { if (p.materials) p.materials = p.materials.filter((x) => x !== id); }); db.materials = db.materials.filter((m) => m.id !== id); save(); return { ok: true }; }
      const name = str(body.name);
      if (method === 'POST') {
        if (!name) throw new E(400, 'Le nom est obligatoire');
        if (db.materials.some((m) => m.name.toLowerCase() === name.toLowerCase())) throw new E(400, 'Cette matière existe déjà');
        const m = { id: 'm-' + uid(), name, nameAr: str(body.nameAr), order: Number(body.order) || db.materials.length + 1 };
        db.materials.push(m); save(); return m;
      }
      if (method === 'PUT') {
        const m = db.materials.find((x) => x.id === id); if (!m) throw new E(404, 'Introuvable');
        if (body.name !== undefined && !name) throw new E(400, 'Le nom est obligatoire');
        Object.assign(m, { name: body.name !== undefined ? name : m.name, nameAr: str(body.nameAr ?? m.nameAr), order: Number(body.order ?? m.order) || m.order }); save(); return m;
      }
    }
    const coll = { products: 'products', categories: 'categories', orders: 'orders', messages: 'messages' }[res];
    if (!coll) throw new E(404, 'Introuvable');
    const list = db[coll];
    if (method === 'GET') return coll === 'products' ? list.map(pub) : list;
    if (method === 'DELETE') {
      if (coll === 'categories' && db.products.some((p) => p.categoryId === id)) throw new E(400, 'Cette catégorie contient des produits. Déplacez-les d’abord.');
      db[coll] = list.filter((x) => x.id !== id); save(); return { ok: true };
    }
    if (method === 'POST') {
      let item;
      if (coll === 'products') { item = productFromBody(body); if (!item.name) throw new E(400, 'Le nom est obligatoire'); }
      else if (coll === 'categories') { if (!body.name) throw new E(400, 'Le nom est obligatoire'); item = { name: str(body.name), nameAr: body.nameAr || '', slug: slugify(body.name), subtitle: body.subtitle || '', subtitleAr: body.subtitleAr || '', image: body.image || '', icon: '', order: Number(body.order) || list.length + 1 }; }
      else throw new E(404, 'Introuvable');
      item.id = uid(); item.createdAt = new Date().toISOString();
      coll === 'products' ? list.unshift(item) : list.push(item); save(); return item;
    }
    if (method === 'PUT') {
      const i = list.findIndex((x) => x.id === id); if (i < 0) throw new E(404, 'Introuvable');
      const cur = list[i];
      if (coll === 'products') list[i] = productFromBody(body, cur);
      else if (coll === 'categories') Object.assign(cur, { name: body.name ?? cur.name, nameAr: body.nameAr ?? cur.nameAr ?? '', slug: slugify(body.name ?? cur.name), subtitle: body.subtitle ?? cur.subtitle, subtitleAr: body.subtitleAr ?? cur.subtitleAr ?? '', image: body.image ?? cur.image, order: Number(body.order ?? cur.order) });
      else if (coll === 'messages') cur.read = !!body.read;
      else if (coll === 'orders') {
        if (body.status && STATUSES.includes(body.status) && body.status !== cur.status) {
          const sign = body.status === 'annulée' ? 1 : cur.status === 'annulée' ? -1 : 0;
          if (sign) cur.items.forEach((it) => { const p = db.products.find((x) => x.id === it.productId); if (p) p.stock = Math.max(0, p.stock + sign * it.qty); });
          cur.status = body.status;
        }
        if (body.adminNote !== undefined) cur.adminNote = String(body.adminNote);
      }
      save(); return list[i];
    }
    throw new E(404, 'Introuvable');
  }

  const realFetch = window.fetch.bind(window);
  window.fetch = async (url, opts = {}) => {
    const u = new URL(url, 'http://x');
    if (!u.pathname.startsWith('/api/')) return realFetch(url, opts);
    const method = (opts.method || 'GET').toUpperCase();
    let body = opts.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
    body = body || {};
    let status = 200, data;
    try { data = await route(method, u.pathname, u.searchParams, body); }
    catch (e) { status = e.status || 500; data = { error: e.message }; }
    return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
  };
  window.confirm = () => true;
  window.LGZ_DEMO_RESET = () => { try { localStorage.removeItem(KEY); localStorage.removeItem('lgz_cart'); } catch {} location.reload(); };
})();
