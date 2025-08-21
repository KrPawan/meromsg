import WhatsAppService from './whatsapp.service.js';

// Create a single instance of WhatsApp service
const whatsappService = new WhatsAppService();

// Initialize auto-reconnection on startup
whatsappService.startAutoReconnection().catch(error => {
  console.error('Failed to start WhatsApp auto-reconnection:', error);
});

export { whatsappService };
export default whatsappService;