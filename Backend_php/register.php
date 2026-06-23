<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  header('Allow: POST, OPTIONS');
  echo json_encode(['success' => false, 'message' => 'Method not allowed']);
  exit;
}
$input = json_decode(file_get_contents('php://input'), true);
if (!$input || !isset($input['username']) || !isset($input['password']) || !isset($input['name'])) {
  http_response_code(400);
  echo json_encode(['success' => false, 'message' => 'Invalid payload']);
  exit;
}
$username = trim($input['username']);
$password = $input['password'];
$name = trim($input['name']);
if ($username === '' || $password === '' || $name === '') { http_response_code(400); echo json_encode(['success'=>false,'message'=>'All fields required']); exit; }

// Check exists
$chk = $mysqli->prepare('SELECT id FROM waiters WHERE username = ? LIMIT 1');
$chk->bind_param('s', $username);
$chk->execute();
if ($chk->get_result()->fetch_assoc()) { http_response_code(409); echo json_encode(['success'=>false,'message'=>'Username already exists']); exit; }

$stmt = $mysqli->prepare('INSERT INTO waiters (username, password_hash, name) VALUES (?, SHA2(?,256), ?)');
$stmt->bind_param('sss', $username, $password, $name);
if ($stmt->execute()) {
  echo json_encode(['success' => true, 'waiter' => ['id' => $mysqli->insert_id, 'username' => $username, 'name' => $name]]);
} else {
  http_response_code(500);
  echo json_encode(['success' => false, 'message' => 'Failed to register']);
}
