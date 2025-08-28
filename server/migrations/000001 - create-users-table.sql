-- Create Users Table for Authentication
-- This table is required for NextAuth.js authentication

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  firstName VARCHAR(100) NOT NULL,
  lastName VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  phoneNumber VARCHAR(20),
  password VARCHAR(255) NOT NULL,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_isActive (isActive)
);

-- Insert default admin user
-- Password: admin123 (you should hash this in production)
INSERT INTO users (firstName, lastName, email, phoneNumber, password, isActive) 
VALUES ('Admin', 'User', 'admin@nidhimsg.com', '+1234567890', 'admin123', TRUE)
ON DUPLICATE KEY UPDATE 
  firstName = VALUES(firstName),
  lastName = VALUES(lastName),
  phoneNumber = VALUES(phoneNumber),
  password = VALUES(password),
  isActive = VALUES(isActive);
