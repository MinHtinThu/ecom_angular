<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
  // Get all menu items with categories
  $categories = [];
  $catSql = "SELECT id, name FROM categories ORDER BY name";
  $res = $mysqli->query($catSql);
  while ($row = $res->fetch_assoc()) {
    $row['id'] = intval($row['id']);
    $categories[] = $row;
  }
  
  $items = [];
  $itemSql = "SELECT id, category_id, name, price, description, is_active, discount_percent, image_url, created_at FROM menu_items ORDER BY name";
  $res2 = $mysqli->query($itemSql);
  while ($row = $res2->fetch_assoc()) {
    $row['id'] = intval($row['id']);
    $row['category_id'] = intval($row['category_id']);
    $row['price'] = floatval($row['price']);
    $row['discount_percent'] = floatval($row['discount_percent']);
    $row['is_active'] = (bool)$row['is_active'];
    $items[] = $row;
  }
  
  echo json_encode(['categories' => $categories, 'items' => $items], JSON_NUMERIC_CHECK);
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
  
  if ($action === 'add_item') {
    $required = ['category_id', 'name', 'price'];
    foreach ($required as $k) {
      if (!isset($input[$k])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => "$k is required"]);
        exit;
      }
    }
    
    $category_id = intval($input['category_id']);
    $name = trim($input['name']);
    $price = floatval($input['price']);
    $description = isset($input['description']) ? trim($input['description']) : null;
    $is_active = isset($input['is_active']) ? (bool)$input['is_active'] : true;
    $discount_percent = isset($input['discount_percent']) ? floatval($input['discount_percent']) : 0;
    $image_url = isset($input['image_url']) ? trim($input['image_url']) : null;
    
    $stmt = $mysqli->prepare("INSERT INTO menu_items (category_id, name, price, description, is_active, discount_percent, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param('isdsids', $category_id, $name, $price, $description, $is_active, $discount_percent, $image_url);
    
    if ($stmt->execute()) {
      echo json_encode(['success' => true, 'id' => $mysqli->insert_id]);
    } else {
      http_response_code(500);
      echo json_encode(['success' => false, 'message' => 'Failed to add item']);
    }
    exit;
  }
  
  if ($action === 'update_item') {
    if (!isset($input['id'])) {
      http_response_code(400);
      echo json_encode(['success' => false, 'message' => 'id required']);
      exit;
    }
    
    $id = intval($input['id']);
    $updates = [];
    $types = '';
    $params = [];
    
    if (isset($input['category_id'])) { $updates[] = 'category_id = ?'; $types .= 'i'; $params[] = intval($input['category_id']); }
    if (isset($input['name'])) { $updates[] = 'name = ?'; $types .= 's'; $params[] = trim($input['name']); }
    if (isset($input['price'])) { $updates[] = 'price = ?'; $types .= 'd'; $params[] = floatval($input['price']); }
    if (isset($input['description'])) { $updates[] = 'description = ?'; $types .= 's'; $params[] = trim($input['description']); }
    if (isset($input['is_active'])) { $updates[] = 'is_active = ?'; $types .= 'i'; $params[] = (bool)$input['is_active']; }
    if (isset($input['discount_percent'])) { $updates[] = 'discount_percent = ?'; $types .= 'd'; $params[] = floatval($input['discount_percent']); }
    if (isset($input['image_url'])) { $updates[] = 'image_url = ?'; $types .= 's'; $params[] = trim($input['image_url']); }
    
    if (empty($updates)) {
      http_response_code(400);
      echo json_encode(['success' => false, 'message' => 'No fields to update']);
      exit;
    }
    
    $sql = "UPDATE menu_items SET " . implode(', ', $updates) . " WHERE id = ?";
    $types .= 'i';
    $params[] = $id;
    
    $stmt = $mysqli->prepare($sql);
    $stmt->bind_param($types, ...$params);
    $stmt->execute();
    
    if ($stmt->affected_rows > 0 || $stmt->errno === 0) {
      echo json_encode(['success' => true]);
    } else {
      http_response_code(404);
      echo json_encode(['success' => false, 'message' => 'Item not found']);
    }
    exit;
  }
  
  if ($action === 'delete_item') {
    if (!isset($input['id'])) {
      http_response_code(400);
      echo json_encode(['success' => false, 'message' => 'id required']);
      exit;
    }
    
    $id = intval($input['id']);
    $stmt = $mysqli->prepare("DELETE FROM menu_items WHERE id = ?");
    $stmt->bind_param('i', $id);
    $stmt->execute();
    
    if ($stmt->affected_rows > 0) {
      echo json_encode(['success' => true]);
    } else {
      http_response_code(404);
      echo json_encode(['success' => false, 'message' => 'Item not found']);
    }
    exit;
  }
  
  if ($action === 'add_category') {
    if (!isset($input['name'])) {
      http_response_code(400);
      echo json_encode(['success' => false, 'message' => 'name required']);
      exit;
    }
    
    $name = trim($input['name']);
    $stmt = $mysqli->prepare("INSERT INTO categories (name) VALUES (?)");
    $stmt->bind_param('s', $name);
    
    if ($stmt->execute()) {
      echo json_encode(['success' => true, 'id' => $mysqli->insert_id]);
    } else {
      http_response_code(500);
      echo json_encode(['success' => false, 'message' => 'Failed to add category']);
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
