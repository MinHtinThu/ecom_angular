<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
  http_response_code(405);
  header('Allow: GET, OPTIONS');
  echo json_encode(['success' => false, 'message' => 'Method not allowed']);
  exit;
}

$report_type = isset($_GET['type']) ? $_GET['type'] : 'daily';
$date_from = isset($_GET['date_from']) ? $_GET['date_from'] : date('Y-m-d');
$date_to = isset($_GET['date_to']) ? $_GET['date_to'] : date('Y-m-d');

$data = [];

if ($report_type === 'sales') {
  // Sales report
  $sql = "SELECT DATE(o.created_at) as date,
          COUNT(o.id) as total_orders,
          SUM(o.total) as total_revenue,
          AVG(o.total) as avg_order_value
          FROM orders o
          WHERE DATE(o.created_at) BETWEEN ? AND ?
            AND o.status IN ('completed', 'paid')
          GROUP BY DATE(o.created_at)
          ORDER BY date DESC";
  
  $stmt = $mysqli->prepare($sql);
  $stmt->bind_param('ss', $date_from, $date_to);
  $stmt->execute();
  $res = $stmt->get_result();
  
  while ($r = $res->fetch_assoc()) {
    $r['total_orders'] = intval($r['total_orders']);
    $r['total_revenue'] = (float)$r['total_revenue'];
    $r['avg_order_value'] = (float)$r['avg_order_value'];
    $data[] = $r;
  }
}

if ($report_type === 'popular_items') {
  // Popular menu items
  $sql = "SELECT mi.id, mi.name, mi.category_id, c.name as category_name,
          SUM(oi.quantity) as times_ordered,
          SUM(oi.quantity * mi.price) as revenue
          FROM order_items oi
          JOIN menu_items mi ON mi.id = oi.item_id
          JOIN categories c ON c.id = mi.category_id
          JOIN orders o ON o.id = oi.order_id
          WHERE DATE(o.created_at) BETWEEN ? AND ?
          GROUP BY mi.id, mi.name, mi.category_id, c.name
          ORDER BY times_ordered DESC
          LIMIT 50";
  
  $stmt = $mysqli->prepare($sql);
  $stmt->bind_param('ss', $date_from, $date_to);
  $stmt->execute();
  $res = $stmt->get_result();
  
  while ($r = $res->fetch_assoc()) {
    $r['times_ordered'] = intval($r['times_ordered']);
    $r['revenue'] = (float)$r['revenue'];
    $data[] = $r;
  }
}

if ($report_type === 'peak_times') {
  // Peak order times
  $sql = "SELECT HOUR(o.created_at) as hour,
          COUNT(o.id) as order_count,
          SUM(o.total) as revenue
          FROM orders o
          WHERE DATE(o.created_at) BETWEEN ? AND ?
          GROUP BY HOUR(o.created_at)
          ORDER BY hour";
  
  $stmt = $mysqli->prepare($sql);
  $stmt->bind_param('ss', $date_from, $date_to);
  $stmt->execute();
  $res = $stmt->get_result();
  
  while ($r = $res->fetch_assoc()) {
    $r['hour'] = intval($r['hour']);
    $r['order_count'] = intval($r['order_count']);
    $r['revenue'] = (float)$r['revenue'];
    $data[] = $r;
  }
}

if ($report_type === 'payment_methods') {
  // Payment methods report
  $sql = "SELECT p.method,
          COUNT(p.id) as transaction_count,
          SUM(p.amount_due) as total_amount
          FROM payments p
          WHERE DATE(p.paid_at) BETWEEN ? AND ?
          GROUP BY p.method
          ORDER BY total_amount DESC";
  
  $stmt = $mysqli->prepare($sql);
  $stmt->bind_param('ss', $date_from, $date_to);
  $stmt->execute();
  $res = $stmt->get_result();
  
  while ($r = $res->fetch_assoc()) {
    $r['transaction_count'] = intval($r['transaction_count']);
    $r['total_amount'] = (float)$r['total_amount'];
    $data[] = $r;
  }
}

echo json_encode([
  'type' => $report_type,
  'date_from' => $date_from,
  'date_to' => $date_to,
  'data' => $data
]);
