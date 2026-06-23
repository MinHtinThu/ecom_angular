<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
  // Get all system settings
  $sql = "SELECT setting_key, setting_value, description, updated_at FROM system_settings ORDER BY setting_key";
  $res = $mysqli->query($sql);
  $settings = [];
  while ($r = $res->fetch_assoc()) { $settings[] = $r; }
  
  echo json_encode($settings);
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
  
  if ($action === 'update') {
    if (!isset($input['setting_key']) || !isset($input['setting_value'])) {
      http_response_code(400);
      echo json_encode(['success' => false, 'message' => 'setting_key and setting_value required']);
      exit;
    }
    
    $key = $input['setting_key'];
    $value = $input['setting_value'];
    
    $stmt = $mysqli->prepare("UPDATE system_settings SET setting_value = ? WHERE setting_key = ?");
    $stmt->bind_param('ss', $value, $key);
    $stmt->execute();
    
    if ($stmt->affected_rows > 0 || $stmt->errno === 0) {
      echo json_encode(['success' => true]);
    } else {
      http_response_code(404);
      echo json_encode(['success' => false, 'message' => 'Setting not found']);
    }
    exit;
  }
  
  if ($action === 'add') {
    $required = ['setting_key', 'setting_value'];
    foreach ($required as $k) {
      if (!isset($input[$k])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => "$k required"]);
        exit;
      }
    }
    
    $key = $input['setting_key'];
    $value = $input['setting_value'];
    $description = isset($input['description']) ? $input['description'] : null;
    
    $stmt = $mysqli->prepare("INSERT INTO system_settings (setting_key, setting_value, description) VALUES (?, ?, ?)");
    $stmt->bind_param('sss', $key, $value, $description);
    
    if ($stmt->execute()) {
      echo json_encode(['success' => true, 'id' => $mysqli->insert_id]);
    } else {
      http_response_code(500);
      echo json_encode(['success' => false, 'message' => 'Failed to add setting']);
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
