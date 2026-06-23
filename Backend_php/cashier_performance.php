<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
  http_response_code(405);
  header('Allow: GET, OPTIONS');
  echo json_encode(['success' => false, 'message' => 'Method not allowed']);
  exit;
}
$cashier_id = isset($_GET['cashier_id']) ? intval($_GET['cashier_id']) : 0; // optional filter

// Summary per cashier
$summarySql = "SELECT c.id as cashier_id, c.name as cashier_name, COUNT(v.id) as total_vouchers
               FROM cashiers c
               LEFT JOIN vouchers v ON v.cashier_id = c.id
               GROUP BY c.id, c.name
               ORDER BY total_vouchers DESC";
$sumRes = $mysqli->query($summarySql);
$summary = [];
while ($r = $sumRes->fetch_assoc()) { $summary[] = $r; }

$vouchers = [];
if ($cashier_id > 0) {
  $vstmt = $mysqli->prepare("SELECT v.id as voucher_id, v.order_id, v.table_id, v.waiter_id, v.total, v.created_at FROM vouchers v WHERE v.cashier_id = ? ORDER BY v.created_at DESC");
  $vstmt->bind_param('i', $cashier_id);
  $vstmt->execute();
  $vres = $vstmt->get_result();
  while ($vr = $vres->fetch_assoc()) { $vr['total'] = (float)$vr['total']; $vouchers[] = $vr; }
}

echo json_encode(['summary' => $summary, 'vouchers' => $vouchers]);
