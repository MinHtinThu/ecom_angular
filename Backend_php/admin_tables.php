<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
  // Get all tables with real-time status and reservations
  $sql = "SELECT t.id, t.name, t.status, t.assigned_to, t.assignment_count, 
          COALESCE(w.name, w.username) as assigned_waiter_name,
          (SELECT COUNT(*) FROM orders o WHERE o.table_id = t.id AND o.status NOT IN ('completed','cancelled','paid')) as active_orders
          FROM restaurant_tables t 
          LEFT JOIN waiters w ON t.assigned_to = w.id 
          ORDER BY t.id";
  $res = $mysqli->query($sql);
  $tables = [];
  while ($r = $res->fetch_assoc()) {
    $r['active_orders'] = intval($r['active_orders']);
    $tables[] = $r;
  }
  
  // Get today's reservations
  $today = date('Y-m-d');
  $resSql = "SELECT r.id, r.table_id, rt.name as table_name, r.customer_name, r.customer_phone, 
             r.party_size, r.reservation_date, r.reservation_time, r.status, r.notes, r.created_at
             FROM reservations r
             JOIN restaurant_tables rt ON rt.id = r.table_id
             WHERE r.reservation_date >= ?
             ORDER BY r.reservation_date, r.reservation_time";
  $stmt = $mysqli->prepare($resSql);
  $stmt->bind_param('s', $today);
  $stmt->execute();
  $resResult = $stmt->get_result();
  $reservations = [];
  while ($r = $resResult->fetch_assoc()) { $reservations[] = $r; }
  
  echo json_encode(['tables' => $tables, 'reservations' => $reservations]);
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
  
  if ($action === 'update_status') {
    if (!isset($input['table_id']) || !isset($input['status'])) {
      http_response_code(400);
      echo json_encode(['success' => false, 'message' => 'table_id and status required']);
      exit;
    }
    
    $table_id = intval($input['table_id']);
    $status = $input['status'];
    $allowed = ['available', 'occupied', 'cleaning'];
    
    if (!in_array($status, $allowed)) {
      http_response_code(400);
      echo json_encode(['success' => false, 'message' => 'Invalid status']);
      exit;
    }
    
    $stmt = $mysqli->prepare("UPDATE restaurant_tables SET status = ? WHERE id = ?");
    $stmt->bind_param('si', $status, $table_id);
    $stmt->execute();
    
    if ($stmt->affected_rows > 0 || $stmt->errno === 0) {
      echo json_encode(['success' => true]);
    } else {
      http_response_code(404);
      echo json_encode(['success' => false, 'message' => 'Table not found']);
    }
    exit;
  }
  
  if ($action === 'add_table') {
    if (!isset($input['name'])) {
      http_response_code(400);
      echo json_encode(['success' => false, 'message' => 'name required']);
      exit;
    }
    
    $name = trim($input['name']);
    $status = isset($input['status']) ? $input['status'] : 'available';
    
    $stmt = $mysqli->prepare("INSERT INTO restaurant_tables (name, status) VALUES (?, ?)");
    $stmt->bind_param('ss', $name, $status);
    
    if ($stmt->execute()) {
      echo json_encode(['success' => true, 'id' => $mysqli->insert_id]);
    } else {
      http_response_code(500);
      echo json_encode(['success' => false, 'message' => 'Failed to add table']);
    }
    exit;
  }
  
  if ($action === 'add_reservation') {
    $required = ['table_id', 'customer_name', 'party_size', 'reservation_date', 'reservation_time'];
    foreach ($required as $k) {
      if (!isset($input[$k])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => "$k required"]);
        exit;
      }
    }
    
    $table_id = intval($input['table_id']);
    $customer_name = trim($input['customer_name']);
    $customer_phone = isset($input['customer_phone']) ? trim($input['customer_phone']) : null;
    $party_size = intval($input['party_size']);
    $reservation_date = $input['reservation_date'];
    $reservation_time = $input['reservation_time'];
    $notes = isset($input['notes']) ? trim($input['notes']) : null;
    $status = 'pending';
    
    $stmt = $mysqli->prepare("INSERT INTO reservations (table_id, customer_name, customer_phone, party_size, reservation_date, reservation_time, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param('isssisss', $table_id, $customer_name, $customer_phone, $party_size, $reservation_date, $reservation_time, $status, $notes);
    
    if ($stmt->execute()) {
      echo json_encode(['success' => true, 'id' => $mysqli->insert_id]);
    } else {
      http_response_code(500);
      echo json_encode(['success' => false, 'message' => 'Failed to add reservation']);
    }
    exit;
  }
  
  if ($action === 'update_reservation') {
    if (!isset($input['id']) || !isset($input['status'])) {
      http_response_code(400);
      echo json_encode(['success' => false, 'message' => 'id and status required']);
      exit;
    }
    
    $id = intval($input['id']);
    $status = $input['status'];
    
    $stmt = $mysqli->prepare("UPDATE reservations SET status = ? WHERE id = ?");
    $stmt->bind_param('si', $status, $id);
    $stmt->execute();
    
    if ($stmt->affected_rows > 0 || $stmt->errno === 0) {
      echo json_encode(['success' => true]);
    } else {
      http_response_code(404);
      echo json_encode(['success' => false, 'message' => 'Reservation not found']);
    }
    exit;
  }
  
  http_response_code(400);
  echo json_encode(['success' => false, 'message' => 'Unknown action']);
  exit;
}

http_response_code(405);
header('Allow: GET, POST, OPTIONS');
echo json_encode(['success' => false, 'message' => 'Method not allowed']);
