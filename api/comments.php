<?php
// Configuration CORS optimisée avec cache
include_once './config/cors.php';

include_once './config/database.php';
include_once './utils/Auth.php';
include_once './models/Comment.php';
include_once './models/Notification.php';

$database = new Database();
$db = $database->getConnection();
$comment_model = new Comment($db);
$notif_model = new Notification($db);

$method = $_SERVER['REQUEST_METHOD'];

// Logging pour debug
$log_data = date('Y-m-d H:i:s') . " - " . $method . " - Headers: " . json_encode(getallheaders()) . " - Payload: " . file_get_contents("php://input") . "\n";
file_put_contents(__DIR__ . '/comments_debug.txt', $log_data, FILE_APPEND);

if ($method === 'GET') {
    if (!empty($_GET['post_id'])) {
        try {
            $stmt = $comment_model->readByPost($_GET['post_id']);
            $comments = [];
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $comments[] = [
                    "id" => (string)$row['id'],
                    "author" => [
                        "name" => $row['username'],
                        "avatar" => $row['avatar']
                    ],
                    "content" => $row['content'],
                    "timestamp" => $row['timestamp']
                ];
            }
            echo json_encode($comments);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["error" => $e->getMessage()]);
        }
    } else {
        http_response_code(400);
        echo json_encode(["message" => "post_id manquant"]);
    }
} 
else if ($method === 'POST') {
    $userData = Auth::requireLogin();
    $data = json_decode(file_get_contents("php://input"));

    if (!empty($data->post_id) && !empty($data->content)) {
        try {
            if ($comment_model->create($data->post_id, $userData['user_id'], $data->content)) {
                $id = $db->lastInsertId();
                try {
                    // Notification pour l'auteur du post
                    $notif_model->createFromPost($userData['user_id'], $data->post_id, 'comment');
                } catch (Exception $notifError) {
                    // On ne bloque pas le commentaire si la notification échoue
                }
                echo json_encode(["message" => "Commentaire ajouté", "id" => $id]);
            } else {
                http_response_code(500);
                echo json_encode(["message" => "Erreur lors de l'ajout (échec create)"]);
            }
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode([
                "message" => "Exception lors de l'ajout",
                "error" => $e->getMessage(),
                "trace" => $e->getTraceAsString()
            ]);
        }
    } else {
        http_response_code(400);
        echo json_encode(["message" => "Données incomplètes", "received" => $data]);
    }
}
?>
