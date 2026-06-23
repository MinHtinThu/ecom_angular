<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
if ($method !== 'POST') {
  http_response_code(405);
  header('Allow: POST, OPTIONS');
  echo json_encode(['success' => false, 'message' => 'Method not allowed']);
  exit;
}
$input = json_decode(file_get_contents('php://input'), true);
if (!$input || !isset($input['action'])) { http_response_code(400); echo json_encode(['success'=>false,'message'=>'Invalid payload']); exit; }
$action = $input['action'];

if ($action === 'pay') {
  // Payload: voucher_id, method, amount_received, cashier_id, optional details
  $required = ['voucher_id','method','amount_received','cashier_id'];
  foreach ($required as $k) { if (!isset($input[$k])) { http_response_code(400); echo json_encode(['success'=>false,'message'=>"$k required"]); exit; } }
  $voucher_id = intval($input['voucher_id']);
  $method = $input['method'];
  $amount_received = floatval($input['amount_received']);
  $cashier_id = intval($input['cashier_id']);
  $details = isset($input['details']) ? json_encode($input['details']) : null;
  $allowed = ['cash','card','digital'];
  if (!in_array($method, $allowed, true)) { http_response_code(400); echo json_encode(['success'=>false,'message'=>'Invalid method']); exit; }

  // Get voucher total and order id
  $vstmt = $mysqli->prepare("SELECT v.total, v.order_id FROM vouchers v WHERE v.id = ? LIMIT 1");
  $vstmt->bind_param('i', $voucher_id);
  $vstmt->execute();
  $row = $vstmt->get_result()->fetch_assoc();
  if (!$row) { http_response_code(404); echo json_encode(['success'=>false,'message'=>'Voucher not found']); exit; }
  $amount_due = floatval($row['total']);
  $order_id = intval($row['order_id']);
  if ($amount_received < $amount_due) { http_response_code(400); echo json_encode(['success'=>false,'message'=>'Insufficient amount received']); exit; }
  $change = round($amount_received - $amount_due, 2);

  $mysqli->begin_transaction();
  try {
    $ins = $mysqli->prepare("INSERT INTO payments (voucher_id, method, amount_due, amount_received, change_given, details, cashier_id) VALUES (?, ?, ?, ?, ?, ?, ?)");
    $ins->bind_param('isddssi', $voucher_id, $method, $amount_due, $amount_received, $change, $details, $cashier_id);
    $ins->execute();

    // Mark order as paid
    $upd = $mysqli->prepare("UPDATE orders SET status = 'paid' WHERE id = ?");
    $upd->bind_param('i', $order_id);
    $upd->execute();

    $mysqli->commit();
    echo json_encode(['success'=>true,'payment_id'=>$mysqli->insert_id,'change'=>$change]);
  } catch (Exception $e) {
    $mysqli->rollback();
    http_response_code(400);
    echo json_encode(['success'=>false,'message'=>$e->getMessage()]);
  }
  exit;
}

http_response_code(400);
echo json_encode(['success'=>false,'message'=>'Unknown action']);
