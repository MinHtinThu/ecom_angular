<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
  http_response_code(405);
  header('Allow: GET, OPTIONS');
  echo json_encode(['success' => false, 'message' => 'Method not allowed']);
  exit;
}
$waiter_id = isset($_GET['waiter_id']) ? intval($_GET['waiter_id']) : 0;
if ($waiter_id <= 0) { http_response_code(400); echo json_encode(['success' => false, 'message' => 'waiter_id required']); exit; }

$sql = "SELECT o.id as order_id, o.table_id, rt.name as table_name, o.status, o.total, o.created_at
        FROM orders o
        JOIN restaurant_tables rt ON rt.id = o.table_id
        WHERE (o.waiter_id = ? OR rt.assigned_to = ?) AND o.status NOT IN ('completed','cancelled')
        ORDER BY o.created_at DESC";
$stmt = $mysqli->prepare($sql);
$stmt->bind_param('ii', $waiter_id, $waiter_id);
$stmt->execute();
$res = $stmt->get_result();
$rows = [];
while ($r = $res->fetch_assoc()) {
  $r['total'] = (float)$r['total'];
  $rows[] = $r;
}
echo json_encode($rows);
