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
  
    
    // Connect to MySQL server (without specifying database)
    connection = await mysql.createConnection(dbConfig);
    
    
    // Create database if it doesn't exist
    const dbName = process.env.DB_NAME || 'whatsapp_messenger';
    await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    
    
    // Close connection to server
    await connection.end();
    
    // Now connect to the specific database
    connection = await mysql.createConnection({
      ...dbConfig,
      database: dbName
    });
    
    
    // Run the migration
    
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
      
    } else {
      
    }
    
    
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    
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
