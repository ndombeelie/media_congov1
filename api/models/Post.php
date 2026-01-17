<?php
class Post {
    private $conn;
    private $table_name = "posts";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function read($current_user_id = null) {
        $query = "SELECT p.*, u.username as author_name, u.avatar as author_avatar,
                  (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as likes_count,
                  (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comments_count";
        
        if ($current_user_id) {
            $query .= ", (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND user_id = :current_user_id) > 0 as isLiked,
                         (SELECT COUNT(*) FROM saved_posts WHERE post_id = p.id AND user_id = :current_user_id) > 0 as isSaved";
        } else {
            $query .= ", 0 as isLiked, 0 as isSaved";
        }

        $query .= " FROM " . $this->table_name . " p
                   LEFT JOIN users u ON p.user_id = u.id
                   ORDER BY p.created_at DESC";

        $stmt = $this->conn->prepare($query);
        if ($current_user_id) {
            $stmt->bindParam(":current_user_id", $current_user_id);
        }
        $stmt->execute();
        return $stmt;
    }

    public function create($user_id, $type, $content, $media_url = null, $video_link = null) {
        $query = "INSERT INTO " . $this->table_name . " 
                  (user_id, type, content, media_url, video_link) 
                  VALUES (:user_id, :type, :content, :media_url, :video_link)";

        $stmt = $this->conn->prepare($query);

        $stmt->bindParam(":user_id", $user_id);
        $stmt->bindParam(":type", $type);
        $stmt->bindParam(":content", $content);
        $stmt->bindParam(":media_url", $media_url);
        $stmt->bindParam(":video_link", $video_link);

        if($stmt->execute()) {
            return $this->conn->lastInsertId();
        }
        return false;
    }

    public function incrementViews($post_id) {
        $query = "UPDATE " . $this->table_name . " SET views = views + 1 WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $post_id);
        return $stmt->execute();
    }
}
?>
