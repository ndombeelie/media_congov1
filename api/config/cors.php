<?php
/**
 * Configuration CORS optimisée
 * Réduit les requêtes preflight en ajoutant un cache de 24 heures
 */

// Autoriser toutes les origines (à restreindre en production)
header("Access-Control-Allow-Origin: *");

// Méthodes autorisées
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");

// En-têtes autorisés
header("Access-Control-Allow-Headers: Content-Type, Authorization");

// OPTIMISATION: Cache les réponses preflight pendant 24 heures (86400 secondes)
// Cela réduit drastiquement le nombre de requêtes OPTIONS
header("Access-Control-Max-Age: 86400");

// En-têtes exposés au client
header("Access-Control-Expose-Headers: Content-Length, X-JSON");

// Type de contenu par défaut
header("Content-Type: application/json; charset=UTF-8");

// Gérer les requêtes OPTIONS (preflight)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}
?>
