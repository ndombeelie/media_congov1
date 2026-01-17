<?php
// Configuration CORS optimisée avec cache
include_once './config/cors.php';

include_once './config/database.php';
include_once './utils/Auth.php';
include_once './models/View.php';
include_once './models/Post.php';

$database = new Database();
$db = $database->getConnection();
$view_model = new View($db);
$post_model = new Post($db);

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // Seul l'admin peut voir le détail des vues
    Auth::requireAdmin();
    try {
        $stmt = $view_model->readAll(100);
        $views = [];
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            $views[] = [
                "id" => $row['id'],
                "publicationTitle" => $row['post_title'],
                "ipAddress" => $row['ip_address'],
                "timestamp" => $row['viewed_at'],
                "device" => $row['device'] ?? 'Desktop',
                "duration" => "---" // Durée non supportée actuellement
            ];
        }
        echo json_encode($views);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => $e->getMessage()]);
    }
} else if ($method === 'POST') {
    // Enregistrer une nouvelle vue (appelé par le frontend quand un post est affiché)
    $data = json_decode(file_get_contents("php://input"));
    if (!empty($data->post_id)) {
        try {
            $view_model->create($data->post_id, $_SERVER['REMOTE_ADDR'], $data->device ?? 'Inconnu');
            // Mettre à jour le compteur global dans la table posts
            $post_model->incrementViews($data->post_id);
            echo json_encode(["message" => "Vue enregistrée"]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["error" => $e->getMessage()]);
        }
    }
}
?>
