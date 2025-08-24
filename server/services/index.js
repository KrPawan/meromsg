import WhatsAppService from './whatsapp.service.js';
import campaignSchedulerService from './campaign-scheduler.service.js';

// Create WhatsApp service instance
const whatsappService = new WhatsAppService();

// Initialize WhatsApp service with auto-reconnect on startup
let isInitialized = false;

export async function initializeServices() {
  if (isInitialized) {
    
    return;
  }

  try {

    
    // Start WhatsApp service with auto-reconnect
    await whatsappService.startAutoReconnection();
    
    // Start campaign scheduler
    await campaignSchedulerService.start();
    
    isInitialized = true;
    
    
    // Set up graceful shutdown
    process.on('SIGINT', async () => {
      await whatsappService.shutdown();
      await campaignSchedulerService.shutdown();
      process.exit(0);
    });
    
    process.on('SIGTERM', async () => {
      await whatsappService.shutdown();
      await campaignSchedulerService.shutdown();
      process.exit(0);
    });
    
  } catch (error) {
    console.error('❌ Failed to initialize services:', error);
    throw error;
  }
}

// Export services
export { whatsappService, campaignSchedulerService };

// Auto-initialize services when this module is imported
if (typeof window === 'undefined') { // Only run on server-side
  initializeServices().catch(console.error);
}