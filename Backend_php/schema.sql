-- Restaurant schema
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS menu_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  description VARCHAR(255) NULL,
  CONSTRAINT fk_menu_category FOREIGN KEY (category_id) REFERENCES categories(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS restaurant_tables (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  status ENUM('available','occupied','cleaning') NOT NULL DEFAULT 'available',
  assigned_to INT NULL,
  assignment_count INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  table_id INT NOT NULL,
  waiter_id INT NULL,
  status ENUM('pending','sent','preparing','ready','served','completed','cancelled') NOT NULL DEFAULT 'pending',
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_table FOREIGN KEY (table_id) REFERENCES restaurant_tables(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  item_id INT NOT NULL,
  quantity INT NOT NULL,
  note VARCHAR(255) NULL,
  CONSTRAINT fk_orderitem_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_orderitem_item FOREIGN KEY (item_id) REFERENCES menu_items(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS waiters (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed data
INSERT INTO waiters (username, password_hash, name) VALUES
  ('alice', SHA2('password123', 256), 'Alice'),
  ('bob', SHA2('password123', 256), 'Bob');

INSERT INTO categories (name) VALUES
  ('Appetizers'),('Mains'),('Drinks'),('Desserts');

INSERT INTO menu_items (category_id, name, price, description) VALUES
  (1,'Spring Rolls',4.50,'Crispy veggie rolls'),
  (1,'Garlic Bread',3.00,'Toasted, buttery'),
  (2,'Margherita Pizza',9.99,'Classic with basil'),
  (2,'Grilled Chicken',11.50,'With herbs and sides'),
  (3,'Cola',1.99,'Chilled can'),
  (3,'Iced Tea',2.50,'Fresh brewed'),
  (4,'Cheesecake',4.75,'Creamy NY style');

INSERT INTO restaurant_tables (name, status) VALUES
  ('T1','available'),('T2','occupied'),('T3','cleaning'),('T4','available');
