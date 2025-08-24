import { sequelize } from './db-config/database.js';

async function syncDatabase() {
  try {
  
    
    // Import models after database connection is established
    const { User, Contact, Group, ContactGroup, WhatsAppDevice, MessageCampaign, CampaignRecipient, MessageTemplate } = await import('./models/index.js');
    
    
    
    // Sync all models to create tables
    await sequelize.sync({ alter: true, force: false });
    
    
    
  } catch (error) {
    console.error('❌ Database sync failed:', error);
  } finally {
    await sequelize.close();
    console.log('🔒 Database connection closed');
  }
}

syncDatabase();
