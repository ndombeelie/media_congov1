<?php
class Comment {
    private $conn;
    private $table_name = "comments";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function readByPost($post_id) {
        $query = "SELECT c.*, u.username, u.avatar 
                  FROM " . $this->table_name . " c 
                  JOIN users u ON c.user_id = u.id 
                  WHERE c.post_id = :post_id 
                  ORDER BY c.timestamp ASC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute(['post_id' => $post_id]);
        return $stmt;
    }

    public function create($post_id, $user_id, $content) {
        $query = "INSERT INTO " . $this->table_name . " (post_id, user_id, content) VALUES (:post_id, :user_id, :content)";
        $stmt = $this->conn->prepare($query);
        return $stmt->execute([
            'post_id' => $post_id,
            'user_id' => $user_id,
            'content' => $content
        ]);
    }
}
?>
