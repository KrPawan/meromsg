-- Message Templates Table Migration

-- Create message_templates table
CREATE TABLE IF NOT EXISTS message_templates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  category VARCHAR(50) DEFAULT 'general',
  isActive BOOLEAN DEFAULT TRUE,
  createdBy INT NOT NULL,
  usageCount INT DEFAULT 0,
  lastUsedAt TIMESTAMP NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_createdBy (createdBy),
  INDEX idx_category (category),
  INDEX idx_isActive (isActive),
  INDEX idx_createdAt (createdAt),
  FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert some default templates
INSERT INTO message_templates (name, content, category, createdBy) VALUES
('Welcome Message', 'Hello! Welcome to our service. How can we help you today?', 'welcome', 1),
('Appointment Reminder', 'Hi! This is a friendly reminder about your appointment tomorrow at {time}. Please confirm your attendance.', 'reminder', 1),
('Thank You', 'Thank you for choosing our service! We appreciate your business.', 'gratitude', 1),
('Follow Up', 'Hi! We wanted to follow up on your recent experience with us. How was everything?', 'followup', 1),
('General Inquiry', 'Hello! Thank you for reaching out. How may we assist you today?', 'general', 1);
