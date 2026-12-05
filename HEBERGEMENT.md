# Hosting gratuit — Leghzala Bijoux

Site w l'admin kaykounou f nafs l'host. Kolchi gratuit:

| Service | 3lach | Plan |
|---|---|---|
| **GitHub** | fih l'code | Free |
| **MongoDB Atlas** | les produits, les commandes, les messages, les réglages | M0 Free |
| **Cloudinary** | tsawer dyal les produits | Free |
| **Render** | kaykhddem site | Free |

> ⚠ **Ma tsifet 7ta clé (MongoDB, Cloudinary) f chat, f WhatsApp, wla f l'code.** 7tthom ghir f Render (Environment).

---

## 1. GitHub

1. Sawb compte f **github.com**.
2. **New repository**, smih `leghzala-bijoux`, w khtar **Private**.
3. Tle3 l'code: **Add file → Upload files**. Jerr ga3 l'fichiers dyal dossier, bla `node_modules` w `data`.
4. Clique **Commit changes**.

## 2. MongoDB Atlas (base de données)

1. Sawb compte f **mongodb.com/atlas**.
2. **Create cluster**: khtar **M0 (Free)**, w région f Europe (Frankfurt wla Paris).
3. **Database Access → Add new database user**:
   - smiya, matalan `leghzala`
   - mot de passe 9wi, w ktbo f blasa mkhbbya
   - droit **Read and write to any database**
4. **Network Access → Add IP address → Allow access from anywhere** (`0.0.0.0/0`). Render free ma 3endouch IP tabta, w had l'blassa kat7taj hadi.
5. **Connect → Drivers**, w copier l'lien:
   `mongodb+srv://leghzala:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
   Beddel `<password>` b mot de passe dyalek. Hada howa **MONGODB_URI**.

## 3. Cloudinary (tsawer)

1. Sawb compte f **cloudinary.com**.
2. F **Dashboard** (wla **Settings → API Keys**), copier **API environment variable**:
   `cloudinary://123456789:abcdEFGH@nom-dyalek`
   Hada howa **CLOUDINARY_URL**.

## 4. Render (site en ligne)

1. Sawb compte f **render.com** b **GitHub** dyalek.
2. **New → Blueprint** w khtar repo `leghzala-bijoux`. Render kay9ra `render.yaml` wa7do.
3. 3emmer les valeurs li tlabhom Render:
   - **MONGODB_URI**: mn step 2
   - **CLOUDINARY_URL**: mn step 3
   - **ADMIN_PATH**: adresse sirriya dyal l'admin, matalan `gestion-lg-7k2p`. Dir ghir 7rouf, ar9am w tirets, w ma tgolhach l 7ta wa7ed.
   - **SITE_URL**: `https://leghzala-bijoux.onrender.com`. Ila 3tak Render smiya khra, beddelha mn b3d f **Environment**.
4. Clique **Apply / Deploy** w tsenna 2 7tal 5 d'9aye9.
5. Fte7 l'lien `https://….onrender.com`. Ila ban lik site, rah khddam ✅

## 5. Awel mra f l'admin

1. Fte7 `https://….onrender.com/ADMIN_PATH-dyalek` w dkhel b `admin` / `leghzala2026`.
2. **Paramètres → beddel mot de passe** daba.
3. **Paramètres**: 3emmer WhatsApp, téléphone, Instagram, adresse w horaires, w frais w seuil dyal livraison.
4. **Catégories / Matières / Produits**: zid les produits l7a9i9iyin b tsawer dyalek.
5. Dir commande test mn tele dyalek, w chouf wach katban f **Commandes**.

## Mzyan t3rfo

- **Render free kayn3es** mlli ma ydkhel 7ta wa7ed ta9riban 15 d'9i9a. Awel visiteur kaytsenna ta9riban 30 7tal 60 seconde. Mn b3d kolchi kaykhdem dghya.
- Mlli site y3awed ybda, **l'admin khasso y3awed ydkhel**. Les données ma kaytmse7ouch, 7it kaykounou f MongoDB.
- Ila bghiti site dima wa9ef: Render **Starter** (ta9riban 7$ f chhar). L'code ma kaytbeddelch.
- **Domaine dyalek** (`leghzala.ma` / `.com`): chrih, w rbto f Render (**Settings → Custom Domains**). Beddel **SITE_URL** b l'adresse jdida.
- **Google**: zid site f **Google Search Console** w 3tih `https://site-dyalek/sitemap.xml`.

## Ila kan chi mochkil

Chouf **Render → Logs**:
- `Connexion MongoDB impossible`: kayn ghalat f MONGODB_URI (mot de passe), wla Network Access ma fihch `0.0.0.0/0`.
- `Cloudinary`: kayn ghalat f CLOUDINARY_URL.
