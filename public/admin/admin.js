// Leghzala Bijoux — Panneau d'administration
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => Number(n || 0).toLocaleString('fr-MA').replace(/ | /g, ' ') + ' DH';
const date = (d) => new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
const MARK = '<svg class="thumb mk" viewBox="0 0 300 300" aria-hidden="true"><use href="#gazelle"/></svg>';
const thumb = (u) => (u ? `<img class="thumb" src="${esc(u)}" alt="">` : MARK);
const STATUSES = ['nouvelle', 'confirmée', 'expédiée', 'livrée', 'annulée'];

async function api(url, opts = {}) {
  const isForm = opts.body instanceof FormData;
  const res = await fetch(url, { ...opts, headers: isForm ? {} : { 'Content-Type': 'application/json' } });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !url.endsWith('/login')) { showLogin(); throw new Error('Session expirée'); }
  if (!res.ok) throw new Error(data.error || 'Erreur');
  return data;
}
const send = (url, method, body) => api(url, { method, body: JSON.stringify(body) });

function toast(msg, error) {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'toast show' + (error ? ' error' : '');
  clearTimeout(t._t);
  t._t = setTimeout(() => (t.className = 'toast'), 2600);
}
function modal(title, html) {
  $('#modal-title').textContent = title;
  $('#modal-body').innerHTML = html;
  $('#modal').hidden = false;
  return $('#modal-body');
}
const closeModal = () => ($('#modal').hidden = true);
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeModal(); });
document.addEventListener('keydown', (e) => e.key === 'Escape' && closeModal());

async function uploadFiles(files) {
  const fd = new FormData();
  [...files].forEach((f) => fd.append('images', f));
  const { urls } = await api('/api/admin/upload', { method: 'POST', body: fd });
  return urls;
}

// Composant : gestion d'images (plusieurs ou une seule)
function imageField(container, images, { multiple = true } = {}) {
  let list = [...images];
  const render = () => {
    container.innerHTML = `<div class="images">
      ${list.map((u, i) => `<div class="im"><img src="${esc(u)}"><button type="button" data-rm="${i}">×</button>${multiple && i === 0 && list.length > 1 ? '<span class="first">Principale</span>' : ''}</div>`).join('')}
      ${multiple || !list.length ? `<label class="upload">+ Ajouter<br>une photo<input type="file" accept="image/*" ${multiple ? 'multiple' : ''}></label>` : ''}
    </div>`;
  };
  container.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rm]');
    if (b) { list.splice(+b.dataset.rm, 1); render(); }
  });
  container.addEventListener('change', async (e) => {
    if (!e.target.files?.length) return;
    try {
      toast('Envoi des images…');
      const urls = await uploadFiles(e.target.files);
      list = multiple ? list.concat(urls) : urls.slice(0, 1);
      render();
      toast('Image(s) ajoutée(s)');
    } catch (err) { toast(err.message, true); }
  });
  render();
  return { get: () => list };
}

// ---------- Authentification ----------
function showLogin() { $('#app').hidden = true; $('#login').hidden = false; }
$('#login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('#login-err').textContent = '';
  try {
    await send('/api/admin/login', 'POST', Object.fromEntries(new FormData(e.target)));
    start();
  } catch (err) {
    $('#login-err').textContent = err.message;
    const f = $('#login-form'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
  }
});
$('#logout').onclick = async () => { await send('/api/admin/logout', 'POST', {}); location.reload(); };
$('#burger').onclick = () => $('.side').classList.toggle('open');

// ---------- Navigation ----------
const views = {};
let curView = '';
addEventListener('hashchange', () => { const v = location.hash.slice(1); if (v && v !== curView && !$('#app').hidden) go(v); });
let state = { categories: [], materials: [] };
async function go(view) {
  if (!views[view]) view = 'dashboard';
  curView = view;
  location.hash = view;
  document.querySelectorAll('#menu a').forEach((a) => a.classList.toggle('active', a.dataset.view === view));
  $('.side').classList.remove('open');
  $('#view-actions').innerHTML = '';
  const v = $('#view');
  v.onclick = null; // évite qu'un clic soit encore traité par la vue précédente
  v.classList.remove('enter');
  v.innerHTML = '<div class="skeleton"><i></i><i></i><i></i></div>';
  moveIndicator();
  try { await views[view](); } catch (err) { v.innerHTML = `<p class="muted">${esc(err.message)}</p>`; }
  void v.offsetWidth; v.classList.add('enter');
  scrollTo({ top: 0, behavior: 'smooth' });
  refreshPills();
}
function moveIndicator() {
  const a = document.querySelector('#menu a.active'), ind = $('#nav-ind');
  if (!a || !ind) return;
  ind.style.height = a.offsetHeight + 'px';
  ind.style.transform = `translateY(${a.offsetTop}px)`;
}
addEventListener('resize', moveIndicator);
addEventListener('scroll', () => $('#topbar')?.classList.toggle('scrolled', scrollY > 6), { passive: true });

