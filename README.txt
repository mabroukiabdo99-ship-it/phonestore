PhoneStore - HTML / CSS / JavaScript + PHP / MySQL

INSTALLATION (XAMPP)
1. Copier le dossier "phonestore" dans  C:\xampp\htdocs\
2. Lancer XAMPP : démarrer Apache et MySQL.
3. Ouvrir http://localhost/phpmyadmin -> onglet "Importer" -> choisir database.sql -> Exécuter.
4. Ouvrir http://localhost/phonestore/

STRUCTURE
index.html / achats.html   pages du site
css/style.css              apparence
js/app.js                  logique JavaScript (catalogue, panier, fetch)
api/config.php             connexion MySQL (PDO)
api/products.php           renvoie les produits en JSON
api/order.php              enregistre une commande
database.sql               création de la base et des 5 produits
images/                    photos des téléphones
