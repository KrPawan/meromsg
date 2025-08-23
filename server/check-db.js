import { sequelize } from './db-config/database.js';

async function checkDatabase() {
  try {
    console.log('🔍 Checking database structure...');
    
    // Test the connection
    await sequelize.authenticate();
    console.log('✅ Database connection successful');
    
    // Check what tables exist
    const [results] = await sequelize.query('SHOW TABLES');
    console.log('📋 Tables in database:');
    results.forEach(table => {
      const tableName = Object.values(table)[0];
      console.log(`  - ${tableName}`);
    });
    
    // Check if message_templates table exists
    const hasMessageTemplates = results.some(table => 
      Object.values(table)[0] === 'message_templates'
    );
    
    if (hasMessageTemplates) {
      console.log('✅ message_templates table exists');
    } else {
      console.log('❌ message_templates table does not exist');
    }
    
  } catch (error) {
    console.error('❌ Database check failed:', error);
  } finally {
    await sequelize.close();
    console.log('🔒 Database connection closed');
  }
}

checkDatabase();
