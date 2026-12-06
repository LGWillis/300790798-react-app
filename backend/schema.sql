CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_users_email (email),
    UNIQUE KEY uq_users_username (username),
) DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci; 

CREATE TABLE cookies (
    id INT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price DECIMAL(6,2) NOT NULL
);

CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total DECIMAL(8,2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'placed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    cookie_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(6,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (cookie_id) REFERENCES cookies(id)
);

INSERT INTO cookies (id, name, price) VALUES
(1, 'Brown Butter Chocolate Chip', 3.00),
(2, 'Oatmeal Chocolate Chip', 3.00),
(3, 'Biscoff White Chocolate Chip', 4.00),
(4, 'White Chocolate Raspberry', 2.50),
(5, 'Peanut Butter Cup Cookie', 4.00);