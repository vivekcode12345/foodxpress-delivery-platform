USE food_delivery;

-- Sample Restaurants (idempotent)
INSERT INTO Restaurants (name, location, phone)
SELECT 'Spice Garden', 'Hyderabad', '9000000001'
WHERE NOT EXISTS (
  SELECT 1 FROM Restaurants WHERE name = 'Spice Garden' AND location = 'Hyderabad'
);

INSERT INTO Restaurants (name, location, phone)
SELECT 'Pizza Palace', 'Mumbai', '9000000002'
WHERE NOT EXISTS (
  SELECT 1 FROM Restaurants WHERE name = 'Pizza Palace' AND location = 'Mumbai'
);

INSERT INTO Restaurants (name, location, phone)
SELECT 'Burger Point', 'Bengaluru', '9000000003'
WHERE NOT EXISTS (
  SELECT 1 FROM Restaurants WHERE name = 'Burger Point' AND location = 'Bengaluru'
);

INSERT INTO Restaurants (name, location, phone)
SELECT 'Noodle House', 'Delhi', '9000000004'
WHERE NOT EXISTS (
  SELECT 1 FROM Restaurants WHERE name = 'Noodle House' AND location = 'Delhi'
);

-- Sample Menu Items (idempotent)
INSERT INTO Menu_Items (restaurant_id, item_name, price)
SELECT r.restaurant_id, 'Chicken Biryani', 249.00
FROM Restaurants r
WHERE r.name = 'Spice Garden'
  AND NOT EXISTS (
    SELECT 1 FROM Menu_Items m
    WHERE m.restaurant_id = r.restaurant_id AND m.item_name = 'Chicken Biryani'
  );

INSERT INTO Menu_Items (restaurant_id, item_name, price)
SELECT r.restaurant_id, 'Paneer Butter Masala', 219.00
FROM Restaurants r
WHERE r.name = 'Spice Garden'
  AND NOT EXISTS (
    SELECT 1 FROM Menu_Items m
    WHERE m.restaurant_id = r.restaurant_id AND m.item_name = 'Paneer Butter Masala'
  );

INSERT INTO Menu_Items (restaurant_id, item_name, price)
SELECT r.restaurant_id, 'Margherita Pizza', 299.00
FROM Restaurants r
WHERE r.name = 'Pizza Palace'
  AND NOT EXISTS (
    SELECT 1 FROM Menu_Items m
    WHERE m.restaurant_id = r.restaurant_id AND m.item_name = 'Margherita Pizza'
  );

INSERT INTO Menu_Items (restaurant_id, item_name, price)
SELECT r.restaurant_id, 'Farmhouse Pizza', 399.00
FROM Restaurants r
WHERE r.name = 'Pizza Palace'
  AND NOT EXISTS (
    SELECT 1 FROM Menu_Items m
    WHERE m.restaurant_id = r.restaurant_id AND m.item_name = 'Farmhouse Pizza'
  );

INSERT INTO Menu_Items (restaurant_id, item_name, price)
SELECT r.restaurant_id, 'Classic Veg Burger', 149.00
FROM Restaurants r
WHERE r.name = 'Burger Point'
  AND NOT EXISTS (
    SELECT 1 FROM Menu_Items m
    WHERE m.restaurant_id = r.restaurant_id AND m.item_name = 'Classic Veg Burger'
  );

INSERT INTO Menu_Items (restaurant_id, item_name, price)
SELECT r.restaurant_id, 'Cheese Chicken Burger', 199.00
FROM Restaurants r
WHERE r.name = 'Burger Point'
  AND NOT EXISTS (
    SELECT 1 FROM Menu_Items m
    WHERE m.restaurant_id = r.restaurant_id AND m.item_name = 'Cheese Chicken Burger'
  );

INSERT INTO Menu_Items (restaurant_id, item_name, price)
SELECT r.restaurant_id, 'Hakka Noodles', 179.00
FROM Restaurants r
WHERE r.name = 'Noodle House'
  AND NOT EXISTS (
    SELECT 1 FROM Menu_Items m
    WHERE m.restaurant_id = r.restaurant_id AND m.item_name = 'Hakka Noodles'
  );

INSERT INTO Menu_Items (restaurant_id, item_name, price)
SELECT r.restaurant_id, 'Schezwan Noodles', 209.00
FROM Restaurants r
WHERE r.name = 'Noodle House'
  AND NOT EXISTS (
    SELECT 1 FROM Menu_Items m
    WHERE m.restaurant_id = r.restaurant_id AND m.item_name = 'Schezwan Noodles'
  );

-- Sample customer for order history demo
INSERT INTO Customers (name, email, password, phone, address)
SELECT 'Demo Customer', 'testuser@example.com', '123456', '9999999999', 'Hyderabad'
WHERE NOT EXISTS (
  SELECT 1 FROM Customers WHERE email = 'testuser@example.com'
);

