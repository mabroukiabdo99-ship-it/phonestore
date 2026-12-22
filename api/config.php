<?php
// config.php : connexion à la base de données MySQL (avec PDO)
// Avec XAMPP : utilisateur "root" et mot de passe vide.
$host = 'localhost';
$db   = 'phonestore';
$user = 'root';
$pass = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8mb4", $user, $pass, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,   // afficher les erreurs SQL
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,         // résultats sous forme de tableau associatif
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'Connexion à la base de données impossible']);
    exit;
}
