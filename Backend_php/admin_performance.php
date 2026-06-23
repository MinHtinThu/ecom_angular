<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
  http_response_code(405);
  header('Allow: GET, OPTIONS');
  echo json_encode(['success' => false, 'message' => 'Method not allowed']);
  exit;
}

$date_from = isset($_GET['date_from']) ? $_GET['date_from'] : date('Y-m-d', strtotime('-30 days'));
$date_to = isset($_GET['date_to']) ? $_GET['date_to'] : date('Y-m-d');

// Waiter performance
$waiterSql = "SELECT w.id as waiter_id, w.name as waiter_name,
              COUNT(DISTINCT rt.id) as tables_handled,
              COUNT(o.id) as orders_handled,
              SUM(o.total) as total_revenue
              FROM waiters w
              LEFT JOIN restaurant_tables rt ON rt.assigned_to = w.id
              LEFT JOIN orders o ON (o.waiter_id = w.id OR o.table_id = rt.id) 
                AND DATE(o.created_at) BETWEEN ? AND ?
              WHERE w.status = 'active'
              GROUP BY w.id, w.name
              ORDER BY total_revenue DESC";

$stmt = $mysqli->prepare($waiterSql);
$stmt->bind_param('ss', $date_from, $date_to);
$stmt->execute();
$res = $stmt->get_result();
$waiters = [];
while ($r = $res->fetch_assoc()) {
  $r['tables_handled'] = intval($r['tables_handled']);
  $r['orders_handled'] = intval($r['orders_handled']);
  $r['total_revenue'] = $r['total_revenue'] ? (float)$r['total_revenue'] : 0.0;
  $waiters[] = $r;
}

// Cashier performance
$cashierSql = "SELECT c.id as cashier_id, c.name as cashier_name,
               COUNT(v.id) as vouchers_generated,
               SUM(v.total) as total_revenue,
               COUNT(DISTINCT DATE(v.created_at)) as days_worked
               FROM cashiers c
               LEFT JOIN vouchers v ON v.cashier_id = c.id 
                 AND DATE(v.created_at) BETWEEN ? AND ?
               WHERE c.status = 'active'
               GROUP BY c.id, c.name
               ORDER BY total_revenue DESC";

$stmt2 = $mysqli->prepare($cashierSql);
$stmt2->bind_param('ss', $date_from, $date_to);
$stmt2->execute();
$res2 = $stmt2->get_result();
$cashiers = [];
while ($r = $res2->fetch_assoc()) {
  $r['vouchers_generated'] = intval($r['vouchers_generated']);
  $r['total_revenue'] = $r['total_revenue'] ? (float)$r['total_revenue'] : 0.0;
  $r['days_worked'] = intval($r['days_worked']);
  $cashiers[] = $r;
}

echo json_encode([
  'waiters' => $waiters,
  'cashiers' => $cashiers,
  'date_from' => $date_from,
  'date_to' => $date_to
]);
