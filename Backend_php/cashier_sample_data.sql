-- Sample data for Cashier role (robust version)
-- Seeds cashiers and ensures at least one completed order exists to build a voucher and payment.
-- Assumes schema.sql and cashier_schema.sql have been applied.

START TRANSACTION;

-- 1) Additional cashiers
INSERT INTO cashiers (username, password_hash, name) VALUES
  ('daisy', SHA2('cashier456', 256), 'Daisy'),
  ('edgar', SHA2('paypoint!', 256), 'Edgar'),
  ('fiona', SHA2('pos_terminal', 256), 'Fiona')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Prefer Charlie as acting cashier (from cashier_schema.sql seed)
SET @cashier_id := COALESCE((SELECT id FROM cashiers WHERE username = 'charlie' LIMIT 1), (SELECT id FROM cashiers ORDER BY id LIMIT 1));

-- 2) Try to pick an existing SERVED/COMPLETED order
SET @order_id := (
  SELECT o.id FROM orders o
  WHERE o.status IN ('served','completed')
  ORDER BY o.created_at DESC LIMIT 1
);

-- 2a) If none exists, create a simple completed order with a few items
-- Create order only when @order_id is NULL
INSERT INTO orders (table_id, waiter_id, status, total)
SELECT (SELECT id FROM restaurant_tables ORDER BY id LIMIT 1), NULL, 'completed', 0
WHERE @order_id IS NULL;

-- Capture newly created order id (0 if no insert happened)
SET @new_order_id := LAST_INSERT_ID();

-- Choose the order to use
SET @chosen_order_id := IFNULL(@order_id, @new_order_id);

-- Insert a few items only if we just created an order
INSERT INTO order_items (order_id, item_id, quantity, note)
SELECT @chosen_order_id, mi.id, 1, NULL
FROM menu_items mi
WHERE @order_id IS NULL
ORDER BY mi.id
LIMIT 3;

-- Update total for the newly created order
UPDATE orders o
JOIN (
  SELECT oi.order_id, SUM(mi.price * oi.quantity) AS tot
  FROM order_items oi JOIN menu_items mi ON mi.id = oi.item_id
  WHERE oi.order_id = @chosen_order_id
) t ON t.order_id = o.id
SET o.total = t.tot
WHERE @order_id IS NULL AND o.id = @chosen_order_id;

-- 3) Compute voucher amounts for the chosen order
SET @table_id := (SELECT table_id FROM orders WHERE id = @chosen_order_id);
SET @waiter_id := (SELECT waiter_id FROM orders WHERE id = @chosen_order_id);

SET @subtotal := (
  SELECT COALESCE(SUM(mi.price * oi.quantity),0)
  FROM order_items oi JOIN menu_items mi ON mi.id = oi.item_id
  WHERE oi.order_id = @chosen_order_id
);
SET @tax_rate := 5.00;      -- 5%
SET @service_rate := 5.00;  -- 5%
SET @tax_amount := ROUND(@subtotal * (@tax_rate/100), 2);
SET @service_amount := ROUND(@subtotal * (@service_rate/100), 2);
SET @total := ROUND(@subtotal + @tax_amount + @service_amount, 2);

-- 4) Create voucher snapshot
INSERT INTO vouchers (
  order_id, table_id, waiter_id, cashier_id, subtotal, tax_rate, tax_amount, service_rate, service_amount, total, split_group_id
)
SELECT @chosen_order_id, @table_id, @waiter_id, @cashier_id, @subtotal, @tax_rate, @tax_amount, @service_rate, @service_amount, @total, NULL
WHERE @chosen_order_id IS NOT NULL;

SET @voucher_id := LAST_INSERT_ID();

-- Snapshot voucher items
INSERT INTO voucher_items (voucher_id, item_id, name, price, quantity, note, line_total, source_order_item_id)
SELECT @voucher_id, oi.item_id, mi.name, mi.price, oi.quantity, oi.note,
       ROUND(mi.price * oi.quantity, 2), oi.id
