<?php
// Configuration CORS optimisée avec cache
include_once './config/cors.php';

include_once './config/database.php';
include_once './models/Post.php';
include_once './utils/Auth.php';

$database = new Database();
$db = $database->getConnection();
$post = new Post($db);

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $userId = null;
    $userData = Auth::validateJWT(Auth::getBearerToken());
    if ($userData) {
        $userId = $userData['user_id'];
    }

    $stmt = $post->read($userId);
    $num = $stmt->rowCount();

    if ($num > 0) {
        $posts_arr = array();
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            $post_item = array(
                "id" => (string)$row['id'],
                "type" => $row['type'],
                "content" => $row['content'],
                "mediaUrl" => $row['media_url'] ? "http://localhost:8080/media_congo/api/uploads/" . $row['media_url'] : null,
                "videoLink" => $row['video_link'],
                "author" => array(
                    "name" => $row['author_name'],
                    "avatar" => $row['author_avatar']
                ),
                "timestamp" => $row['created_at'],
                "views" => (int)$row['views'],
                "likes" => (int)$row['likes_count'],
                "commentsCount" => (int)$row['comments_count'],
                "isLiked" => (bool)$row['isLiked'],
                "isSaved" => (bool)$row['isSaved'],
                "tags" => [] 
            );
            array_push($posts_arr, $post_item);
        }
        http_response_code(200);
        echo json_encode($posts_arr);
    } else {
        http_response_code(200);
        echo json_encode([]);
    }
} 
else if ($method === 'POST') {
    $userData = Auth::requireAdmin();
    
    // Support pour multipart/form-data ET JSON
    $type = $_POST['type'] ?? 'text';
    $content = $_POST['content'] ?? '';
    $video_link = $_POST['videoLink'] ?? null;
    $media_url = null;

    // Si c'est du JSON
    if (empty($_POST) && empty($_FILES)) {
        $data = json_decode(file_get_contents("php://input"));
        if ($data) {
            $type = $data->type ?? 'text';
            $content = $data->content ?? '';
            $video_link = $data->videoLink ?? null;
            $media_url = $data->mediaUrl ?? null;
        }
    }

    // Gestion de l'upload de fichier
    if (isset($_FILES['media']) && $_FILES['media']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = 'uploads/';
        $fileExtension = pathinfo($_FILES['media']['name'], PATHINFO_EXTENSION);
        $fileName = uniqid() . '.' . $fileExtension;
        $targetPath = $uploadDir . $fileName;

        if (move_uploaded_file($_FILES['media']['tmp_name'], $targetPath)) {
            $media_url = $fileName;
        }
    }

    if (!empty($content)) {
        $id = $post->create(
            $userData['user_id'],
            $type,
            $content,
            $media_url,
            $video_link
        );

        if ($id) {
            http_response_code(201);
            echo json_encode(["message" => "Post créé", "id" => $id, "media_url" => $media_url]);
        } else {
            http_response_code(503);
            echo json_encode(["message" => "Impossible de créer le post"]);
        }
    } else {
        http_response_code(400);
        echo json_encode(["message" => "Le contenu est obligatoire"]);
    }
}
?>
