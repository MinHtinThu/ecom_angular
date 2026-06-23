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
if (!$input || !isset($input['username']) || !isset($input['password'])) {
  http_response_code(400);
  echo json_encode(['success' => false, 'message' => 'Invalid payload']);
  exit;
}
$username = $input['username'];
$password = $input['password'];
$sql = "SELECT id, username, name FROM waiters WHERE username = ? AND password_hash = SHA2(?, 256) LIMIT 1";
$stmt = $mysqli->prepare($sql);
$stmt->bind_param('ss', $username, $password);
$stmt->execute();
$res = $stmt->get_result();
$waiter = $res->fetch_assoc();
if (!$waiter) {
  http_response_code(401);
  echo json_encode(['success' => false, 'message' => 'Invalid credentials']);
  exit;
}

echo json_encode(['success' => true, 'waiter' => $waiter]);
