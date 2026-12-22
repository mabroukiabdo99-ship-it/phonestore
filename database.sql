-- database.sql : à importer dans phpMyAdmin (onglet "Importer")
CREATE DATABASE IF NOT EXISTS phonestore CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE phonestore;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;

-- Table des produits (le catalogue)
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  marque VARCHAR(50) NOT NULL,
  modele VARCHAR(100) NOT NULL,
  couleur VARCHAR(50) NOT NULL,
  etat VARCHAR(30) NOT NULL DEFAULT 'Neuf',
  garantie VARCHAR(50) NOT NULL DEFAULT '1 An de Garantie',
  prix DECIMAL(10,2) NOT NULL,
  image VARCHAR(255) NOT NULL,
  description TEXT NOT NULL
);

-- Table des commandes (une ligne par commande)
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_nom VARCHAR(100) NOT NULL,
  client_telephone VARCHAR(30) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des lignes de commande (les produits de chaque commande)
CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantite INT NOT NULL,
  prix_unitaire DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

INSERT INTO products (marque, modele, couleur, etat, garantie, prix, image, description) VALUES
('Apple', 'iPhone 14 Pro Max', 'Deep Purple', 'Neuf', '1 An de Garantie', 12500.00, 'images/iphone-14-pro-max.jpg',
 'iPhone 14 Pro Max avec appareil photo principal de 48 MP, Dynamic Island et écran toujours activé. Détection des accidents pour appeler les secours en cas de besoin.'),
('Samsung', 'Galaxy S21', 'Noir', 'Neuf', '1 An de Garantie', 4500.00, 'images/galaxy-s21.jpeg',
 'Samsung Galaxy S21 avec écran Dynamic AMOLED 120 Hz, triple appareil photo et processeur performant pour un usage fluide au quotidien.'),
('Apple', 'iPhone 12 Pro', 'Bleu Pacifique', 'Neuf', '1 An de Garantie', 6500.00, 'images/iphone-12-pro.jpg',
 'iPhone 12 Pro avec écran Super Retina XDR, triple appareil photo 12 MP, scanner LiDAR et puce A14 Bionic.'),
('Apple', 'iPhone 15 Pro', 'Titane naturel', 'Neuf', '1 An de Garantie', 11000.00, 'images/iphone-15-pro.png',
 'iPhone 15 Pro avec boîtier en titane, Dynamic Island, triple appareil photo et puce A17 Pro.'),
('Samsung', 'Galaxy S', 'Violet / Noir', 'Neuf', '1 An de Garantie', 5200.00, 'images/galaxy-s.png',
 'Smartphone Samsung Galaxy S : grand écran AMOLED, appareil photo polyvalent et batterie pour la journée.');