-- Default admin user for project operations
INSERT INTO Customers (name, email, password, phone, address)
SELECT 'Admin User', 'admin@foodxpress.com', 'admin123', '9000011111', 'HQ'
WHERE NOT EXISTS (
  SELECT 1 FROM Customers WHERE email = 'admin@foodxpress.com'
);

-- Sample Order 1: Spice Garden (Delivered)
INSERT INTO Orders (customer_id, restaurant_id, order_date, total_amount, status)
SELECT c.customer_id, r.restaurant_id, NOW() - INTERVAL 1 DAY, 468.00, 'Delivered'
FROM Customers c
INNER JOIN Restaurants r ON r.name = 'Spice Garden'
WHERE c.email = 'testuser@example.com'
  AND NOT EXISTS (
    SELECT 1 FROM Orders o
    WHERE o.customer_id = c.customer_id
      AND o.restaurant_id = r.restaurant_id
      AND o.total_amount = 468.00
      AND o.status = 'Delivered'
  );

INSERT INTO Order_Items (order_id, item_id, quantity, subtotal)
SELECT o.order_id, m.item_id, 1, 249.00
FROM Orders o
INNER JOIN Customers c ON c.customer_id = o.customer_id
INNER JOIN Menu_Items m ON m.restaurant_id = o.restaurant_id AND m.item_name = 'Chicken Biryani'
WHERE c.email = 'testuser@example.com'
  AND o.total_amount = 468.00
  AND o.status = 'Delivered'
  AND NOT EXISTS (
    SELECT 1 FROM Order_Items oi
    WHERE oi.order_id = o.order_id AND oi.item_id = m.item_id
  );

INSERT INTO Order_Items (order_id, item_id, quantity, subtotal)
SELECT o.order_id, m.item_id, 1, 219.00
FROM Orders o
INNER JOIN Customers c ON c.customer_id = o.customer_id
INNER JOIN Menu_Items m ON m.restaurant_id = o.restaurant_id AND m.item_name = 'Paneer Butter Masala'
WHERE c.email = 'testuser@example.com'
  AND o.total_amount = 468.00
  AND o.status = 'Delivered'
  AND NOT EXISTS (
    SELECT 1 FROM Order_Items oi
    WHERE oi.order_id = o.order_id AND oi.item_id = m.item_id
  );

INSERT INTO Payments (order_id, payment_method, payment_status, payment_date)
SELECT o.order_id, 'UPI', 'Completed', NOW() - INTERVAL 1 DAY
FROM Orders o
INNER JOIN Customers c ON c.customer_id = o.customer_id
WHERE c.email = 'testuser@example.com'
  AND o.total_amount = 468.00
  AND o.status = 'Delivered'
  AND NOT EXISTS (
    SELECT 1 FROM Payments p WHERE p.order_id = o.order_id
  );

-- Sample Order 2: Pizza Palace (Placed)
INSERT INTO Orders (customer_id, restaurant_id, order_date, total_amount, status)
SELECT c.customer_id, r.restaurant_id, NOW() - INTERVAL 2 HOUR, 299.00, 'Placed'
FROM Customers c
INNER JOIN Restaurants r ON r.name = 'Pizza Palace'
WHERE c.email = 'testuser@example.com'
  AND NOT EXISTS (
    SELECT 1 FROM Orders o
    WHERE o.customer_id = c.customer_id
      AND o.restaurant_id = r.restaurant_id
      AND o.total_amount = 299.00
      AND o.status = 'Placed'
  );

INSERT INTO Order_Items (order_id, item_id, quantity, subtotal)
SELECT o.order_id, m.item_id, 1, 299.00
FROM Orders o
INNER JOIN Customers c ON c.customer_id = o.customer_id
INNER JOIN Menu_Items m ON m.restaurant_id = o.restaurant_id AND m.item_name = 'Margherita Pizza'
WHERE c.email = 'testuser@example.com'
  AND o.total_amount = 299.00
  AND o.status = 'Placed'
  AND NOT EXISTS (
    SELECT 1 FROM Order_Items oi
    WHERE oi.order_id = o.order_id AND oi.item_id = m.item_id
  );

INSERT INTO Payments (order_id, payment_method, payment_status, payment_date)
SELECT o.order_id, 'Card', 'Pending', NOW() - INTERVAL 2 HOUR
FROM Orders o
INNER JOIN Customers c ON c.customer_id = o.customer_id
WHERE c.email = 'testuser@example.com'
  AND o.total_amount = 299.00
  AND o.status = 'Placed'
  AND NOT EXISTS (
    SELECT 1 FROM Payments p WHERE p.order_id = o.order_id
  );
