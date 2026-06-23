<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
  http_response_code(405);
  header('Allow: GET, OPTIONS');
  echo json_encode(['success' => false, 'message' => 'Method not allowed']);
  exit;
}

// Ready for payment: include 'ready', 'served', 'completed' and exclude 'paid'
$sql = "SELECT o.id as order_id, o.table_id, rt.name as table_name, o.waiter_id, o.total, o.status, o.created_at
        FROM orders o
        JOIN restaurant_tables rt ON rt.id = o.table_id
        WHERE o.status IN ('ready','served','completed')
        ORDER BY o.created_at ASC";
$res = $mysqli->query($sql);
$rows = [];
while ($r = $res->fetch_assoc()) { $r['total'] = isset($r['total']) ? (float)$r['total'] : 0.0; $rows[] = $r; }
echo json_encode($rows);
