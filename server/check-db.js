import { sequelize } from './db-config/database.js';

async function checkDatabase() {
  try {
  
    
    // Test the connection
    await sequelize.authenticate();
    
    
    // Check what tables exist
    const [results] = await sequelize.query('SHOW TABLES');
    
    results.forEach(table => {
      const tableName = Object.values(table)[0];
      
    });
    
    // Check if message_templates table exists
    const hasMessageTemplates = results.some(table => 
      Object.values(table)[0] === 'message_templates'
    );
    
    if (hasMessageTemplates) {

    } else {
      
    }
    
  } catch (error) {
    console.error('❌ Database check failed:', error);
  } finally {
    await sequelize.close();
    
  }
}

checkDatabase();
