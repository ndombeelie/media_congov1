<?php
class View {
    private $conn;
    private $table_name = "views_tracking";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function readAll($limit = 100) {
        $query = "SELECT v.*, p.content as post_title 
                  FROM " . $this->table_name . " v 
                  JOIN posts p ON v.post_id = p.id 
                  ORDER BY v.viewed_at DESC LIMIT " . (int)$limit;
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt;
    }

    public function create($post_id, $ip, $device) {
        $query = "INSERT INTO " . $this->table_name . " (post_id, ip_address, device) VALUES (:post_id, :ip, :device)";
        $stmt = $this->conn->prepare($query);
        return $stmt->execute([
            'post_id' => $post_id,
            'ip' => $ip,
            'device' => $device
        ]);
    }
}
?>
