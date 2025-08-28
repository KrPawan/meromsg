#!/usr/bin/env node

import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  port: 3306,
  database: 'whatsms'
};

async function setupAuth() {
  let connection;
  
  try {
    console.log('🔐 Setting up NidhiMsg Authentication...\n');
    
    // Connect to database
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to database');
    
    // Create users table
    console.log('📋 Creating users table...');
    const createUsersTable = `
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
      )
    `;
    
    await connection.execute(createUsersTable);
    console.log('✅ Users table created/verified');
    
    // Insert default admin user
    console.log('👤 Creating default admin user...');
    const insertUser = `
      INSERT INTO users (firstName, lastName, email, phoneNumber, password, isActive) 
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        firstName = VALUES(firstName),
        lastName = VALUES(lastName),
        phoneNumber = VALUES(phoneNumber),
        password = VALUES(password),
        isActive = VALUES(isActive)
    `;
    
    const userData = ['Admin', 'User', 'admin@nidhimsg.com', '+1234567890', 'admin123', true];
    await connection.execute(insertUser, userData);
    console.log('✅ Default admin user created/updated');
    
    // Verify user was created
    const [users] = await connection.execute('SELECT * FROM users WHERE email = ?', ['admin@nidhimsg.com']);
    if (users.length > 0) {
      console.log('✅ User verification successful');
      console.log(`   Email: ${users[0].email}`);
      console.log(`   Name: ${users[0].firstName} ${users[0].lastName}`);
      console.log(`   Status: ${users[0].isActive ? 'Active' : 'Inactive'}`);
    }
    
    console.log('\n🎉 Authentication setup completed successfully!');
    console.log('\n📱 You can now sign in with:');
    console.log('   Email: admin@nidhimsg.com');
    console.log('   Password: admin123');
    
  } catch (error) {
    console.error('❌ Authentication setup failed:', error.message);
    console.log('\n💡 Make sure:');
    console.log('- MySQL server is running');
    console.log('- Database "whatsms" exists');
    console.log('- Database credentials are correct');
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run the setup
setupAuth().catch(error => {
  console.error('❌ Setup failed:', error);
  process.exit(1);
});
