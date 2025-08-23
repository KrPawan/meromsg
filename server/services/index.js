import WhatsAppService from './whatsapp.service.js';
import WhatsAppMockService from './whatsapp-mock.service.js';
import CampaignScheduler from './campaign-scheduler.service.js';

// Create a single instance of WhatsApp service
const whatsappService = new WhatsAppService();

// Initialize auto-reconnection on startup (but don't block the export)
setTimeout(async () => {
  try {
    console.log('🚀 Starting WhatsApp service with auto-reconnection...');
    await whatsappService.startAutoReconnection();
    console.log('✅ WhatsApp service auto-reconnection started successfully');
  } catch (error) {
    console.error('❌ Failed to start WhatsApp auto-reconnection:', error);
  }
}, 1000); // Reduced from 5 seconds to 1 second

// Start the campaign scheduler
setTimeout(async () => {
  try {
    console.log('🚀 Starting campaign scheduler...');
    CampaignScheduler.start();
    console.log('✅ Campaign scheduler started successfully');
  } catch (error) {
    console.error('❌ Failed to start campaign scheduler:', error);
  }
}, 2000); // Start after WhatsApp service

export { whatsappService, whatsappMockService, CampaignScheduler };
export default whatsappService;