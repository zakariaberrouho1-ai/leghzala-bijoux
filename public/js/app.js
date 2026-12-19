/* Leghzala Bijoux — script commun à toutes les pages (FR / AR + RTL). */
(() => {
  const T = {
    fr: {
      nav_home: 'Accueil', nav_shop: 'Boutique', nav_col: 'Collections', nav_new: 'Nouveautés', nav_craft: 'Savoir-faire', nav_about: 'À propos', nav_contact: 'Contact', nav_watch: 'Montres',
      w_label: 'Collection Montres', w_title: 'Le temps, en toute élégance.', w_all: 'Toutes les montres', w_view: 'Voir la montre', w_none: 'Les montres arrivent bientôt.', w_prev: 'Montre précédente', w_next: 'Montre suivante', w_count: (n) => n + (n > 1 ? ' montres' : ' montre'),
      hero_b1: 'Découvrir les collections', hero_b2: 'Écrire sur WhatsApp',
      col_l: 'Collections', col_t: 'Nos collections, un même soin.', col_s: 'Les photos de nos pièces arrivent bientôt.',
      photos_soon: 'Photos à venir', pieces: (n) => (n > 1 ? `${n} pièces` : `${n} pièce`),
      new_l: 'Nouveautés', new_t: 'Bientôt dans l’écrin.', new_s: 'Les prochaines créations seront présentées ici.', new_s2: 'Les dernières pièces arrivées dans l’écrin.', new_b: 'Voir la boutique',
      news_ph: 'Nouvelle pièce', news_ph2: 'Photo et prix à venir', soon: 'Bientôt', is_new: 'Nouveau',
      craft_l: 'Savoir-faire', craft_t: 'Le geste juste, à chaque étape.', craft_s: 'Texte provisoire — les étapes de fabrication seront détaillées ici.',
      about_l: 'À propos', about_t: 'Leghzala, la gazelle-bijou.',
      ig_t: 'Suivez-nous.', ig_b: 'Voir le compte', ig_soon: 'Compte Instagram à venir.',
      ct_l: 'Contact', ct_t: 'Une question, une commande ?', ct_s: 'Écrivez-nous, nous vous répondons avec plaisir.',
      ct_addr: 'Adresse', ct_hours: 'Horaires', ct_phone: 'Téléphone', tbc: 'À venir',
      f_t: 'Votre message', f_name: 'Votre prénom', f_phone: 'Téléphone (facultatif)', f_msg: 'Message', f_send: 'Envoyer', f_wa: 'Écrire sur WhatsApp',
      f_err: 'Merci de remplir votre prénom et votre message.', f_ok: 'Merci ! Votre message a bien été envoyé.',
      shop_l: 'Boutique', all_mats: 'Toutes les matières', shop_t: 'Toutes nos pièces.', all: 'Tout', search: 'Rechercher…',
      shop_empty: 'Aucune pièce pour le moment. Les créations arrivent bientôt.', shop_none: 'Aucun résultat.',
      add: 'Ajouter au panier', added: 'Ajouté au panier', buy_now: 'Commander', out: 'Épuisé', qty: 'Quantité',
      material: 'Matière', category: 'Collection', availability: 'Disponibilité', in_stock: 'En stock', related: 'Dans la même collection',
      p_missing: 'Cette pièce est introuvable.', back_shop: 'Retour à la boutique',
      cart: 'Panier', cart_empty: 'Votre panier est vide.', remove: 'Retirer', subtotal: 'Sous-total', shipping: 'Livraison', total: 'Total',
      free: 'Offerte', to_confirm: 'À confirmer', checkout: 'Passer la commande', continue: 'Continuer mes achats',
      co_l: 'Commande', co_t: 'Finaliser la commande.', co_name: 'Nom complet', co_phone: 'Téléphone', co_city: 'Ville', co_addr: 'Adresse de livraison',
      co_email: 'E-mail (facultatif)', co_note: 'Note (facultatif)', co_pay: 'Paiement à la livraison', co_pay_s: 'Vous réglez en espèces à la réception.',
      co_send: 'Confirmer la commande', co_sum: 'Récapitulatif', co_err: 'Merci de remplir les champs obligatoires.',
      co_ok_t: 'Merci pour votre commande !', co_ok_s: (n) => `Votre numéro de commande est ${n}. Nous vous contactons très vite pour confirmer la livraison.`,
      ship_note: 'Les frais de livraison vous seront confirmés par téléphone.',
      nf_t: 'Page introuvable.', nf_s: 'La page que vous cherchez n’existe pas ou a été déplacée.', nf_b: 'Retour à l’accueil',
      view_cart: 'Voir le panier', free_left: (m) => `Plus que ${m} pour la livraison offerte`, free_ok: 'La livraison est offerte.',
      sort: 'Trier', sort_new: 'Nouveautés d’abord', sort_asc: 'Prix croissant', sort_desc: 'Prix décroissant', sort_name: 'Nom (A → Z)',
      reset: 'Effacer les filtres', low_stock: (n) => `Plus que ${n} en stock`, ask_wa: 'Une question ? Écrivez-nous sur WhatsApp',
      wa_product: (n, u) => `Bonjour Leghzala Bijoux, je suis intéressée par « ${n} » : ${u}`,
      reassure: ['Paiement à la livraison, en espèces', 'Commande confirmée par téléphone avant l’envoi'],
      req: 'Champ obligatoire', phone_err: 'Numéro invalide (ex : 06 12 34 56 78)', email_err: 'Adresse e-mail invalide',
      wa_confirm: 'Confirmer sur WhatsApp', wa_order: (n, tot) => `Bonjour Leghzala Bijoux, je confirme ma commande ${n} (${tot}).`,
      edit_cart: 'Modifier le panier', skip: 'Aller au contenu', photo: (i, n) => `Photo ${i} sur ${n}`, add_short: 'Ajouter',
      legal: 'Textes et visuels provisoires.', copy: 'Tous droits réservés.', lang: 'العربية', cur: 'DH', error: 'Une erreur est survenue. Réessayez.',
    },
    ar: {
      nav_home: 'الرئيسية', nav_shop: 'المتجر', nav_col: 'المجموعات', nav_new: 'الجديد', nav_craft: 'الصنعة', nav_about: 'من نحن', nav_contact: 'اتصل بنا', nav_watch: 'الساعات',
      w_label: 'مجموعة الساعات', w_title: 'الوقت، بكل أناقة.', w_all: 'كل الساعات', w_view: 'شوفي الساعة', w_none: 'الساعات قادمة قريباً.', w_prev: 'الساعة السابقة', w_next: 'الساعة التالية', w_count: (n) => n + ' ساعة',
      hero_b1: 'اكتشفي المجموعات', hero_b2: 'راسلينا على واتساب',
      col_l: 'المجموعات', col_t: 'مجموعاتنا، وعناية واحدة.', col_s: 'صور قطعنا ستُضاف قريبًا.',
      photos_soon: 'الصور قريبًا', pieces: (n) => `${n} قطعة`,
      new_l: 'الجديد', new_t: 'قريبًا في العلبة.', new_s: 'ستُعرض إبداعاتنا القادمة هنا.', new_s2: 'آخر القطع التي وصلت.', new_b: 'زيارة المتجر',
      news_ph: 'قطعة جديدة', news_ph2: 'الصورة والسعر قريبًا', soon: 'قريبًا', is_new: 'جديد',
      craft_l: 'الصنعة', craft_t: 'الحركة الدقيقة في كل مرحلة.', craft_s: 'نص مؤقت — ستُفصَّل مراحل الصنع هنا.',
      about_l: 'من نحن', about_t: 'الغزالة، جوهرة على هيئة غزالة.',
      ig_t: 'تابعونا.', ig_b: 'زيارة الحساب', ig_soon: 'حساب إنستغرام قريبًا.',
      ct_l: 'اتصل بنا', ct_t: 'سؤال أو طلب؟', ct_s: 'راسلينا، يسعدنا الرد عليكِ.',
      ct_addr: 'العنوان', ct_hours: 'أوقات العمل', ct_phone: 'الهاتف', tbc: 'قريبًا',
      f_t: 'رسالتكِ', f_name: 'الاسم', f_phone: 'الهاتف (اختياري)', f_msg: 'الرسالة', f_send: 'إرسال', f_wa: 'راسلينا على واتساب',
      f_err: 'يرجى كتابة الاسم والرسالة.', f_ok: 'شكرًا! تم إرسال رسالتكِ.',
      shop_l: 'المتجر', all_mats: 'كل المواد', shop_t: 'جميع قطعنا.', all: 'الكل', search: 'بحث…',
      shop_empty: 'لا توجد قطع حاليًا. الإبداعات قادمة قريبًا.', shop_none: 'لا توجد نتائج.',
      add: 'أضيفي إلى السلة', added: 'أُضيفت إلى السلة', buy_now: 'اطلبي الآن', out: 'نفدت الكمية', qty: 'الكمية',
      material: 'المادة', category: 'المجموعة', availability: 'التوفر', in_stock: 'متوفرة', related: 'من نفس المجموعة',
      p_missing: 'هذه القطعة غير موجودة.', back_shop: 'العودة إلى المتجر',
      cart: 'السلة', cart_empty: 'سلتكِ فارغة.', remove: 'حذف', subtotal: 'المجموع الفرعي', shipping: 'التوصيل', total: 'المجموع',
      free: 'مجاني', to_confirm: 'سيتم تأكيده', checkout: 'إتمام الطلب', continue: 'متابعة التسوق',
      co_l: 'الطلب', co_t: 'إتمام الطلب.', co_name: 'الاسم الكامل', co_phone: 'الهاتف', co_city: 'المدينة', co_addr: 'عنوان التوصيل',
      co_email: 'البريد الإلكتروني (اختياري)', co_note: 'ملاحظة (اختياري)', co_pay: 'الدفع عند الاستلام', co_pay_s: 'تدفعين نقدًا عند استلام الطلب.',
      co_send: 'تأكيد الطلب', co_sum: 'ملخص الطلب', co_err: 'يرجى ملء الخانات الإلزامية.',
      co_ok_t: 'شكرًا على طلبكِ!', co_ok_s: (n) => `رقم طلبكِ هو ${n}. سنتصل بكِ قريبًا لتأكيد التوصيل.`,
      ship_note: 'سيتم تأكيد ثمن التوصيل معكِ عبر الهاتف.',
      nf_t: 'الصفحة غير موجودة.', nf_s: 'الصفحة التي تبحثين عنها غير موجودة أو تم نقلها.', nf_b: 'العودة إلى الرئيسية',
      view_cart: 'عرض السلة', free_left: (m) => `باقي ${m} للحصول على توصيل مجاني`, free_ok: 'التوصيل مجاني.',
      sort: 'ترتيب', sort_new: 'الجديد أولًا', sort_asc: 'السعر: من الأقل', sort_desc: 'السعر: من الأعلى', sort_name: 'الاسم',
      reset: 'مسح الفلاتر', low_stock: (n) => `بقيت ${n} فقط`, ask_wa: 'عندكِ سؤال؟ راسلينا على واتساب',
      wa_product: (n, u) => `مرحبًا الغزالة للمجوهرات، أنا مهتمة بـ «${n}»: ${u}`,
      reassure: ['الدفع نقدًا عند الاستلام', 'نتصل بكِ لتأكيد الطلب قبل الإرسال'],
      req: 'خانة إلزامية', phone_err: 'رقم غير صحيح (مثال: 0612345678)', email_err: 'بريد إلكتروني غير صحيح',
      wa_confirm: 'تأكيد عبر واتساب', wa_order: (n, tot) => `مرحبًا الغزالة للمجوهرات، أؤكد طلبي ${n} (${tot}).`,
      edit_cart: 'تعديل السلة', skip: 'الانتقال إلى المحتوى', photo: (i, n) => `الصورة ${i} من ${n}`, add_short: 'أضيفي',
      legal: 'النصوص والصور مؤقتة.', copy: 'جميع الحقوق محفوظة.', lang: 'Français', cur: 'درهم', error: 'حدث خطأ. حاولي مرة أخرى.',
    },
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let lang = 'fr';
  try { lang = localStorage.getItem('lgz_lang') || ((navigator.language || '').startsWith('ar') ? 'ar' : 'fr'); } catch {}
  const t = (k, ...a) => { const v = T[lang][k]; return typeof v === 'function' ? v(...a) : v ?? k; };
  /** Champ bilingue : valeur arabe si dispo en mode AR, sinon français. */
  const L = (o, k) => (o ? (lang === 'ar' && o[k + 'Ar']) || o[k] || '' : '');
  const money = (n) => `${Number(n || 0).toLocaleString(lang === 'ar' ? 'ar-MA' : 'fr-MA', { maximumFractionDigits: 2 })} ${t('cur')}`;

  // ---------- Logo (géométrie fournie, non modifiée) ----------
  const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="gazelle" viewBox="0 0 300 300">
<path d="M138 200 C104 172 88 132 104 98 C116 72 128 52 114 22" style="stroke:var(--horn)" stroke-width="14" stroke-linecap="round" fill="none"/>
<path d="M162 200 C196 172 212 132 196 98 C184 72 172 52 186 22" style="stroke:var(--horn)" stroke-width="14" stroke-linecap="round" fill="none"/>
<ellipse cx="104" cy="194" rx="7.5" ry="22" transform="rotate(-60 104 194)" style="fill:var(--horn)"/>
<ellipse cx="196" cy="194" rx="7.5" ry="22" transform="rotate(60 196 194)" style="fill:var(--horn)"/>
<polygon points="123.96,200 176.04,200 192,216.8 150,267.2 108,216.8" fill="#D9A08B"/>
<g style="stroke:var(--facet)" stroke-width="2.52" stroke-linecap="round"><line x1="108" y1="216.8" x2="192" y2="216.8"/><line x1="123.96" y1="200" x2="138.28" y2="216.8"/><line x1="176.04" y1="200" x2="161.72" y2="216.8"/><line x1="138.28" y1="216.8" x2="150" y2="267.2"/><line x1="161.72" y1="216.8" x2="150" y2="267.2"/></g>
</symbol></svg>`;
  const mark = (cls = '') => `<svg class="mark ${cls}" viewBox="0 0 300 300" aria-hidden="true"><use href="#gazelle"/></svg>`;
  const logotype = '<span class="logotype" dir="ltr"><b>LEGHZALA</b><i>BIJOUX</i></span>';
  const ICONS = {
    ring: '<circle cx="50" cy="60" r="24"/><path d="M42 36 50 26 58 36 50 42z"/>',
    necklace: '<path d="M18 18c4 30 18 48 32 52 14-4 28-22 32-52"/><path d="M50 70c6 4 7 12 0 18-7-6-6-14 0-18z"/>',
    bracelet: '<ellipse cx="50" cy="55" rx="34" ry="20"/><ellipse cx="50" cy="51" rx="34" ry="20"/>',
    earrings: '<path d="M32 22v10"/><circle cx="32" cy="50" r="17"/><path d="M68 22v10"/><circle cx="68" cy="50" r="17"/>',
    watch: '<path d="M40 30 42 12h16l2 18M40 70l2 18h16l2-18"/><circle cx="50" cy="50" r="22"/><path d="M50 38v12l8 6"/><path d="M72 50h4"/>',
  };
  const icon = (k) => (ICONS[k] ? `<svg class="icon" viewBox="0 0 100 100" aria-hidden="true">${ICONS[k]}</svg>` : mark());
  const WA_PATH = 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.2z';
  const BAG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';

  // ---------- API ----------
  async function api(url, opts = {}) {
    const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opts, body: opts.body ? JSON.stringify(opts.body) : undefined });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || t('error'));
    return data;
  }
  let siteP;
  const site = () => (siteP ||= api('/api/site'));

  // ---------- Panier (localStorage) ----------
  const CART = 'lgz_cart';
  const cart = {
    get() { try { return JSON.parse(localStorage.getItem(CART)) || []; } catch { return []; } },
    set(v) { try { localStorage.setItem(CART, JSON.stringify(v)); } catch {} renderCart(); document.dispatchEvent(new CustomEvent('lgz:cart')); },
    add(p, qty = 1) {
      const c = cart.get(); const l = c.find((x) => x.id === p.id);
      if (l) l.qty = Math.min(20, l.qty + qty);
      else c.push({ id: p.id, slug: p.slug, name: p.name, nameAr: p.nameAr || '', price: p.price, image: (p.images || [])[0] || '', qty });
      cart.set(c);
    },
    qty(id, d) { cart.set(cart.get().map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(20, l.qty + d)) } : l))); },
    remove(id) { cart.set(cart.get().filter((l) => l.id !== id)); },
    clear() { cart.set([]); },
    count() { return cart.get().reduce((s, l) => s + l.qty, 0); },
    subtotal() { return cart.get().reduce((s, l) => s + l.price * l.qty, 0); },
  };
  /** Livraison : « à confirmer » tant que la boutique n'a pas fixé ses frais dans l'admin. */
  function shippingFor(sub, s) {
    if (!s || !s.shippingSet) return null;
    return s.freeShippingFrom > 0 && sub >= s.freeShippingFrom ? 0 : Number(s.shippingFee) || 0;
  }
  const shipLabel = (v) => (v === null ? t('to_confirm') : v === 0 ? t('free') : money(v));

  // ---------- Gabarit commun ----------
  const page = document.body.dataset.page || '';
  const NAV = [
    ['index.html#collections', 'nav_col'], ['boutique.html', 'nav_shop'], ['montres.html', 'nav_watch'], ['index.html#nouveautes', 'nav_new'],
    ['index.html#savoir-faire', 'nav_craft'], ['index.html#a-propos', 'nav_about'], ['index.html#contact', 'nav_contact'],
  ];
  const navLinks = () => NAV.map(([h, k]) => `<a href="/${h}" class="${(k === 'nav_shop' && page === 'shop') || (k === 'nav_watch' && page === 'watches') ? 'active' : ''}">${t(k)}</a>`).join('');

  function chrome() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('#site-header').innerHTML = `
      <a class="skip" href="#main">${t('skip')}</a>
      <div class="announce" id="announce" hidden></div>
      <header class="top">
        <div class="wrap bar">
          <a href="/" class="lockup" dir="ltr" aria-label="Leghzala Bijoux">${mark()}${logotype}</a>
          <nav class="menu" aria-label="Menu">${navLinks()}</nav>
          <div class="tools">
            <button class="lang" id="lang" type="button" aria-label="Langue / اللغة"><span lang="${lang === 'fr' ? 'ar' : 'fr'}">${t('lang')}</span></button>
            <button class="cart-btn" id="cart-open" type="button" aria-label="${t('cart')}">${BAG}<span class="cart-count" id="cart-count">0</span></button>
            <button class="burger" id="burger" type="button" aria-label="Menu"><span></span><span></span></button>
          </div>
        </div>
        <nav class="mobile" id="mobile">${navLinks()}</nav>
      </header>`;
    $('#site-footer').innerHTML = `
      <footer class="foot-wrap"><div class="wrap">
        <div class="foot">
          <div class="lockup" dir="ltr">${mark('on-dark')}<div>${logotype}<span class="arname" lang="ar" style="display:block;margin-top:8px;color:var(--rose);font-size:15px">الغزالة للمجوهرات</span></div></div>
          <nav aria-label="Footer">${navLinks()}</nav>
        </div>
        <div class="legal"><span>© ${new Date().getFullYear()} Leghzala Bijoux — ${t('copy')}</span><span>${t('legal')}</span></div>
      </div></footer>
      <a class="wa wa-link" href="/index.html#contact" aria-label="WhatsApp"><svg viewBox="0 0 24 24"><path d="${WA_PATH}"/></svg></a>
      <div class="overlay" id="overlay"></div>
      <aside class="drawer" id="drawer" aria-label="${t('cart')}">
        <div class="drawer-head"><h3>${t('cart')}</h3><button class="x" id="cart-close" type="button" aria-label="×">×</button></div>
        <div class="drawer-body" id="cart-lines"></div>
        <div class="drawer-foot" id="cart-foot"></div>
      </aside>
      <div class="toast" id="toast" role="status"></div>`;
    $$('[data-i]').forEach((el) => { el.textContent = t(el.dataset.i); });
    $$('[data-ph]').forEach((el) => { el.placeholder = t(el.dataset.ph); });

    $('.skip').onclick = (e) => { e.preventDefault(); const m = document.querySelector('main'); if (m) { m.setAttribute('tabindex', '-1'); m.focus(); } };
    $('#lang').onclick = () => {
      lang = lang === 'fr' ? 'ar' : 'fr';
      try { localStorage.setItem('lgz_lang', lang); } catch {}
      document.body.classList.add('switching');
      setTimeout(() => { boot(); document.body.classList.remove('switching'); }, 300);
    };
    $('#burger').onclick = (e) => { e.stopPropagation(); const o = $('#mobile').classList.toggle('open'); $('#burger').setAttribute('aria-expanded', o); };
    if (!window._lgzOut) window._lgzOut = document.addEventListener('click', (e) => { const m = $('#mobile'); if (m && m.classList.contains('open') && !e.target.closest('#mobile')) m.classList.remove('open'); }) || 1;
    $('#mobile').onclick = (e) => { if (e.target.closest('a')) $('#mobile').classList.remove('open'); };
    $('#cart-open').onclick = openCart;
    $('#cart-close').onclick = closeCart;
    $('#overlay').onclick = closeCart;
    renderCart();
    site().then(applySettings).catch(() => {});
  }

  function applySettings({ settings: s }) {
    const ann = L(s, 'announcement');
    if (ann) { $('#announce').textContent = ann; $('#announce').hidden = false; }
    $$('.wa-link').forEach((a) => {
      if (s.whatsapp) { a.href = 'https://wa.me/' + s.whatsapp.replace(/\D/g, ''); a.target = '_blank'; a.rel = 'noopener'; }
    });
  }

  // ---------- Tiroir panier ----------
  function openCart() { document.body.classList.add('cart-open'); setTimeout(() => { const x = $('#cart-close'); x && x.focus(); }, 50); }
  function closeCart() { if (!document.body.classList.contains('cart-open')) return; document.body.classList.remove('cart-open'); const b = $('#cart-open'); b && b.focus(); }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeCart(); const m = $('#mobile'); m && m.classList.remove('open'); } });
  let lastCount = -1;
  function renderCart() {
    const c = cart.get(), n = cart.count();
    const cc = $('#cart-count');
    if (cc) { if (n > lastCount && lastCount >= 0) { cc.classList.remove('bump'); void cc.offsetWidth; cc.classList.add('bump'); } cc.textContent = n; }
    lastCount = n;
    const box = $('#cart-lines'); if (!box) return;
    if (!c.length) {
      box.innerHTML = `<div class="empty" style="margin-top:10px">${mark()}<p>${t('cart_empty')}</p></div>`;
      $('#cart-foot').innerHTML = `<a class="btn btn-line btn-block" href="/boutique.html">${t('continue')}</a>`;
      return;
    }
    box.innerHTML = c.map((l) => `
      <div class="line">
        <div class="thumb">${l.image ? `<img src="${esc(l.image)}" alt="">` : mark()}</div>
        <div><h4><a href="/produit.html?id=${encodeURIComponent(l.slug || l.id)}">${esc(L(l, 'name'))}</a></h4><div class="muted small">${money(l.price)}</div>
          <button class="rm" data-rm="${esc(l.id)}" type="button">${t('remove')}</button></div>
        <div class="qty"><button data-q="${esc(l.id)}" data-d="-1" type="button" aria-label="-">−</button><span>${l.qty}</span><button data-q="${esc(l.id)}" data-d="1" type="button" aria-label="+">+</button></div>
      </div>`).join('');
    const sub = cart.subtotal();
    $('#cart-foot').innerHTML = `<div class="row"><span>${t('subtotal')}</span><span>${money(sub)}</span></div>
      <div class="row muted" id="cart-ship"><span>${t('shipping')}</span><span>…</span></div>
      <div class="freebar" id="freebar" hidden><p></p><i><b></b></i></div>
      <a class="btn btn-main btn-block" href="/commande.html">${t('checkout')}</a>`;
    site().then(({ settings: s }) => {
      const el = $('#cart-ship span:last-child'); if (el) el.textContent = shipLabel(shippingFor(sub, s));
      const fb = $('#freebar');
      if (fb && s.shippingSet && s.freeShippingFrom > 0) {
        const left = s.freeShippingFrom - sub;
        fb.querySelector('p').textContent = left > 0 ? t('free_left', money(left)) : t('free_ok');
        fb.querySelector('b').style.width = Math.min(100, (sub / s.freeShippingFrom) * 100) + '%';
        fb.hidden = false;
      }
    }).catch(() => {});
    box.onclick = (e) => {
      const q = e.target.closest('[data-q]'); if (q) cart.qty(q.dataset.q, +q.dataset.d);
      const r = e.target.closest('[data-rm]'); if (r) cart.remove(r.dataset.rm);
    };
  }

  let toastT;
  /** Petit message ; `action` = { label, fn } ajoute un bouton (ex. « Voir le panier »). */
  function toast(msg, action) {
    const el = $('#toast');
    el.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button">${esc(action.label)}</button>` : ''}`;
    el.classList.toggle('has-action', !!action);
    if (action) el.querySelector('button').onclick = () => { el.classList.remove('show'); action.fn(); };
    el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), action ? 3600 : 2400);
  }

  // ---------- Cartes produit ----------
  function productCard(p) {
    const imgs = p.images || [];
    const media = imgs.length
      ? `<img src="${esc(imgs[0])}" alt="${esc(L(p, 'name'))}" loading="lazy">${imgs[1] ? `<img class="alt" src="${esc(imgs[1])}" alt="" loading="lazy">` : ''}`
      : icon(p.category && iconFor(p.category.id));
    const badge = p.stock <= 0 ? t('out') : p.isNew ? t('is_new') : p.comparePrice > p.price ? '−' + Math.round((1 - p.price / p.comparePrice) * 100) + '%' : '';
    PROD[p.id] = p;
    const name = esc(L(p, 'name'));
    return `<article class="card pcard fade${p.stock <= 0 ? ' sold' : ''}">
      <div class="ph">${badge ? `<span class="badge">${esc(badge)}</span>` : ''}${media}
        ${p.stock > 0 ? `<button class="quick" type="button" data-add="${esc(p.id)}" aria-label="${esc(t('add'))} : ${name}" title="${esc(t('add'))}">${PLUS}</button>` : ''}</div>
      <div class="meta"><div><h3><a href="/produit.html?id=${encodeURIComponent(p.slug || p.id)}">${name}</a></h3><p>${esc(p.category ? L(p.category, 'name') : '')}</p></div>
      <span class="price">${p.comparePrice > p.price ? `<del>${money(p.comparePrice)}</del>` : ''}${money(p.price)}</span></div></article>`;
  }
  const PROD = {};
  const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/><path d="M12 11.5v5M9.5 14h5"/></svg>';
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  // Ajout rapide depuis une carte produit (toutes les pages)
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    e.preventDefault();
    const p = PROD[b.dataset.add]; if (!p) return;
    cart.add(p, 1);
    b.innerHTML = CHECK; b.classList.add('done');
    setTimeout(() => { b.innerHTML = PLUS; b.classList.remove('done'); }, 1300);
    toast(t('added'), { label: t('view_cart'), fn: openCart });
  });
  let catIcons = {};
  const iconFor = (id) => catIcons[id];

  // ---------- Apparition douce ----------
  let io;
  function reveal() {
    io && io.disconnect();
    if (!('IntersectionObserver' in window)) return $$('.fade').forEach((e) => e.classList.add('in'));
    io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.08 });
    $$('.fade:not(.in)').forEach((el) => io.observe(el));
  }

  addEventListener('scroll', () => { const h = $('header.top'); h && h.classList.toggle('scrolled', scrollY > 8); }, { passive: true });

  // ---------- Démarrage ----------
  const pages = {};
  function boot() {
    chrome();
    site().then(({ categories }) => { catIcons = Object.fromEntries(categories.map((c) => [c.id, c.icon])); })
      .catch(() => {})
      .finally(() => { (pages[page] || (() => {}))(); reveal(); });
  }

  window.LGZ = { PROD, CHECK, T, t, L, lang: () => lang, $, $$, esc, money, api, site, cart, shippingFor, shipLabel, toast, productCard, icon, iconFor, mark, logotype, reveal, pages, openCart, WA_PATH };
  document.addEventListener('DOMContentLoaded', () => {
    document.body.insertAdjacentHTML('afterbegin', SPRITE);
    boot();
  });
})();
