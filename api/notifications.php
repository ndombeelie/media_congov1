<?php
// Configuration CORS optimisée avec cache
include_once './config/cors.php';

include_once './config/database.php';
include_once './utils/Auth.php';
include_once './models/Notification.php';

$database = new Database();
$db = $database->getConnection();
$notif_model = new Notification($db);

$userData = Auth::requireLogin();
$userId = $userData['user_id'];

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    try {
        $stmt = $notif_model->readByUser($userId);
        $notifications = [];
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            $notifications[] = [
                "id" => (string)$row['id'],
                "type" => $row['type'],
                "user" => [
                    "name" => $row['sender_name'],
                    "avatar" => $row['sender_avatar']
                ],
                "postId" => (string)$row['post_id'],
                "postPreview" => $row['post_content'],
                "timestamp" => $row['created_at'],
                "isRead" => (bool)$row['is_read']
            ];
        }
        echo json_encode($notifications);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => $e->getMessage()]);
    }
} else if ($method === 'PUT') {
    $data = json_decode(file_get_contents("php://input"));
    if (!empty($data->id)) {
        if ($notif_model->markAsRead($data->id, $userId)) {
            echo json_encode(["message" => "Notification marquée comme lue"]);
        } else {
            http_response_code(500);
            echo json_encode(["message" => "Erreur lors de la mise à jour"]);
        }
    }
}
?>
