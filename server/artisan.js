#!/usr/bin/env node

import { sequelize } from './db-config/database.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Migration runner for WhatsApp Bulk Messenger
class MigrationRunner {
  constructor() {
    this.migrationsPath = path.join(__dirname, 'migrations');
    this.migrations = [];
  }

  // Load all migration files
  loadMigrations() {
    try {
      const files = fs.readdirSync(this.migrationsPath)
        .filter(file => file.endsWith('.sql'))
        .sort(); // Sort to ensure proper order

      this.migrations = files.map(file => ({
        name: file,
        path: path.join(this.migrationsPath, file)
      }));


    } catch (error) {
      console.error('Error loading migrations:', error);
      process.exit(1);
    }
  }

  // Run a single migration
  async runMigration(migration) {
    try {
      
      
      const sql = fs.readFileSync(migration.path, 'utf8');
      const statements = sql.split(';').filter(stmt => stmt.trim());
      
      for (const statement of statements) {
        if (statement.trim()) {
          await sequelize.query(statement);
        }
      }
      
      
      return true;
    } catch (error) {
      console.error(`❌ Migration ${migration.name} failed:`, error.message);
      return false;
    }
  }

  // Run all migrations
  async runAllMigrations() {
    
    
    let successCount = 0;
    let failureCount = 0;

    for (const migration of this.migrations) {
      const success = await this.runMigration(migration);
      if (success) {
        successCount++;
      } else {
        failureCount++;
      }

    }

    
    
    if (failureCount > 0) {
      
      process.exit(1);
    } else {
      
    }
  }

  // Show migration status
  showStatus() {
    
    this.migrations.forEach((migration, index) => {
      console.log(`${index + 1}. ${migration.name}`);
    });
  }

  // Reset database (drop all tables)
  async resetDatabase() {
    try {

      await sequelize.drop();
      
    } catch (error) {
      console.error('❌ Database reset failed:', error.message);
      process.exit(1);
    }
  }
}

// Main execution
async function main() {
  const command = process.argv[2];
  const runner = new MigrationRunner();

  try {
    // Test database connection first
    await sequelize.authenticate();
    

    runner.loadMigrations();

    switch (command) {
      case 'migrate':
        await runner.runAllMigrations();
        break;
      
      case 'status':
        runner.showStatus();
        break;
      
      case 'reset':
        await runner.resetDatabase();
        break;
      
      case 'fresh':
        await runner.resetDatabase();
        await runner.runAllMigrations();
        break;
      
      default:
        console.log('📚 WhatsApp Bulk Messenger - Migration Tool\n');
        console.log('Usage:');
        console.log('  npm run migrate     - Run all pending migrations');
        console.log('  npm run migrate:status - Show migration status');
        console.log('  npm run migrate:reset - Drop all tables');
        console.log('  npm run migrate:fresh - Reset and run all migrations');
        console.log('');
        console.log('Available commands:');
        console.log('  migrate  - Run all migrations');
        console.log('  status   - Show available migrations');
        console.log('  reset    - Drop all tables');
        console.log('  fresh    - Reset and migrate');
    }

  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

// Run if called directly
main().catch(error => {
  console.error('❌ Migration failed:', error);
  process.exit(1);
});
