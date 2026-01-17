<?php
// Configuration CORS optimisée avec cache
include_once '../config/cors.php';

include_once '../config/database.php';
include_once '../models/User.php';

$database = new Database();
$db = $database->getConnection();
$user_model = new User($db);

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->username) && !empty($data->email) && !empty($data->password)) {
    $user_model->username = $data->username;
    $user_model->email = $data->email;

    if ($user_model->emailExists() || $user_model->usernameExists()) {
        http_response_code(400);
        echo json_encode(["message" => "L'utilisateur ou l'email existe déjà"]);
        exit();
    }

    $user_model->password = password_hash($data->password, PASSWORD_BCRYPT);
    $user_model->avatar = $data->avatar ?? "https://ui-avatars.com/api/?name=" . urlencode($data->username);

    if ($user_model->create()) {
        http_response_code(201);
        echo json_encode(["message" => "Utilisateur créé avec succès"]);
    } else {
        http_response_code(500);
        echo json_encode(["message" => "Erreur lors de la création"]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Données incomplètes"]);
}
