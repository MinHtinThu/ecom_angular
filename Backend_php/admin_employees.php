<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
  // Get all employees (waiters and cashiers)
  $role = isset($_GET['role']) ? $_GET['role'] : 'all'; // 'waiter', 'cashier', 'all'
  
  $employees = [];
  
  if ($role === 'waiter' || $role === 'all') {
    $sql = "SELECT id, username, name, email, phone, status, working_hours, created_at, 'waiter' as role FROM waiters ORDER BY name";
    $res = $mysqli->query($sql);
    while ($r = $res->fetch_assoc()) { $employees[] = $r; }
  }
  
  if ($role === 'cashier' || $role === 'all') {
    $sql = "SELECT id, username, name, email, phone, status, working_hours, created_at, 'cashier' as role FROM cashiers ORDER BY name";
    $res = $mysqli->query($sql);
    while ($r = $res->fetch_assoc()) { $employees[] = $r; }
  }
  
  echo json_encode($employees);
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
  
  if ($action === 'add') {
    // Add new employee
    $required = ['role', 'username', 'password', 'name'];
    foreach ($required as $k) {
      if (!isset($input[$k]) || trim($input[$k]) === '') {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => "$k is required"]);
        exit;
      }
    }
    
    $role = $input['role']; // 'waiter' or 'cashier'
    $username = trim($input['username']);
    $password = $input['password'];
    $name = trim($input['name']);
    $email = isset($input['email']) ? trim($input['email']) : null;
    $phone = isset($input['phone']) ? trim($input['phone']) : null;
    $working_hours = isset($input['working_hours']) ? trim($input['working_hours']) : null;
    
    $table = $role === 'waiter' ? 'waiters' : 'cashiers';
    
    // Check username unique
    $chk = $mysqli->prepare("SELECT id FROM $table WHERE username = ? LIMIT 1");
    $chk->bind_param('s', $username);
    $chk->execute();
    if ($chk->get_result()->fetch_assoc()) {
      http_response_code(409);
      echo json_encode(['success' => false, 'message' => 'Username already exists']);
      exit;
    }
    
    $stmt = $mysqli->prepare("INSERT INTO $table (username, password_hash, name, email, phone, working_hours, status) VALUES (?, SHA2(?,256), ?, ?, ?, ?, 'active')");
    $stmt->bind_param('ssssss', $username, $password, $name, $email, $phone, $working_hours);
    
    if ($stmt->execute()) {
      echo json_encode(['success' => true, 'id' => $mysqli->insert_id]);
    } else {
      http_response_code(500);
      echo json_encode(['success' => false, 'message' => 'Failed to add employee']);
    }
    exit;
  }
  
  if ($action === 'update') {
    // Update employee
    $required = ['id', 'role'];
    foreach ($required as $k) {
      if (!isset($input[$k])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => "$k is required"]);
        exit;
      }
    }
    
    $id = intval($input['id']);
    $role = $input['role'];
    $table = $role === 'waiter' ? 'waiters' : 'cashiers';
    
    $updates = [];
    $types = '';
    $params = [];
    
    if (isset($input['name'])) { $updates[] = 'name = ?'; $types .= 's'; $params[] = trim($input['name']); }
    if (isset($input['email'])) { $updates[] = 'email = ?'; $types .= 's'; $params[] = trim($input['email']); }
    if (isset($input['phone'])) { $updates[] = 'phone = ?'; $types .= 's'; $params[] = trim($input['phone']); }
    if (isset($input['working_hours'])) { $updates[] = 'working_hours = ?'; $types .= 's'; $params[] = trim($input['working_hours']); }
    if (isset($input['status'])) { $updates[] = 'status = ?'; $types .= 's'; $params[] = $input['status']; }
    if (isset($input['password'])) { $updates[] = 'password_hash = SHA2(?,256)'; $types .= 's'; $params[] = $input['password']; }
    
    if (empty($updates)) {
      http_response_code(400);
      echo json_encode(['success' => false, 'message' => 'No fields to update']);
      exit;
    }
    
    $sql = "UPDATE $table SET " . implode(', ', $updates) . " WHERE id = ?";
    $types .= 'i';
    $params[] = $id;
    
    $stmt = $mysqli->prepare($sql);
    $stmt->bind_param($types, ...$params);
    $stmt->execute();
    
    if ($stmt->affected_rows > 0 || $stmt->errno === 0) {
      echo json_encode(['success' => true]);
    } else {
      http_response_code(404);
      echo json_encode(['success' => false, 'message' => 'Employee not found']);
    }
    exit;
  }
  
  if ($action === 'delete') {
    // Delete employee
    if (!isset($input['id']) || !isset($input['role'])) {
      http_response_code(400);
      echo json_encode(['success' => false, 'message' => 'id and role required']);
      exit;
    }
    
    $id = intval($input['id']);
    $role = $input['role'];
    $table = $role === 'waiter' ? 'waiters' : 'cashiers';
    
    $stmt = $mysqli->prepare("DELETE FROM $table WHERE id = ?");
    $stmt->bind_param('i', $id);
    $stmt->execute();
    
    if ($stmt->affected_rows > 0) {
      echo json_encode(['success' => true]);
    } else {
      http_response_code(404);
      echo json_encode(['success' => false, 'message' => 'Employee not found']);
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
