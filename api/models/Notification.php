<?php
class Notification {
    private $conn;
    private $table_name = "notifications";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function readByUser($user_id) {
        $query = "SELECT n.*, u.username as sender_name, u.avatar as sender_avatar, p.content as post_content 
                  FROM " . $this->table_name . " n 
                  JOIN users u ON n.sender_id = u.id 
                  LEFT JOIN posts p ON n.post_id = p.id 
                  WHERE n.user_id = :user_id 
                  ORDER BY n.created_at DESC LIMIT 20";
        $stmt = $this->conn->prepare($query);
        $stmt->execute(['user_id' => $user_id]);
        return $stmt;
    }

    public function markAsRead($id, $user_id) {
        $query = "UPDATE " . $this->table_name . " SET is_read = 1 WHERE id = :id AND user_id = :user_id";
        $stmt = $this->conn->prepare($query);
        return $stmt->execute(['id' => $id, 'user_id' => $user_id]);
    }

    public function create($user_id, $sender_id, $post_id, $type) {
        $query = "INSERT INTO " . $this->table_name . " (user_id, sender_id, post_id, type) VALUES (:user_id, :sender_id, :post_id, :type)";
        $stmt = $this->conn->prepare($query);
        return $stmt->execute([
            'user_id' => $user_id,
            'sender_id' => $sender_id,
            'post_id' => $post_id,
            'type' => $type
        ]);
    }

    public function createFromPost($sender_id, $post_id, $type) {
        $query = "INSERT INTO " . $this->table_name . " (user_id, sender_id, post_id, type) 
                  SELECT user_id, :sender_id, :post_id, :type FROM posts WHERE id = :post_id";
        $stmt = $this->conn->prepare($query);
        return $stmt->execute([
            'sender_id' => $sender_id,
            'post_id' => $post_id,
            'type' => $type
        ]);
    }
}
?>