// Compteurs animés
function countUp(root = document) {
  root.querySelectorAll('[data-count]').forEach((el) => {
    const end = +el.dataset.count, fmtFn = el.dataset.money ? money : (n) => Math.round(n).toLocaleString('fr-FR');
    const t0 = performance.now(), dur = 1100;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmtFn(Math.round(end * e)); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
// Effet d'onde sur les boutons
document.addEventListener('pointerdown', (e) => {
  const b = e.target.closest('.btn'); if (!b) return;
  const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), sp = document.createElement('span');
  sp.className = 'ripple'; sp.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  b.appendChild(sp); setTimeout(() => sp.remove(), 650);
});
const ICON = {
  money: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
  ring: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="14" r="6"/><path d="m9 5 3 3 3-3-1-2h-4z"/></svg>',
};
$('#view').addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go); });
$('#menu').addEventListener('click', (e) => { const a = e.target.closest('a[data-view]'); if (a) go(a.dataset.view); });
const setTitle = (t, actions = '') => {
  const h = new Date().getHours();
  $('#hello').textContent = (h < 18 ? 'Bonjour' : 'Bonsoir') + ' 👋 · ' + new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  $('#view-title').textContent = t; $('#view-actions').innerHTML = actions;
};

async function refreshPills() {
  try {
    const s = await api('/api/admin/stats');
    $('#pill-orders').textContent = s.newOrders || '';
    $('#pill-msg').textContent = s.unreadMessages || '';
  } catch {}
}

