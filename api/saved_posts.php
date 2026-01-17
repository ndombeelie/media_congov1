<?php
// Configuration CORS optimisée avec cache
include_once './config/cors.php';

include_once './config/database.php';
include_once './utils/Auth.php';
include_once './models/SavedPost.php';

$database = new Database();
$db = $database->getConnection();
$saved_model = new SavedPost($db);

$userData = Auth::requireLogin();
$userId = $userData['user_id'];

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    try {
        $stmt = $saved_model->readByUser($userId);
        $posts = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($posts);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => $e->getMessage()]);
    }
} else if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    if (!empty($data->post_id)) {
        try {
            if ($saved_model->exists($userId, $data->post_id)) {
                $saved_model->delete($userId, $data->post_id);
                echo json_encode(["message" => "Post retiré des sauvegardes", "saved" => false]);
            } else {
                $saved_model->create($userId, $data->post_id);
                echo json_encode(["message" => "Post sauvegardé", "saved" => true]);
            }
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["error" => $e->getMessage()]);
        }
    }
}
?>
