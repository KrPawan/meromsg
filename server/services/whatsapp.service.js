import { Client, LocalAuth } from 'whatsapp-web.js';
import qrcode from 'qrcode';
import { WhatsAppDevice, Contact, Group, MessageCampaign, CampaignRecipient } from '../models';
import { v4 as uuidv4 } from 'uuid';
import os from 'os';

class WhatsAppService {
  constructor() {
    this.clients = new Map(); // Store active WhatsApp clients
    this.deviceStatuses = new Map(); // Store device statuses
  }

  // Initialize a new WhatsApp device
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

      // Detect operating system and configure Puppeteer accordingly
      const platform = os.platform();
      console.log(`Detected platform: ${platform}`);
      
      // Puppeteer configuration for cross-platform compatibility
      const puppeteerOptions = {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu',
          '--disable-web-security',
          '--disable-features=VizDisplayCompositor'
        ]
      };

      // Platform-specific configuration
      if (platform === 'win32') {
        // Windows configuration
        console.log('Configuring Puppeteer for Windows...');
        
        // Try to find Chrome in common Windows locations
        const possibleChromePaths = [
          process.env.PUPPETEER_EXECUTABLE_PATH,
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
          process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe'
        ].filter(Boolean);

        for (const path of possibleChromePaths) {
          try {
            const fs = await import('fs');
            if (fs.existsSync(path)) {
              puppeteerOptions.executablePath = path;
              console.log(`Using Chrome at: ${path}`);
              break;
            }
          } catch (error) {
            console.log(`Path not accessible: ${path}`);
          }
        }

        if (!puppeteerOptions.executablePath) {
          console.log('Chrome not found in common locations, using system default');
        }
      } else if (platform === 'linux') {
        // Linux configuration
        console.log('Configuring Puppeteer for Linux...');
        if (process.env.PUPPETEER_EXECUTABLE_PATH) {
          puppeteerOptions.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
        }
      } else if (platform === 'darwin') {
        // macOS configuration
        console.log('Configuring Puppeteer for macOS...');
        if (process.env.PUPPETEER_EXECUTABLE_PATH) {
          puppeteerOptions.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
        }
      }

      console.log('Final Puppeteer options:', JSON.stringify(puppeteerOptions, null, 2));

      // Initialize WhatsApp client
      const client = new Client({
        authStrategy: new LocalAuth({ clientId: deviceId }),
        puppeteer: puppeteerOptions
      });

      // Set up event listeners
      client.on('qr', async (qr) => {
        try {
          console.log(`QR Code generated for device: ${deviceName}`);
          const qrCodeDataUrl = await qrcode.toDataURL(qr);
          await WhatsAppDevice.update(
            { 
              qrCode: qrCodeDataUrl, 
              status: 'qr_ready' 
            },
            { where: { deviceId } }
          );
          this.deviceStatuses.set(deviceId, 'qr_ready');
        } catch (error) {
          console.error('Error generating QR code:', error);
        }
      });

      client.on('ready', async () => {
        try {
          console.log(`Device ${deviceName} is now ready!`);
          const info = await client.info;
          await WhatsAppDevice.update(
            { 
              status: 'connected',
              phoneNumber: info.wid.user,
              lastSeen: new Date(),
              qrCode: null
            },
            { where: { deviceId } }
          );
          this.deviceStatuses.set(deviceId, 'connected');
        } catch (error) {
          console.error('Error updating device status:', error);
        }
      });

      client.on('disconnected', async (reason) => {
        try {
          console.log(`Device ${deviceName} disconnected: ${reason}`);
          await WhatsAppDevice.update(
            { 
              status: 'disconnected',
              lastSeen: new Date()
            },
            { where: { deviceId } }
          );
          this.deviceStatuses.set(deviceId, 'disconnected');
          this.clients.delete(deviceId);
        } catch (error) {
          console.error('Error updating disconnected status:', error);
        }
      });

      client.on('auth_failure', async (msg) => {
        try {
          console.log(`Device ${deviceName} authentication failed: ${msg}`);
          await WhatsAppDevice.update(
            { 
              status: 'error',
              lastSeen: new Date()
            },
            { where: { deviceId } }
          );
          this.deviceStatuses.set(deviceId, 'error');
          this.clients.delete(deviceId);
        } catch (error) {
          console.error('Error updating auth failure status:', error);
        }
      });

      // Store client instance
      this.clients.set(deviceId, client);
      this.deviceStatuses.set(deviceId, 'connecting');

      // Initialize the client
      console.log(`Initializing WhatsApp client for device: ${deviceName}`);
      await client.initialize();

      return device;
    } catch (error) {
      console.error('Error initializing device:', error);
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
      console.error('Error getting user devices:', error);
      throw error;
    }
  }

  // Send a single message
  async sendMessage(deviceId, phoneNumber, message, mediaUrl = null) {
    try {
      const client = this.clients.get(deviceId);
      if (!client) {
        throw new Error('Device not connected');
      }

      const formattedPhone = this.formatPhoneNumber(phoneNumber);
      const chatId = `${formattedPhone}@c.us`;

      let result;
      if (mediaUrl) {
        const media = MessageMedia.fromUrl(mediaUrl);
        result = await client.sendMessage(chatId, media, { caption: message });
      } else {
        result = await client.sendMessage(chatId, message);
      }

      return {
        success: true,
        messageId: result.id._serialized,
        timestamp: result.timestamp
      };
    } catch (error) {
      console.error('Error sending message:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Send bulk messages for a campaign
  async sendBulkMessages(deviceId, campaignId, contacts, message, mediaUrl = null) {
    try {
      const client = this.clients.get(deviceId);
      if (!client) {
        throw new Error('Device not connected');
      }

      const results = [];
      const batchSize = 10; // Process in batches to avoid rate limiting

      for (let i = 0; i < contacts.length; i += batchSize) {
        const batch = contacts.slice(i, i + batchSize);
        
        const batchPromises = batch.map(async (contact) => {
          try {
            const formattedPhone = this.formatPhoneNumber(contact.phone);
            const chatId = `${formattedPhone}@c.us`;

            let result;
            if (mediaUrl) {
              const media = MessageMedia.fromUrl(mediaUrl);
              result = await client.sendMessage(chatId, media, { caption: message });
            } else {
              result = await client.sendMessage(chatId, message);
            }

            // Update campaign recipient status
            await CampaignRecipient.update(
              {
                status: 'sent',
                messageId: result.id._serialized,
                sentAt: new Date()
              },
              {
                where: {
                  campaignId,
                  contactId: contact.id
                }
              }
            );

            return {
              contactId: contact.id,
              phone: contact.phone,
              status: 'sent',
              messageId: result.id._serialized
            };
          } catch (error) {
            // Update campaign recipient status to failed
            await CampaignRecipient.update(
              {
                status: 'failed',
                errorMessage: error.message,
                sentAt: new Date()
              },
              {
                where: {
                  campaignId,
                  contactId: contact.id
                }
              }
            );

            return {
              contactId: contact.id,
              phone: contact.phone,
              status: 'failed',
              error: error.message
            };
          }
        });

        const batchResults = await Promise.all(batchPromises);
        results.push(...batchResults);

        // Add delay between batches to avoid rate limiting
        if (i + batchSize < contacts.length) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }

      return results;
    } catch (error) {
      console.error('Error sending bulk messages:', error);
      throw error;
    }
  }

  // Format phone number for WhatsApp
  formatPhoneNumber(phone) {
    // Remove all non-digit characters
    let cleaned = phone.replace(/\D/g, '');
    
    // Remove country code if it starts with 00
    if (cleaned.startsWith('00')) {
      cleaned = cleaned.substring(2);
    }
    
    // Remove + if present
    if (cleaned.startsWith('+')) {
      cleaned = cleaned.substring(1);
    }
    
    // Ensure it's a valid number
    if (cleaned.length < 10 || cleaned.length > 15) {
      throw new Error('Invalid phone number format');
    }
    
    return cleaned;
  }

  // Disconnect a device
  async disconnectDevice(deviceId) {
    try {
      const client = this.clients.get(deviceId);
      if (client) {
        await client.destroy();
        this.clients.delete(deviceId);
        this.deviceStatuses.delete(deviceId);
      }

      await WhatsAppDevice.update(
        { 
          status: 'disconnected',
          lastSeen: new Date()
        },
        { where: { deviceId } }
      );

      return true;
    } catch (error) {
      console.error('Error disconnecting device:', error);
      throw error;
    }
  }

  // Get client info
  async getClientInfo(deviceId) {
    try {
      const client = this.clients.get(deviceId);
      if (!client) {
        return null;
      }

      const info = await client.info;
      return {
        wid: info.wid,
        platform: info.platform,
        pushname: info.pushname
      };
    } catch (error) {
      console.error('Error getting client info:', error);
      return null;
    }
  }
}

export default new WhatsAppService();