// ---------- Tableau de bord ----------
views.dashboard = async () => {
  setTitle('Tableau de bord');
  const [s, me] = await Promise.all([api('/api/admin/stats'), api('/api/admin/me')]);
  const max = Math.max(1, ...s.days.map((d) => d.total));
  $('#view').innerHTML = `
    ${me.defaultPassword ? `<p class="hint warn">⚠ Vous utilisez encore le mot de passe d’origine. <a data-go="settings">Changez-le dans Paramètres →</a></p>` : ''}
    <div class="cards">
      <div class="kpi dark"><div class="ico">${ICON.money}</div><span>Chiffre d'affaires (livré)</span><strong data-count="${s.revenue}" data-money="1">0</strong></div>
      <div class="kpi"><div class="ico">${ICON.clock}</div><span>En cours (à encaisser)</span><strong data-count="${s.pending}" data-money="1">0</strong></div>
      <div class="kpi"><div class="ico">${ICON.bag}</div><span>Commandes</span><strong><span data-count="${s.orders}">0</span> <small class="muted">${s.newOrders} nouvelle(s)</small></strong></div>
      <div class="kpi"><div class="ico">${ICON.ring}</div><span>Produits</span><strong data-count="${s.products}">0</strong></div>
    </div>
    <div class="two">
      <div class="panel"><h3>Ventes — 14 derniers jours</h3>
        <div class="chart">${s.days.map((d, i) => `<div><span class="tip">${new Date(d.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} · ${d.orders} cmd · ${money(d.total)}</span><i style="height:${(d.total / max) * 100}%;--i:${i}"></i><small>${d.date.slice(8)}</small></div>`).join('')}</div>
      </div>
      <div class="panel"><h3>Meilleures ventes</h3>
        ${s.top.length ? s.top.map(([n, q]) => `<div class="list-row" style="display:block"><div style="display:flex;justify-content:space-between"><span>${esc(n)}</span><b>${q}</b></div><div class="bar"><b style="width:${(q / s.top[0][1]) * 100}%"></b></div></div>`).join('') : '<p class="muted small">Pas encore de ventes.</p>'}
        <h3 style="margin-top:20px">Stock faible</h3>
        ${s.lowStock.length ? s.lowStock.map((p) => `<div class="list-row"><span>${esc(p.name)}</span><b style="color:var(--red)">${p.stock}</b></div>`).join('') : '<p class="muted small">Tout est en stock 👍</p>'}
      </div>
    </div>
    <div class="panel"><h3>Dernières commandes</h3>${ordersTable(s.recent)}</div>`;
  bindOrderRows(s.recent);
  countUp($('#view'));
};

// ---------- Commandes ----------
function ordersTable(list) {
  if (!list.length) return '<p class="muted small">Aucune commande pour le moment.</p>';
  return `<div class="table-wrap"><table><thead><tr><th>N°</th><th>Client</th><th class="hide-m">Ville</th><th class="hide-m">Date</th><th>Total</th><th>Statut</th></tr></thead><tbody>
    ${list.map((o) => `<tr data-order="${o.id}" style="cursor:pointer">
      <td><b>${esc(o.number)}</b></td><td>${esc(o.customer.name)}<div class="small muted">${esc(o.customer.phone)}</div></td>
      <td class="hide-m">${esc(o.customer.city)}</td><td class="hide-m small">${date(o.createdAt)}</td>
      <td>${money(o.total)}</td><td><span class="status ${o.status}">${o.status}</span></td></tr>`).join('')}
  </tbody></table></div>`;
}
function bindOrderRows(list) {
  document.querySelectorAll('[data-order]').forEach((tr) => (tr.onclick = () => openOrder(list.find((o) => o.id === tr.dataset.order))));
}
function waPhone(p) { let d = String(p).replace(/\D/g, ''); if (d.startsWith('0')) d = '212' + d.slice(1); return d; }
function openOrder(o) {
  const body = modal('Commande ' + o.number, `
    <div class="two" style="grid-template-columns:1fr 1fr">
      <div>
        <div class="kv">
          <span>Client</span><b>${esc(o.customer.name)}</b>
          <span>Téléphone</span><span>${esc(o.customer.phone)}</span>
          ${o.customer.email ? `<span>E-mail</span><span>${esc(o.customer.email)}</span>` : ''}
          <span>Ville</span><span>${esc(o.customer.city)}</span>
          <span>Adresse</span><span>${esc(o.customer.address)}</span>
          ${o.customer.note ? `<span>Note</span><span>${esc(o.customer.note)}</span>` : ''}
          <span>Date</span><span>${date(o.createdAt)}</span>
          <span>Paiement</span><span>${esc(o.payment)}</span>
        </div>
        <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap">
          <a class="btn sm" href="tel:${esc(o.customer.phone)}">📞 Appeler</a>
          <a class="btn sm" target="_blank" href="https://wa.me/${waPhone(o.customer.phone)}?text=${encodeURIComponent(`Bonjour ${o.customer.name}, nous vous contactons au sujet de votre commande ${o.number} (${money(o.total)}) chez Leghzala Bijoux.`)}">💬 WhatsApp</a>
        </div>
      </div>
      <div>
        <div class="order-items">${o.items.map((i) => `<div>${thumb(i.image)}<span>${esc(i.name)}<br><small class="muted">${i.qty} × ${money(i.price)}</small></span><b>${money(i.qty * i.price)}</b></div>`).join('')}</div>
        <div class="kv" style="border-top:1px solid var(--line);padding-top:10px">
          <span>Sous-total</span><span>${money(o.subtotal)}</span>
          <span>Livraison</span><span>${o.shipping ? money(o.shipping) : 'Gratuite'}</span>
          <span>Total</span><b>${money(o.total)}</b>
        </div>
      </div>
    </div>
    <div class="form" style="margin-top:22px">
      <label>Statut<select name="status">${STATUSES.map((s) => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
      <label>Note interne<input name="adminNote" value="${esc(o.adminNote || '')}" placeholder="Ex : livreur Amana, n° de suivi…"></label>
      <div class="form-foot">
        <button class="btn danger" id="del">Supprimer</button>
        <button class="btn primary" id="save">Enregistrer</button>
      </div>
    </div>`);
  $('#save', body).onclick = async () => {
    try {
      await send('/api/admin/orders/' + o.id, 'PUT', { status: $('[name=status]', body).value, adminNote: $('[name=adminNote]', body).value });
      closeModal(); toast('Commande mise à jour'); go(location.hash.slice(1));
    } catch (e) { toast(e.message, true); }
  };
  $('#del', body).onclick = async () => {
    if (!confirm('Supprimer définitivement cette commande ?')) return;
    await api('/api/admin/orders/' + o.id, { method: 'DELETE' });
    closeModal(); toast('Commande supprimée'); go(location.hash.slice(1));
  };
}
views.orders = async () => {
  setTitle('Commandes', '<button class="btn" id="csv">Exporter CSV</button>');
  const orders = await api('/api/admin/orders');
  $('#view').innerHTML = `
    <div class="toolbar">
      <input id="oq" placeholder="Rechercher (nom, téléphone, n°)…">
      <select id="os"><option value="">Tous les statuts</option>${STATUSES.map((s) => `<option>${s}</option>`).join('')}</select>
    </div><div id="olist"></div>`;
  const render = () => {
    const q = $('#oq').value.toLowerCase(), st = $('#os').value;
    const list = orders.filter((o) => (!st || o.status === st) && (!q || (o.number + o.customer.name + o.customer.phone + o.customer.city).toLowerCase().includes(q)));
    $('#olist').innerHTML = ordersTable(list);
    bindOrderRows(list);
  };
  $('#oq').oninput = render; $('#os').onchange = render; render();
  $('#csv').onclick = () => {
    const rows = [['N°', 'Date', 'Client', 'Téléphone', 'Ville', 'Adresse', 'Articles', 'Total', 'Statut']].concat(
      orders.map((o) => [o.number, o.createdAt, o.customer.name, o.customer.phone, o.customer.city, o.customer.address, o.items.map((i) => i.qty + 'x ' + i.name).join(' | '), o.total, o.status]));
    const csv = '﻿' + rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(';')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'commandes-leghzala.csv'; a.click();
  };
};

// ---------- Produits ----------
views.products = async () => {
  setTitle('Produits', '<button class="btn primary" id="add">+ Nouveau produit</button>');
  const [products, cats, mats] = await Promise.all([api('/api/admin/products'), api('/api/admin/categories'), api('/api/admin/materials')]);
  state.categories = cats; state.materials = mats;
  $('#view').innerHTML = `
    <div class="toolbar"><input id="pq" placeholder="Rechercher un produit…">
      <select id="pc"><option value="">Toutes les catégories</option>${cats.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
      <select id="pm"><option value="">Toutes les matières</option>${mats.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select></div>
    <div id="plist"></div>`;
  const render = () => {
    const q = $('#pq').value.toLowerCase(), c = $('#pc').value, mt = $('#pm').value;
    const list = products.filter((p) => (!c || p.categoryId === c) && (!mt || (p.materials || []).includes(mt)) && (!q || (p.name + ' ' + (p.nameAr || '')).toLowerCase().includes(q)));
    $('#plist').innerHTML = !list.length ? `<div class="empty-state">${MARK}<p>Aucun produit pour l’instant.<br>Cliquez sur « + Nouveau produit » pour ajouter votre première pièce.</p></div>` : `<div class="table-wrap"><table>
      <thead><tr><th></th><th>Produit</th><th class="hide-m">Catégorie</th><th>Prix</th><th>Stock</th><th class="hide-m">Statut</th><th></th></tr></thead><tbody>
      ${list.map((p) => `<tr>
        <td>${thumb(p.images[0])}</td>
        <td><b>${esc(p.name)}</b>${p.nameAr ? `<div class="small muted" dir="rtl">${esc(p.nameAr)}</div>` : ''}<div class="mat-tags">${(p.materialsInfo || []).map((m) => `<span class="mat">${esc(m.name)}</span>`).join('')}${p.material ? `<span class="small muted">${esc(p.material)}</span>` : ''}</div></td>
        <td class="hide-m">${esc(p.category?.name || '—')}</td>
        <td>${money(p.price)}${p.comparePrice ? `<div class="small muted"><s>${money(p.comparePrice)}</s></div>` : ''}</td>
        <td data-l="Stock" style="${p.stock <= 3 ? 'color:var(--red);font-weight:600' : ''}">${p.stock}</td>
        <td class="hide-m">${p.active ? '<span class="status livrée">En ligne</span>' : '<span class="status annulée">Masqué</span>'} ${p.isNew ? '<span class="tag">✦ Nouveauté</span>' : ''}</td>
        <td><div class="actions"><button class="btn sm" data-edit="${p.id}">Modifier</button><button class="btn sm danger" data-del="${p.id}">Suppr.</button></div></td>
      </tr>`).join('')}</tbody></table></div>`;
  };
  $('#pq').oninput = render; $('#pc').onchange = render; $('#pm').onchange = render; render();
  $('#add').onclick = () => productForm();
  $('#plist').onclick = async (e) => {
    const ed = e.target.closest('[data-edit]'), dl = e.target.closest('[data-del]');
    if (ed) productForm(products.find((p) => p.id === ed.dataset.edit));
    if (dl && confirm('Supprimer ce produit ?')) { await api('/api/admin/products/' + dl.dataset.del, { method: 'DELETE' }); toast('Produit supprimé'); go('products'); }
  };
};
function productForm(p = {}) {
  const isNew = !p.id;
  const body = modal(isNew ? 'Nouveau produit' : 'Modifier « ' + p.name + ' »', `
    <form class="form" id="pf">
      <label class="full">Photos (la première est la photo principale)<div id="imgs"></div></label>
      <label>Nom (français) *<input name="name" required value="${esc(p.name || '')}"></label>
      <label>Nom (arabe)<input name="nameAr" dir="rtl" value="${esc(p.nameAr || '')}"></label>
      <label>Catégorie<select name="categoryId">${state.categories.map((c) => `<option value="${c.id}" ${c.id === p.categoryId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
      <label>Précision sur la matière (facultatif)<input name="material" value="${esc(p.material || '')}" placeholder="Ex : 18 carats, chaîne 45 cm…"></label>
      <div class="full"><label>Matières de ce produit — cliquez pour choisir (plusieurs possibles)</label>
        <div class="mat-pick" id="mpick"></div></div>
      <label>Prix (DH) *<input name="price" type="number" min="0" required value="${p.price ?? ''}"></label>
      <label>Ancien prix (DH) — pour une promo<input name="comparePrice" type="number" min="0" value="${p.comparePrice ?? ''}"></label>
      <label>Stock<input name="stock" type="number" min="0" value="${p.stock ?? 10}"></label>
      <div style="display:grid;gap:10px;align-content:end">
        <label class="check"><input type="checkbox" name="active" ${p.active !== false ? 'checked' : ''}> Visible sur le site</label>
        <label class="check"><input type="checkbox" name="isNew" ${p.isNew ? 'checked' : ''}> Afficher dans « Nouveautés »</label>
      </div>
      <label class="full">Description (français)<textarea name="description" rows="3">${esc(p.description || '')}</textarea></label>
      <label class="full">Description (arabe)<textarea name="descriptionAr" rows="3" dir="rtl">${esc(p.descriptionAr || '')}</textarea></label>
      <div class="form-foot"><button type="button" class="btn" data-close>Annuler</button><button class="btn primary">${isNew ? 'Créer le produit' : 'Enregistrer'}</button></div>
    </form>`);
  const imgs = imageField($('#imgs', body), p.images || []);
  // Sélecteur de matières : pastilles cliquables + ajout rapide d'une nouvelle matière
  let chosen = new Set(p.materials || []);
  const pick = $('#mpick', body);
  const drawPick = () => {
    pick.innerHTML = state.materials.map((m) => `<button type="button" class="mat-opt ${chosen.has(m.id) ? 'on' : ''}" data-m="${m.id}" aria-pressed="${chosen.has(m.id)}">${chosen.has(m.id) ? '✓ ' : ''}${esc(m.name)}${m.nameAr ? ` <small dir="rtl">${esc(m.nameAr)}</small>` : ''}</button>`).join('')
      + `<span class="mat-new"><input id="mnew" placeholder="Nouvelle matière…"><input id="mnewAr" dir="rtl" placeholder="بالعربية"><button type="button" class="btn sm" id="madd">+ Ajouter</button></span>`;
  };
  drawPick();
  pick.addEventListener('click', async (e) => {
    const o = e.target.closest('[data-m]');
    if (o) { chosen.has(o.dataset.m) ? chosen.delete(o.dataset.m) : chosen.add(o.dataset.m); drawPick(); return; }
    if (e.target.closest('#madd')) {
      const name = $('#mnew', pick).value.trim(); if (!name) return $('#mnew', pick).focus();
      try {
        const m = await send('/api/admin/materials', 'POST', { name, nameAr: $('#mnewAr', pick).value });
        state.materials.push(m); chosen.add(m.id); drawPick(); toast('Matière ajoutée');
      } catch (err) { toast(err.message, true); }
    }
  });
  pick.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.closest('.mat-new')) { e.preventDefault(); $('#madd', pick).click(); } });
  $('#pf', body).onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    const data = {
      name: f.name.value, categoryId: f.categoryId.value, material: f.material.value, price: f.price.value,
      comparePrice: f.comparePrice.value, stock: f.stock.value, description: f.description.value,
      active: f.active.checked, isNew: f.isNew.checked, images: imgs.get(), materials: [...chosen], nameAr: f.nameAr.value, descriptionAr: f.descriptionAr.value,
    };
    try {
      await send('/api/admin/products' + (isNew ? '' : '/' + p.id), isNew ? 'POST' : 'PUT', data);
      closeModal(); toast(isNew ? 'Produit créé' : 'Produit enregistré'); go('products');
    } catch (err) { toast(err.message, true); }
  };
}

// ---------- Matières ----------
views.materials = async () => {
  setTitle('Matières', '<button class="btn primary" id="add">+ Nouvelle matière</button>');
  const [mats, products] = await Promise.all([api('/api/admin/materials'), api('/api/admin/products')]);
  const count = (id) => products.filter((p) => (p.materials || []).includes(id)).length;
  $('#view').innerHTML = `<p class="hint">✦ Les matières se choisissent ensuite dans chaque produit. Sur le site, elles s'affichent sur la fiche produit et servent de filtre dans la boutique.</p>
    <div class="table-wrap"><table><thead><tr><th>Matière</th><th>En arabe</th><th>Produits</th><th class="hide-m">Ordre</th><th></th></tr></thead><tbody>
    ${mats.map((m) => `<tr><td><b>${esc(m.name)}</b></td><td dir="rtl">${esc(m.nameAr || '—')}</td><td data-l="Produits">${count(m.id)}</td><td class="hide-m">${m.order}</td>
      <td><div class="actions"><button class="btn sm" data-edit="${m.id}">Modifier</button><button class="btn sm danger" data-del="${m.id}">Suppr.</button></div></td></tr>`).join('')}
    </tbody></table></div>`;
  const form = (m = {}) => {
    const isNew = !m.id;
    const body = modal(isNew ? 'Nouvelle matière' : 'Modifier la matière', `
      <form class="form" id="mf">
        <label>Nom (français) *<input name="name" required value="${esc(m.name || '')}" placeholder="Ex : Or 18 carats"></label>
        <label>Nom (arabe)<input name="nameAr" dir="rtl" value="${esc(m.nameAr || '')}" placeholder="مثال: ذهب 18 قيراط"></label>
        <label>Ordre d'affichage<input name="order" type="number" value="${m.order ?? mats.length + 1}"></label>
        <div class="form-foot"><button type="button" class="btn" data-close>Annuler</button><button class="btn primary">Enregistrer</button></div>
      </form>`);
    $('#mf', body).onsubmit = async (e) => {
      e.preventDefault();
      try {
        await send('/api/admin/materials' + (isNew ? '' : '/' + m.id), isNew ? 'POST' : 'PUT', Object.fromEntries(new FormData(e.target)));
        closeModal(); toast('Matière enregistrée'); go('materials');
      } catch (err) { toast(err.message, true); }
    };
  };
  $('#add').onclick = () => form();
  $('#view').onclick = async (e) => {
    const ed = e.target.closest('[data-edit]'), dl = e.target.closest('[data-del]');
    if (ed) form(mats.find((m) => m.id === ed.dataset.edit));
    if (dl) {
      const n = count(dl.dataset.del);
      if (!confirm(n ? `Cette matière est utilisée par ${n} produit(s). La supprimer quand même ?` : 'Supprimer cette matière ?')) return;
      try { await api('/api/admin/materials/' + dl.dataset.del, { method: 'DELETE' }); toast('Matière supprimée'); go('materials'); }
      catch (err) { toast(err.message, true); }
    }
  };
};

// ---------- Catégories ----------
views.categories = async () => {
  setTitle('Catégories', '<button class="btn primary" id="add">+ Nouvelle catégorie</button>');
  const [cats, products] = await Promise.all([api('/api/admin/categories'), api('/api/admin/products')]);
  cats.sort((a, b) => a.order - b.order);
  $('#view').innerHTML = `<div class="table-wrap"><table><thead><tr><th></th><th>Nom</th><th class="hide-m">Sous-titre</th><th>Produits</th><th>Ordre</th><th></th></tr></thead><tbody>
    ${cats.map((c) => `<tr><td>${thumb(c.image)}</td><td><b>${esc(c.name)}</b><div class="small muted" dir="rtl">${esc(c.nameAr || '')}</div></td><td class="hide-m muted">${esc(c.subtitle)}</td>
      <td>${products.filter((p) => p.categoryId === c.id).length}</td><td>${c.order}</td>
      <td><div class="actions"><button class="btn sm" data-edit="${c.id}">Modifier</button><button class="btn sm danger" data-del="${c.id}">Suppr.</button></div></td></tr>`).join('')}
  </tbody></table></div>`;
  const form = (c = {}) => {
    const isNew = !c.id;
    const body = modal(isNew ? 'Nouvelle catégorie' : 'Modifier la catégorie', `
      <form class="form" id="cf">
        <label class="full">Photo (sinon le pictogramme est affiché)<div id="cimg"></div></label>
        <label>Nom (français) *<input name="name" required value="${esc(c.name || '')}"></label>
        <label>Nom (arabe)<input name="nameAr" dir="rtl" value="${esc(c.nameAr || '')}"></label>
        <label>Sous-titre (français)<input name="subtitle" value="${esc(c.subtitle || '')}"></label>
        <label>Sous-titre (arabe)<input name="subtitleAr" dir="rtl" value="${esc(c.subtitleAr || '')}"></label>
        <label>Ordre d'affichage<input name="order" type="number" value="${c.order ?? cats.length + 1}"></label>
        <div class="form-foot"><button type="button" class="btn" data-close>Annuler</button><button class="btn primary">Enregistrer</button></div>
      </form>`);
    const img = imageField($('#cimg', body), c.image ? [c.image] : [], { multiple: false });
    $('#cf', body).onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target;
      try {
        await send('/api/admin/categories' + (isNew ? '' : '/' + c.id), isNew ? 'POST' : 'PUT', { name: f.name.value, nameAr: f.nameAr.value, subtitle: f.subtitle.value, subtitleAr: f.subtitleAr.value, order: f.order.value, image: img.get()[0] || '' });
        closeModal(); toast('Catégorie enregistrée'); go('categories');
      } catch (err) { toast(err.message, true); }
    };
  };
  $('#add').onclick = () => form();
  $('#view').onclick = async (e) => {
    const ed = e.target.closest('[data-edit]'), dl = e.target.closest('[data-del]');
    if (ed) form(cats.find((c) => c.id === ed.dataset.edit));
    if (dl && confirm('Supprimer cette catégorie ?')) {
      try { await api('/api/admin/categories/' + dl.dataset.del, { method: 'DELETE' }); toast('Catégorie supprimée'); go('categories'); }
      catch (err) { toast(err.message, true); }
    }
  };
};

// ---------- Messages ----------
views.messages = async () => {
  setTitle('Messages');
  const msgs = await api('/api/admin/messages');
  $('#view').innerHTML = `<div class="panel">${!msgs.length ? '<p class="muted">Aucun message.</p>' : msgs.map((m) => `
    <div class="msg ${m.read ? '' : 'unread'}">
      <div>${m.read ? '' : '<span class="dot"></span>'}${esc(m.name)} <span class="small muted">${esc(m.phone)} · ${date(m.createdAt)}</span><p>${esc(m.message)}</p></div>
      <div class="actions" style="align-items:flex-start">
        ${m.phone ? `<a class="btn sm" target="_blank" href="https://wa.me/${waPhone(m.phone)}">Répondre</a>` : ''}
        <button class="btn sm" data-read="${m.id}" data-v="${!m.read}">${m.read ? 'Non lu' : 'Marquer lu'}</button>
        <button class="btn sm danger" data-del="${m.id}">Suppr.</button>
      </div>
    </div>`).join('')}</div>`;
  $('#view').onclick = async (e) => {
    const r = e.target.closest('[data-read]'), d = e.target.closest('[data-del]');
    if (r) { await send('/api/admin/messages/' + r.dataset.read, 'PUT', { read: r.dataset.v === 'true' }); go('messages'); }
    if (d && confirm('Supprimer ce message ?')) { await api('/api/admin/messages/' + d.dataset.del, { method: 'DELETE' }); go('messages'); }
  };
};

// ---------- Contenu du site ----------
const pair = (s, k, label, { area = false, rows = 2 } = {}) => {
  const fr = esc(s[k] ?? ''), ar = esc(s[k + 'Ar'] ?? '');
  return area
    ? `<label>${label} — français<textarea name="${k}" rows="${rows}">${fr}</textarea></label><label>${label} — arabe<textarea name="${k}Ar" rows="${rows}" dir="rtl">${ar}</textarea></label>`
    : `<label>${label} — français<input name="${k}" value="${fr}"></label><label>${label} — arabe<input name="${k}Ar" dir="rtl" value="${ar}"></label>`;
};
views.content = async () => {
  setTitle('Contenu du site', '<button class="btn primary" id="save">Enregistrer</button>');
  const s = await api('/api/admin/settings');
  $('#view').innerHTML = `
    <p class="hint">✦ Chaque texte existe en français et en arabe. Laissez l’arabe vide pour afficher le français.</p>
    <div class="panel"><h3>Annonce</h3><div class="form">
      ${pair(s, 'announcement', 'Bandeau en haut du site (vide = masqué)')}
    </div></div>
    <div class="panel"><h3>Accueil</h3><div class="form">
      ${pair(s, 'heroTitle', 'Grand titre')}
      ${pair(s, 'heroText', 'Texte', { area: true })}
    </div></div>
    <div class="panel"><h3>Savoir-faire — étapes</h3>
      <div class="repeat" id="steps"></div>
      <button class="btn sm" style="margin-top:10px" id="add-step" type="button">+ Ajouter une étape</button>
    </div>
    <div class="panel"><h3>À propos</h3><div class="form">
      <label class="full">Photo (sinon la carte bordeaux avec le logo est affichée)<div id="aboutImg"></div></label>
      ${pair(s, 'aboutText1', 'Paragraphe 1', { area: true, rows: 3 })}
      ${pair(s, 'aboutText2', 'Paragraphe 2', { area: true, rows: 3 })}
    </div></div>
    <div class="panel"><h3>Galerie Instagram (6 photos conseillées)</h3><div id="galleryImgs"></div></div>`;
  const about = imageField($('#aboutImg'), s.aboutImage ? [s.aboutImage] : [], { multiple: false });
  const gallery = imageField($('#galleryImgs'), s.gallery || []);

  const box = $('#steps');
  const row = (x = {}) => `<div class="item step-item">
      <input data-k="title" value="${esc(x.title || '')}" placeholder="Titre (français)">
      <input data-k="titleAr" dir="rtl" value="${esc(x.titleAr || '')}" placeholder="العنوان (عربي)">
      <textarea data-k="text" rows="2" placeholder="Texte (français)">${esc(x.text || '')}</textarea>
      <textarea data-k="textAr" rows="2" dir="rtl" placeholder="النص (عربي)">${esc(x.textAr || '')}</textarea>
      <button class="btn sm danger" type="button" data-x aria-label="Supprimer">×</button></div>`;
  box.innerHTML = (s.craftSteps || []).map(row).join('');
  box.onclick = (e) => e.target.closest('[data-x]') && e.target.closest('.item').remove();
  $('#add-step').onclick = () => box.insertAdjacentHTML('beforeend', row());
  const steps = () => [...box.querySelectorAll('.item')]
    .map((it) => Object.fromEntries([...it.querySelectorAll('[data-k]')].map((i) => [i.dataset.k, i.value.trim()])))
    .filter((x) => x.title || x.titleAr);

  $('#save').onclick = async () => {
    const data = {};
    document.querySelectorAll('#view [name]').forEach((i) => (data[i.name] = i.value));
    Object.assign(data, { aboutImage: about.get()[0] || '', gallery: gallery.get(), craftSteps: steps() });
    try { await send('/api/admin/settings', 'PUT', data); toast('Contenu enregistré ✓'); } catch (e) { toast(e.message, true); }
  };
};

// ---------- Paramètres ----------
views.settings = async () => {
  setTitle('Paramètres');
  const [s, me] = await Promise.all([api('/api/admin/settings'), api('/api/admin/me')]);
  const v = (k) => esc(s[k] ?? '');
  $('#view').innerHTML = `
    <form class="panel" id="gen"><h3>Contact</h3><div class="form">
      <label>WhatsApp (format international, sans +)<input name="whatsapp" value="${v('whatsapp')}" placeholder="2126XXXXXXXX" dir="ltr"></label>
      <label>Téléphone<input name="phone" value="${v('phone')}" dir="ltr"></label>
      <label>E-mail<input name="email" type="email" value="${v('email')}" dir="ltr"></label>
      <label>Instagram (lien complet)<input name="instagram" value="${v('instagram')}" placeholder="https://instagram.com/…" dir="ltr"></label>
      <label>Nom du compte Instagram<input name="igHandle" value="${v('igHandle')}" placeholder="@…" dir="ltr"></label>
      <span></span>
      ${pair(s, 'address', 'Adresse')}
      ${pair(s, 'hours', 'Horaires')}
      <p class="small muted full">Un champ vide s’affiche « À venir » sur le site.</p>
      <div class="form-foot"><button class="btn primary">Enregistrer</button></div>
    </div></form>
    <form class="panel" id="ship"><h3>Livraison</h3><div class="form">
      <label>Frais de livraison (DH)<input name="shippingFee" type="number" min="0" value="${s.shippingSet ? v('shippingFee') : ''}" placeholder="Vide = « à confirmer »"></label>
      <label>Livraison offerte à partir de (DH, 0 = jamais)<input name="freeShippingFrom" type="number" min="0" value="${s.shippingSet ? v('freeShippingFrom') : ''}"></label>
      <p class="small muted full">Tant que les frais ne sont pas renseignés, le site affiche « Livraison : à confirmer ».</p>
      <div class="form-foot"><button class="btn primary">Enregistrer</button></div>
    </div></form>
    <form class="panel" id="acc"><h3>Compte administrateur</h3><div class="form">
      <label>Nom d'utilisateur<input name="username" value="${esc(me.username)}" autocomplete="username"></label>
      <label>Mot de passe actuel *<input name="currentPassword" type="password" required autocomplete="current-password"></label>
      <label>Nouveau mot de passe<input name="newPassword" type="password" minlength="6" placeholder="Laisser vide pour ne pas changer" autocomplete="new-password"></label>
      <div class="form-foot"><button class="btn primary">Mettre à jour le compte</button></div>
    </div></form>`;
  const saveForm = async (e) => {
    e.preventDefault();
    try { await send('/api/admin/settings', 'PUT', Object.fromEntries(new FormData(e.target))); toast('Paramètres enregistrés ✓'); } catch (err) { toast(err.message, true); }
  };
  $('#gen').onsubmit = saveForm;
  $('#ship').onsubmit = saveForm;
  $('#acc').onsubmit = async (e) => {
    e.preventDefault();
    try { await send('/api/admin/account', 'PUT', Object.fromEntries(new FormData(e.target))); e.target.currentPassword.value = ''; e.target.newPassword.value = ''; toast('Compte mis à jour ✓'); } catch (err) { toast(err.message, true); }
  };
};

// ---------- Démarrage ----------
async function start() {
  const me = await api('/api/admin/me');
  if (!me.admin) return showLogin();
  $('#login').hidden = true;
  $('#app').hidden = false;
  go(location.hash.slice(1) || 'dashboard');
}
start();
