#!/usr/bin/env node

import mysql from 'mysql2/promise';
import { config } from 'dotenv';

// Load environment variables
config({ path: '.env.local' });

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  port: process.env.DB_PORT || 3306
};

async function setupDatabase() {
  let connection;
  
  try {
    console.log('🚀 Setting up WhatsApp Bulk Messenger Database...\n');
    
    // Connect to MySQL server (without specifying database)
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL server');
    
    // Create database if it doesn't exist
    const dbName = process.env.DB_NAME || 'whatsapp_messenger';
    await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`✅ Database '${dbName}' created/verified`);
    
    // Close connection to server
    await connection.end();
    
    // Now connect to the specific database
    connection = await mysql.createConnection({
      ...dbConfig,
      database: dbName
    });
    console.log(`✅ Connected to database '${dbName}'`);
    
    // Run the migration
    console.log('\n📋 Running migration...');
    const migrationPath = './server/migrations/000003 - whatsapp-messaging.sql';
    const fs = await import('fs');
    const path = await import('path');
    
    if (fs.existsSync(migrationPath)) {
      const sql = fs.readFileSync(migrationPath, 'utf8');
      const statements = sql.split(';').filter(stmt => stmt.trim());
      
      for (const statement of statements) {
        if (statement.trim()) {
          await connection.execute(statement);
        }
      }
      console.log('✅ Migration completed successfully');
    } else {
      console.log('⚠️  Migration file not found, skipping');
    }
    
    console.log('\n🎉 Database setup completed successfully!');
    console.log('\n📱 Your WhatsApp Bulk Messenger is ready to use!');
    console.log('\nNext steps:');
    console.log('1. Start the development server: npm run dev');
    console.log('2. Open http://localhost:3000 in your browser');
    console.log('3. Sign in with: admin@whatsapp.com / admin123');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    console.log('\n💡 Make sure:');
    console.log('- MySQL server is running');
    console.log('- Database credentials are correct in .env.local');
    console.log('- You have permission to create databases');
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run the setup
setupDatabase().catch(error => {
  console.error('❌ Setup failed:', error);
  process.exit(1);
});
