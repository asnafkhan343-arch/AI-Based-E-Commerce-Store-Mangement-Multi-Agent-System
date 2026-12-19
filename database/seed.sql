-- =====================================================================
-- AI-Based E-Commerce Store Management Multi-Agent System (StorePro AI)
-- Sample Seed Data - MySQL 8.0+
-- Default Admin Login: admin@storepro.ai / Admin@123 (bcrypt hashed)
-- =====================================================================

USE storepro_ai;

-- 1. Seed Default Admin (password: Admin@123, hashed with bcrypt rounds=12)
INSERT IGNORE INTO admins (full_name, email, password_hash, role, is_active) VALUES
('Store Administrator', 'admin@storepro.ai', '$2b$12$pqG3lNuKnzZ4Nj9rgmk0muvbgTM0Y4PT0JYfUhF0V5StTU7MfZMpy', 'admin', 1);

-- 2. Seed Categories
INSERT IGNORE INTO categories (name, description) VALUES
('Electronics', 'Audio devices, wearables, and smart gadgets'),
('Accessories', 'Cables, hubs, stands, and everyday tech add-ons'),
('Footwear', 'Running shoes, sneakers, and casual footwear'),
('Bags', 'Backpacks, laptop sleeves, and travel gear');

-- 3. Seed Sample Products
INSERT IGNORE INTO products (category_id, name, sku, description, price, image_url, status)
SELECT id, 'Wireless Headphones', 'EL-1001',
       'Bluetooth 5.3 over-ear wireless headphones with active noise cancellation and 35-hour battery life.',
       99.00, NULL, 'Active'
FROM categories WHERE name = 'Electronics';

INSERT IGNORE INTO products (category_id, name, sku, description, price, image_url, status)
SELECT id, 'Smart Watch', 'EL-1002',
       'AMOLED fitness smartwatch with heart-rate tracking, GPS, and water resistance.',
       149.00, NULL, 'Active'
FROM categories WHERE name = 'Electronics';

INSERT IGNORE INTO products (category_id, name, sku, description, price, image_url, status)
SELECT id, 'Running Shoes', 'FW-2001',
       'Lightweight breathable running shoes engineered for daily road training.',
       79.00, NULL, 'Active'
FROM categories WHERE name = 'Footwear';

INSERT IGNORE INTO products (category_id, name, sku, description, price, image_url, status)
SELECT id, 'Travel Backpack', 'BG-3001',
       'Water-resistant 28L laptop backpack with padded compartment and USB pass-through.',
       59.00, NULL, 'Active'
FROM categories WHERE name = 'Bags';

INSERT IGNORE INTO products (category_id, name, sku, description, price, image_url, status)
SELECT id, 'USB-C Fast Cable', 'AC-4001',
       'Braided 100W USB-C to USB-C charging cable (2 meters) with durable alloy connectors.',
       15.00, NULL, 'Active'
FROM categories WHERE name = 'Accessories';

INSERT IGNORE INTO products (category_id, name, sku, description, price, image_url, status)
SELECT id, 'Laptop Aluminum Stand', 'AC-4002',
       'Ergonomic foldable aluminum stand compatible with 11 to 17-inch laptops.',
       39.00, NULL, 'Active'
FROM categories WHERE name = 'Accessories';

INSERT IGNORE INTO products (category_id, name, sku, description, price, image_url, status)
SELECT id, 'Wireless Mechanical Keyboard', 'EL-1003',
       'Compact 75% hot-swappable mechanical keyboard with dual Bluetooth/2.4GHz connectivity.',
       89.00, NULL, 'Draft'
FROM categories WHERE name = 'Electronics';

INSERT IGNORE INTO products (category_id, name, sku, description, price, image_url, status)
SELECT id, 'Leather Messenger Bag', 'BG-3002',
       'Minimalist crossbody messenger bag designed for 14-inch notebooks and documents.',
       119.00, NULL, 'Active'
FROM categories WHERE name = 'Bags';

-- 4. Seed Linked Inventory Records (includes Low Stock & Out of Stock examples)
INSERT IGNORE INTO inventory (product_id, stock_quantity, reserved_quantity, min_stock_threshold)
SELECT id, 45, 3, 10 FROM products WHERE sku = 'EL-1001';

INSERT IGNORE INTO inventory (product_id, stock_quantity, reserved_quantity, min_stock_threshold)
SELECT id, 20, 2, 10 FROM products WHERE sku = 'EL-1002';

INSERT IGNORE INTO inventory (product_id, stock_quantity, reserved_quantity, min_stock_threshold)
SELECT id, 6, 1, 10 FROM products WHERE sku = 'FW-2001';

INSERT IGNORE INTO inventory (product_id, stock_quantity, reserved_quantity, min_stock_threshold)
SELECT id, 60, 5, 10 FROM products WHERE sku = 'BG-3001';

INSERT IGNORE INTO inventory (product_id, stock_quantity, reserved_quantity, min_stock_threshold)
SELECT id, 4, 0, 10 FROM products WHERE sku = 'AC-4001';

INSERT IGNORE INTO inventory (product_id, stock_quantity, reserved_quantity, min_stock_threshold)
SELECT id, 18, 0, 8 FROM products WHERE sku = 'AC-4002';

INSERT IGNORE INTO inventory (product_id, stock_quantity, reserved_quantity, min_stock_threshold)
SELECT id, 0, 0, 10 FROM products WHERE sku = 'EL-1003';

INSERT IGNORE INTO inventory (product_id, stock_quantity, reserved_quantity, min_stock_threshold)
SELECT id, 8, 0, 10 FROM products WHERE sku = 'BG-3002';
