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

      console.log(`Found ${this.migrations.length} migration files`);
    } catch (error) {
      console.error('Error loading migrations:', error);
      process.exit(1);
    }
  }

  // Run a single migration
  async runMigration(migration) {
    try {
      console.log(`Running migration: ${migration.name}`);
      
      const sql = fs.readFileSync(migration.path, 'utf8');
      const statements = sql.split(';').filter(stmt => stmt.trim());
      
      for (const statement of statements) {
        if (statement.trim()) {
          await sequelize.query(statement);
        }
      }
      
      console.log(`✅ Migration ${migration.name} completed successfully`);
      return true;
    } catch (error) {
      console.error(`❌ Migration ${migration.name} failed:`, error.message);
      return false;
    }
  }

  // Run all migrations
  async runAllMigrations() {
    console.log('🚀 Starting database migrations...\n');
    
    let successCount = 0;
    let failureCount = 0;

    for (const migration of this.migrations) {
      const success = await this.runMigration(migration);
      if (success) {
        successCount++;
      } else {
        failureCount++;
      }
      console.log(''); // Empty line for readability
    }

    console.log('📊 Migration Summary:');
    console.log(`✅ Successful: ${successCount}`);
    console.log(`❌ Failed: ${failureCount}`);
    
    if (failureCount > 0) {
      console.log('\n⚠️  Some migrations failed. Please check the errors above.');
      process.exit(1);
    } else {
      console.log('\n🎉 All migrations completed successfully!');
    }
  }

  // Show migration status
  showStatus() {
    console.log('📋 Available Migrations:');
    this.migrations.forEach((migration, index) => {
      console.log(`${index + 1}. ${migration.name}`);
    });
  }

  // Reset database (drop all tables)
  async resetDatabase() {
    try {
      console.log('🗑️  Resetting database...');
      await sequelize.drop();
      console.log('✅ Database reset completed');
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
    console.log('✅ Database connection established\n');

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
        console.log('');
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
