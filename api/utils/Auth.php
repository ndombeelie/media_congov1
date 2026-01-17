<?php
include_once __DIR__ . '/../config/database.php';

class Auth {
    private static $secret = null;

    private static function init() {
        if (self::$secret === null) {
            $db = new Database();
            self::$secret = $db->secret;
        }
    }

    public static function getBearerToken() {
        $authHeader = null;
        
        // Tester plusieurs sources pour le header d'autorisation
        if (function_exists('getallheaders')) {
            $headers = getallheaders();
            foreach ($headers as $key => $value) {
                if (strtolower($key) === 'authorization') {
                    $authHeader = $value;
                    break;
                }
            }
        }
        
        if (!$authHeader) {
            // Sources alternatives pour Apache, Nginx ou PHP built-in server
            $headers_to_check = [
                'Authorization',
                'HTTP_AUTHORIZATION',
                'REDIRECT_HTTP_AUTHORIZATION',
                'HTTP_X_AUTHORIZATION'
            ];
            foreach ($headers_to_check as $header) {
                if (isset($_SERVER[$header])) {
                    $authHeader = $_SERVER[$header];
                    break;
                }
            }
        }
        
        if ($authHeader && preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
            return $matches[1];
        }
        return null;
    }

    public static function validateJWT($token) {
        self::init();
        if (!$token) return null;

        $parts = explode('.', $token);
        if (count($parts) !== 3) return null;

        list($header, $payload, $signature) = $parts;

        $validSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode(hash_hmac('sha256', $header . "." . $payload, self::$secret, true)));

        if ($signature !== $validSignature) return null;

        // Convert base64url to base64
        $base64 = str_replace(['-', '_'], ['+', '/'], $payload);
        $data = json_decode(base64_decode($base64), true);
        
        if (isset($data['exp']) && $data['exp'] < time()) {
            return ["expired" => true]; // Indiquer l'expiration
        }

        return $data;
    }

    public static function requireAdmin() {
        self::init();
        $token = self::getBearerToken();
        $userData = self::validateJWT($token);

        if (!$userData || (isset($userData['expired']) && $userData['expired'])) {
            http_response_code(401);
            echo json_encode(["message" => "Session expirée ou invalide. Veuillez vous reconnecter.", "code" => "AUTH_EXPIRED"]);
            exit();
        }

        if ($userData['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(["message" => "Accès refusé. Administrateur requis.", "code" => "FORBIDDEN"]);
            exit();
        }

        return $userData;
    }

    public static function requireLogin() {
        self::init();
        $token = self::getBearerToken();
        
        if (!$token) {
            http_response_code(401);
            echo json_encode([
                "message" => "Authentification requise.",
                "code" => "MISSING_TOKEN",
                "debug_headers" => function_exists('getallheaders') ? array_keys(getallheaders()) : []
            ]);
            exit();
        }

        $userData = self::validateJWT($token);

        if (!$userData || (isset($userData['expired']) && $userData['expired'])) {
            http_response_code(401);
            echo json_encode([
                "message" => "Session expirée ou certificat invalide.",
                "code" => "INVALID_TOKEN"
            ]);
            exit();
        }

        return $userData;
    }
}
