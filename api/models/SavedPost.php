<?php
class SavedPost {
    private $conn;
    private $table_name = "saved_posts";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function readByUser($user_id) {
        $query = "SELECT p.*, u.username, u.avatar 
                  FROM " . $this->table_name . " s 
                  JOIN posts p ON s.post_id = p.id 
                  JOIN users u ON p.user_id = u.id 
                  WHERE s.user_id = :user_id 
                  ORDER BY p.created_at DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute(['user_id' => $user_id]);
        return $stmt;
    }

    public function exists($user_id, $post_id) {
        $query = "SELECT 1 FROM " . $this->table_name . " WHERE user_id = :user_id AND post_id = :post_id LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->execute(['user_id' => $user_id, 'post_id' => $post_id]);
        return $stmt->rowCount() > 0;
    }

    public function create($user_id, $post_id) {
        $query = "INSERT INTO " . $this->table_name . " (user_id, post_id) VALUES (:user_id, :post_id)";
        $stmt = $this->conn->prepare($query);
        return $stmt->execute(['user_id' => $user_id, 'post_id' => $post_id]);
    }

    public function delete($user_id, $post_id) {
        $query = "DELETE FROM " . $this->table_name . " WHERE user_id = :user_id AND post_id = :post_id";
        $stmt = $this->conn->prepare($query);
        return $stmt->execute(['user_id' => $user_id, 'post_id' => $post_id]);
    }
}
?>
