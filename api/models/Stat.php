<?php
class Stat {
    private $conn;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function getTotals() {
        $stats = [];
        
        $stmt = $this->conn->query("SELECT COUNT(*) as total FROM posts");
        $stats['totalPublications'] = (int)$stmt->fetch(PDO::FETCH_ASSOC)['total'];

        $stmt = $this->conn->query("SELECT SUM(views) as total FROM posts");
        $stats['totalViews'] = (int)($stmt->fetch(PDO::FETCH_ASSOC)['total'] ?? 0);

        $stmt = $this->conn->query("SELECT COUNT(*) as total FROM likes");
        $stats['totalLikes'] = (int)$stmt->fetch(PDO::FETCH_ASSOC)['total'];

        $stmt = $this->conn->query("SELECT COUNT(*) as total FROM comments");
        $stats['totalComments'] = (int)$stmt->fetch(PDO::FETCH_ASSOC)['total'];

        return $stats;
    }

    public function getChartData($period = 'daily') {
        $chart_data = [];
        
        if ($period === 'monthly') {
            // 12 derniers mois
            for ($i = 11; $i >= 0; $i--) {
                $month_start = date('Y-m-01', strtotime("-$i months"));
                $month_end = date('Y-m-t', strtotime("-$i months"));
                $month_name = date('M', strtotime($month_start));
                
                $stmt = $this->conn->prepare("SELECT COUNT(*) as count FROM posts WHERE DATE(created_at) BETWEEN :start AND :end");
                $stmt->execute(['start' => $month_start, 'end' => $month_end]);
                $count = $stmt->fetch(PDO::FETCH_ASSOC)['count'];

                $stmt = $this->conn->prepare("SELECT COUNT(*) as count FROM views_tracking WHERE DATE(viewed_at) BETWEEN :start AND :end");
                $stmt->execute(['start' => $month_start, 'end' => $month_end]);
                $views_count = $stmt->fetch(PDO::FETCH_ASSOC)['count'];

                $chart_data[] = [
                    "mois" => $month_name,
                    "publications" => (int)$count,
                    "vues" => (int)$views_count
                ];
            }
        } elseif ($period === 'weekly') {
            // 8 dernières semaines
            for ($i = 7; $i >= 0; $i--) {
                $week_start = date('Y-m-d', strtotime("-$i weeks sunday +1 day"));
                $week_end = date('Y-m-d', strtotime("-$i weeks sunday +7 days"));
                
                $stmt = $this->conn->prepare("SELECT COUNT(*) as count FROM posts WHERE DATE(created_at) BETWEEN :start AND :end");
                $stmt->execute(['start' => $week_start, 'end' => $week_end]);
                $count = $stmt->fetch(PDO::FETCH_ASSOC)['count'];

                $stmt = $this->conn->prepare("SELECT COUNT(*) as count FROM views_tracking WHERE DATE(viewed_at) BETWEEN :start AND :end");
                $stmt->execute(['start' => $week_start, 'end' => $week_end]);
                $views_count = $stmt->fetch(PDO::FETCH_ASSOC)['count'];

                $chart_data[] = [
                    "semaine" => "S" . (8-$i),
                    "publications" => (int)$count,
                    "vues" => (int)$views_count
                ];
            }
        } else {
            // Par défaut : 7 derniers jours
            for ($i = 6; $i >= 0; $i--) {
                $date = date('Y-m-d', strtotime("-$i days"));
                $day_name = date('D', strtotime($date));
                
                $stmt = $this->conn->prepare("SELECT COUNT(*) as count FROM posts WHERE DATE(created_at) = :date");
                $stmt->execute(['date' => $date]);
                $count = $stmt->fetch(PDO::FETCH_ASSOC)['count'];

                $stmt = $this->conn->prepare("SELECT COUNT(*) as count FROM views_tracking WHERE DATE(viewed_at) = :date");
                $stmt->execute(['date' => $date]);
                $views_count = $stmt->fetch(PDO::FETCH_ASSOC)['count'];

                $chart_data[] = [
                    "jour" => $day_name,
                    "publications" => (int)$count,
                    "vues" => (int)$views_count
                ];
            }
        }
        return $chart_data;
    }
}
?>
