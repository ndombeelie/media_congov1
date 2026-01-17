<?php
// Configuration CORS optimisée avec cache
include_once '../config/cors.php';

include_once '../config/database.php';
include_once '../models/User.php';

$database = new Database();
$db = $database->getConnection();
$user_model = new User($db);

// Simple JWT generation for demonstration (Header.Payload.Signature)
function generateJWT($user_id, $username, $role, $secret) {
    $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
    $payload = json_encode([
        'user_id' => $user_id,
        'username' => $username,
        'role' => $role,
        'exp' => time() + (60 * 60 * 24) // 24h
    ]);

    $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
    $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));
    
    $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, $secret, true);
    $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));

    return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
}

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->email) && !empty($data->password)) {
    $user_model->email = $data->email;
    
    if ($user_model->emailExists() && password_verify($data->password, $user_model->password)) {
        $token = generateJWT($user_model->id, $user_model->username, $user_model->role, $database->secret);
        
        http_response_code(200);
        echo json_encode([
            "message" => "Connexion réussie",
            "token" => $token,
            "user" => [
                "id" => $user_model->id,
                "username" => $user_model->username,
                "avatar" => $user_model->avatar,
                "role" => $user_model->role
            ]
        ]);
    } else {
        http_response_code(401);
        echo json_encode(["message" => "Email ou mot de passe incorrect"]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Données incomplètes"]);
}
?>
