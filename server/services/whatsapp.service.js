import { Client, LocalAuth, MessageMedia } from 'whatsapp-web.js';
import qrcode from 'qrcode';
import { WhatsAppDevice, Contact, Group, MessageCampaign, CampaignRecipient } from '../models';
import { v4 as uuidv4 } from 'uuid';
import os from 'os';
import fs from 'fs';
import path from 'path';
import { Op } from 'sequelize';

class WhatsAppService {
  constructor() {
    this.clients = new Map(); // Store active WhatsApp clients
    this.deviceStatuses = new Map(); // Store device statuses
    this.autoReconnectEnabled = true; // Enable auto-reconnection
    this.reconnectAttempts = new Map(); // Track reconnection attempts
    this.maxReconnectAttempts = 3; // Maximum reconnection attempts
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
  
      
      // Configure Puppeteer options based on platform
      const puppeteerOptions = {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-gpu',
          '--no-first-run',
          '--disable-extensions',
          '--disable-plugins',
          '--disable-background-timer-throttling',
          '--disable-backgrounding-occluded-windows',
          '--disable-renderer-backgrounding'
        ],
        timeout: 30000,
        protocolTimeout: 30000
      };

      // Platform-specific Chrome executable path detection
      if (platform === 'win32') {
        const possibleChromePaths = [
          process.env.PUPPETEER_EXECUTABLE_PATH,
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
          process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe'
        ].filter(Boolean);

        for (const chromePath of possibleChromePaths) {
          try {
            if (fs.existsSync(chromePath)) {
              puppeteerOptions.executablePath = chromePath;
              console.log(`Using Chrome at: ${chromePath}`);
              break;
            }
          } catch (error) {
            console.log(`Path not accessible: ${chromePath}`);
          }
        }
      } else if (platform === 'linux') {
        if (process.env.PUPPETEER_EXECUTABLE_PATH) {
          puppeteerOptions.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
        }
      } else if (platform === 'darwin') {
        if (process.env.PUPPETEER_EXECUTABLE_PATH) {
          puppeteerOptions.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
        }
      }



      // Initialize WhatsApp client
      const client = new Client({
        authStrategy: new LocalAuth({ clientId: deviceId }),
        puppeteer: puppeteerOptions
      });

