<?php
// Configuration CORS optimisée avec cache
include_once './config/cors.php';

include_once './config/database.php';
include_once './utils/Auth.php';
include_once './models/Like.php';
include_once './models/Notification.php';

$database = new Database();
$db = $database->getConnection();
$like_model = new Like($db);
$notif_model = new Notification($db);

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    try {
        $userData = Auth::requireLogin();
        $data = json_decode(file_get_contents("php://input"));

        if (!empty($data->post_id)) {
            if ($like_model->exists($userData['user_id'], $data->post_id)) {
                $like_model->delete($userData['user_id'], $data->post_id);
                echo json_encode(["message" => "Like supprimé", "liked" => false]);
            } else {
                $like_model->create($userData['user_id'], $data->post_id);
                $notif_model->createFromPost($userData['user_id'], $data->post_id, 'like');
                echo json_encode(["message" => "Like ajouté", "liked" => true]);
            }
        } else {
            http_response_code(400);
            echo json_encode(["message" => "Post ID manquant"]);
        }
    } catch (Exception $e) {
        http_response_code($e->getCode() ?: 500);
        echo json_encode([
            "message" => "Erreur lors du traitement du like",
            "error" => $e->getMessage()
        ]);
    }
}
?>
