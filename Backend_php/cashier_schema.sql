-- Cashier role schema extension

-- 1) Cashiers table
CREATE TABLE IF NOT EXISTS cashiers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed one cashier
INSERT INTO cashiers (username, password_hash, name) VALUES
  ('charlie', SHA2('cashier123', 256), 'Charlie')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 2) Vouchers (a voucher/receipt can be created per order or as a split of an order)
CREATE TABLE IF NOT EXISTS vouchers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  table_id INT NOT NULL,
  waiter_id INT NULL,
  cashier_id INT NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
  tax_rate DECIMAL(5,2) NOT NULL DEFAULT 0,          -- percent
  tax_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  service_rate DECIMAL(5,2) NOT NULL DEFAULT 0,      -- percent
  service_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  split_group_id VARCHAR(36) NULL,                    -- to associate multiple vouchers for the same split group
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_voucher_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3) Voucher items: snapshot of billed items and unit prices at the time of billing
CREATE TABLE IF NOT EXISTS voucher_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  voucher_id INT NOT NULL,
  item_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  quantity INT NOT NULL,
  note VARCHAR(255) NULL,
  line_total DECIMAL(10,2) NOT NULL,
  source_order_item_id INT NULL,
  CONSTRAINT fk_vitem_voucher FOREIGN KEY (voucher_id) REFERENCES vouchers(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4) Payments table
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  voucher_id INT NOT NULL,
  method ENUM('cash','card','digital') NOT NULL,
  amount_due DECIMAL(10,2) NOT NULL,
  amount_received DECIMAL(10,2) NOT NULL,
  change_given DECIMAL(10,2) NOT NULL DEFAULT 0,
  details JSON NULL,
  paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  cashier_id INT NOT NULL,
  CONSTRAINT fk_payment_voucher FOREIGN KEY (voucher_id) REFERENCES vouchers(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Helper index for performance view
CREATE INDEX IF NOT EXISTS idx_payments_cashier ON payments (cashier_id, paid_at);

-- 5) Extend orders status to include 'paid'
ALTER TABLE orders MODIFY COLUMN status ENUM('pending','sent','preparing','ready','served','completed','cancelled','paid') NOT NULL DEFAULT 'pending';
