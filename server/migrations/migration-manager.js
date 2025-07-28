const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

// Load environment variables from .env.local
const envPath = path.join(__dirname, '../../.env.local');
let envConfig = {};

if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
        const [key, value] = line.split('=');
        if (key && value) {
            envConfig[key.trim()] = value.trim();
        }
    });
}

// Database configuration for migrations
const config = {
    host: envConfig.DB_HOST || process.env.DB_HOST || 'localhost',
    user: envConfig.DB_USER || process.env.DB_USER || 'root',
    password: envConfig.DB_PASSWORD || process.env.DB_PASSWORD || '',
    database: envConfig.DB_NAME || process.env.DB_NAME || 'sms',
    port: envConfig.DB_PORT || process.env.DB_PORT || 3306,
    charset: 'utf8mb4'
};

console.log('🔧 Database config:', {
    host: config.host,
    user: config.user,
    database: config.database,
    port: config.port
});

class MigrationManager {
    constructor() {
        this.migrationsPath = __dirname;
        this.migrationsTable = 'migrations';
        this.connection = null;
    }

    async connect() {
        try {
            this.connection = await mysql.createConnection(config);
            console.log('✅ Database connected successfully');
        } catch (error) {
            console.error('❌ Database connection failed:', error.message);
            throw error;
        }
    }

    async disconnect() {
        if (this.connection) {
            await this.connection.end();
            console.log('🔌 Database disconnected');
        }
    }

