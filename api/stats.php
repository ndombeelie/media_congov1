<?php
// Configuration CORS optimisée avec cache
include_once './config/cors.php';

include_once './config/database.php';
include_once './utils/Auth.php';
include_once './models/Stat.php';

$database = new Database();
$db = $database->getConnection();
$stat_model = new Stat($db);

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    Auth::requireAdmin();
    try {
        $period = $_GET['period'] ?? 'daily';
        $totals = $stat_model->getTotals();
        $chartData = $stat_model->getChartData($period);

        echo json_encode(array_merge($totals, ["chartData" => $chartData]));

    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => $e->getMessage()]);
    }
}
?>
