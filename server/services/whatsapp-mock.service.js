import qrcode from 'qrcode';
import { WhatsAppDevice } from '../models/index.js';
import { v4 as uuidv4 } from 'uuid';

class WhatsAppMockService {
  constructor() {
    this.deviceStatuses = new Map();
  }

  // Initialize a new WhatsApp device (mock version)
  async initializeDevice(userId, deviceName) {
    try {
      const deviceId = uuidv4();
      
      // Create device record in database
      const device = await WhatsAppDevice.create({
        deviceId,
        deviceName,
        userId,
        status: 'connecting'
      });

      console.log(`Mock: Initializing WhatsApp device: ${deviceName}`);

      // Generate QR code immediately (no delay)
      try {
        // Generate a proper WhatsApp Web QR code format
        const mockQRData = `https://web.whatsapp.com/device/${deviceId}`;
        const qrCodeDataUrl = await qrcode.toDataURL(mockQRData, {
          errorCorrectionLevel: 'M',
          margin: 2,
          width: 300
        });
        
        await WhatsAppDevice.update(
          { 
            qrCode: qrCodeDataUrl, 
            status: 'qr_ready' 
          },
          { where: { deviceId } }
        );
        
        this.deviceStatuses.set(deviceId, 'qr_ready');
        console.log(`Mock: QR Code generated for device: ${deviceName}`);
      } catch (error) {
        console.error('Mock: Error generating QR code:', error);
      }

      // Simulate device connection after a shorter delay (3 seconds)
      setTimeout(async () => {
        try {
          await WhatsAppDevice.update(
            { 
              status: 'connected',
              phoneNumber: '+1234567890',
              lastSeen: new Date(),
              qrCode: null
            },
            { where: { deviceId } }
          );
          
          this.deviceStatuses.set(deviceId, 'connected');
          console.log(`Mock: Device ${deviceName} is now connected!`);
        } catch (error) {
          console.error('Mock: Error updating device status:', error);
        }
      }, 3000); // Reduced from 10 seconds to 3 seconds

      this.deviceStatuses.set(deviceId, 'connecting');
      return device;
    } catch (error) {
      console.error('Mock: Error initializing device:', error);
      throw error;
    }
  }

  // Get device status
  getDeviceStatus(deviceId) {
    return this.deviceStatuses.get(deviceId) || 'disconnected';
  }

  // Get all devices for a user
  async getUserDevices(userId) {
    try {
      return await WhatsAppDevice.findAll({
        where: { userId, isActive: true },
        order: [['createdAt', 'DESC']]
      });
    } catch (error) {
      console.error('Mock: Error getting user devices:', error);
      throw error;
    }
  }

  // Send a single message (mock)
  async sendMessage(deviceId, phoneNumber, message, mediaUrl = null) {
    try {
      console.log(`Mock: Sending message to ${phoneNumber}: ${message}`);
      
      // Simulate message sending delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return {
        success: true,
        messageId: `mock-${Date.now()}`,
        timestamp: Date.now()
      };
    } catch (error) {
      console.error('Mock: Error sending message:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Send bulk messages for a campaign (mock)
  async sendBulkMessages(deviceId, campaignId, contacts, message, mediaUrl = null) {
    try {
      console.log(`Mock: Sending bulk messages to ${contacts.length} contacts`);
      
      const results = [];
      
      for (const contact of contacts) {
        try {
          // Simulate message sending delay
          await new Promise(resolve => setTimeout(resolve, 500));
          
          results.push({
            contactId: contact.id,
            phone: contact.phone,
            status: 'sent',
            messageId: `mock-${Date.now()}-${contact.id}`
          });
        } catch (error) {
          results.push({
            contactId: contact.id,
            phone: contact.phone,
            status: 'failed',
            error: error.message
          });
        }
      }
      
      return results;
    } catch (error) {
      console.error('Mock: Error sending bulk messages:', error);
      throw error;
    }
  }

  // Disconnect a device
  async disconnectDevice(deviceId) {
    try {
      console.log(`Mock: Disconnecting device: ${deviceId}`);
      
      await WhatsAppDevice.update(
        { 
          status: 'disconnected',
          lastSeen: new Date()
        },
        { where: { deviceId } }
      );
      
      this.deviceStatuses.delete(deviceId);
      return true;
    } catch (error) {
      console.error('Mock: Error disconnecting device:', error);
      throw error;
    }
  }

  // Get client info (mock)
  async getClientInfo(deviceId) {
    return {
      wid: { user: '+1234567890' },
      platform: 'mock',
      pushname: 'Mock WhatsApp'
    };
  }
}

export default new WhatsAppMockService();
