-- Admin role schema extension

-- 1) Admins table
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NULL,
  role ENUM('super_admin','admin','manager') NOT NULL DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed one super admin
INSERT INTO admins (username, password_hash, name, email, role) VALUES
  ('admin', SHA2('admin123', 256), 'System Admin', 'admin@restaurant.com', 'super_admin')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 2) Extend waiters table with additional fields for employee management
ALTER TABLE waiters 
ADD COLUMN IF NOT EXISTS email VARCHAR(100) NULL AFTER name,
ADD COLUMN IF NOT EXISTS phone VARCHAR(20) NULL AFTER email,
ADD COLUMN IF NOT EXISTS status ENUM('active','inactive','suspended') NOT NULL DEFAULT 'active' AFTER phone,
ADD COLUMN IF NOT EXISTS working_hours VARCHAR(100) NULL AFTER status,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER working_hours;

-- 3) Extend cashiers table with additional fields
ALTER TABLE cashiers 
ADD COLUMN IF NOT EXISTS email VARCHAR(100) NULL AFTER name,
ADD COLUMN IF NOT EXISTS phone VARCHAR(20) NULL AFTER email,
ADD COLUMN IF NOT EXISTS status ENUM('active','inactive','suspended') NOT NULL DEFAULT 'active' AFTER phone,
ADD COLUMN IF NOT EXISTS working_hours VARCHAR(100) NULL AFTER status,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER working_hours;

-- 4) System settings table
CREATE TABLE IF NOT EXISTS system_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(100) UNIQUE NOT NULL,
  setting_value TEXT NOT NULL,
  description VARCHAR(255) NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Default system settings
INSERT INTO system_settings (setting_key, setting_value, description) VALUES
  ('service_charge_rate', '10', 'Service charge percentage'),
  ('tax_rate', '5', 'Tax percentage'),
  ('min_order_amount', '5.00', 'Minimum order amount'),
  ('currency', 'USD', 'Currency code'),
  ('business_name', 'RestoPro', 'Business name'),
  ('business_email', 'info@restopro.com', 'Business email'),
  ('business_phone', '+1-555-0100', 'Business phone')
ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value);

-- 5) Menu items - add promotions and active status
ALTER TABLE menu_items 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE AFTER description,
ADD COLUMN IF NOT EXISTS discount_percent DECIMAL(5,2) DEFAULT 0 AFTER is_active,
ADD COLUMN IF NOT EXISTS image_url VARCHAR(255) NULL AFTER discount_percent,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER image_url;

-- 6) Table reservations
CREATE TABLE IF NOT EXISTS reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  table_id INT NOT NULL,
  customer_name VARCHAR(100) NOT NULL,
  customer_phone VARCHAR(20) NULL,
  party_size INT NOT NULL DEFAULT 1,
  reservation_date DATE NOT NULL,
  reservation_time TIME NOT NULL,
  status ENUM('pending','confirmed','seated','completed','cancelled') NOT NULL DEFAULT 'pending',
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reservation_table FOREIGN KEY (table_id) REFERENCES restaurant_tables(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7) Activity logs for audit trail
CREATE TABLE IF NOT EXISTS activity_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_type ENUM('admin','waiter','cashier') NOT NULL,
  user_id INT NOT NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50) NULL,
  entity_id INT NULL,
  details TEXT NULL,
  ip_address VARCHAR(45) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user (user_type, user_id),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8) Promotions table
CREATE TABLE IF NOT EXISTS promotions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT NULL,
  discount_type ENUM('percentage','fixed') NOT NULL DEFAULT 'percentage',
  discount_value DECIMAL(10,2) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 9) Promotion items mapping
CREATE TABLE IF NOT EXISTS promotion_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  promotion_id INT NOT NULL,
  item_id INT NOT NULL,
  CONSTRAINT fk_promo_promotion FOREIGN KEY (promotion_id) REFERENCES promotions(id) ON DELETE CASCADE,
  CONSTRAINT fk_promo_item FOREIGN KEY (item_id) REFERENCES menu_items(id) ON DELETE CASCADE,
  UNIQUE KEY unique_promo_item (promotion_id, item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status, created_at);
CREATE INDEX IF NOT EXISTS idx_orders_waiter ON orders (waiter_id, created_at);
CREATE INDEX IF NOT EXISTS idx_vouchers_created ON vouchers (created_at);
CREATE INDEX IF NOT EXISTS idx_payments_created ON payments (paid_at);
