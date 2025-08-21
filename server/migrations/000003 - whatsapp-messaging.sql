-- WhatsApp Messaging System Tables

-- Contacts table
CREATE TABLE IF NOT EXISTS contacts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL UNIQUE,
  email VARCHAR(100),
  organization VARCHAR(100),
  notes TEXT,
  isActive BOOLEAN DEFAULT TRUE,
  userId INT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_userId (userId),
  INDEX idx_phone (phone)
);

-- Groups table
CREATE TABLE IF NOT EXISTS groups (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  color VARCHAR(7) DEFAULT '#3B82F6',
  isActive BOOLEAN DEFAULT TRUE,
  userId INT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_userId (userId)
);

-- Contact-Group junction table
CREATE TABLE IF NOT EXISTS contact_groups (
  id INT AUTO_INCREMENT PRIMARY KEY,
  contactId INT NOT NULL,
  groupId INT NOT NULL,
  addedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_contact_group (contactId, groupId),
  FOREIGN KEY (contactId) REFERENCES contacts(id) ON DELETE CASCADE,
  FOREIGN KEY (groupId) REFERENCES groups(id) ON DELETE CASCADE,
  INDEX idx_contactId (contactId),
  INDEX idx_groupId (groupId)
);

-- WhatsApp Devices table
CREATE TABLE IF NOT EXISTS whatsapp_devices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  deviceId VARCHAR(100) NOT NULL UNIQUE,
  deviceName VARCHAR(100) NOT NULL,
  phoneNumber VARCHAR(20),
  status ENUM('disconnected', 'connecting', 'connected', 'qr_ready', 'error') DEFAULT 'disconnected',
  qrCode TEXT,
  lastSeen TIMESTAMP NULL,
  isActive BOOLEAN DEFAULT TRUE,
  userId INT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_userId (userId),
  INDEX idx_deviceId (deviceId),
  INDEX idx_status (status)
);

-- Message Campaigns table
CREATE TABLE IF NOT EXISTS message_campaigns (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  type ENUM('text', 'media', 'template') DEFAULT 'text',
  mediaUrl VARCHAR(500),
  status ENUM('draft', 'scheduled', 'running', 'completed', 'paused', 'cancelled') DEFAULT 'draft',
  scheduledAt TIMESTAMP NULL,
  totalRecipients INT DEFAULT 0,
  sentCount INT DEFAULT 0,
  failedCount INT DEFAULT 0,
  deviceId VARCHAR(100) NOT NULL,
  userId INT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_userId (userId),
  INDEX idx_deviceId (deviceId),
  INDEX idx_status (status),
  INDEX idx_scheduledAt (scheduledAt)
);

-- Campaign Recipients table
CREATE TABLE IF NOT EXISTS campaign_recipients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  campaignId INT NOT NULL,
  contactId INT NOT NULL,
  phoneNumber VARCHAR(20) NOT NULL,
  status ENUM('pending', 'sent', 'delivered', 'read', 'failed') DEFAULT 'pending',
  messageId VARCHAR(100),
  sentAt TIMESTAMP NULL,
  deliveredAt TIMESTAMP NULL,
  readAt TIMESTAMP NULL,
  errorMessage TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (campaignId) REFERENCES message_campaigns(id) ON DELETE CASCADE,
  FOREIGN KEY (contactId) REFERENCES contacts(id) ON DELETE CASCADE,
  INDEX idx_campaignId (campaignId),
  INDEX idx_contactId (contactId),
  INDEX idx_status (status),
  INDEX idx_phoneNumber (phoneNumber)
);

