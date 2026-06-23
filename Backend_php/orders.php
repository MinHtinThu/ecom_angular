<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
  $order_id = isset($_GET['order_id']) ? intval($_GET['order_id']) : 0;
  $table_id = isset($_GET['table_id']) ? intval($_GET['table_id']) : 0;
  
  if ($order_id > 0) {
    // Fetch specific order by order_id
    $sql = "SELECT o.id, o.table_id, o.waiter_id, o.status, o.total, o.created_at FROM orders o WHERE o.id = ?";
    $stmt = $mysqli->prepare($sql);
    $stmt->bind_param('i', $order_id);
  } elseif ($table_id > 0) {
    // Fetch latest order for table_id
    $sql = "SELECT o.id, o.table_id, o.waiter_id, o.status, o.total, o.created_at FROM orders o WHERE o.table_id = ? ORDER BY o.id DESC LIMIT 1";
    $stmt = $mysqli->prepare($sql);
    $stmt->bind_param('i', $table_id);
  } else {
    echo json_encode(['message' => 'order_id or table_id required']); 
    exit;
  }

  $stmt->execute();
  $result = $stmt->get_result();
  $order = $result->fetch_assoc();
  if (!$order) { echo json_encode(['message' => 'No order found']); exit; }

  $itemsSql = "SELECT oi.id, oi.item_id, mi.name, mi.price, oi.quantity, oi.note, (mi.price * oi.quantity) as line_total FROM order_items oi JOIN menu_items mi ON oi.item_id = mi.id WHERE oi.order_id = ?";
  $stmt2 = $mysqli->prepare($itemsSql);
  $stmt2->bind_param('i', $order['id']);
  $stmt2->execute();
  $items = [];
  $res2 = $stmt2->get_result();
  while ($row = $res2->fetch_assoc()) { $row['price'] = (float)$row['price']; $row['line_total'] = (float)$row['line_total']; $items[] = $row; }
  $order['total'] = (float)$order['total'];
  $order['items'] = $items;
  echo json_encode($order);
  exit;
}

if ($method === 'POST') {
  $input = json_decode(file_get_contents('php://input'), true);
  if (!$input || !isset($input['action'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid payload']);
    exit;
  }
  $action = $input['action'];

  if ($action === 'create') {
    if (!isset($input['table_id']) || !isset($input['items']) || !is_array($input['items'])) {
      http_response_code(400);
      echo json_encode(['success' => false, 'message' => 'Invalid payload']);
      exit;
    }
    $table_id = intval($input['table_id']);
    $waiter_id = isset($input['waiter_id']) ? intval($input['waiter_id']) : null;
    $items = $input['items'];

    $mysqli->begin_transaction();
    try {
      $insertOrder = $mysqli->prepare("INSERT INTO orders (table_id, waiter_id, status, total) VALUES (?, ?, 'pending', 0)");
      $insertOrder->bind_param('ii', $table_id, $waiter_id);
      $insertOrder->execute();
      $order_id = $mysqli->insert_id;

      $total = 0;
      $getPrice = $mysqli->prepare("SELECT price FROM menu_items WHERE id = ?");
      $insertItem = $mysqli->prepare("INSERT INTO order_items (order_id, item_id, quantity, note) VALUES (?, ?, ?, ?)");

      foreach ($items as $it) {
        if (!isset($it['item_id']) || !isset($it['quantity'])) { throw new Exception('Invalid item'); }
        $item_id = intval($it['item_id']);
        $qty = max(1, intval($it['quantity']));
        $note = isset($it['note']) ? $it['note'] : null;

        $getPrice->bind_param('i', $item_id);
        $getPrice->execute();
        $priceRes = $getPrice->get_result()->fetch_assoc();
        if (!$priceRes) { throw new Exception('Invalid item'); }
        $line = floatval($priceRes['price']) * $qty;
        $total += $line;

        $insertItem->bind_param('iiis', $order_id, $item_id, $qty, $note);
        $insertItem->execute();
      }

      $upd = $mysqli->prepare("UPDATE orders SET total = ? WHERE id = ?");
      $upd->bind_param('di', $total, $order_id);
      $upd->execute();

      $mysqli->commit();

      echo json_encode(['success' => true, 'order_id' => $order_id]);
    } catch (Exception $e) {
      $mysqli->rollback();
      http_response_code(400);
      echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
    exit;
  }

  if ($action === 'status') {
    if (!isset($input['order_id']) || !isset($input['status'])) { http_response_code(400); echo json_encode(['success' => false, 'message' => 'order_id and status required']); exit; }
    $order_id = intval($input['order_id']);
    $status = $input['status'];
    $allowed = ['pending','sent','preparing','ready','served','completed','cancelled'];
    if (!in_array($status, $allowed, true)) { http_response_code(400); echo json_encode(['success' => false, 'message' => 'Invalid status']); exit; }
    $stmt = $mysqli->prepare("UPDATE orders SET status = ? WHERE id = ?");
    $stmt->bind_param('si', $status, $order_id);
    $stmt->execute();
    if ($stmt->affected_rows > 0) { echo json_encode(['success' => true]); } else { http_response_code(404); echo json_encode(['success' => false, 'message' => 'Order not found']); }
    exit;
  }

  http_response_code(400);
  echo json_encode(['success' => false, 'message' => 'Unknown action']);
  exit;
}

http_response_code(405);
header('Allow: GET, POST, OPTIONS');
echo json_encode(['success' => false, 'message' => 'Method not allowed']);
