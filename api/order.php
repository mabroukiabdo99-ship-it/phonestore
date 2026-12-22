<?php
// order.php : enregistre une commande (reçoit du JSON envoyé par fetch en POST)
header('Content-Type: application/json; charset=utf-8');
require 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

// 1) lire les données envoyées par le navigateur
$data  = json_decode(file_get_contents('php://input'), true);
$nom   = trim($data['nom'] ?? '');
$tel   = trim($data['telephone'] ?? '');
$items = $data['items'] ?? [];

if ($nom === '' || $tel === '' || !is_array($items) || count($items) === 0) {
    http_response_code(400);
    echo json_encode(['error' => 'Veuillez remplir le nom, le téléphone et avoir au moins un produit.']);
    exit;
}

try {
    $pdo->beginTransaction();   // tout est enregistré ensemble, ou rien

    // 2) recalculer le total avec les prix de la BASE (on ne fait jamais confiance au prix venant du navigateur)
    $select = $pdo->prepare("SELECT id, prix FROM products WHERE id = ?");
    $total  = 0;
    $lignes = [];
    foreach ($items as $it) {
        $id  = (int)($it['id'] ?? 0);
        $qty = (int)($it['qty'] ?? 0);
        if ($id <= 0 || $qty <= 0) throw new Exception('Ligne de commande invalide');
        $select->execute([$id]);
        $p = $select->fetch();
        if (!$p) throw new Exception('Produit introuvable');
        $total   += $p['prix'] * $qty;
        $lignes[] = [$id, $qty, $p['prix']];
    }

    // 3) insérer la commande puis ses lignes
    $pdo->prepare("INSERT INTO orders (client_nom, client_telephone, total) VALUES (?, ?, ?)")
        ->execute([$nom, $tel, $total]);
    $orderId = $pdo->lastInsertId();

    $ins = $pdo->prepare("INSERT INTO order_items (order_id, product_id, quantite, prix_unitaire) VALUES (?, ?, ?, ?)");
    foreach ($lignes as $l) {
        $ins->execute([$orderId, $l[0], $l[1], $l[2]]);
    }

    $pdo->commit();
    echo json_encode(['success' => true, 'order_id' => $orderId, 'total' => $total]);
} catch (Exception $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    http_response_code(400);
    echo json_encode(['error' => $e->getMessage()]);
}