      // Set up event listeners
      client.on('qr', async (qr) => {
        try {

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
  async getDeviceStatus(deviceId) {
    try {
      // First check in-memory status
      const memoryStatus = this.deviceStatuses.get(deviceId);
      
      // If we have a client instance, the device is definitely connected
      if (this.clients.has(deviceId)) {
        return 'connected';
      }
      
      // If no memory status, check database
      if (!memoryStatus) {
        const device = await WhatsAppDevice.findOne({
          where: { deviceId },
          attributes: ['status']
        });
        
        if (device) {
          // Update in-memory status
          this.deviceStatuses.set(deviceId, device.status);
          return device.status;
        }
      }
      
      return memoryStatus || 'disconnected';
    } catch (error) {
      console.error('Error getting device status:', error);
      return 'disconnected';
    }
  }

  // Auto-reconnect all devices on startup
  async autoReconnectAllDevices() {
    try {

      
      // Get all devices that were previously connected
      const devices = await WhatsAppDevice.findAll({
        where: { 
          status: ['connected', 'disconnected'] // Try to reconnect previously connected devices
        }
      });



      for (const device of devices) {
        try {

          
          // Check if device already has an active client
          if (this.clients.has(device.deviceId)) {
            const existingClient = this.clients.get(device.deviceId);
            if (existingClient && existingClient.pupPage && !existingClient.pupPage.isClosed()) {

              continue;
            }
          }

          // Try to reconnect
          await this.autoReconnectDevice(device.deviceId);
          
          // Wait a bit between reconnections to avoid overwhelming the system
          await new Promise(resolve => setTimeout(resolve, 500)); // Reduced from 2 seconds to 500ms
          
        } catch (error) {
          console.error(`❌ Failed to auto-reconnect device ${device.deviceName}:`, error.message);
        }
      }


    } catch (error) {
      console.error('❌ Error during auto-reconnection:', error);
    }
  }

  // Enable or disable auto-reconnection
  setAutoReconnectEnabled(enabled) {
    this.autoReconnectEnabled = enabled;

  }

  // Get auto-reconnection status
  isAutoReconnectEnabled() {
    return this.autoReconnectEnabled;
  }

  // Start auto-reconnection process (call this on service startup)
  async startAutoReconnection() {
    if (!this.autoReconnectEnabled) {

      return;
    }

    try {

      
      // Start auto-reconnection for all devices immediately
      await this.autoReconnectAllDevices();
      
      // Set up more frequent reconnection checks (every 1 minute instead of 2)
      setInterval(async () => {
        if (this.autoReconnectEnabled) {
          await this.checkAndReconnectDisconnectedDevices();
        }
      }, 1 * 60 * 1000); // 1 minute instead of 2 minutes
      
      // Set up heartbeat check every 30 seconds to detect disconnections faster
      setInterval(async () => {
        if (this.autoReconnectEnabled) {
          await this.heartbeatCheck();
        }
      }, 30 * 1000); // 30 seconds
      
      // Set up daily reconnection for all devices (handles 24-hour expiration)
      setInterval(async () => {
        if (this.autoReconnectEnabled) {

          await this.autoReconnectAllDevices();
        }
      }, 24 * 60 * 60 * 1000); // 24 hours
      
    } catch (error) {
      console.error('❌ Error starting auto-reconnection:', error);
    }
  }

  // Heartbeat check to detect disconnections faster
  async heartbeatCheck() {
    try {
      for (const [deviceId, client] of this.clients.entries()) {
        try {
          // Check if client is still responsive
          const state = await client.getState();
          if (state !== 'CONNECTED') {

            await this.handleDeviceDisconnection(deviceId, 'Heartbeat check failed');
          }
        } catch (error) {

          await this.handleDeviceDisconnection(deviceId, 'Heartbeat error');
        }
      }
    } catch (error) {
      console.error('❌ Error during heartbeat check:', error);
    }
  }

  // Handle device disconnection
  async handleDeviceDisconnection(deviceId, reason) {
    try {
      const device = await WhatsAppDevice.findOne({ where: { deviceId } });
      if (device) {
        await device.update({
          status: 'disconnected',
          lastSeen: new Date()
        });
        this.deviceStatuses.set(deviceId, 'disconnected');
        this.clients.delete(deviceId);
        

        
        // Attempt immediate reconnection
        setTimeout(async () => {
          await this.autoReconnectDevice(deviceId);
        }, 5000); // Wait 5 seconds before reconnecting
      }
    } catch (error) {
      console.error('❌ Error handling device disconnection:', error);
    }
  }

  // Check and reconnect any disconnected devices
  async checkAndReconnectDisconnectedDevices() {
    try {
      const disconnectedDevices = await WhatsAppDevice.findAll({
        where: { status: 'disconnected' }
      });

      if (disconnectedDevices.length > 0) {

        
        for (const device of disconnectedDevices) {
          try {
            await this.autoReconnectDevice(device.deviceId);
            await new Promise(resolve => setTimeout(resolve, 200)); // Reduced from 1 second to 200ms
          } catch (error) {
            console.error(`❌ Failed to reconnect device ${device.deviceName}:`, error.message);
          }
        }
      }
    } catch (error) {
      console.error('❌ Error checking disconnected devices:', error);
    }
  }

  // Auto-reconnect a specific device
  async autoReconnectDevice(deviceId) {
    try {
      const device = await WhatsAppDevice.findOne({
        where: { deviceId }
      });

      if (!device) {
        throw new Error('Device not found');
      }

      // Check if we've exceeded max reconnection attempts
      const attempts = this.reconnectAttempts.get(deviceId) || 0;
      if (attempts >= this.maxReconnectAttempts) {

        return false;
      }


      
      // Update status to reconnecting
      await device.update({ status: 'reconnecting' });
      this.deviceStatuses.set(deviceId, 'reconnecting');

      // Configure Puppeteer options with Chrome detection
      const platform = os.platform();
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
          '--disable-features=VizDisplayCompositor',
          '--disable-extensions',
          '--disable-plugins',
          '--disable-images',
          '--disable-javascript',
          '--disable-background-timer-throttling',
          '--disable-backgrounding-occluded-windows',
          '--disable-renderer-backgrounding',
          '--disable-field-trial-config',
          '--disable-ipc-flooding-protection',
          '--memory-pressure-off',
          '--max_old_space_size=4096'
        ],
        timeout: 30000,
        protocolTimeout: 30000
      };

      // Platform-specific Chrome detection
      if (platform === 'win32') {

        
        const possibleChromePaths = [
          process.env.PUPPETEER_EXECUTABLE_PATH,
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
          process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe'
        ].filter(Boolean);

        for (const chromePath of possibleChromePaths) {
          try {
            if (fs.existsSync(chromePath)) {
              puppeteerOptions.executablePath = chromePath;
              console.log(`Using Chrome at: ${chromePath}`);
              break;
            }
          } catch (error) {
            console.log(`Path not accessible: ${chromePath}`);
          }
        }
      } else if (platform === 'linux') {
        if (process.env.PUPPETEER_EXECUTABLE_PATH) {
          puppeteerOptions.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
        }
             } else if (platform === 'darwin') {
         if (process.env.PUPPETEER_EXECUTABLE_PATH) {
           puppeteerOptions.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
         }
       }

      // Initialize WhatsApp client with LocalAuth for persistence
      const client = new Client({
        authStrategy: new LocalAuth({ clientId: deviceId }),
        puppeteer: puppeteerOptions
      });

      // Set up event listeners
      client.on('qr', async (qr) => {
        try {

          const qrCodeDataUrl = await qrcode.toDataURL(qr);
          await device.update({ 
            qrCode: qrCodeDataUrl, 
            status: 'qr_ready' 
          });
          this.deviceStatuses.set(deviceId, 'qr_ready');
        } catch (error) {
          console.error('Error generating QR code during auto-reconnect:', error);
        }
      });

      client.on('ready', async () => {
        try {

          const info = await client.info;
          await device.update({
            status: 'connected',
            phoneNumber: info.wid.user,
            lastSeen: new Date(),
            qrCode: null
          });
          this.deviceStatuses.set(deviceId, 'connected');
          
          // Reset reconnection attempts on success
          this.reconnectAttempts.set(deviceId, 0);
          
          // Store client instance
          this.clients.set(deviceId, client);
          
        } catch (error) {
          console.error('Error updating auto-reconnected device status:', error);
        }
      });

      client.on('disconnected', async (error) => {
        try {

          await device.update({
            status: 'disconnected',
            lastSeen: new Date()
          });
          this.deviceStatuses.set(deviceId, 'disconnected');
          this.clients.delete(deviceId);
          
          // Increment reconnection attempts
          const attempts = this.reconnectAttempts.get(deviceId) || 0;
          this.reconnectAttempts.set(deviceId, attempts + 1);
          
        } catch (updateError) {
          console.error('Error updating disconnected status during auto-reconnect:', updateError);
        }
      });

      client.on('auth_failure', async (msg) => {
        try {

          await device.update({
            status: 'error',
            lastSeen: new Date()
          });
          this.deviceStatuses.set(deviceId, 'error');
          this.clients.delete(deviceId);
          
          // Increment reconnection attempts
          const attempts = this.reconnectAttempts.get(deviceId) || 0;
          this.reconnectAttempts.set(deviceId, attempts + 1);
          
        } catch (updateError) {
          console.error('Error updating auth failure status during auto-reconnect:', updateError);
        }
      });

      // Initialize the client
      await client.initialize();
      
      return true;
      
    } catch (error) {
      console.error(`❌ Auto-reconnection failed for device ${deviceId}:`, error);
      
      // Increment reconnection attempts
      const attempts = this.reconnectAttempts.get(deviceId) || 0;
      this.reconnectAttempts.set(deviceId, attempts + 1);
      
      return false;
    }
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

  // Send a message to a single recipient
  async sendMessage(deviceId, phoneNumber, message, mediaUrl = null) {
    try {

      
      const client = this.clients.get(deviceId);
      if (!client) {
        console.error(`No client found for device ${deviceId}`);
        throw new Error('Device not connected');
      }

      // Check if client is actually ready
      const clientState = await client.getState();
      
      
      if (clientState !== 'CONNECTED') {
        console.error(`Client not in connected state: ${clientState}`);
        throw new Error(`WhatsApp client is not ready. Current state: ${clientState}`);
      }

      const formattedPhone = this.formatPhoneNumber(phoneNumber);
      const chatId = `${formattedPhone}@c.us`;
      
      

      let result;
      if (mediaUrl) {

        
        try {
          // Validate and convert media URL
          const fullMediaUrl = this.validateMediaUrl(mediaUrl);

          
          // Use local file path instead of URL for better reliability
          const localPath = path.join(process.cwd(), 'public', mediaUrl);

          
          // Create media object from local file
          const media = MessageMedia.fromFilePath(localPath);

          
          result = await client.sendMessage(chatId, media, { caption: message });

        } catch (mediaError) {
          console.error('Error creating or sending media message:', mediaError);
          
          // If fromFilePath fails, try with just the text message
          result = await client.sendMessage(chatId, `${message}\n\n[Media attachment failed to send: ${mediaUrl}]`);

        }
      } else {

        result = await client.sendMessage(chatId, message);
        
      }

      return {
        success: true,
        messageId: result.id._serialized,
        timestamp: new Date()
      };

    } catch (error) {
      console.error(`Error sending message to ${phoneNumber}:`, error);
      throw error;
    }
  }

  // Send bulk messages for a campaign with WhatsApp-compliant rate limiting
  async sendBulkMessages(deviceId, campaignId, contacts, message, mediaUrl = null) {
    try {
      const client = this.clients.get(deviceId);
      if (!client) {
        throw new Error('Device not connected');
      }

      const results = [];
      
      // WhatsApp-compliant configuration
      const config = {
        batchSize: 5,                    // Smaller batches for better control
        delayBetweenMessages: 1000,      // 1 second between individual messages (WhatsApp recommended)
        delayBetweenBatches: 3000,       // 3 seconds between batches
        maxMessagesPerHour: 150,         // WhatsApp hourly limit
        maxMessagesPerDay: 1000,         // WhatsApp daily limit
        retryAttempts: 2,                // Retry failed messages
        retryDelay: 5000                 // 5 seconds before retry
      };



      // Check daily/hourly limits before starting
      const today = new Date();
      const oneHourAgo = new Date(today.getTime() - 60 * 60 * 1000);
      
      const recentMessages = await CampaignRecipient.count({
        where: {
          campaignId: { [Op.ne]: campaignId }, // Exclude current campaign
          status: 'sent',
          sentAt: { [Op.gte]: oneHourAgo }
        }
      });

      if (recentMessages >= config.maxMessagesPerHour) {
        throw new Error(`Hourly limit reached: ${recentMessages}/${config.maxMessagesPerHour} messages sent in the last hour`);
      }

      for (let i = 0; i < contacts.length; i += config.batchSize) {
        const batch = contacts.slice(i, i + config.batchSize);

        
        // Process batch sequentially to maintain proper delays
        for (let j = 0; j < batch.length; j++) {
          const contact = batch[j];
          let retryCount = 0;
          let success = false;

          while (retryCount <= config.retryAttempts && !success) {
            try {
              const formattedPhone = this.formatPhoneNumber(contact.phone);
              const chatId = `${formattedPhone}@c.us`;

              let result;
              if (mediaUrl) {
                // Validate and convert media URL
                const fullMediaUrl = this.validateMediaUrl(mediaUrl);

                
                            try {
              // Use local file path instead of URL for better reliability
              const localPath = path.join(process.cwd(), 'public', mediaUrl);
              const media = MessageMedia.fromFilePath(localPath);
              result = await client.sendMessage(chatId, media, { caption: message });
            } catch (mediaError) {
              console.error('Error creating bulk media message:', mediaError);
                  
                  // Provide more specific error messages
                  if (mediaError.message.includes('Invalid URL')) {
                    throw new Error('Media file URL is invalid. Please try uploading the file again.');
                  } else if (mediaError.message.includes('ENOTFOUND')) {
                    throw new Error('Media file not accessible. Please check if the file exists.');
                  } else if (mediaError.message.includes('timeout')) {
                    throw new Error('Media file download timed out. Please try with a smaller file.');
                  } else {
                    throw new Error(`Failed to process media: ${mediaError.message}`);
                  }
                }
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

              results.push({
                contactId: contact.id,
                phone: contact.phone,
                status: 'sent',
                messageId: result.id._serialized,
                retryCount
              });

              success = true;


            } catch (error) {
              retryCount++;

              
              if (retryCount > config.retryAttempts) {
                // Final failure - update status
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

                results.push({
                  contactId: contact.id,
                  phone: contact.phone,
                  status: 'failed',
                  error: error.message,
                  retryCount
                });
              } else {
                // Wait before retry
                await new Promise(resolve => setTimeout(resolve, config.retryDelay));
              }
            }
          }

          // Delay between individual messages (WhatsApp compliance)
          if (j < batch.length - 1) {
            await new Promise(resolve => setTimeout(resolve, config.delayBetweenMessages));
          }
        }

        // Delay between batches
        if (i + config.batchSize < contacts.length) {

          await new Promise(resolve => setTimeout(resolve, config.delayBetweenBatches));
        }
      }

      const successCount = results.filter(r => r.status === 'sent').length;
      const failureCount = results.filter(r => r.status === 'failed').length;
      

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

  // Helper method to validate and convert media URLs
  validateMediaUrl(mediaUrl) {
    if (!mediaUrl) return null;
    
    let fullMediaUrl = mediaUrl;
    
    // If it's a relative path, convert to full URL
    if (mediaUrl.startsWith('/')) {
      const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
      fullMediaUrl = `${baseUrl}${mediaUrl}`;
    }
    
    // Validate URL format
    try {
      new URL(fullMediaUrl);
      
      // For relative paths, also check if the file exists locally
      if (mediaUrl.startsWith('/')) {
        const localPath = path.join(process.cwd(), 'public', mediaUrl);
        if (!fs.existsSync(localPath)) {
          throw new Error(`Media file not found: ${mediaUrl}`);
        }
        
        // Check file size (max 16MB for WhatsApp)
        const stats = fs.statSync(localPath);
        const fileSizeInMB = stats.size / (1024 * 1024);
        if (fileSizeInMB > 16) {
          throw new Error(`Media file too large: ${fileSizeInMB.toFixed(2)}MB (max 16MB)`);
        }
        
        // Check file extension
        const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.mp4', '.avi', '.mov', '.wmv', '.mp3', '.wav', '.ogg', '.m4a', '.pdf', '.doc', '.docx'];
        const fileExtension = path.extname(mediaUrl).toLowerCase();
        if (!allowedExtensions.includes(fileExtension)) {
          throw new Error(`Unsupported file type: ${fileExtension}`);
        }
        

      }
      
      return fullMediaUrl;
    } catch (error) {
      console.error('Invalid media URL:', mediaUrl, error.message);
      throw new Error(`Invalid media URL: ${mediaUrl} - ${error.message}`);
    }
  }

  // Reconnect a device that has lost its client connection
  async reconnectDevice(deviceId) {
    try {
      const device = await WhatsAppDevice.findOne({
        where: { deviceId }
      });

      if (!device) {
        throw new Error('Device not found');
      }

      // If device status is connected but no client exists, try to reconnect
      if (device.status === 'connected' && !this.clients.has(deviceId)) {

        
        // Update status to reconnecting
        await device.update({ status: 'reconnecting' });
        this.deviceStatuses.set(deviceId, 'reconnecting');

        // Configure Puppeteer options with Chrome detection
        const platform = os.platform();
        const puppeteerOptions = {
          headless: true,
          args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
            '--no-first-run',
            '--disable-extensions',
            '--disable-plugins',
            '--disable-background-timer-throttling',
            '--disable-backgrounding-occluded-windows',
            '--disable-renderer-backgrounding'
          ],
          timeout: 30000,
          protocolTimeout: 30000
        };

        // Platform-specific Chrome detection
        if (platform === 'win32') {

          
          const possibleChromePaths = [
            process.env.PUPPETEER_EXECUTABLE_PATH,
            'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
            'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
            process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe'
          ].filter(Boolean);

          for (const path of possibleChromePaths) {
            try {
              if (fs.existsSync(path)) {
                puppeteerOptions.executablePath = path;

                break;
              }
            } catch (error) {
              // Path not accessible
            }
          }
        } else if (platform === 'linux') {
          if (process.env.PUPPETEER_EXECUTABLE_PATH) {
            puppeteerOptions.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
          }
        } else if (platform === 'darwin') {
          if (process.env.PUPPETEER_EXECUTABLE_PATH) {
            puppeteerOptions.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
          }
        }



        // Try to reinitialize the client
        const client = new Client({
          authStrategy: new LocalAuth({ clientId: deviceId }),
          puppeteer: puppeteerOptions
        });

        // Set up event listeners
        client.on('ready', async () => {

          await device.update({ 
            status: 'connected',
            lastSeen: new Date()
          });
          this.deviceStatuses.set(deviceId, 'connected');
        });

        client.on('disconnected', async (reason) => {

          await device.update({ 
            status: 'disconnected',
            lastSeen: new Date()
          });
          this.deviceStatuses.set(deviceId, 'disconnected');
          this.clients.delete(deviceId);
        });

        // Store client instance
        this.clients.set(deviceId, client);
        
        // Initialize the client
        await client.initialize();
        
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error reconnecting device:', error);
      throw error;
    }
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

  // Check if device has active client connection
  async hasActiveClient(deviceId) {
    if (!this.clients.has(deviceId)) {

      return false;
    }
    
    try {
      const client = this.clients.get(deviceId);
      const state = await client.getState();
      const isConnected = state === 'CONNECTED';

      return isConnected;
    } catch (error) {
      console.error(`Error checking client state for ${deviceId}:`, error);

      return false;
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



  // Shutdown all WhatsApp clients gracefully
  async shutdown() {
    try {

      
      // Disable auto-reconnection
      this.autoReconnectEnabled = false;
      
      // Close all active clients
      for (const [deviceId, client] of this.clients.entries()) {
        try {

          await client.destroy();
        } catch (error) {
          console.error(`❌ Error closing client ${deviceId}:`, error);
        }
      }
      
      // Clear all maps
      this.clients.clear();
      this.deviceStatuses.clear();
      this.reconnectAttempts.clear();
      

    } catch (error) {
      console.error('❌ Error during WhatsApp service shutdown:', error);
    }
  }
}

export default WhatsAppService;
