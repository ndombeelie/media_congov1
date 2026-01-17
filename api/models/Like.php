<?php
class Like {
    private $conn;
    private $table_name = "likes";

    public function __construct($db) {
        $this->conn = $db;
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
