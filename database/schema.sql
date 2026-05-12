-- AnnaSetu MySQL schema
CREATE DATABASE IF NOT EXISTS annasetu CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE annasetu;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role ENUM('DONOR', 'NGO', 'ADMIN') NOT NULL DEFAULT 'DONOR',
  donor_subtype VARCHAR(40) NULL COMMENT 'WEDDING, CATERER, RESTAURANT',
  status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE food_listings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  donor_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  type VARCHAR(20) NOT NULL,
  quantity INT NOT NULL,
  description TEXT,
  location VARCHAR(500) NOT NULL,
  city VARCHAR(100),
  pincode VARCHAR(20),
  pickup_time VARCHAR(80),
  expiry_time VARCHAR(80),
  contact_phone VARCHAR(20),
  image_path VARCHAR(500),
  packed_ok TINYINT(1) DEFAULT 0,
  not_expired_ok TINYINT(1) DEFAULT 0,
  hygienic_ok TINYINT(1) DEFAULT 0,
  recurring TINYINT(1) DEFAULT 0,
  status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (donor_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE food_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  food_id INT NOT NULL,
  ngo_id INT NOT NULL,
  quantity INT NOT NULL,
  message TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (food_id) REFERENCES food_listings(id) ON DELETE CASCADE,
  FOREIGN KEY (ngo_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_food_status ON food_listings(status);
CREATE INDEX idx_food_city ON food_listings(city);
CREATE INDEX idx_request_food ON food_requests(food_id);
CREATE INDEX idx_request_ngo ON food_requests(ngo_id);

CREATE TABLE deliveries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  request_id INT NOT NULL UNIQUE,
  status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (request_id) REFERENCES food_requests(id) ON DELETE CASCADE
);

CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  message VARCHAR(500) NOT NULL,
  type VARCHAR(40),
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Default admin: email admin@annasetu.com password admin123 (BCrypt)
INSERT INTO users (name, email, password, phone, role, status) VALUES
('System Admin', '  ', '$2b$10$LsU7ObSACcH2IjC0yp9asOk8JLdsK2LlqvZ/caDQgJuleTgBqGcZy', '9990000000', 'ADMIN', 'ACTIVE');
