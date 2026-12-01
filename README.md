# Fresh Save: mise en ligne sur GitHub Pages

## 1. Publier
1. Crée un dépôt GitHub public et dépose-y **tout le contenu de ce dossier** (index.html à la racine).
2. Settings > Pages > Source : `Deploy from a branch`, branche `main`, dossier `/ (root)`.
3. Domaine : achète le domaine, puis Settings > Pages > Custom domain. Le site est préparé pour `freshsavegame.com` (à vérifier, disponibilité non contrôlée). Si tu en prends un autre, remplace `freshsavegame.com` partout (index.html, pages de politique, robots.txt, sitemap.xml).

## 2. Configurer (bloc CONFIG en haut du script dans index.html)
| Clé | Quoi mettre |
|---|---|
| `STRIPE` | 6 Payment Links, un par jeu. Chaque lien vend le jeu au plein tarif et propose les autres jeux en « recommended products » à leur prix ajouté. La page `/#admin` > Setup liste exactement les produits, les prix et les 6 liens à créer, avec l'adresse de redirection (`https://freshsavegame.com/?paid=...`). Activer la collecte de l'adresse de livraison dans chaque lien. |
| `STOCK` | Le stock réel. À mettre à jour après chaque vente. |
| `O`, `FAM` | Les jeux, leurs prix (`p` = prix, `up` = prix quand le jeu est ajouté à une commande, `FAM.johto.pair` = prix du pack HeartGold + SoulSilver) et leurs familles. Tout changement de prix est à reporter dans Stripe. Pour ajouter un jeu : une entrée par jeu dans `O` (prix `p`, prix groupé `up`), une famille dans `FAM`, leurs lignes dans `STOCK` et `STRIPE`, et les photos dans `media/` nommées `CLE-front.webp`, `CLE-cut.webp`, `CLE-angle.webp`, `CLE-back.webp`, `CLE-light.webp`. |
| `GA_ID` | ID de mesure Google Analytics 4 (`G-...`). |
| `ADS_ID`, `ADS_PURCHASE_LABEL` | ID Google Ads (`AW-...`) et libellé de la conversion Achat. |
| `FORM_ENDPOINT` | URL d'un formulaire Formspree (ou équivalent) relié à `contact@freshsavegame.com`. C'est par là qu'arrivent les messages du chat et du formulaire de contact. |
| `ADMIN_HASH` | Facultatif. Empreinte du mot de passe admin, générée dans la page Admin (`/#admin`). |

## 3. Politiques
Les pages Terms et Privacy affichent l'adresse et le SIREN (`CFG['legal']` dans build.py), sans nom ni prénom. Ventes fermes : ni retour, ni remboursement, ni échange. Livraison gratuite, droits de douane à ta charge.

## 4. Avis clients
La page `/#admin` > Reviews génère le contenu de `reviews.json`. Colle-le dans le fichier et dépose les photos dans un dossier `reviews/`.

## 5. Où voir quoi
- Ventes, coordonnées clients, adresses : tableau de bord Stripe (Paiements, Clients).
- Visites, entonnoir, conversions pub : Google Analytics et Google Ads.
- Messages : ta boîte `contact@freshsavegame.com`.

## Pages à donner à Google (Merchant Center / Ads)
`/shipping.html`, `/returns.html`, `/terms.html`, `/privacy.html`, contact : `/#contact`.
