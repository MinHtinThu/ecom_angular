<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
  $mode = isset($_GET['mode']) ? $_GET['mode'] : 'all'; // 'all' | 'assigned'
  $waiter_id = isset($_GET['waiter_id']) ? intval($_GET['waiter_id']) : null;

  if ($mode === 'assigned' && $waiter_id) {
    $stmt = $mysqli->prepare("SELECT t.id, t.name, t.status, t.assigned_to, t.assignment_count, COALESCE(w.name, w.username) as assigned_waiter_name FROM restaurant_tables t LEFT JOIN waiters w ON t.assigned_to = w.id WHERE t.assigned_to = ? ORDER BY t.id");
    $stmt->bind_param('i', $waiter_id);
    $stmt->execute();
    $res = $stmt->get_result();
  } else {
    $res = $mysqli->query("SELECT t.id, t.name, t.status, t.assigned_to, t.assignment_count, COALESCE(w.name, w.username) as assigned_waiter_name FROM restaurant_tables t LEFT JOIN waiters w ON t.assigned_to = w.id ORDER BY t.id");
  }

  $rows = [];
  if ($res) { while ($r = $res->fetch_assoc()) { $rows[] = $r; } }
  echo json_encode($rows);
  exit;
}

if ($method === 'POST') {
  $input = json_decode(file_get_contents('php://input'), true);
  if (!$input || !isset($input['action'])) { http_response_code(400); echo json_encode(['success' => false, 'message' => 'Invalid payload']); exit; }
  $action = $input['action'];

  if ($action === 'assign') {
    if (!isset($input['table_id']) || !isset($input['waiter_id'])) { http_response_code(400); echo json_encode(['success' => false, 'message' => 'table_id and waiter_id required']); exit; }
    $table_id = intval($input['table_id']);
    $waiter_id = intval($input['waiter_id']);

    // increment assignment_count and set assigned_to
    $stmt = $mysqli->prepare("UPDATE restaurant_tables SET assigned_to = ?, assignment_count = assignment_count + 1 WHERE id = ?");
    $stmt->bind_param('ii', $waiter_id, $table_id);
    $stmt->execute();
    if ($stmt->affected_rows > 0) { echo json_encode(['success' => true]); } else { http_response_code(404); echo json_encode(['success' => false, 'message' => 'Table not found']); }
    exit;
  }

  if ($action === 'unassign') {
    if (!isset($input['table_id']) || !isset($input['waiter_id'])) { http_response_code(400); echo json_encode(['success' => false, 'message' => 'table_id and waiter_id required']); exit; }
    $table_id = intval($input['table_id']);
    $waiter_id = intval($input['waiter_id']);
    $stmt = $mysqli->prepare("UPDATE restaurant_tables SET assigned_to = NULL WHERE id = ? AND assigned_to = ?");
    $stmt->bind_param('ii', $table_id, $waiter_id);
    $stmt->execute();
    if ($stmt->affected_rows > 0) { echo json_encode(['success' => true]); } else { http_response_code(409); echo json_encode(['success' => false, 'message' => 'Not assigned to this waiter']); }
    exit;
  }

  http_response_code(400);
  echo json_encode(['success' => false, 'message' => 'Unknown action']);
  exit;
}

http_response_code(405);
header('Allow: GET, POST, OPTIONS');
echo json_encode(['success' => false, 'message' => 'Method not allowed']);
