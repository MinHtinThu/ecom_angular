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

if ($action === 'generate') {
  // Payload: order_id, cashier_id, tax_rate, service_rate, items (optional subset for split)
  if (!isset($input['order_id']) || !isset($input['cashier_id'])) { http_response_code(400); echo json_encode(['success'=>false,'message'=>'order_id and cashier_id required']); exit; }
  $order_id = intval($input['order_id']);
  $cashier_id = intval($input['cashier_id']);
  $tax_rate = isset($input['tax_rate']) ? floatval($input['tax_rate']) : 0.0;
  $service_rate = isset($input['service_rate']) ? floatval($input['service_rate']) : 0.0;
  $subset_items = isset($input['items']) && is_array($input['items']) ? $input['items'] : null; // [{order_item_id, quantity}]
  $split_group_id = isset($input['split_group_id']) ? $input['split_group_id'] : null;

  // Load order
  $ordStmt = $mysqli->prepare("SELECT id, table_id, waiter_id, total FROM orders WHERE id = ? LIMIT 1");
  $ordStmt->bind_param('i', $order_id);
  $ordStmt->execute();
  $order = $ordStmt->get_result()->fetch_assoc();
  if (!$order) { http_response_code(404); echo json_encode(['success'=>false,'message'=>'Order not found']); exit; }

  // Fetch order items
  $itStmt = $mysqli->prepare("SELECT oi.id, oi.item_id, mi.name, mi.price, oi.quantity, oi.note FROM order_items oi JOIN menu_items mi ON mi.id = oi.item_id WHERE oi.order_id = ?");
  $itStmt->bind_param('i', $order_id);
  $itStmt->execute();
  $res = $itStmt->get_result();
  $orderItems = [];
  while ($r = $res->fetch_assoc()) { $r['price'] = (float)$r['price']; $orderItems[] = $r; }

  // If subset provided (split bill), map desired quantities
  $useItems = [];
  if ($subset_items) {
    $map = [];
    foreach ($subset_items as $si) { $map[intval($si['order_item_id'])] = max(1, intval($si['quantity'])); }
    foreach ($orderItems as $oi) {
      $takeQty = $map[$oi['id']] ?? 0;
      if ($takeQty > 0) {
        $copy = $oi; $copy['quantity'] = min($takeQty, intval($oi['quantity']));
        $useItems[] = $copy;
      }
    }
  } else {
    $useItems = $orderItems;
  }

  $subtotal = 0.0;
  foreach ($useItems as $u) { $subtotal += floatval($u['price']) * intval($u['quantity']); }
  $tax_amount = round($subtotal * ($tax_rate/100), 2);
  $service_amount = round($subtotal * ($service_rate/100), 2);
  $total = round($subtotal + $tax_amount + $service_amount, 2);

  $mysqli->begin_transaction();
  try {
    $insV = $mysqli->prepare("INSERT INTO vouchers (order_id, table_id, waiter_id, cashier_id, subtotal, tax_rate, tax_amount, service_rate, service_amount, total, split_group_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    $table_id = intval($order['table_id']);
    $waiter_id = $order['waiter_id'] ? intval($order['waiter_id']) : null;
    $insV->bind_param('iiiiiddddis', $order_id, $table_id, $waiter_id, $cashier_id, $subtotal, $tax_rate, $tax_amount, $service_rate, $service_amount, $total, $split_group_id);
    $insV->execute();
    $voucher_id = $mysqli->insert_id;

    $insVI = $mysqli->prepare("INSERT INTO voucher_items (voucher_id, item_id, name, price, quantity, note, line_total, source_order_item_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    foreach ($useItems as $u) {
      $line_total = round(floatval($u['price']) * intval($u['quantity']), 2);
      $note = isset($u['note']) ? $u['note'] : null;
      $insVI->bind_param('iisdiisi', $voucher_id, $u['item_id'], $u['name'], $u['price'], $u['quantity'], $note, $line_total, $u['id']);
      $insVI->execute();
    }

    $mysqli->commit();
    echo json_encode(['success'=>true, 'voucher_id'=>$voucher_id, 'total'=>$total]);
  } catch (Exception $e) {
    $mysqli->rollback();
    http_response_code(400);
    echo json_encode(['success'=>false,'message'=>$e->getMessage()]);
  }
  exit;
}

http_response_code(400);
echo json_encode(['success'=>false,'message'=>'Unknown action']);
