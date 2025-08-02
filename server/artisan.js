#!/usr/bin/env node

const MigrationManager = require('./migrations/migration-manager');
const fs = require('fs');
const path = require('path');

class Artisan {
    constructor() {
        this.migrationManager = new MigrationManager();
        this.commands = {
            'migrate': this.migrate.bind(this),
            'migrate:status': this.status.bind(this),
            'migrate:rollback': this.rollback.bind(this),
            'migrate:reset': this.reset.bind(this),
            'migrate:refresh': this.refresh.bind(this),
            'migrate:make': this.makeMigration.bind(this),
            'help': this.showHelp.bind(this)
        };
    }

    async run() {
        const args = process.argv.slice(2);
        const command = args[0] || 'help';

        if (!this.commands[command]) {
            console.error(`❌ Unknown command: ${command}`);
            this.showHelp();
            process.exit(1);
        }

        try {
            await this.commands[command](args.slice(1));
        } catch (error) {
            console.error('❌ Command failed:', error.message);
            process.exit(1);
        }
    }

    async migrate() {
        console.log('🚀 Running database migrations...\n');
        await this.migrationManager.migrate();
    }

    async status() {
        await this.migrationManager.status();
    }

    async rollback(args) {
        const steps = parseInt(args[0]) || 1;
        console.log(`🔄 Rolling back ${steps} migration(s)...\n`);
        await this.migrationManager.rollback(steps);
    }

    async reset() {
        console.log('🔄 Resetting database...\n');
        await this.migrationManager.reset();
    }

    async refresh() {
        console.log('🔄 Refreshing database...\n');
        await this.migrationManager.refresh();
    }

    async makeMigration(args) {
        if (!args[0]) {
            console.error('❌ Migration name is required');
            console.log('Usage: node artisan.js migrate:make <migration_name>');
            return;
        }

        const migrationName = args[0];
        const timestamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0];
        const fileName = `${timestamp}_${migrationName}.sql`;
        const filePath = path.join(this.migrationManager.migrationsPath, fileName);

        const template = `-- Migration: ${migrationName}
-- Created: ${new Date().toISOString()}
-- Description: Add your migration description here

-- Your SQL statements go here
-- Example:
-- CREATE TABLE IF NOT EXISTS example_table (
--     id INT AUTO_INCREMENT PRIMARY KEY,
--     name VARCHAR(255) NOT NULL,
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );

-- Add indexes if needed
-- CREATE INDEX idx_example_name ON example_table(name);

-- Insert default data if needed
-- INSERT INTO example_table (name) VALUES ('Default Value');
`;

        try {
            if (!fs.existsSync(this.migrationManager.migrationsPath)) {
                fs.mkdirSync(this.migrationManager.migrationsPath, { recursive: true });
            }

            fs.writeFileSync(filePath, template);
            console.log(`✅ Migration file created: ${fileName}`);
            console.log(`📁 Location: ${filePath}`);
        } catch (error) {
            console.error('❌ Failed to create migration file:', error.message);
        }
    }

    showHelp() {
        console.log(`
🎯 School Management System - Artisan CLI
=========================================

Available Commands:
------------------

📋 migrate
   Run all pending migrations
   Usage: node artisan.js migrate

📊 migrate:status
   Show the status of all migrations
   Usage: node artisan.js migrate:status

🔄 migrate:rollback [steps]
   Rollback the last migration(s)
   Usage: node artisan.js migrate:rollback [number_of_steps]
   Default: 1 step

🔄 migrate:reset
   Rollback all migrations
   Usage: node artisan.js migrate:reset

🔄 migrate:refresh
   Reset and re-run all migrations
   Usage: node artisan.js migrate:refresh

📝 migrate:make <name>
   Create a new migration file
   Usage: node artisan.js migrate:make create_users_table

❓ help
   Show this help message
   Usage: node artisan.js help

Examples:
---------
  node artisan.js migrate                    # Run all pending migrations
  node artisan.js migrate:status            # Check migration status
  node artisan.js migrate:rollback          # Rollback last migration
  node artisan.js migrate:rollback 3        # Rollback last 3 migrations
  node artisan.js migrate:make add_email_column  # Create new migration

Migration Files:
---------------
- Migrations are stored in: server/migrations/
- Each migration should have a corresponding rollback file: <name>-rollback.sql
- Migrations are executed in alphabetical order
- The system tracks executed migrations in the 'migrations' table

Tips:
-----
- Always test migrations on a development database first
- Use IF NOT EXISTS and IF EXISTS clauses for safety
- Create rollback files for all migrations
- Use descriptive migration names
- Keep migrations atomic (one logical change per migration)
        `);
    }
}

// Run the CLI
if (require.main === module) {
    const artisan = new Artisan();
    artisan.run();
}

module.exports = Artisan; 