<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
  http_response_code(405);
  header('Allow: GET, OPTIONS');
  echo json_encode(['success' => false, 'message' => 'Method not allowed']);
  exit;
}

// Get all orders with details
$status_filter = isset($_GET['status']) ? $_GET['status'] : null;
$date_filter = isset($_GET['date']) ? $_GET['date'] : null;

$sql = "SELECT o.id as order_id, o.table_id, rt.name as table_name, 
        o.waiter_id, COALESCE(w.name, w.username) as waiter_name,
        o.status, o.total, o.created_at,
        (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
        FROM orders o
        JOIN restaurant_tables rt ON rt.id = o.table_id
        LEFT JOIN waiters w ON w.id = o.waiter_id
        WHERE 1=1";

$params = [];
$types = '';

if ($status_filter) {
  $sql .= " AND o.status = ?";
  $types .= 's';
  $params[] = $status_filter;
}

if ($date_filter) {
  $sql .= " AND DATE(o.created_at) = ?";
  $types .= 's';
  $params[] = $date_filter;
}

$sql .= " ORDER BY o.created_at DESC LIMIT 500";

if ($types) {
  $stmt = $mysqli->prepare($sql);
  $stmt->bind_param($types, ...$params);
  $stmt->execute();
  $res = $stmt->get_result();
} else {
  $res = $mysqli->query($sql);
}

$orders = [];
while ($r = $res->fetch_assoc()) {
  $r['total'] = (float)$r['total'];
  $r['item_count'] = intval($r['item_count']);
  
  // Get cashier info if paid
  if ($r['status'] === 'paid') {
    $voucherSql = "SELECT v.cashier_id, c.name as cashier_name 
                   FROM vouchers v 
                   JOIN cashiers c ON c.id = v.cashier_id 
                   WHERE v.order_id = ? LIMIT 1";
    $vStmt = $mysqli->prepare($voucherSql);
    $vStmt->bind_param('i', $r['order_id']);
    $vStmt->execute();
    $vRes = $vStmt->get_result();
    $vData = $vRes->fetch_assoc();
    $r['cashier_id'] = $vData ? intval($vData['cashier_id']) : null;
    $r['cashier_name'] = $vData ? $vData['cashier_name'] : null;
  } else {
    $r['cashier_id'] = null;
    $r['cashier_name'] = null;
  }
  
  $orders[] = $r;
}

echo json_encode($orders);
