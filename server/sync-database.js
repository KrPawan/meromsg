import { sequelize } from './db-config/database.js';

async function syncDatabase() {
  try {
    console.log('🔄 Syncing database...');
    
    // Import models after database connection is established
    const { User, Contact, Group, ContactGroup, WhatsAppDevice, MessageCampaign, CampaignRecipient, MessageTemplate } = await import('./models/index.js');
    
    console.log('📋 Models imported successfully');
    
    // Sync all models to create tables
    await sequelize.sync({ alter: true, force: false });
    
    console.log('✅ Database synchronized successfully');
    console.log('📋 All tables created/updated');
    
  } catch (error) {
    console.error('❌ Database sync failed:', error);
  } finally {
    await sequelize.close();
    console.log('🔒 Database connection closed');
  }
}

syncDatabase();
