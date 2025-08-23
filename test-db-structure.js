import { sequelize } from './server/db-config/database.js';

async function testDatabaseStructure() {
  try {
    console.log('🔍 Testing database structure...');
    
    // Test the connection
    await sequelize.authenticate();
    console.log('✅ Database connection successful');
    
    // Test if contact_groups table has proper structure
    try {
      const [results] = await sequelize.query(`
        SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() 
        AND TABLE_NAME = 'contact_groups'
        ORDER BY ORDINAL_POSITION
      `);
      
      console.log('📋 contact_groups table structure:');
      results.forEach(col => {
        console.log(`  ${col.COLUMN_NAME}: ${col.DATA_TYPE} ${col.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL'} ${col.COLUMN_DEFAULT ? `DEFAULT ${col.COLUMN_DEFAULT}` : ''}`);
      });
      
      // Check if timestamp columns exist
      const hasCreatedAt = results.some(col => col.COLUMN_NAME === 'createdAt');
      const hasUpdatedAt = results.some(col => col.COLUMN_NAME === 'updatedAt');
      
      if (hasCreatedAt && hasUpdatedAt) {
        console.log('✅ Timestamp columns are present');
      } else {
        console.log('❌ Missing timestamp columns');
      }
      
    } catch (error) {
      console.error('❌ Error checking table structure:', error.message);
    }
    
    // Test inserting a sample contact group
    try {
      const [insertResult] = await sequelize.query(`
        INSERT INTO contact_groups (contactId, groupId) 
        VALUES (1, 1)
      `);
      console.log('✅ Test insert successful');
      
      // Clean up test data
      await sequelize.query(`DELETE FROM contact_groups WHERE contactId = 1 AND groupId = 1`);
      console.log('✅ Test data cleaned up');
      
    } catch (error) {
      console.error('❌ Error testing insert:', error.message);
    }
    
  } catch (error) {
    console.error('❌ Database test failed:', error);
  } finally {
    await sequelize.close();
    console.log('🔒 Database connection closed');
  }
}

testDatabaseStructure();
