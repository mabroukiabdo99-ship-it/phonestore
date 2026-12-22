<?php
// products.php : renvoie la liste des produits en JSON (utilisé par fetch() côté JavaScript)
header('Content-Type: application/json; charset=utf-8');
require 'config.php';

$stmt = $pdo->query("SELECT * FROM products ORDER BY id");
echo json_encode($stmt->fetchAll());
