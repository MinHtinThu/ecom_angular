<?php
require_once __DIR__ . '/config.php';

$categories = [];
$items = [];

$catSql = "SELECT id, name FROM categories ORDER BY name";
$res = $mysqli->query($catSql);
if ($res) {
  while ($row = $res->fetch_assoc()) { $categories[] = $row; }
}

$itemSql = "SELECT id, category_id, name, price, description FROM menu_items ORDER BY name";
$res2 = $mysqli->query($itemSql);
if ($res2) {
  while ($row = $res2->fetch_assoc()) {
    $row['price'] = (float)$row['price'];
    $items[] = $row;
  }
}

echo json_encode(['categories' => $categories, 'items' => $items]);
?>
