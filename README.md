# Laluna Bijoux — لالونا للمجوهرات

Site e-commerce bilingue (français / العربية) + panneau d'administration + fichiers du logo.

## Contenu du dossier

| Dossier / fichier | Rôle |
|---|---|
| `server.js` | Serveur Node.js (Express) : site, API, admin, envoi de photos |
| `seed.js` | Données de départ (4 collections, textes provisoires, compte admin) |
| `public/` | Pages du site : accueil, boutique, fiche produit, commande, 404 |
| `public/admin/` | Panneau d'administration |
| `logo/svg/` et `logo/png/` | Le logo dans toutes ses versions |
| `data/db.json` | Base de données (créée automatiquement au 1er lancement) |
| `public/uploads/` | Photos envoyées depuis l'admin |

## Lancer le site

Il faut [Node.js](https://nodejs.org) version 18 ou plus.

```bash
npm install
npm start
```

- Site : http://localhost:3000
- Admin : http://localhost:3000/admin

Port différent : `PORT=8080 npm start`.

### Mode démo (pour tester avec des photos et des produits)

```bash
npm run demo
```

Lance le site avec 5 collections, 13 produits (dont 6 nouveautés), des commandes et des messages **fictifs**, et des photos de test (`public/img/demo/`). Ces données sont dans `data/demo.json`, séparées de la vraie boutique (`data/db.json`) : `npm start` reste vide et propre.

Avant la mise en ligne, supprimez `public/img/demo/` et `seed-demo.js` si vous n'en avez plus besoin.

## Travailler en équipe sur un PC (sans hébergement)

1. Installer Node.js (https://nodejs.org) sur le PC qui sert de « serveur ».
2. Double-cliquer `Demarrer-Laluna.bat` (Windows) ou `demarrer-laluna.command` (Mac).
3. La fenêtre affiche l'adresse « Même Wi-Fi » (ex. `http://192.168.1.20:3000/admin`) :
   l'équipe l'ouvre depuis son téléphone ou PC connecté au **même Wi-Fi**.
4. Le PC doit rester allumé et la fenêtre ouverte. Autoriser Node.js si le pare-feu le demande.

Les données restent dans `data/db.json` et les photos dans `public/uploads/` : à sauvegarder régulièrement.

## Admin

- Utilisateur : `admin`
- Mot de passe : `laluna2026`

**Changez le mot de passe dès la première connexion** (Paramètres → Compte administrateur).

### Adresse privée de l'admin

Le site public ne contient **aucun lien** vers l'admin : les clientes ne le voient pas.

- En local, l'admin est à `http://localhost:3000/admin`.
- En ligne, choisissez une adresse secrète avec la variable `ADMIN_PATH`. Par exemple, `ADMIN_PATH=gestion-lg-7k2p` met l'admin à `https://votre-site/gestion-lg-7k2p`.
  - `/admin` répond alors « page introuvable ».
  - L'adresse n'apparaît ni dans `robots.txt` ni dans le site.
  - La page envoie « noindex » pour que Google ne l'indexe pas.
- Gardez cette adresse pour vous (dans vos favoris). Elle s'ajoute au mot de passe : après 8 mauvais essais, la connexion est bloquée 15 minutes.

Dans l'admin :

- **Produits** : nom et description en français + arabe, prix, ancien prix (promo), stock, photos, case « Nouveautés ».
- **Matières** : liste des matières (or 18 carats, argent 925, plaqué or, perles…, en français + arabe). Dans chaque produit, on choisit une ou plusieurs matières en un clic, ou on en crée une nouvelle directement. Sur le site : affichées sur la fiche produit + filtre « Matière » dans la boutique.
- **Catégories** : Bagues, Colliers, Bracelets, Boucles d'oreilles, Montres (nom FR/AR, photo facultative — sinon pictogramme).
- **Commandes** : paiement à la livraison, changement de statut, bouton WhatsApp vers la cliente, export CSV.
- **Messages** : messages du formulaire de contact.
- **Contenu du site** : annonce, titre d'accueil, étapes du savoir-faire, À propos, galerie Instagram (FR + AR).
- **Paramètres** : WhatsApp, téléphone, e-mail, Instagram, adresse, horaires, frais de livraison, compte.

## Rien n'est inventé

Aucune adresse, aucun prix, aucun produit n'a été inventé :

- Sans produits, la boutique affiche « Les créations arrivent bientôt » et les Nouveautés montrent des cartes provisoires.
- Contact vide → « À venir / قريبًا ».
- Frais de livraison vides → « Livraison : à confirmer ».
- Les textes marqués « provisoire » sont à remplacer dans **Contenu du site**.

## Logo (`logo/`)

Emblème : un croissant de lune qui berce un diamant, avec une petite étoile.

| Fichier | Usage |
|---|---|
| `laluna-embleme-or` / `-minuit` | Emblème seul (or ou bleu minuit), fond transparent |
| `laluna-vertical` | Logo complet, sur fond clair |
| `laluna-vertical-sur-fonce` | Logo complet, sur fond foncé (fond transparent) |
| `laluna-vertical-nuit` | Logo complet avec fond bleu minuit |
| `laluna-horizontal` / `-sur-fonce` | En-tête, signature e-mail, carte de visite |
| `laluna-icone` | Icône d'application, favicon, photo de profil Instagram / WhatsApp |

- `laluna-planche.png` : planche du logo et de la palette. `palette.json` : les codes couleur.
- `10-concepts/` : les 10 pistes de logo proposées (le n° 01 a été retenu).
- Les **SVG** n'ont pas besoin de police : le texte est déjà converti en tracés. Les **PNG** sont en haute résolution.
- Règles : ne pas déformer, ne pas recolorer, ne pas ajouter d'ombre au logo.

## Carte de visite (`carte-visite/`)

- `carte-visite-impression.pdf` : 2 pages (recto, verso). Format 85 × 55 mm + 3 mm de fond perdu, soit 91 × 61 mm. Prêt pour l'imprimeur.
- `recto.png`, `verso.png` : aperçus.
- Pour remplir le nom, le téléphone, Instagram, le site et l'adresse, modifiez les textes « à compléter » dans `carte-visite/carte.html`. Relancez ensuite :

  ```bash
  node carte-visite/generer.js
  ```

  Playwright est nécessaire pour cette commande.
- Le logo vient tel quel de `logo/svg` : il n'est ni déformé ni recoloré, et n'a pas d'ombre.

## Couleurs — palette « Nuit de lune »

| Nom | Code |
|---|---|
| Minuit | `#12172E` |
| Indigo royal | `#2E3270` |
| Or de lune | `#E2B85C` |
| Lilas brume | `#B8A6D9` |
| Perle | `#F6F1E7` |

Pour les petits textes dorés sur fond clair, le site utilise un or plus foncé (`#8A6417`) pour rester lisible.

Typographies : Cinzel pour le nom « LALUNA », Inter (300/400/500/600) pour le texte, Readex Pro pour l'arabe.

## Mise en ligne

**Hébergement gratuit pas à pas (Render + MongoDB Atlas + Cloudinary) : voir [`HEBERGEMENT.md`](HEBERGEMENT.md).**

- `MONGODB_URI` : données dans MongoDB au lieu de `data/db.json`. Au premier lancement, `data/db.json` est repris s'il existe.
- `CLOUDINARY_URL` : photos envoyées sur Cloudinary au lieu de `public/uploads`.
- `SESSION_SECRET` : clé des sessions admin (générée automatiquement par `render.yaml`).

N'importe quel hébergeur Node.js (Render, Railway, VPS…). Gardez les dossiers `data/` et `public/uploads/` sur un disque persistant : ils contiennent vos produits, commandes et photos.

Variables d'environnement recommandées :

```bash
NODE_ENV=production SITE_URL=https://votre-domaine.ma ADMIN_PATH=votre-adresse-secrete npm start
```

- `NODE_ENV=production` : cookie admin sécurisé (HTTPS) et en-tête HSTS.
- `ADMIN_PATH` : adresse privée de l'admin (voir « Adresse privée de l'admin »).
- `SITE_URL` : adresse utilisée dans `/robots.txt` et `/sitemap.xml` (générés automatiquement).
- Après 8 mauvais mots de passe, la connexion admin est bloquée 15 minutes.
- Le tableau de bord affiche un avertissement tant que le mot de passe d'origine est utilisé.
- Pour l'aperçu sur WhatsApp et Facebook, l'image de partage est `public/img/og.jpg`.

## Expérience client

- **Page Montres** (`montres.html`, style « nuit ») :
  - Fond sombre, et la lumière prend la couleur de la photo de chaque montre.
  - Vitrine qui défile : flèches, vignettes, glisser sur mobile, clavier.
  - Liste filtrable par matière.
  - Les fiches des montres passent aussi en style sombre.
  - Elle affiche les produits de la catégorie « Montres » (slug `montres`).
  - Conseil photo : une montre sur fond noir rend le mieux.

- Ajout rapide au panier depuis les cartes produits, avec une notification « Voir le panier ».
- Barre « livraison offerte » dans le panier, quand les frais et le seuil sont réglés dans l'admin.
- Boutique : tri (nouveautés, prix, nom), filtres, compteur et bouton « Réinitialiser ».
- Page produit : galerie à glisser sur mobile, « Plus que N en stock », question par WhatsApp et barre « Ajouter » fixe sur mobile.
- Commande :
  - Vérification du téléphone marocain et de l'e-mail.
  - Liste des villes.
  - Coordonnées mémorisées pour la prochaine commande.
  - Récapitulatif et confirmation WhatsApp.
- Accessibilité : lien « Aller au contenu », navigation clavier, touche Échap pour fermer, français et arabe (RTL).

---

### بالدارجة

1. ثبّت Node.js، من بعد: `npm install` و `npm start`.
2. باش تجرب بالتصاور والمنتوجات ديال التجربة: `npm run demo`.
3. الموقع: http://localhost:3000 — الأدمين: http://localhost:3000/admin
4. الدخول: `admin` / `laluna2026` — بدّل كلمة السر من «Paramètres».
5. زيد المنتوجات من «Produits» (السمية بالفرنسية والعربية، الثمن، الصور، «Nouveautés»).
6. عمّر WhatsApp والعنوان وثمن التوصيل من «Paramètres».
7. اللوغو كاين ف `logo/png` (واجد للاستعمال) و `logo/svg`.

## Aperçu sans serveur

`node preview/build.js` crée `preview/dist/` : une version de démonstration qui marche sans Node.js. Le site et l'admin y partagent les mêmes données (enregistrées dans le navigateur). Admin de démo : `admin` / `laluna2026`.

Il crée aussi deux aperçus séparés :

- `preview/site/` : la boutique seule, sans aucun lien vers l'admin.
- `preview/admin/` : l'admin seul.

Chacun garde ses propres données de démo, dans le navigateur. Un produit ajouté dans l'aperçu admin n'apparaît donc pas dans l'aperçu site. Avec le vrai serveur (`npm start`), le site et l'admin partagent les mêmes données.