FROM order_items oi JOIN menu_items mi ON mi.id = oi.item_id
WHERE oi.order_id = @chosen_order_id AND @voucher_id > 0;

-- 5) Record a sample payment (assumes full payment)
INSERT INTO payments (voucher_id, method, amount_due, amount_received, change_given, details, cashier_id)
SELECT @voucher_id, 'cash', @total, @total, 0, JSON_OBJECT('ref','sample payment'), @cashier_id
WHERE @voucher_id > 0;

-- Mark the order as paid
UPDATE orders SET status = 'paid' WHERE id = @chosen_order_id AND @voucher_id > 0;


-- 6) Sample unpaid orders for Cashier Orders page (ready/served/completed but not paid)
-- These ensure cashier_ready.php returns rows immediately after seeding.
-- Creates up to two orders if there are currently none with status in ('ready','served','completed') and not 'paid'.

-- Check if we already have any unpaid orders in those statuses
SET @has_unpaid_ready := (
  SELECT COUNT(*) FROM orders WHERE status IN ('ready','served','completed') AND status <> 'paid'
);

-- READY order
INSERT INTO orders (table_id, waiter_id, status, total)
SELECT 
  (SELECT id FROM restaurant_tables ORDER BY id LIMIT 1),
  (SELECT id FROM waiters ORDER BY id LIMIT 1),
  'ready',
  0
WHERE @has_unpaid_ready = 0;

SET @ready_order_id := LAST_INSERT_ID();

-- Add a couple of items to READY order
INSERT INTO order_items (order_id, item_id, quantity, note)
SELECT @ready_order_id, mi.id, 1, NULL
FROM menu_items mi
WHERE @ready_order_id > 0
ORDER BY mi.id
LIMIT 2;

-- Update total for READY order
UPDATE orders o
JOIN (
  SELECT oi.order_id, SUM(mi.price * oi.quantity) AS tot
  FROM order_items oi JOIN menu_items mi ON mi.id = oi.item_id
  WHERE oi.order_id = @ready_order_id
) t ON t.order_id = o.id
SET o.total = t.tot
WHERE @ready_order_id > 0 AND o.id = @ready_order_id;

-- SERVED order
INSERT INTO orders (table_id, waiter_id, status, total)
SELECT 
  (SELECT id FROM restaurant_tables ORDER BY id LIMIT 1 OFFSET 1),
  (SELECT id FROM waiters ORDER BY id LIMIT 1 OFFSET 1),
  'served',
  0
WHERE @has_unpaid_ready = 0;

SET @served_order_id := LAST_INSERT_ID();

-- Fallbacks for environments where OFFSET is not supported
SET @table_fallback := (SELECT id FROM restaurant_tables ORDER BY id LIMIT 1 OFFSET 1);
SET @waiter_fallback := (SELECT id FROM waiters ORDER BY id LIMIT 1 OFFSET 1);
UPDATE orders SET table_id = COALESCE(@table_fallback, table_id), waiter_id = COALESCE(@waiter_fallback, waiter_id)
WHERE id = @served_order_id AND @served_order_id > 0;

-- Add items to SERVED order
INSERT INTO order_items (order_id, item_id, quantity, note)
SELECT @served_order_id, mi.id, 2, NULL
FROM menu_items mi
WHERE @served_order_id > 0
ORDER BY mi.id DESC
LIMIT 2;

-- Update total for SERVED order
UPDATE orders o
JOIN (
  SELECT oi.order_id, SUM(mi.price * oi.quantity) AS tot
  FROM order_items oi JOIN menu_items mi ON mi.id = oi.item_id
  WHERE oi.order_id = @served_order_id
) t ON t.order_id = o.id
SET o.total = t.tot
WHERE @served_order_id > 0 AND o.id = @served_order_id;

COMMIT;