    async ensureMigrationsTable() {
        const createTableSQL = `
            CREATE TABLE IF NOT EXISTS ${this.migrationsTable} (
                id INT AUTO_INCREMENT PRIMARY KEY,
                migration VARCHAR(255) NOT NULL UNIQUE,
                batch INT NOT NULL,
                executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        
        try {
            await this.connection.execute(createTableSQL);
        } catch (error) {
            console.error('❌ Failed to create migrations table:', error.message);
            throw error;
        }
    }

    async getExecutedMigrations() {
        try {
            const [rows] = await this.connection.execute(
                `SELECT migration FROM ${this.migrationsTable} ORDER BY id ASC`
            );
            return rows.map(row => row.migration);
        } catch (error) {
            console.error('❌ Failed to get executed migrations:', error.message);
            return [];
        }
    }

    async getNextBatchNumber() {
        try {
            const [rows] = await this.connection.execute(
                `SELECT MAX(batch) as max_batch FROM ${this.migrationsTable}`
            );
            return (rows[0].max_batch || 0) + 1;
        } catch (error) {
            console.error('❌ Failed to get next batch number:', error.message);
            return 1;
        }
    }

    async recordMigration(migrationName, batch) {
        try {
            await this.connection.execute(
                `INSERT INTO ${this.migrationsTable} (migration, batch) VALUES (?, ?)`,
                [migrationName, batch]
            );
        } catch (error) {
            console.error(`❌ Failed to record migration ${migrationName}:`, error.message);
            throw error;
        }
    }

    async removeMigration(migrationName) {
        try {
            await this.connection.execute(
                `DELETE FROM ${this.migrationsTable} WHERE migration = ?`,
                [migrationName]
            );
        } catch (error) {
            console.error(`❌ Failed to remove migration record ${migrationName}:`, error.message);
            throw error;
        }
    }

    getMigrationFiles() {
        try {
            const files = fs.readdirSync(this.migrationsPath)
                .filter(file => file.endsWith('.sql') && !file.includes('-rollback'))
                .sort((a, b) => {
                    // Extract numeric prefix for proper sorting
                    const aMatch = a.match(/^(\d+)/);
                    const bMatch = b.match(/^(\d+)/);
                    
                    if (aMatch && bMatch) {
                        return parseInt(aMatch[1]) - parseInt(bMatch[1]);
                    }
                    
                    // Fallback to alphabetical sorting
                    return a.localeCompare(b);
                });
            return files;
        } catch (error) {
            console.error('❌ Failed to read migration files:', error.message);
            return [];
        }
    }

    async executeMigrationFile(filePath, migrationName) {
        try {
            const sqlContent = fs.readFileSync(filePath, 'utf8');
            
            // Remove comments and clean up the SQL content
            let cleanContent = sqlContent
                .replace(/--.*$/gm, '') // Remove single line comments
                .replace(/\/\*[\s\S]*?\*\//gm, '') // Remove multi-line comments
                .replace(/^\s*=\s*$/gm, '') // Remove lines with only equals signs
                .replace(/^\s*[-=]+\s*$/gm, '') // Remove separator lines
                .trim();
            
            // Split by semicolon and filter out empty statements
            const statements = cleanContent
                .split(';')
                .map(stmt => stmt.trim())
                .filter(stmt => {
                    const cleanStmt = stmt.replace(/\s+/g, ' ').trim();
                    return cleanStmt.length > 0;
                });

            console.log(`🔄 Executing: ${migrationName} (${statements.length} statements)`);
            
            // Execute all statements in a transaction for better performance
            await this.connection.beginTransaction();
            
            try {
                for (const statement of statements) {
                    if (statement.trim()) {
                        // Use query() for stored procedures, views, and DELIMITER statements
                        if (statement.toLowerCase().includes('create procedure') || 
                            statement.toLowerCase().includes('drop procedure') ||
                            statement.toLowerCase().includes('create or replace view') ||
                            statement.toLowerCase().includes('drop view') ||
                            statement.toLowerCase().includes('delimiter')) {
                            await this.connection.query(statement);
                        } else {
                            await this.connection.execute(statement);
                        }
                    }
                }
                
                await this.connection.commit();
                console.log(`✅ Completed: ${migrationName}`);
            } catch (error) {
                await this.connection.rollback();
                throw error;
            }
            
            return true;
        } catch (error) {
            console.error(`❌ Failed: ${migrationName}`, error.message);
            throw error;
        }
    }

    async rollbackMigrationFile(filePath, migrationName) {
        try {
            // Look for rollback file
            const rollbackPath = filePath.replace('.sql', '-rollback.sql');
            
            if (!fs.existsSync(rollbackPath)) {
                console.log(`⚠️ No rollback file for: ${migrationName}`);
                return false;
            }

            const sqlContent = fs.readFileSync(rollbackPath, 'utf8');
            const statements = sqlContent
                .split(';')
                .map(stmt => stmt.trim())
                .filter(stmt => {
                    const cleanStmt = stmt.replace(/\s+/g, ' ').trim();
                    return cleanStmt.length > 0 && !cleanStmt.startsWith('--');
                });

            console.log(`🔄 Rolling back: ${migrationName} (${statements.length} statements)`);
            
            await this.connection.beginTransaction();
            
            try {
                for (const statement of statements) {
                    if (statement.trim()) {
                        await this.connection.execute(statement);
                    }
                }
                
                await this.connection.commit();
                console.log(`✅ Rollback completed: ${migrationName}`);
            } catch (error) {
                await this.connection.rollback();
                throw error;
            }
            
            return true;
        } catch (error) {
            console.error(`❌ Rollback failed: ${migrationName}`, error.message);
            throw error;
        }
    }

    async migrate() {
        try {
            await this.connect();
            await this.ensureMigrationsTable();

            const executedMigrations = await this.getExecutedMigrations();
            const migrationFiles = this.getMigrationFiles();
            const pendingMigrations = migrationFiles.filter(file => !executedMigrations.includes(file));

            if (pendingMigrations.length === 0) {
                console.log('🎉 No pending migrations found!');
                return;
            }

            console.log(`📋 Found ${pendingMigrations.length} pending migration(s)`);
            
            const batch = await this.getNextBatchNumber();
            const startTime = Date.now();
            
            for (const migrationFile of pendingMigrations) {
                const filePath = path.join(this.migrationsPath, migrationFile);
                
                try {
                    await this.executeMigrationFile(filePath, migrationFile);
                    await this.recordMigration(migrationFile, batch);
                } catch (error) {
                    console.error(`❌ Migration failed: ${migrationFile}`);
                    throw error;
                }
            }

            const endTime = Date.now();
            const duration = ((endTime - startTime) / 1000).toFixed(2);
            console.log(`🎉 All migrations completed successfully! (Batch: ${batch}, Duration: ${duration}s)`);
        } catch (error) {
            console.error('❌ Migration process failed:', error.message);
            throw error;
        } finally {
            await this.disconnect();
        }
    }

    async rollback(steps = 1) {
        try {
            await this.connect();
            await this.ensureMigrationsTable();

            const [rows] = await this.connection.execute(
                `SELECT migration, batch FROM ${this.migrationsTable} ORDER BY id DESC LIMIT ?`,
                [steps]
            );

            if (rows.length === 0) {
                console.log('🎉 No migrations to rollback!');
                return;
            }

            console.log(`📋 Rolling back ${rows.length} migration(s)`);
            const startTime = Date.now();

            for (const row of rows) {
                const migrationFile = row.migration;
                const filePath = path.join(this.migrationsPath, migrationFile);
                
                try {
                    await this.rollbackMigrationFile(filePath, migrationFile);
                    await this.removeMigration(migrationFile);
                } catch (error) {
                    console.error(`❌ Rollback failed: ${migrationFile}`);
                    throw error;
                }
            }

            const endTime = Date.now();
            const duration = ((endTime - startTime) / 1000).toFixed(2);
            console.log(`🎉 Rollback completed successfully! (Duration: ${duration}s)`);
        } catch (error) {
            console.error('❌ Rollback process failed:', error.message);
            throw error;
        } finally {
            await this.disconnect();
        }
    }

    async status() {
        try {
            await this.connect();
            await this.ensureMigrationsTable();

            const executedMigrations = await this.getExecutedMigrations();
            const migrationFiles = this.getMigrationFiles();

            console.log('\n📊 Migration Status:');
            console.log('='.repeat(50));

            for (const file of migrationFiles) {
                const status = executedMigrations.includes(file) ? '✅ Executed' : '⏳ Pending';
                console.log(`${status} - ${file}`);
            }

            const pendingCount = migrationFiles.filter(file => !executedMigrations.includes(file)).length;
            const executedCount = executedMigrations.length;

            console.log('='.repeat(50));
            console.log(`📈 Summary: ${executedCount} executed, ${pendingCount} pending`);
        } catch (error) {
            console.error('❌ Status check failed:', error.message);
            throw error;
        } finally {
            await this.disconnect();
        }
    }

    async reset() {
        try {
            await this.connect();
            await this.ensureMigrationsTable();

            const [rows] = await this.connection.execute(
                `SELECT migration FROM ${this.migrationsTable} ORDER BY id DESC`
            );

            if (rows.length === 0) {
                console.log('🎉 No migrations to reset!');
                return;
            }

            console.log(`📋 Resetting ${rows.length} migration(s)`);
            const startTime = Date.now();

            for (const row of rows) {
                const migrationFile = row.migration;
                const filePath = path.join(this.migrationsPath, migrationFile);
                
                try {
                    await this.rollbackMigrationFile(filePath, migrationFile);
                    await this.removeMigration(migrationFile);
                } catch (error) {
                    console.error(`❌ Reset failed: ${migrationFile}`);
                    throw error;
                }
            }

            const endTime = Date.now();
            const duration = ((endTime - startTime) / 1000).toFixed(2);
            console.log(`🎉 Reset completed successfully! (Duration: ${duration}s)`);
        } catch (error) {
            console.error('❌ Reset process failed:', error.message);
            throw error;
        } finally {
            await this.disconnect();
        }
    }

    async refresh() {
        try {
            console.log('🔄 Refreshing database...');
            await this.reset();
            await this.migrate();
            console.log('🎉 Database refresh completed!');
        } catch (error) {
            console.error('❌ Refresh process failed:', error.message);
            throw error;
        }
    }
}

module.exports = MigrationManager; 