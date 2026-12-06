// Données initiales — utilisées uniquement si data/db.json n'existe pas encore.
// Aucun produit, prix ni adresse n'est inventé : tout se complète depuis l'admin.
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

module.exports = function seed() {
  return {
    sessionSecret: crypto.randomBytes(24).toString('hex'),
    admin: { username: 'admin', passwordHash: bcrypt.hashSync('leghzala2026', 10) },
    settings: {
      announcement: '',
      announcementAr: '',
      heroTitle: 'L’éclat, en toute simplicité.',
      heroTitleAr: 'البريق، ببساطة.',
      heroText: 'Des bijoux pensés pour accompagner chaque jour — et chaque grande occasion.',
      heroTextAr: 'مجوهرات صُمّمت لترافقكِ كل يوم، وفي كل مناسبة.',
      craftSteps: [
        { title: 'Dessin', titleAr: 'الرسم', text: 'Chaque création commence par une esquisse.', textAr: 'تبدأ كل قطعة برسم أولي.' },
        { title: 'Matières', titleAr: 'المواد', text: 'Le choix des matières, avec exigence.', textAr: 'اختيار المواد بعناية.' },
        { title: 'Façonnage', titleAr: 'التشكيل', text: 'La pièce prend forme, à la main.', textAr: 'تتشكّل القطعة باليد.' },
        { title: 'Finition', titleAr: 'اللمسة الأخيرة', text: 'Polissage et contrôle, détail après détail.', textAr: 'صقل ومراقبة، تفصيلًا بتفصيل.' },
      ],
      aboutText1: 'Une tête de gazelle réduite à l’essentiel : un diamant pour le visage, deux cornes en lyre, deux oreilles. Un emblème calme et précieux.',
      aboutText1Ar: 'رأس غزالة مختزل إلى جوهره: ماسة للوجه، وقرنان على شكل قيثارة، وأذنان. شعار هادئ وثمين.',
      aboutText2: 'Texte provisoire — l’histoire de la maison, ses origines et ses valeurs seront racontées ici.',
      aboutText2Ar: 'نص مؤقت — ستُروى هنا قصة الدار وأصولها وقيمها.',
      aboutImage: '',
      gallery: [],
      whatsapp: '',
      instagram: '',
      igHandle: '',
      email: '',
      phone: '',
      address: '',
      addressAr: '',
      hours: '',
      hoursAr: '',
      shippingFee: 0,
      freeShippingFrom: 0,
      shippingSet: false,
    },
    categories: [
      { id: 'c-bagues', name: 'Bagues', nameAr: 'خواتم', slug: 'bagues', subtitle: '', subtitleAr: '', image: '', icon: 'ring', order: 1 },
      { id: 'c-colliers', name: 'Colliers', nameAr: 'قلادات', slug: 'colliers', subtitle: '', subtitleAr: '', image: '', icon: 'necklace', order: 2 },
      { id: 'c-bracelets', name: 'Bracelets', nameAr: 'أساور', slug: 'bracelets', subtitle: '', subtitleAr: '', image: '', icon: 'bracelet', order: 3 },
      { id: 'c-boucles', name: 'Boucles d’oreilles', nameAr: 'أقراط', slug: 'boucles-doreilles', subtitle: '', subtitleAr: '', image: '', icon: 'earrings', order: 4 },
      { id: 'c-montres', name: 'Montres', nameAr: 'ساعات', slug: 'montres', subtitle: '', subtitleAr: '', image: '', icon: 'watch', order: 5 },
    ],
    // Matières proposées dans l'admin (modifiables depuis « Matières »)
    materials: [
      { id: 'm-or18', name: 'Or 18 carats', nameAr: 'ذهب 18 قيراط', order: 1 },
      { id: 'm-argent925', name: 'Argent 925', nameAr: 'فضة 925', order: 2 },
      { id: 'm-plaque-or', name: 'Plaqué or', nameAr: 'مطلي بالذهب', order: 3 },
      { id: 'm-vermeil', name: 'Vermeil (argent doré)', nameAr: 'فضة مذهّبة', order: 4 },
      { id: 'm-laiton', name: 'Laiton doré', nameAr: 'نحاس مذهّب', order: 5 },
      { id: 'm-acier', name: 'Acier inoxydable', nameAr: 'فولاذ لا يصدأ', order: 6 },
      { id: 'm-perle', name: 'Perles d’eau douce', nameAr: 'لؤلؤ المياه العذبة', order: 7 },
      { id: 'm-pierres', name: 'Pierres naturelles', nameAr: 'أحجار طبيعية', order: 8 },
      { id: 'm-zircon', name: 'Zircon', nameAr: 'زركون', order: 9 },
      { id: 'm-cuir', name: 'Cuir', nameAr: 'جلد', order: 10 },
    ],
    products: [],
    stores: [],
    orders: [],
    orderSeq: 1000,
    messages: [],
  };
};
